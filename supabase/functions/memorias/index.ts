// Banco Ágape — acervo de memórias (fotos e vídeos do retiro)
// enviar: valida a sessão e devolve um link de upload assinado (o arquivo vai direto do celular para o Storage)
// listar: devolve as memórias com links temporários para ver/baixar
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const b = await req.json();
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
    if (b.acao === "confirmar") { await rpc("memoria_confirmar", { p_token: b.token, p_id: b.id }); return json({ ok: true }); }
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
    if (b.acao === "concurso_confirmar") { await rpc("concurso_confirmar", { p_token: b.token, p_caminho: b.caminho, p_legenda: b.legenda ?? null }); return json({ ok: true }); }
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
    if (b.acao === "tirar") { await rpc("memoria_tirar", { p_token: b.token, p_id: b.id }); return json({ ok: true }); }
    return json({ erro: "Ação inválida." }, 400);
  } catch (e) {
    const msg = String((e as Error).message || e).replace("SESSAO_INVALIDA", "Sua sessão expirou. Entre de novo.");
    return json({ erro: msg }, 400);
  }
});
