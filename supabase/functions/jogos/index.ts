// Banco Ágape — servidor dos Games: valida a sessão, roda o motor do jogo, salva o estado e paga os prêmios
import { createClient } from "npm:@supabase/supabase-js@2";
import * as M from "./motor.js";
import * as D from "./dados.js";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

type Conta = { id: string; nome: string; grupo: string | null; papel: string; nivel: string | null };
const msg = (e: unknown) => { const m = (e as { message?: string })?.message || String(e); return m.replace(/^.*?ERROR:\s*/, ""); };

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await sb.rpc(fn, args); if (error) throw new Error(error.message); return data as T;
}
async function globais(jogo: string) {
  const [{ data: cf }, { data: gc }] = await Promise.all([
    sb.from("config").select("games_teto_dia, x1_aposta_ligada, x1_max, x1_por_dia").limit(1).single(),
    sb.from("games_cfg").select("ligado, premio").eq("jogo", jogo).maybeSingle(),
  ]);
  return { ...(cf || {}), premio: gc?.premio, ligado: gc ? gc.ligado : true };
}
async function bancoPerguntas(jogo: string) {
  if (!["x1", "tabuleiro"].includes(jogo)) return null;
  const { data } = await sb.from("perguntas").select("categoria, pergunta, opcoes, correta").eq("ativa", true);
  return (data || []).map(q => ({ cat: q.categoria, p: q.pergunta, o: q.opcoes as string[], c: q.correta }));
}
function sorteador(banco: { cat: string; p: string; o: string[]; c: number }[] | null) {
  return (cats: string[], n: number) => {
    let l = (banco && banco.length ? banco : Object.entries(D.PERGUNTAS).flatMap(([cat, qs]) => (qs as [string, string[], number][]).map(([p, o, c]) => ({ cat, p, o, c }))))
      .filter(q => cats.includes(q.cat));
    l = l.sort(() => Math.random() - 0.5).slice(0, n);
    // embaralha as opções de cada pergunta
    return l.map(q => { const ops = q.o.map((t, i) => ({ t, ok: i === q.c })).sort(() => Math.random() - 0.5); return { cat: q.cat, p: q.p, o: ops.map(x => x.t), c: ops.findIndex(x => x.ok) }; });
  };
}
async function salvarVisoes(id: number, e: any, versao: number) {
  const agora = Date.now();
  const linhas = e.jogadores.map((j: any) => ({ partida_id: id, conta_id: j.id, versao, visao: M.visao(e, j.id, agora) }));
  await sb.from("partida_visoes").upsert(linhas);
  await sb.from("partida_jogadores").upsert(e.jogadores.map((j: any) => ({ partida_id: id, conta_id: j.id })), { ignoreDuplicates: true });
}

