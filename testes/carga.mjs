// Teste de carga do AgaBank: 60 pessoas usando ao mesmo tempo, do login aos games.
// Usa só contas temporárias (carga01…carga60), criadas antes e apagadas depois do teste.
const U = process.env.ALVO, K = process.env.CHAVE, PIN = process.env.PIN, N = +(process.env.N || 60), MIN = +(process.env.MIN || 2.5), R = a => a[Math.floor(Math.random() * a.length)], dorme = ms => new Promise(r => setTimeout(r, ms));
const med = {}, erros = {}, regras = {}; let fim = false, total = 0; const segs = new Map();
const anota = (n, ms, e) => { (med[n] = med[n] || []).push(ms); total++; const s = Math.floor(Date.now() / 1000); segs.set(s, (segs.get(s) || 0) + 1); if (e) { const k = n + ' | ' + e.slice(0, 150); erros[k] = (erros[k] || 0) + 1; } };
async function http(url, corpo, nome) {
  const t = performance.now(); let r, tx;
  try { r = await fetch(U + url, { method: "POST", headers: { apikey: K, ...(url.startsWith("/functions") ? { Authorization: "Bearer " + K } : {}), "Content-Type": "application/json" }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(20000) }); tx = await r.text(); }
  catch (e) { anota(nome, performance.now() - t, "rede: " + (e.cause?.code || e.name)); return null; }
  let j = null; try { j = tx ? JSON.parse(tx) : null; } catch (e) {}
  const m = j && (j.message || j.erro);
  // P0001 = recusa normal da regra ("saldo insuficiente"), não é falha do servidor
  const regra = (j && j.code === "P0001" && !/SESSAO/.test(m)) || (j && j.erro && r.status === 200 && !/Muita gente|Sem resposta/.test(m)); if (regra) { const k = nome + ' | ' + m.replace(/\d+/g, "#").slice(0, 90); regras[k] = (regras[k] || 0) + 1; }
  anota(nome, performance.now() - t, r.ok && !(j && j.erro && !regra) || regra ? "" : r.status + " " + (m || tx.slice(0, 100))); return regra ? { _regra: m } : r.ok ? j : null;
}
const rpc = (f, a) => http("/rest/v1/rpc/" + f, a, f), jogo = (c, a) => http("/functions/v1/jogos", { token: c.t, ...a }, "jogos:" + (a.tipo || a.acao));
const P = Array.from({ length: N }, (_, i) => ({ u: "carga" + String(i + 1).padStart(2, "0"), i }));
async function entra(c) { let r = null; for (let k = 0; k < 4 && !(r && r.token); k++) { if (k) await dorme(1000); r = await rpc("entrar", { p_usuario: c.u, p_pin: PIN }); } if (!r || !r.token) throw Error("login " + c.u + " " + JSON.stringify(r)); c.t = r.token; const m = await rpc("minha_conta", { p_token: c.t }); c.n = m && m.numero; await Promise.all([rpc("app_ping", { p_token: c.t, p_perm: { notificacoes: true } }), rpc("boas_vindas", { p_token: c.t }), rpc("minhas_notificacoes", { p_token: c.t }), rpc("programacao", { p_token: c.t }), rpc("placar_gincana", { p_token: c.t }), rpc("chamado_meus", { p_token: c.t })]); }
const TELAS = ["programacao", "devocionais", "mural", "desafios", "games_lobby", "leilao", "amigo_painel", "minhas_conquistas", "quiz", "cardapio", "sugestoes_minhas", "avaliacao", "videos_meditacao", "radio_meus", "jogos_lobby", "ranking"];
async function sempre(c, ms, f) { await dorme(Math.random() * ms); while (!fim) { const t = Date.now(); await f(); await dorme(Math.max(50, ms - (Date.now() - t))); } }
const vivo = c => [sempre(c, 15000, async () => { const r = await rpc("app_ping", { p_token: c.t, p_perm: { notificacoes: true } }); if (r && r.chuva && c.ch !== r.chuva.id) { c.ch = r.chuva.id; await rpc("pegar_chuva", { p_token: c.t, p_id: r.chuva.id }); } }), sempre(c, 10000, () => rpc("minhas_notificacoes", { p_token: c.t })), sempre(c, 5000, () => rpc("minha_conta", { p_token: c.t })), sempre(c, 30000, () => rpc("chamado_meus", { p_token: c.t })), sempre(c, 15000, () => rpc("vigia", { p_token: c.t, p_desde: 0 }))];
const passeia = c => sempre(c, 6000, async () => { if (c.jogando) return; await rpc(R(TELAS), { p_token: c.t });
  if (Math.random() < .3) { const d = R(P); if (d !== c && d.n) { const x = await rpc("buscar_destino", { p_token: c.t, p_termo: String(d.n) }); if (x && x.id) await rpc("transferir", { p_token: c.t, p_destino: x.id, p_valor: 1 + Math.floor(Math.random() * 5), p_mensagem: "teste" }); } }
  if (Math.random() < .04) await rpc("sugestao_enviar", { p_token: c.t, p_tipo: "louvor", p_texto: "Sugestão do teste de carga", p_anonimo: false }); if (Math.random() < .04) await rpc("chamado_abrir", { p_token: c.t, p_tipo: "outro", p_motivo: "Outro assunto", p_assunto: "Teste de carga", p_texto: "", p_programacao: null, p_valor: null }); if (Math.random() < .05) await rpc("pedir_oracao", { p_token: c.t, p_texto: "Pedido do teste", p_anonimo: true }); });
