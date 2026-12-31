// AgaBank — acervo de memórias (fotos e vídeos do retiro)
// enviar: valida a sessão e devolve um link de upload assinado (o arquivo vai direto do celular para o Storage)
// listar: devolve as memórias com links temporários para ver/baixar
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const b = await req.json();
    // ---------- cópia para o Google Drive (via Apps Script do gerente) ----------
    const ponte = async (subpasta: string) => {
      const { data: cf } = await sb.from("config").select("drive_url, drive_segredo").limit(1).single();
      if (!cf?.drive_url) return null;
      const r = await fetch(cf.drive_url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ segredo: cf.drive_segredo, subpasta }) });
      const t = await r.text(); let j: { token?: string; pasta?: string; erro?: string };
      try { j = JSON.parse(t); } catch { throw new Error("O Apps Script não respondeu direito. Confira se foi publicado como app da web com acesso para qualquer pessoa."); }
      if (!j.token) throw new Error(j.erro || "Apps Script sem token");
      return j as { token: string; pasta: string };
    };
    const copiarDrive = async (tabela: "memorias" | "concurso_fotos", caminho: string, mime: string, subpasta: string) => {
      const p = await ponte(subpasta); if (!p) return false;
      const { data: arq, error } = await sb.storage.from("memorias").download(caminho);
      if (error || !arq) throw new Error("arquivo não encontrado no servidor");
      const buf = new Uint8Array(await arq.arrayBuffer());
      const nome = caminho.split("/").pop()!;
      const ini = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id", {
        method: "POST", headers: { Authorization: "Bearer " + p.token, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": mime, "X-Upload-Content-Length": String(buf.length) },
        body: JSON.stringify({ name: nome, parents: [p.pasta] }) });
      const loc = ini.headers.get("location"); if (!loc) throw new Error("Drive recusou: " + (await ini.text()).slice(0, 200));
      const up = await fetch(loc, { method: "PUT", headers: { "Content-Type": mime, "Content-Length": String(buf.length) }, body: buf });
      const fj = await up.json(); if (!fj.id) throw new Error("Falha no envio ao Drive");
      await sb.from(tabela).update({ drive_id: fj.id }).eq("caminho", caminho);
      return true;
    };
    const emSegundoPlano = (p: Promise<unknown>) => { const q = p.catch((e) => console.error("drive:", e)); if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(q); };
    const dia = (c: string) => c.split("/")[0];

    const rpc = async (fn: string, args: Record<string, unknown>) => {
      const { data, error } = await sb.rpc(fn, args);
      if (error) throw new Error(error.message);
      return data;
    };
    if (b.acao === "enviar") {
      const r = await rpc("memoria_preparar", { p_token: b.token, p_mime: b.mime, p_tamanho: b.tamanho, p_legenda: b.legenda ?? null, p_ext: b.ext ?? "" });
      const { data, error } = await sb.storage.from("memorias").createSignedUploadUrl(r.caminho);
      if (error) throw new Error(error.message);
      return json({ id: r.id, caminho: r.caminho, url: data.signedUrl, token: data.token });
    }
    if (b.acao === "confirmar") {
      await rpc("memoria_confirmar", { p_token: b.token, p_id: b.id });
      const { data: m } = await sb.from("memorias").select("caminho, mime").eq("id", b.id).single();
      if (m) emSegundoPlano(copiarDrive("memorias", m.caminho, m.mime || "application/octet-stream", "Fotos e vídeos/" + dia(m.caminho)));
      return json({ ok: true });
    }
    if (b.acao === "listar") {
      const l = await rpc("memoria_lista", { p_token: b.token, p_todas: !!b.todas });
      if (!l.length) return json([]);
      const { data, error } = await sb.storage.from("memorias").createSignedUrls(l.map((m: { caminho: string }) => m.caminho), 60 * 60 * 6);
      if (error) throw new Error(error.message);
      const urls = new Map(data.map((d: { path: string | null; signedUrl: string }) => [d.path, d.signedUrl]));
      return json(l.map((m: { caminho: string }) => ({ ...m, url: urls.get(m.caminho) ?? null })));
    }
    const assinar = async (l: { caminho: string }[]) => {
      if (!l.length) return new Map<string, string>();
      const { data, error } = await sb.storage.from("memorias").createSignedUrls(l.map((m) => m.caminho), 60 * 60 * 6);
      if (error) throw new Error(error.message);
      return new Map(data.map((d: { path: string | null; signedUrl: string }) => [d.path as string, d.signedUrl]));
    };
    if (b.acao === "concurso_enviar") {
      const r = await rpc("concurso_preparar", { p_token: b.token });
      const { data, error } = await sb.storage.from("memorias").createSignedUploadUrl(r.caminho);
      if (error) throw new Error(error.message);
      return json({ caminho: r.caminho, url: data.signedUrl });
    }
    if (b.acao === "concurso_confirmar") {
      await rpc("concurso_confirmar", { p_token: b.token, p_caminho: b.caminho, p_legenda: b.legenda ?? null });
      emSegundoPlano(copiarDrive("concurso_fotos", b.caminho, "image/jpeg", "Reconeclicado"));
      return json({ ok: true });
    }
    if (b.acao === "drive_testar" || b.acao === "drive_sincronizar") {
      await rpc("ger_drive", { p_token: b.token });
      if (b.acao === "drive_testar") { const p = await ponte("Fotos e vídeos"); return json({ ok: !!p }); }
      const { data: mem } = await sb.from("memorias").select("caminho, mime").eq("enviado", true).is("drive_id", null).limit(6);
      const { data: con } = await sb.from("concurso_fotos").select("caminho").eq("removida", false).is("drive_id", null).limit(6);
      let feitos = 0; const erros: string[] = [];
      for (const m of mem || []) { try { if (await copiarDrive("memorias", m.caminho, m.mime || "application/octet-stream", "Fotos e vídeos/" + dia(m.caminho))) feitos++; } catch (e) { erros.push(String((e as Error).message)); } }
      for (const c of con || []) { try { if (await copiarDrive("concurso_fotos", c.caminho, "image/jpeg", "Reconeclicado")) feitos++; } catch (e) { erros.push(String((e as Error).message)); } }
      return json({ feitos, erros: erros.slice(0, 3) });
    }
    if (b.acao === "concurso" || b.acao === "concurso_votar" || b.acao === "ger_concurso") {
      const p = b.acao === "concurso" ? await rpc("concurso_painel", { p_token: b.token })
        : b.acao === "concurso_votar" ? await rpc("concurso_votar", { p_token: b.token, p_foto: b.id })
        : await rpc("ger_concurso", { p_token: b.token });
      const lista = [...(p.fotos || []), ...(p.minha ? [p.minha] : [])];
      const urls = await assinar(lista);
      (p.fotos || []).forEach((f: { caminho: string; url?: string }) => { f.url = urls.get(f.caminho); });
      if (p.minha) p.minha.url = urls.get(p.minha.caminho);
      return json(p);
    }
    // ---------- chamados: provas em foto ou vídeo ----------
    if (b.acao === "chamado_anexo") {
      const r = await rpc("chamado_anexo_preparar", { p_token: b.token, p_chamado: b.chamado, p_mime: b.mime, p_tamanho: b.tamanho, p_ext: b.ext ?? "" });
      const { data, error } = await sb.storage.from("memorias").createSignedUploadUrl(r.caminho);
      if (error) throw new Error(error.message);
      return json({ id: r.id, caminho: r.caminho, url: data.signedUrl });
    }
    if (b.acao === "chamado_anexo_ok") return json(await rpc("chamado_anexo_ok", { p_token: b.token, p_id: b.id }));
    if (b.acao === "chamados" || b.acao === "ger_chamados") {
      const meus = b.acao === "chamados";
      const p = meus ? { lista: await rpc("chamado_meus", { p_token: b.token }) } : await rpc("ger_chamados", { p_token: b.token, p_filtro: b.filtro ?? "abertos" });
      type A = { caminho: string; url?: string };
      const anexos: A[] = (p.lista || []).flatMap((h: { anexos: A[] }) => h.anexos);
      const urls = await assinar(anexos); anexos.forEach((a) => { a.url = urls.get(a.caminho); });
      return json(p);
    }
    if (b.acao === "tirar") { await rpc("memoria_tirar", { p_token: b.token, p_id: b.id }); return json({ ok: true }); }
    return json({ erro: "Ação inválida." }, 400);
  } catch (e) {
    const msg = String((e as Error).message || e).replace("SESSAO_INVALIDA", "Sua sessão expirou. Entre de novo.");
    return json({ erro: msg }, 400);
  }
});