/** roda uma ação na partida com controle de concorrência (tenta de novo se alguém salvou antes) */
async function agir(id: number, conta: Conta, tipo: string, dados: unknown) {
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const { data: p, error } = await sb.from("partidas").select("*").eq("id", id).single();
    if (error || !p) throw new Error("Partida não encontrada.");
    const e = p.estado;
    const g = await globais(p.jogo);
    if (tipo === "entrar" && g.ligado === false) throw new Error("Esse jogo está pausado pela organização.");
    let posicoes: Record<string, { x: number; y: number }> = {};
    if (p.jogo === "desconectados" && p.status === "jogo") {
      const { data: ps } = await sb.from("partida_pos").select("conta_id, x, y").eq("partida_id", id);
      for (const r of ps || []) posicoes[r.conta_id] = { x: r.x, y: r.y };
    }
    const ctx: any = { agora: Date.now(), rnd: Math.random, perguntas: sorteador(await bancoPerguntas(p.jogo)), posicoes, global: g };
    const r = M.processar(e, { tipo, conta, dados }, ctx);
    if (r.erro) return { erro: r.erro };
    // efeitos que precisam dar certo ANTES de salvar (reservar o investimento do X1)
    for (const ef of r.efeitos) if (ef.tipo === "x1_reservar") {
      const { error: er } = await sb.rpc("_x1_reservar", { p_partida: id, p_itens: ef.itens });
      if (er) return { erro: msg(er) };
    }
    // prêmios (idempotentes por partida+conta, respeitam o teto do dia)
    for (const ef of r.efeitos) {
      if (ef.tipo === "premio") {
        const pago = await rpc<number>("_games_premiar", { p_partida: id, p_conta: ef.conta, p_valor: ef.valor, p_jogo: p.jogo, p_desc: ef.desc });
        const rk = e.resultado?.ranking?.find((x: any) => x.id === ef.conta); if (rk) { rk.premio = pago; if (pago < ef.valor) rk.teto = true; }
      } else if (ef.tipo === "x1_liquidar") await rpc("_x1_liquidar", { p_partida: id, p_vencedor: ef.vencedor || null });
    }
    const status = e.fase === "espera" ? "espera" : e.fase === "jogo" ? "jogo" : "fim";
    const meta = { ...(e.meta || {}), max: M.DEF[p.jogo].max };
    const { data: up } = await sb.from("partidas").update({ estado: e, versao: p.versao + 1, status, meta, atualizado_em: new Date().toISOString() })
      .eq("id", id).eq("versao", p.versao).select("versao");
    if (!up || !up.length) continue; // outro celular salvou antes: tenta de novo com o estado novo
    await salvarVisoes(id, e, p.versao + 1);
    return { ok: true, partida: id, v: p.versao + 1, visao: M.visao(e, conta.id, Date.now()) };
  }
  return { erro: "Muita gente mexendo ao mesmo tempo. Tente de novo." };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const b = await req.json();
    const { data: conta, error: es } = await sb.rpc("_games_sessao", { p_token: b.token });
    if (es || !conta) return json({ erro: "Sessão expirada. Entre de novo." }, 401);

    if (b.acao === "criar") {
      const jogo = String(b.jogo || "");
      if (!M.DEF[jogo]) return json({ erro: "Jogo desconhecido." });
      const g = await globais(jogo); if (g.ligado === false) return json({ erro: "Esse jogo está pausado pela organização." });
      const e = M.novaPartida(jogo, conta, Date.now());
      if (b.cfg && M.DEF[jogo].validar) { try { M.DEF[jogo].validar(e, b.cfg, { global: g }); } catch (err) { return json({ erro: msg(err) }); } }
      for (let i = 0; i < 8; i++) {
        const codigo = String(1000 + Math.floor(Math.random() * 9000));
        const { data, error } = await sb.from("partidas").insert({ jogo, codigo, criador: conta.id, status: "espera", estado: e, versao: 1, meta: { max: M.DEF[jogo].max } }).select("id").single();
        if (error) continue;
        await salvarVisoes(data.id, e, 1);
        return json({ ok: true, partida: data.id, codigo, v: 1, visao: M.visao(e, conta.id, Date.now()) });
      }
      return json({ erro: "Não consegui criar a sala. Tente de novo." });
    }
    if (b.acao === "entrar") {
      let id = Number(b.partida) || null;
      if (!id) {
        const { data } = await sb.from("partidas").select("id").eq("codigo", String(b.codigo || "").trim()).neq("status", "fim").maybeSingle();
        if (!data) return json({ erro: "Não achei sala com esse código." }); id = data.id;
      }
      return json(await agir(id!, conta, "entrar", {}));
    }
    if (b.acao === "encerrar") {
      if (conta.papel !== "gerente" || conta.nivel === "sub") return json({ erro: "Só o gerente pode encerrar partidas." }, 403);
      const { data: p } = await sb.from("partidas").select("*").eq("id", Number(b.partida)).single();
      if (!p) return json({ erro: "Partida não encontrada." });
      const e = p.estado; e.fase = "fim"; e.resultado = { titulo: "Partida encerrada pela organização.", ranking: [], cancelada: true };
      if (p.jogo === "x1") await rpc("_x1_liquidar", { p_partida: p.id, p_vencedor: null });
      await sb.from("partidas").update({ estado: e, status: "fim", versao: p.versao + 1, atualizado_em: new Date().toISOString() }).eq("id", p.id);
      await salvarVisoes(p.id, e, p.versao + 1);
      return json({ ok: true });
    }
    // ações dentro da partida: acao, tick, sair, saiu_app, config, iniciar, apostar, confirmar…
    const tipo = b.acao === "acao" ? String(b.tipo || "") : String(b.acao || "");
    if (!tipo || !b.partida) return json({ erro: "Pedido inválido." });
    return json(await agir(Number(b.partida), conta, tipo, b.dados || {}));
  } catch (err) {
    return json({ erro: msg(err) }, 500);
  }
});