/* ---------- games ---------- */
function joga(j, v, eu, c) { const g = v.g, ag = Date.now(); if (!g) return null; const o = v.jogadores.filter(x => x.id !== eu && !x.saiu).map(x => x.id), so = p => Math.random() < p;
  switch (j) {
    case "maior": if (g.f === "escolher" && g.vez === eu && g.topo && so(.4)) return ["atributo", { at: Math.floor(Math.random() * 5) }]; return g.f === "mostrar" && g.vivos.includes(eu) && !g.viu.includes(eu) && ag > g.cena ? ["seguir"] : null;
    case "cartas": return g.f === "mostrar" && !g.viu.includes(eu) && so(.4) ? ["seguir"] : g.f === "pergunta" && g.q && g.q.minha && !g.q.ja && so(.3) ? ["responder", { op: Math.floor(Math.random() * 4) }] : null;
    case "x1": return g.f === "pergunta" && g.minha === null && so(.3) ? ["responder", { i: g.i, op: Math.floor(Math.random() * 4) }] : null;
    case "infiltrado": return g.f === "votacao" && !g.meuVoto && so(.4) ? ["votar", { alvo: R(o) }] : g.f === "chute" && g.opcoes ? ["chutar", { palavra: R(g.opcoes) }] : null;
    case "quemsou": return !g.acertou && g.trava < ag && so(.1) ? ["chutar", { nome: R(g.opcoes) }] : null;
    case "tabuleiro": if (g.jog !== eu) return null; return g.f === "rolar" ? ["rolar"] : g.f === "pergunta" ? ["responder", { op: Math.floor(Math.random() * 4) }] : g.f === "escolher" ? ["escolher", { alvo: R(g.alvos) }] : null;
    case "stop": return g.f === "escrever" && so(.1) ? ["enviar", { resps: g.cats.map(() => g.letra + "a") }] : null;
    case "desconectados": return g.f === "votacao" && g.vivo && g.reuniao.meuVoto === null && so(.15) ? ["votar", { alvo: so(.5) ? "pular" : R(o) }] : g.f === "jogando" && so(.004) ? ["emergencia"] : g.f === "jogando" && so(.05) && g.tarefas[0] ? ["tarefa", { id: R(g.tarefas).id }] : null;
  } return null; }
async function sala(tipo, gente, ate) {
  const h = gente[0], s = await jogo(h, { acao: "criar", jogo: tipo, cfg: tipo === "x1" ? { cats: ["at", "nt", "pers"] } : {} }); if (!s || !s.codigo) return; gente.forEach(c => c.jogando = true);
  await Promise.all(gente.slice(1).map(c => jogo(c, { acao: "entrar", codigo: s.codigo }))); await dorme(800); await jogo(h, { acao: "iniciar", partida: s.partida });
  salas.push({ tipo, id: s.partida, n: gente.length, st: "?" }); const eu = salas[salas.length - 1];
  await Promise.all(gente.map(async c => { let v = -1, vis = null, ult = 0, x = 500 + Math.random() * 300, y = 400 + Math.random() * 200; const des = tipo === "desconectados";
    while (!fim && Date.now() < ate) {
      if (des) { x += (Math.random() - .5) * 60; y += (Math.random() - .5) * 60; } const r = des ? await rpc("games_sync", { p_token: c.t, p_partida: s.partida, p_x: x, p_y: y, p_versao: v }) : await rpc("games_visao", { p_token: c.t, p_partida: s.partida, p_versao: v });
      if (r && r.visao) { v = r.v; vis = r.visao; } if (vis) { eu.st = vis.fase; if (vis.fase === "fim") { eu.fim = vis.resultado && vis.resultado.titulo; break; }
        if (vis.prazo && Date.now() > vis.prazo + 250 && Date.now() - ult > 1500) { ult = Date.now(); await jogo(c, { acao: "tick", partida: s.partida }); }
        const a = joga(tipo, vis, vis.eu, c); if (a) { const q = await jogo(c, { acao: "acao", partida: s.partida, tipo: a[0], dados: a[1] || {} }); if (q && q.v > v) { v = q.v; vis = q.visao; } } }
      await dorme(des ? 200 : ["x1", "cartas", "maior"].includes(tipo) ? 450 : 900); }
    c.jogando = false; }));
}
async function forca(gente, tipo, ate) { const [a, b] = gente; let v = await rpc("sala_criar", { p_token: a.t, p_jogo: tipo, p_nivel: "medio" }); if (!v || !v.id) return; a.jogando = b.jogando = true; await rpc("sala_entrar", { p_token: b.t, p_codigo: v.codigo }); v = await rpc("sala_comecar", { p_token: a.t, p_sala: v.id }); let k = 0;
  while (!fim && Date.now() < ate && v && v.status === "jogando") { for (const c of gente) { const e = await rpc("sala_estado", { p_token: c.t, p_sala: v.id }); if (e && e.id) v = e; if (v.minha_vez && v.status === "jogando" && e) { const q = await rpc("sala_jogar", { p_token: c.t, p_sala: v.id, p_valor: tipo === "forca" ? R("AEIOSRTNDLMCPUVBGFH".split("")) : String(Math.floor(Math.random() * 24)) }); if (q && q.id) v = q; } } await dorme(900); if (++k > 400) break; } a.jogando = b.jogando = false; salas.push({ tipo, n: 2, st: v && v.status }); }
const salas = []; const fase = t => console.log(new Date().toISOString().slice(11, 19), t, "· pedidos", total, "· falhas", Object.values(erros).reduce((a, b) => a + b, 0));
fase("1. " + N + " pessoas entram ao mesmo tempo"); const t0 = Date.now(); await Promise.all(P.map(entra)); fase("todos dentro em " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
P.forEach(c => { vivo(c); passeia(c); }); fase("2. uso normal"); await dorme(MIN * 60000);
fase("3. todo mundo nos games"); const ate = Date.now() + (+(process.env.JOGOS || MIN)) * 60000; const fila = P.slice(); const tira = n => fila.splice(0, n);
const G = [["desconectados", 10], ["desconectados", 8], ["maior", 8], ["cartas", 6], ["infiltrado", 5], ["quemsou", 4], ["tabuleiro", 6], ["stop", 4], ["x1", 2], ["x1", 2], ["maior", 2]]; const L = []; for (const [t, n] of G) if (fila.length >= n) L.push(sala(t, tira(n), ate)); if (fila.length >= 3) { L.push(forca(tira(2), "forca", ate)); } if (fila.length >= 2) L.push(forca(tira(2), "memoria", ate));
await Promise.all(L); fase("fim"); fim = true; await dorme(1500);
const q = (l, p) => l.sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))]; const s = [...segs.values()].sort((a, b) => b - a);
console.log("\npedidos", total, "· pico", s[0], "por segundo · média", Math.round(total / s.length), "por segundo"); console.log("\nfunção".padEnd(30), "vezes   metade  95%    pior (ms)");
for (const [n, l] of Object.entries(med).sort((a, b) => b[1].length - a[1].length)) console.log(n.padEnd(29), String(l.length).padEnd(7), String(Math.round(q(l, .5))).padEnd(7), String(Math.round(q(l, .95))).padEnd(6), Math.round(q(l, 1)));
const todos = Object.values(med).flat(); console.log("GERAL".padEnd(29), String(todos.length).padEnd(7), String(Math.round(q(todos, .5))).padEnd(7), String(Math.round(q(todos, .95))).padEnd(6), Math.round(q(todos, 1)));
console.log("\nsalas", JSON.stringify(salas)); console.log("\nrecusas normais", JSON.stringify(regras, null, 1)); console.log("\nFALHAS", JSON.stringify(erros, null, 1)); process.exit(0);
