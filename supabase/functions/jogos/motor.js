// Banco Ágape — motor dos games (roda no servidor; o celular só recebe a "visão" de cada jogador)
import * as D from "./dados.js";

/* ---------------- utilidades ---------------- */
export const norm = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const mist = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const um = (a, rnd) => a[Math.floor(rnd() * a.length)];
const nomeDe = (e, id) => (e.jogadores.find(j => j.id === id) || {}).nome || "?";
const primeiro = n => String(n || "").split(" ")[0];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const FRAC = [1, 0.7, 0.5, 0.35, 0.25, 0.2, 0.2, 0.2, 0.2, 0.2];
class ErroJogo extends Error {}
const erro = m => { throw new ErroJogo(m); };
const ativos = e => e.jogadores.filter(j => !j.saiu);

function terminar(e, ctx, titulo, ranking, extra = {}) {
  e.fase = "fim"; e.prazo = null;
  e.resultado = Object.assign({ titulo, ranking: ranking.map(r => ({ id: r.id, nome: nomeDe(e, r.id), pontos: r.pontos ?? null, info: r.info ?? null, premio: r.premio || 0 })) }, extra);
  for (const r of e.resultado.ranking) if (r.premio > 0) ctx.efeitos.push({ tipo: "premio", conta: r.id, valor: r.premio, desc: `${D_NOMES[e.jogo]}: ${titulo}` });
}
export const D_NOMES = { x1: "X1", desconectados: "Os Desconectados", infiltrado: "Quem é o Infiltrado?", meiapista: "Meia Pista", mimica: "Mímica Bíblica",
  desenha: "Desenha e Adivinha", stop: "Stop Bíblico", quemsou: "Quem Sou Eu?", tabuleiro: "Reconectado — o tabuleiro", sinal: "Sinal Perdido" };
const premioColocacao = (base, pos) => Math.round(base * (FRAC[pos] ?? 0.2));
const fatorTempo = (ms, bom, ruim) => Math.max(0.4, Math.min(1, 1 - (ms - bom) / (ruim - bom) * 0.6));

/* ---------------- quebra-cabeças (Meia Pista e Sinal Perdido) ---------------- */
const ALFA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const cifrar = (w, k) => w.split("").map(c => ALFA[(ALFA.indexOf(c) + k) % 26]).join("");
function gerarPuzzle(tipo, rnd, completo) {
  const w = um(D.PALAVRAS_CIFRA.filter(x => x.length >= 3 && x.length <= 9), rnd);
  if (tipo === "cifra") {
    const k = 1 + Math.floor(rnd() * 4), enc = cifrar(w, k);
    const A = { titulo: "Mensagem cifrada", texto: enc, mono: true }, B = { titulo: "Chave da cifra", texto: `Cada letra foi trocada pela que vem ${k} posição(ões) depois no alfabeto. Para decifrar, volte ${k}.`, alfabeto: true };
    return { tipo, a: A, b: B, completo: { titulo: "Mensagem cifrada", texto: enc, mono: true, extra: B.texto, alfabeto: true }, resp: [w], pede: "Qual é a palavra?" };
  }
  if (tipo === "simbolos") {
    const sims = mist(D.SIMBOLOS, rnd), letras = [...new Set(w.split(""))];
    const extras = mist(ALFA.split("").filter(c => !letras.includes(c)), rnd).slice(0, 5);
    const leg = mist(letras.concat(extras), rnd).map((c, i) => [c, sims[i]]); const m = Object.fromEntries(leg);
    const cod = w.split("").map(c => m[c]).join(" ");
    return { tipo, a: { titulo: "Código em símbolos", texto: cod, grande: true }, b: { titulo: "Legenda dos símbolos", legenda: leg.map(([c, s]) => `${s} = ${c}`) },
      completo: { titulo: "Código em símbolos", texto: cod, grande: true, legenda: leg.map(([c, s]) => `${s} = ${c}`) }, resp: [w], pede: "Qual é a palavra?" };
  }
  if (tipo === "grade") {
    const cel = mist([...Array(25).keys()], rnd).slice(0, w.length); const g = Array.from({ length: 25 }, () => ALFA[Math.floor(rnd() * 26)]);
    w.split("").forEach((c, i) => g[cel[i]] = c);
    const coords = cel.map(i => "ABCDE"[i % 5] + (Math.floor(i / 5) + 1));
    return { tipo, a: { titulo: "Grade de letras", grade: g }, b: { titulo: "Coordenadas (na ordem)", texto: coords.join(" → "), dica: "Coluna (letra) e linha (número)." },
      completo: { titulo: "Grade de letras", grade: g, extra: "Leia as letras nas coordenadas: " + coords.join(" → ") }, resp: [w], pede: "Qual é a palavra?" };
  }
  if (tipo === "cofre") {
    const f = Array.from({ length: 4 }, () => um(D.FATOS_DIGITO, rnd)); const cod = f.map(x => x[0]).join("");
    const linha = (i) => `${i + 1}º dígito: ${f[i][1]}`;
    return { tipo, a: { titulo: "Cofre — suas pistas", lista: [linha(0), linha(2)] }, b: { titulo: "Cofre — suas pistas", lista: [linha(1), linha(3)] },
      completo: { titulo: "Abra o cofre", lista: [0, 1, 2, 3].map(linha) }, resp: [cod], pede: "Senha do cofre (4 números)", numerico: true };
  }
  if (tipo === "personagem") {
    const [nome, d] = um(D.PERSONAGENS, rnd), dd = mist(d, rnd);
    return { tipo, a: { titulo: "Quem sou eu? (suas dicas)", lista: dd.slice(0, 3) }, b: { titulo: "Quem sou eu? (suas dicas)", lista: dd.slice(3, 6) },
      completo: { titulo: "Quem sou eu?", lista: dd.slice(0, 4) }, resp: [nome, nome.split(" ")[0]], pede: "Nome do personagem" };
  }
  if (tipo === "ordenar") {
    const [tit, itens] = um(D.ORDENS, rnd);
    return { tipo, completo: { titulo: "Coloque em ordem: " + tit, ordenar: mist(itens, rnd) }, resp: [itens.join("|")], pede: "Toque na ordem certa" };
  }
  if (tipo === "versiculo") {
    const [p, o, c] = um(D.PERGUNTAS.vers, rnd); const ops = mist(o.map((t, i) => [t, i === c]), rnd);
    return { tipo, completo: { titulo: "Complete o versículo", texto: p, opcoes: ops.map(x => x[0]) }, resp: [ops.find(x => x[1])[0]], pede: "Escolha a palavra" };
  }
  if (tipo === "soma") {
    const a = um(D.FATOS_DIGITO.filter(x => x[0] > 1), rnd), b = um(D.FATOS_DIGITO.filter(x => x[0] > 1 && x !== a), rnd);
    return { tipo, completo: { titulo: "Conta da antena", lista: [`A = ${a[1]}`, `B = ${b[1]}`], extra: "Quanto é A × B?" }, resp: [String(a[0] * b[0])], pede: "Resultado", numerico: true };
  }
  erro("tipo de pista");
}
const conferir = (pz, r) => pz.tipo === "ordenar" ? (Array.isArray(r) ? r.join("|") : String(r)) === pz.resp[0] : pz.resp.some(x => norm(x) === norm(r));
const visPuzzle = (pz, lado) => Object.assign({ tipo: pz.tipo, pede: pz.pede, numerico: !!pz.numerico }, lado === "a" ? pz.a : lado === "b" ? pz.b : pz.completo);

/* ---------------- definição de cada jogo ---------------- */
export const DEF = {};

/* ===== X1 ===== */
DEF.x1 = {
  min: 2, max: 2,
  cfg: () => ({ categorias: Object.keys(D.CATEGORIAS), rodadas: 5, modo: "banco", aposta: {}, pronto: {} }),
  validar(e, c, ctx) {
    const cats = (c.categorias || []).filter(k => D.CATEGORIAS[k]); if (!cats.length) erro("Escolha pelo menos uma categoria.");
    const rod = [5, 10].includes(Number(c.rodadas)) ? Number(c.rodadas) : 5;
    const modo = c.modo === "investimento" && ctx.global.x1_aposta_ligada !== false ? "investimento" : "banco";
    return Object.assign(e.cfg, { categorias: cats, rodadas: rod, modo, pronto: {} });
  },
  acaoEspera(e, id, tipo, d, ctx) {
    if (tipo === "confirmar") { if (e.cfg.modo !== "investimento") return true; if (!(e.cfg.aposta[id] > 0)) erro("Diga primeiro quanto você vai investir."); e.cfg.pronto[id] = true; return true; }
    if (tipo !== "apostar") return false;
    if (e.cfg.modo !== "investimento") erro("Esta partida vale prêmio do banco.");
    const v = Math.floor(Number(d.valor)); const max = ctx.global.x1_max ?? 50;
    if (!(v >= 1)) erro("Escolha quanto você vai investir."); if (v > max) erro(`O máximo por partida é α$ ${max}.`);
    e.cfg.aposta[id] = v; e.cfg.pronto = {}; e.cfg.pronto[id] = true; return true;
  },
  podeIniciar(e) {
    if (e.cfg.modo === "investimento") { for (const j of e.jogadores) if (!(e.cfg.aposta[j.id] > 0)) erro(`Falta ${primeiro(j.nome)} dizer quanto vai investir.`);
      for (const j of e.jogadores) if (!e.cfg.pronto[j.id]) erro(`Falta ${primeiro(j.nome)} confirmar os valores.`); }
  },
  iniciar(e, ctx) {
    if (e.cfg.modo === "investimento") ctx.efeitos.push({ tipo: "x1_reservar", itens: e.jogadores.map(j => ({ conta: j.id, valor: e.cfg.aposta[j.id] })) });
    const qs = ctx.perguntas(e.cfg.categorias, e.cfg.rodadas);
    e.g = { qs, i: 0, pts: Object.fromEntries(e.jogadores.map(j => [j.id, 0])), ...novaRodadaX1(ctx.agora + 3000) };
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g; if (tipo !== "responder") erro("ação");
    if (g.f !== "pergunta" || ctx.agora < g.ini || Number(d.i) !== g.i) return;
    if (g.trava[id]) erro("Você já errou esta. Aguarde a próxima!");
    const q = g.qs[g.i];
    if (Number(d.op) === q.c) {
      const pts = Math.max(50, 100 - Math.floor((ctx.agora - g.ini) / 1000) * 5);
      g.pts[id] += pts; g.quem = id; g.ganhou = pts; g.f = "revelar"; g.ate = ctx.agora + 2600;
    } else { g.trava[id] = Number(d.op); if (ativos(e).every(j => g.trava[j.id] !== undefined)) { g.f = "revelar"; g.quem = null; g.ate = ctx.agora + 2600; } }
  },
  tick(e, ctx) {
    const g = e.g;
    if (g.f === "pergunta" && ctx.agora >= g.fim) { g.f = "revelar"; g.quem = null; g.ate = ctx.agora + 2600; }
    if (g.f === "revelar" && ctx.agora >= g.ate) {
      if (g.i + 1 >= g.qs.length) return fimX1(e, ctx);
      g.i++; Object.assign(g, novaRodadaX1(ctx.agora + 900));
    }
  },
  aoSair(e, id, ctx) { const outro = e.jogadores.find(j => j.id !== id); fimX1(e, ctx, outro && outro.id, primeiro(nomeDe(e, id)) + " saiu da partida"); },
  prazo: (e, ag) => e.g.f === "pergunta" ? (ag < e.g.ini ? e.g.ini : e.g.fim) : e.g.ate,
  visao(e, id, agora) {
    const g = e.g, q = g.qs[g.i];
    return { i: g.i, total: g.qs.length, f: g.f, ini: g.ini, fim: g.fim, pts: g.pts, modo: e.cfg.modo, pote: e.cfg.modo === "investimento" ? Object.values(e.cfg.aposta).reduce((a, b) => a + b, 0) : 0,
      pergunta: { texto: q.p, opcoes: q.o, cat: D.CATEGORIAS[q.cat] || "" },
      minha: g.trava[id] ?? null, correta: g.f === "revelar" ? q.c : null, quem: g.f === "revelar" ? g.quem : null, ganhou: g.ganhou };
  },
};
const novaRodadaX1 = ini => ({ f: "pergunta", ini, fim: ini + 12000, trava: {}, quem: null, ganhou: 0, ate: 0 });
function fimX1(e, ctx, vencedorForcado, motivo) {
  const g = e.g, [a, b] = e.jogadores; let venc = vencedorForcado;
  if (venc === undefined) venc = g.pts[a.id] > g.pts[b.id] ? a.id : g.pts[b.id] > g.pts[a.id] ? b.id : null;
  const inv = e.cfg.modo === "investimento", pote = inv ? Object.values(e.cfg.aposta).reduce((x, y) => x + y, 0) : 0;
  if (inv) ctx.efeitos.push({ tipo: "x1_liquidar", vencedor: venc });
  const base = ctx.global.premio ?? 30;
  const rk = [a, b].map(j => ({ id: j.id, pontos: g.pts[j.id], premio: !inv && venc === j.id ? base : 0, info: inv ? (venc === j.id ? `levou o pote de α$ ${pote}` : venc ? `perdeu α$ ${e.cfg.aposta[j.id]}` : "valor devolvido") : null }))
    .sort((x, y) => y.pontos - x.pontos);
  terminar(e, ctx, venc ? `${primeiro(nomeDe(e, venc))} venceu o X1!` : "Empate! Ninguém perde.", rk, { motivo: motivo || null, pote });
}

/* ===== QUEM É O INFILTRADO ===== */
DEF.infiltrado = {
  min: 4, max: 10, cfg: () => ({}),
  iniciar(e, ctx) {
    const cat = um(Object.keys(D.INFILTRADO), ctx.rnd), palavra = um(D.INFILTRADO[cat], ctx.rnd);
    const inf = um(e.jogadores, ctx.rnd).id, n = e.jogadores.length;
    e.g = { cat, palavra, inf, ordem: mist(e.jogadores.map(j => j.id), ctx.rnd), f: "ver", ate: ctx.agora + 9000, durDicas: Math.max(90, n * 25) * 1000, votos: {}, chute: null, opcoes: mist([palavra].concat(mist(D.INFILTRADO[cat].filter(x => x !== palavra), ctx.rnd).slice(0, 7)), ctx.rnd) };
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g;
    if (tipo === "votar_agora") { if (id !== e.host) erro("Só quem criou a sala pode abrir a votação."); if (g.f === "dicas" || g.f === "ver") { g.f = "votacao"; g.ate = ctx.agora + 40000; } return; }
    if (tipo === "votar") { if (g.f !== "votacao") erro("Ainda não é hora de votar."); if (!e.jogadores.some(j => j.id === d.alvo) || d.alvo === id) erro("Voto inválido.");
      g.votos[id] = d.alvo; if (ativos(e).every(j => g.votos[j.id])) apurarInf(e, ctx); return; }
    if (tipo === "chutar") { if (g.f !== "chute" || id !== g.inf) erro("Não é sua vez."); g.chute = String(d.palavra || ""); fimInf(e, ctx, norm(g.chute) === norm(g.palavra)); return; }
    erro("ação");
  },
  tick(e, ctx) {
    const g = e.g;
    if (g.f === "ver" && ctx.agora >= g.ate) { g.f = "dicas"; g.ate = ctx.agora + g.durDicas; }
    else if (g.f === "dicas" && ctx.agora >= g.ate) { g.f = "votacao"; g.ate = ctx.agora + 40000; }
    else if (g.f === "votacao" && ctx.agora >= g.ate) apurarInf(e, ctx);
    else if (g.f === "chute" && ctx.agora >= g.ate) fimInf(e, ctx, false);
  },
  aoSair(e, id, ctx) { if (id === e.g.inf && e.fase === "jogo") fimInf(e, ctx, false, "O infiltrado saiu da partida."); else if (ativos(e).length < 3) fimInf(e, ctx, true, "Poucos jogadores ficaram."); },
  prazo: e => e.g.ate,
  visao(e, id) {
    const g = e.g, souInf = id === g.inf;
    return { f: g.f, ate: g.ate, cat: g.cat, souInf, palavra: souInf ? null : g.palavra, ordem: g.ordem, jaVotaram: Object.keys(g.votos), meuVoto: g.votos[id] || null,
      apuracao: g.apuracao || null, opcoes: g.f === "chute" && souInf ? g.opcoes : null };
  },
};
function apurarInf(e, ctx) {
  const g = e.g, cont = {}; Object.values(g.votos).forEach(a => cont[a] = (cont[a] || 0) + 1);
  const max = Math.max(0, ...Object.values(cont)), top = Object.keys(cont).filter(k => cont[k] === max);
  const alvo = top.length === 1 ? top[0] : null; g.apuracao = { cont, alvo };
  if (alvo === g.inf) { g.f = "chute"; g.ate = ctx.agora + 25000; } else fimInf(e, ctx, true, alvo ? `${primeiro(nomeDe(e, alvo))} foi o mais votado, mas não era o infiltrado!` : "A votação empatou.");
}
function fimInf(e, ctx, infVenceu, motivo) {
  const g = e.g, base = ctx.global.premio ?? 20;
  const rk = e.jogadores.map(j => ({ id: j.id, info: j.id === g.inf ? "infiltrado" : "grupo", premio: infVenceu ? (j.id === g.inf ? base * 2 : 0) : (j.id === g.inf ? 0 : base) }))
    .sort((a, b) => b.premio - a.premio);
  terminar(e, ctx, infVenceu ? `O infiltrado ${primeiro(nomeDe(e, g.inf))} venceu!` : "O grupo pegou o infiltrado!", rk,
    { motivo: motivo || (g.chute != null ? (infVenceu ? `Ele adivinhou a palavra: ${g.palavra}` : `Ele chutou “${g.chute}”, mas era ${g.palavra}.`) : null), palavra: g.palavra, inf: g.inf });
}

/* ===== QUEM SOU EU ===== */
DEF.quemsou = {
  min: 3, max: 10, cfg: () => ({}),
  iniciar(e, ctx) {
    const ps = mist(D.PERSONAGENS.map(p => p[0]), ctx.rnd);
    const quem = {}, ops = {}; e.jogadores.forEach((j, i) => { quem[j.id] = ps[i]; ops[j.id] = mist([ps[i]].concat(mist(ps.filter(x => x !== ps[i]), ctx.rnd).slice(0, 7)), ctx.rnd); });
    e.g = { quem, ops, acertos: [], trava: {}, erros: {}, ini: ctx.agora + 3000, fim: ctx.agora + 3000 + 6 * 60000 };
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g; if (tipo !== "chutar") erro("ação"); if (ctx.agora < g.ini) return;
    if (g.acertos.some(a => a.id === id)) return;
    if ((g.trava[id] || 0) > ctx.agora) erro("Espere um pouco antes de chutar de novo.");
    if (norm(d.nome) === norm(g.quem[id])) { g.acertos.push({ id, t: ctx.agora - g.ini }); if (g.acertos.length >= ativos(e).length) fimQS(e, ctx); }
    else { g.trava[id] = ctx.agora + 20000; g.erros[id] = (g.erros[id] || 0) + 1; }
  },
  tick(e, ctx) { if (ctx.agora >= e.g.fim) fimQS(e, ctx); },
  aoSair(e, id, ctx) { if (ativos(e).length < 2) fimQS(e, ctx); },
  prazo: e => e.g.fim,
  visao(e, id, agora) {
    const g = e.g, acertou = g.acertos.find(a => a.id === id);
    return { ini: g.ini, fim: g.fim, outros: e.jogadores.filter(j => j.id !== id).map(j => ({ id: j.id, nome: j.nome, personagem: g.quem[j.id], acertou: g.acertos.some(a => a.id === j.id) })),
      opcoes: g.ops[id], acertou: !!acertou, meu: acertou ? g.quem[id] : null, trava: g.trava[id] || 0, erros: g.erros[id] || 0, acertos: g.acertos.map(a => ({ nome: nomeDe(e, a.id), t: a.t })) };
  },
};
function fimQS(e, ctx) {
  const g = e.g, base = ctx.global.premio ?? 20;
  const rk = g.acertos.map((a, i) => ({ id: a.id, pontos: Math.max(10, 100 - i * 20), info: `${Math.round(a.t / 1000)} s · era ${g.quem[a.id]}`, premio: premioColocacao(base, i) }))
    .concat(e.jogadores.filter(j => !g.acertos.some(a => a.id === j.id)).map(j => ({ id: j.id, pontos: 0, info: `não descobriu · era ${g.quem[j.id]}` })));
  terminar(e, ctx, g.acertos.length ? `${primeiro(nomeDe(e, g.acertos[0].id))} descobriu primeiro!` : "Ninguém descobriu a tempo!", rk);
}

/* ===== MEIA PISTA (dupla) ===== */
DEF.meiapista = {
  min: 2, max: 2, cfg: () => ({}),
  iniciar(e, ctx) {
    const tipos = mist(["cifra", "simbolos", "grade", "cofre", "personagem"], ctx.rnd);
    e.g = { pz: tipos.map(t => gerarPuzzle(t, ctx.rnd)), i: 0, ini: ctx.agora + 3000, fim: ctx.agora + 3000 + 15 * 60000, penal: 0, erros: 0, ultimo: null };
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g; if (tipo !== "responder") erro("ação"); if (ctx.agora < g.ini || Number(d.i) !== g.i) return;
    if (conferir(g.pz[g.i], d.resposta)) { g.ultimo = { ok: true, por: id }; g.i++; if (g.i >= g.pz.length) fimMP(e, ctx, true); }
    else { g.penal += 20000; g.erros++; g.ultimo = { ok: false, por: id, txt: String(d.resposta || "").slice(0, 30) }; }
  },
  aoSaidaApp(e) { e.g.penal += 30000; },
  tick(e, ctx) { if (ctx.agora >= e.g.fim) fimMP(e, ctx, false); },
  aoSair(e, id, ctx) { fimMP(e, ctx, false, primeiro(nomeDe(e, id)) + " saiu da dupla."); },
  prazo: e => e.g.fim,
  visao(e, id) {
    const g = e.g, k = e.jogadores.findIndex(j => j.id === id), pz = g.pz[g.i];
    return { i: g.i, total: g.pz.length, ini: g.ini, fim: g.fim, penal: g.penal, erros: g.erros, ultimo: g.ultimo,
      pista: pz ? visPuzzle(pz, (g.i + k) % 2 === 0 ? "a" : "b") : null, parceiro: (e.jogadores.find(j => j.id !== id) || {}).nome };
  },
};
function fimMP(e, ctx, completou, motivo) {
  const g = e.g, t = ctx.agora - g.ini + g.penal, base = ctx.global.premio ?? 30;
  const premio = completou ? Math.round(base * fatorTempo(t, 4 * 60000, 14 * 60000)) : 0;
  terminar(e, ctx, completou ? `Dupla completou em ${fmtT(t)}!` : "A dupla não terminou a tempo.", e.jogadores.map(j => ({ id: j.id, pontos: completou ? Math.round(t / 1000) : null, info: completou ? fmtT(t) + (g.erros ? ` · ${g.erros} erro(s)` : "") : null, premio })), { motivo: motivo || null, tempo: t });
}
const fmtT = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}min ${String(s % 60).padStart(2, "0")}s`; };

/* ===== SINAL PERDIDO (cada um com suas pistas, contra o tempo) ===== */
const HISTORIA = ["O sinal do retiro caiu! Comece pela torre do refeitório.", "A primeira antena respondeu. Siga para a cozinha.", "Um chiado vem dos dormitórios…", "A rádio captou uma mensagem estranha.",
  "Quase lá: a quadra guarda a próxima peça.", "O lago reflete um código.", "O auditório tem a penúltima chave.", "Última etapa: reconecte a antena na fogueira!"];
DEF.sinal = {
  min: 1, max: 10, cfg: () => ({}),
  iniciar(e, ctx) {
    const ini = ctx.agora + 3000; e.g = { ini, fim: ini + 20 * 60000, p: {} };
    for (const j of e.jogadores) {
      const tipos = mist(["cifra", "simbolos", "grade", "cofre", "personagem", "ordenar", "versiculo", "soma"], ctx.rnd);
      const ap = 2 + Math.floor(ctx.rnd() * 4); let rl = 1 + Math.floor(ctx.rnd() * 6); if (rl === ap) rl = ap + 1;
      e.g.p[j.id] = { pz: tipos.map(t => gerarPuzzle(t, ctx.rnd, true)), i: 0, penal: 0, erros: 0, dicas: 0, fimEm: null, desde: ini, apagao: ap, relampago: rl, apagaoAte: 0, bonus: 0, ultimo: null };
    }
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g, p = g.p[id]; if (!p || p.fimEm || ctx.agora < g.ini) return;
    if (tipo === "dica") { if (p.dicaVista === p.i) return; p.dicaVista = p.i; p.penal += 45000; p.dicas++; return; }
    if (tipo !== "responder" || Number(d.i) !== p.i) return;
    const pz = p.pz[p.i];
    if (conferir(pz, d.resposta)) {
      if (p.i === p.relampago && ctx.agora - p.desde <= 30000) { p.penal -= 30000; p.bonus++; }
      p.i++; p.desde = ctx.agora; p.ultimo = { ok: true };
      if (p.i === p.apagao) p.apagaoAte = ctx.agora + 12000;
      if (p.i >= p.pz.length) { p.fimEm = ctx.agora; if (ativos(e).every(j => g.p[j.id].fimEm)) fimSinal(e, ctx); }
    } else { p.penal += 15000; p.erros++; p.ultimo = { ok: false }; }
  },
  aoSaidaApp(e, id) { const p = e.g.p[id]; if (p && !p.fimEm) p.penal += 30000; },
  tick(e, ctx) { if (ctx.agora >= e.g.fim) fimSinal(e, ctx); },
  aoSair(e, id, ctx) { if (ativos(e).every(j => e.g.p[j.id].fimEm)) fimSinal(e, ctx); },
  prazo: e => e.g.fim,
  visao(e, id, agora) {
    const g = e.g, p = g.p[id]; if (!p) return { espectador: true };
    const pz = p.pz[p.i];
    const dica = pz && p.dicaVista === p.i ? dicaDe(pz) : null;
    return { ini: g.ini, fim: g.fim, i: p.i, total: p.pz.length, penal: p.penal, erros: p.erros, fimEm: p.fimEm, historia: HISTORIA[Math.min(p.i, 7)], apagaoAte: p.apagaoAte,
      relampago: p.i === p.relampago ? p.desde + 30000 : null, pista: pz ? visPuzzle(pz, "c") : null, dica, ultimo: p.ultimo,
      corrida: e.jogadores.map(j => ({ nome: j.nome, i: g.p[j.id].i, fim: !!g.p[j.id].fimEm })) };
  },
};
function dicaDe(pz) {
  const r = pz.resp[0];
  if (pz.tipo === "ordenar") return "Começa com: " + r.split("|")[0];
  if (pz.tipo === "cofre" || pz.tipo === "soma") return "O primeiro número é " + r[0];
  return `Tem ${r.length} letras e começa com “${r[0]}”.`;
}
function fimSinal(e, ctx) {
  const g = e.g, base = ctx.global.premio ?? 40;
  const fin = e.jogadores.filter(j => g.p[j.id] && g.p[j.id].fimEm).map(j => ({ j, t: g.p[j.id].fimEm - g.ini + g.p[j.id].penal })).sort((a, b) => a.t - b.t);
  const rk = fin.map((x, i) => ({ id: x.j.id, pontos: Math.round(x.t / 1000), info: fmtT(x.t), premio: Math.round(premioColocacao(base, e.jogadores.length > 1 ? i : 0) * fatorTempo(x.t, 5 * 60000, 18 * 60000)) }))
    .concat(e.jogadores.filter(j => !fin.some(x => x.j.id === j.id)).map(j => ({ id: j.id, info: `parou na etapa ${(g.p[j.id] || { i: 0 }).i + 1}` })));
  terminar(e, ctx, fin.length ? `${primeiro(nomeDe(e, fin[0].j.id))} reconectou a antena primeiro!` : "O tempo acabou!", rk);
}

/* ===== STOP BÍBLICO ===== */
DEF.stop = {
  min: 2, max: 8, cfg: () => ({ rodadas: 3 }),
  iniciar(e, ctx) { e.g = { r: 0, letras: mist(D.STOP_LETRAS, ctx.rnd).slice(0, 3), pts: Object.fromEntries(e.jogadores.map(j => [j.id, 0])), hist: [] }; novaRodadaStop(e, ctx.agora + 3000); },
  acao(e, id, tipo, d, ctx) {
    const g = e.g;
    if (tipo === "enviar" || tipo === "stop") {
      if (g.f !== "escrever" && !(g.f === "parando" && ctx.agora < g.ate)) return;
      if (Array.isArray(d.resps)) g.resps[id] = D.STOP_CATS.map((_, i) => String(d.resps[i] || "").slice(0, 40).trim());
      if (tipo === "stop" && g.f === "escrever") {
        const r = g.resps[id] || []; if (r.filter(x => x).length < D.STOP_CATS.length) erro("Preencha tudo antes de gritar STOP!");
        if (r.some(x => norm(x)[0] !== g.letra)) erro(`Todas as respostas precisam começar com ${g.letra}.`);
        g.f = "parando"; g.parou = id; g.ate = ctx.agora + 3000;
      }
      return;
    }
    if (tipo === "contestar") { if (g.f !== "revisar") return; const k = `${d.alvo}|${d.cat}`; g.cont[k] = g.cont[k] || []; const s = new Set(g.cont[k]); s.has(id) ? s.delete(id) : s.add(id); g.cont[k] = [...s]; return; }
    erro("ação");
  },
  tick(e, ctx) {
    const g = e.g;
    if (g.f === "escrever" && ctx.agora >= g.fim) { g.f = "parando"; g.parou = null; g.ate = ctx.agora + 2500; }
    else if (g.f === "parando" && ctx.agora >= g.ate) { g.f = "revisar"; g.ate = ctx.agora + 25000; }
    else if (g.f === "revisar" && ctx.agora >= g.ate) pontuarStop(e, ctx);
    else if (g.f === "placar" && ctx.agora >= g.ate) { g.r++; if (g.r >= g.letras.length) return fimStop(e, ctx); novaRodadaStop(e, ctx.agora + 1500); }
  },
  aoSair(e, id, ctx) { if (ativos(e).length < 2) fimStop(e, ctx); },
  prazo: e => e.g.f === "escrever" ? e.g.fim : e.g.ate,
  visao(e, id) {
    const g = e.g, mostrar = ["revisar", "placar"].includes(g.f);
    return { r: g.r, total: g.letras.length, letra: g.letra, f: g.f, ini: g.ini, fim: g.fim, ate: g.ate, cats: D.STOP_CATS, parou: g.parou, pts: g.pts,
      minhas: g.resps[id] || null, todas: mostrar ? e.jogadores.map(j => ({ id: j.id, nome: j.nome, resps: g.resps[j.id] || [] })) : null,
      cont: mostrar ? g.cont : null, valid: g.f === "placar" ? g.valid : null, ganhos: g.f === "placar" ? g.ganhos : null };
  },
};
function novaRodadaStop(e, ini) { const g = e.g; Object.assign(g, { letra: g.letras[g.r], f: "escrever", ini, fim: ini + 90000, ate: 0, resps: {}, cont: {}, parou: null, valid: null, ganhos: null }); }
function pontuarStop(e, ctx) {
  const g = e.g, ids = e.jogadores.map(j => j.id), livros = new Set(D.LIVROS.map(norm)), valid = {}, ganhos = {};
  ids.forEach(id => { valid[id] = D.STOP_CATS.map((cat, c) => {
    const r = (g.resps[id] || [])[c] || ""; if (!r || norm(r)[0] !== g.letra) return false;
    if (cat === "Livro da Bíblia" && !livros.has(norm(r)) && ![...livros].some(l => l.replace(/^\d /, "") === norm(r))) return false;
    const contra = (g.cont[`${id}|${c}`] || []).filter(x => x !== id).length; return !(contra >= 1 && contra >= Math.ceil((ids.length - 1) / 2));
  }); });
  ids.forEach(id => { let s = 0; D.STOP_CATS.forEach((_, c) => { if (!valid[id][c]) return; const r = norm(g.resps[id][c]);
    const rep = ids.some(o => o !== id && valid[o][c] && norm(g.resps[o][c]) === r); s += rep ? 5 : 10; });
    if (g.parou === id) s += 5; ganhos[id] = s; g.pts[id] += s; });
  Object.assign(g, { valid, ganhos, f: "placar", ate: ctx.agora + 7000 });
}
function fimStop(e, ctx) {
  const g = e.g, base = ctx.global.premio ?? 20;
  const rk = e.jogadores.map(j => ({ id: j.id, pontos: g.pts[j.id] })).sort((a, b) => b.pontos - a.pontos).map((r, i) => Object.assign(r, { premio: r.pontos > 0 ? premioColocacao(base, i) : 0 }));
  terminar(e, ctx, `${primeiro(nomeDe(e, rk[0].id))} venceu o Stop!`, rk);
}

/* ===== MÍMICA BÍBLICA (equipes) ===== */
DEF.mimica = {
  min: 4, max: 16, cfg: () => ({ voltas: 3 }),
  iniciar(e, ctx) {
    const ids = mist(e.jogadores.map(j => j.id), ctx.rnd); const eq = { A: [], B: [] }; ids.forEach((id, i) => eq[i % 2 ? "B" : "A"].push(id));
    e.g = { eq, pts: { A: 0, B: 0 }, turno: 0, total: e.cfg.voltas * 2, rot: { A: 0, B: 0 }, palavras: mist(D.MIMICA, ctx.rnd), k: 0, acertadas: [] };
    novoTurnoMim(e, ctx.agora);
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g; if (g.f !== "mimica" || id !== g.ator) erro("Só quem está fazendo a mímica marca.");
    if (tipo === "acertou") { g.pts[g.vez]++; g.acertadas.push(g.palavra); proxPalavra(g); return; }
    if (tipo === "pular") { if (g.pulos >= 3) erro("Acabaram os pulos deste turno."); g.pulos++; proxPalavra(g); return; }
    erro("ação");
  },
  tick(e, ctx) {
    const g = e.g;
    if (g.f === "preparar" && ctx.agora >= g.ate) { g.f = "mimica"; g.ate = ctx.agora + 60000; }
    else if (g.f === "mimica" && ctx.agora >= g.ate) { g.f = "fimturno"; g.ate = ctx.agora + 5000; }
    else if (g.f === "fimturno" && ctx.agora >= g.ate) { g.turno++; if (g.turno >= g.total) return fimMim(e, ctx); novoTurnoMim(e, ctx.agora); }
  },
  aoSair(e, id, ctx) { const g = e.g; ["A", "B"].forEach(k => g.eq[k] = g.eq[k].filter(x => x !== id)); if (!g.eq.A.length || !g.eq.B.length) return fimMim(e, ctx); if (g.ator === id) { g.f = "fimturno"; g.ate = ctx.agora + 2000; } },
  prazo: e => e.g.ate,
  visao(e, id) {
    const g = e.g, minha = g.eq.A.includes(id) ? "A" : "B", ver = g.f === "mimica" && (id === g.ator || minha !== g.vez);
    return { f: g.f, ate: g.ate, vez: g.vez, ator: g.ator, eq: g.eq, minha, pts: g.pts, turno: g.turno, total: g.total, palavra: ver ? g.palavra : null, pulos: g.pulos, acertadas: g.f === "fimturno" ? g.acertadasTurno : null };
  },
};
function proxPalavra(g) { g.k = (g.k + 1) % g.palavras.length; g.palavra = g.palavras[g.k]; }
function novoTurnoMim(e, agora) {
  const g = e.g, vez = g.turno % 2 ? "B" : "A", lista = g.eq[vez]; g.vez = vez; g.ator = lista[g.rot[vez] % lista.length]; g.rot[vez]++;
  g.f = "preparar"; g.ate = agora + 6000; g.pulos = 0; proxPalavra(g); g.acertadasTurno = g.acertadas = [];
}
function fimMim(e, ctx) {
  const g = e.g, base = ctx.global.premio ?? 20, v = g.pts.A > g.pts.B ? "A" : g.pts.B > g.pts.A ? "B" : null, nomeEq = { A: "Equipe Mostarda", B: "Equipe Café" };
  const rk = e.jogadores.map(j => { const k = g.eq.A.includes(j.id) ? "A" : "B"; return { id: j.id, pontos: g.pts[k], info: nomeEq[k], premio: v === k ? base : !v ? Math.round(base / 2) : 0 }; }).sort((a, b) => b.pontos - a.pontos);
  terminar(e, ctx, v ? `${nomeEq[v]} venceu a mímica!` : "Empate na mímica!", rk, { pts: g.pts });
}

/* ===== DESENHA E ADIVINHA ===== */
DEF.desenha = {
  min: 3, max: 8, cfg: () => ({}),
  iniciar(e, ctx) {
    e.g = { ordem: mist(e.jogadores.map(j => j.id), ctx.rnd), t: -1, pts: Object.fromEntries(e.jogadores.map(j => [j.id, 0])), palavras: mist(D.DESENHO, ctx.rnd), k: 0, feed: [] };
    novoTurnoDes(e, ctx);
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g;
    if (tipo === "escolher") { if (g.f !== "escolher" || id !== g.des) erro("Não é sua vez."); const w = g.opcoes[Number(d.k)]; if (!w) erro("Escolha uma palavra."); comecarDesenho(e, ctx, w); return; }
    if (tipo === "chute") {
      if (g.f !== "desenhar" || id === g.des || g.acertou[id]) return;
      const txt = String(d.texto || "").slice(0, 40).trim(); if (!txt) return;
      if (norm(txt) === norm(g.palavra)) {
        const pts = Math.max(40, 100 - Math.floor((ctx.agora - g.ini) / 1000)); g.acertou[id] = pts; g.pts[id] += pts; g.pts[g.des] += 20;
        g.feed.push({ nome: primeiro(nomeDe(e, id)), ok: true }); if (ativos(e).filter(j => j.id !== g.des).every(j => g.acertou[j.id])) { g.f = "mostrar"; g.ate = ctx.agora + 4000; }
      } else g.feed.push({ nome: primeiro(nomeDe(e, id)), txt, quase: perto(norm(txt), norm(g.palavra)) });
      g.feed = g.feed.slice(-30); return;
    }
    erro("ação");
  },
  tick(e, ctx) {
    const g = e.g;
    if (g.f === "escolher" && ctx.agora >= g.ate) comecarDesenho(e, ctx, g.opcoes[0]);
    else if (g.f === "desenhar" && ctx.agora >= g.ate) { g.f = "mostrar"; g.ate = ctx.agora + 4000; }
    else if (g.f === "mostrar" && ctx.agora >= g.ate) novoTurnoDes(e, ctx);
  },
  aoSair(e, id, ctx) { if (ativos(e).length < 2) return fimDes(e, ctx); if (e.g.des === id && e.g.f !== "mostrar") { e.g.f = "mostrar"; e.g.ate = ctx.agora + 2000; } },
  prazo: e => e.g.ate,
  meta: e => ({ desenhista: e.g.des, turno: e.g.t }),
  visao(e, id, agora) {
    const g = e.g, souDes = id === g.des, mostra = souDes || g.f === "mostrar" || g.acertou[id];
    let mask = null;
    if (g.palavra && !mostra) { const frac = (agora - g.ini) / 75000, rev = frac > 0.75 ? 2 : frac > 0.5 ? 1 : 0;
      mask = g.palavra.split("").map((c, i) => c === " " ? " " : (g.revela.slice(0, rev).includes(i) ? c : "_")).join(""); }
    return { f: g.f, ate: g.ate, ini: g.ini, t: g.t, total: g.ordem.length, des: g.des, souDes, opcoes: souDes && g.f === "escolher" ? g.opcoes : null,
      palavra: mostra ? g.palavra : null, mask, feed: g.feed, pts: g.pts, acertou: !!g.acertou[id], acertaram: Object.keys(g.acertou).length };
  },
};
const perto = (a, b) => a.length > 3 && b.length > 3 && (b.startsWith(a.slice(0, Math.max(3, b.length - 2))) || a.startsWith(b.slice(0, Math.max(3, a.length - 2))));
function novoTurnoDes(e, ctx) {
  const g = e.g; let t = g.t + 1; while (t < g.ordem.length && e.jogadores.find(j => j.id === g.ordem[t]).saiu) t++;
  if (t >= g.ordem.length) return fimDes(e, ctx);
  g.t = t; g.des = g.ordem[t]; g.opcoes = [0, 1, 2].map(i => g.palavras[(g.k + i) % g.palavras.length]); g.k += 3;
  Object.assign(g, { f: "escolher", ate: ctx.agora + 12000, palavra: null, acertou: {}, ini: 0 }); g.feed.push({ sis: `Vez de ${primeiro(nomeDe(e, g.des))} desenhar` });
}
function comecarDesenho(e, ctx, w) { const g = e.g; g.palavra = w; g.f = "desenhar"; g.ini = ctx.agora; g.ate = ctx.agora + 75000; g.revela = mist([...w].map((c, i) => c === " " ? -1 : i).filter(i => i >= 0), ctx.rnd).slice(0, 2); }
function fimDes(e, ctx) {
  const g = e.g, base = ctx.global.premio ?? 20;
  const rk = e.jogadores.map(j => ({ id: j.id, pontos: g.pts[j.id] })).sort((a, b) => b.pontos - a.pontos).map((r, i) => Object.assign(r, { premio: r.pontos > 0 ? premioColocacao(base, i) : 0 }));
  terminar(e, ctx, `${primeiro(nomeDe(e, rk[0].id))} foi o melhor da rodada!`, rk);
}

/* ===== RECONECTADO — O TABULEIRO ===== */
export const CASAS = (() => {
  const c = [{ t: "fogueira", n: "Fogueira" }];
  const seq = ["deus", "bencao", "familia", "semsinal", "agape", "amigos", "trilha", "proposito", "bencao", "troca", "deus", "agape", "semsinal", "familia", "bencao", "amigos", "agape", "trilha", "proposito", "bencao", "troca", "semsinal", "agape"];
  const nomes = { deus: "Auditório", familia: "Refeitório", amigos: "Quadra", proposito: "Lago", bencao: "Bênção", semsinal: "Sem sinal", agape: "Ágape", trilha: "Trilha", troca: "Troca" };
  seq.forEach(t => c.push({ t, n: nomes[t] })); return c;
})();
export const CONEXOES = { deus: "Deus", familia: "Família", amigos: "Amigos", proposito: "Propósito" };
DEF.tabuleiro = {
  min: 2, max: 8, cfg: () => ({}),
  iniciar(e, ctx) {
    const ordem = mist(e.jogadores.map(j => j.id), ctx.rnd);
    e.g = { ordem, vez: 0, pos: Object.fromEntries(ordem.map(id => [id, 0])), con: Object.fromEntries(ordem.map(id => [id, []])), semSinal: {}, agape: Object.fromEntries(ordem.map(id => [id, 0])),
      log: [{ txt: "A partida começou! Junte as 4 conexões e volte para a Fogueira." }], fimJogo: ctx.agora + 25 * 60000 };
    novaVezTab(e, ctx, true);
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g;
    if (tipo === "orar") { const alvo = d.alvo; if (!g.semSinal[alvo] || alvo === id) erro("Ninguém para orar agora."); delete g.semSinal[alvo]; g.agape[id]++; logT(g, `🙏 ${primeiro(nomeDe(e, id))} orou por ${primeiro(nomeDe(e, alvo))}: ele não perde a vez!`); return; }
    if (id !== g.jog) erro("Não é a sua vez.");
    if (tipo === "rolar") { if (g.f !== "rolar") return; rolarTab(e, ctx); return; }
    if (tipo === "responder") { if (g.f !== "pergunta") return; responderTab(e, ctx, Number(d.op)); return; }
    if (tipo === "escolher") { if (g.f !== "escolher") return; escolherTab(e, ctx, d.alvo); return; }
    erro("ação");
  },
  tick(e, ctx) {
    const g = e.g;
    if (ctx.agora >= g.fimJogo) return fimTabTempo(e, ctx);
    if (ctx.agora < g.ate) return;
    if (g.f === "rolar") rolarTab(e, ctx);
    else if (g.f === "pergunta") responderTab(e, ctx, -1);
    else if (g.f === "escolher") escolherTab(e, ctx, um(g.alvos, ctx.rnd));
    else if (g.f === "mostrar") passarVez(e, ctx);
  },
  aoSair(e, id, ctx) { const g = e.g; if (ativos(e).length < 2) return fimTabTempo(e, ctx); if (g.jog === id) passarVez(e, ctx); },
  prazo: e => Math.min(e.g.ate, e.g.fimJogo),
  visao(e, id) {
    const g = e.g;
    return { casas: CASAS, ordem: g.ordem, jog: g.jog, f: g.f, ate: g.ate, pos: g.pos, con: g.con, semSinal: Object.keys(g.semSinal), dado: g.dado, log: g.log.slice(-8), fimJogo: g.fimJogo,
      pergunta: g.f === "pergunta" ? { texto: g.q.p, opcoes: g.q.o, con: CONEXOES[g.qCon] } : null, resp: g.resp ?? null, alvos: g.f === "escolher" && id === g.jog ? g.alvos : null, escolhaTipo: g.escolhaTipo || null };
  },
};
const logT = (g, txt) => { g.log.push({ txt }); g.log = g.log.slice(-30); };
function novaVezTab(e, ctx, primeiraVez) {
  const g = e.g; if (!primeiraVez) g.vez = (g.vez + 1) % g.ordem.length;
  for (let k = 0; k < g.ordem.length; k++) {
    const id = g.ordem[g.vez]; const j = e.jogadores.find(x => x.id === id);
    if (j.saiu) { g.vez = (g.vez + 1) % g.ordem.length; continue; }
    if (g.semSinal[id]) { delete g.semSinal[id]; logT(g, `📵 ${primeiro(j.nome)} está sem sinal e perdeu a vez.`); g.vez = (g.vez + 1) % g.ordem.length; continue; }
    break;
  }
  g.jog = g.ordem[g.vez]; g.f = "rolar"; g.ate = ctx.agora + 25000; g.dado = null; g.resp = null; g.escolhaTipo = null;
}
function mover(e, ctx, id, passos) {
  const g = e.g, de = g.pos[id], para = (de + passos) % CASAS.length;
  g.pos[id] = para;
  if (de + passos >= CASAS.length && g.con[id].length >= 4) { logT(g, `🔥 ${primeiro(nomeDe(e, id))} voltou à Fogueira com as 4 conexões!`); fimTab(e, ctx, id); return true; }
  return false;
}
function rolarTab(e, ctx) {
  const g = e.g, id = g.jog, n = 1 + Math.floor(ctx.rnd() * 6); g.dado = n;
  logT(g, `🎲 ${primeiro(nomeDe(e, id))} tirou ${n}.`);
  if (mover(e, ctx, id, n)) return;
  resolverCasa(e, ctx, id);
}
function resolverCasa(e, ctx, id) {
  const g = e.g, c = CASAS[g.pos[id]], nome = primeiro(nomeDe(e, id));
  if (CONEXOES[c.t]) {
    if (g.con[id].includes(c.t)) { logT(g, `${nome} já tem a conexão ${CONEXOES[c.t]}.`); return mostrarTab(e, ctx); }
    g.q = ctx.perguntas(Object.keys(D.CATEGORIAS).filter(k => k !== "geral"), 1)[0]; g.qCon = c.t; g.f = "pergunta"; g.ate = ctx.agora + 20000; return;
  }
  if (c.t === "bencao") {
    const r = ctx.rnd(), falta = Object.keys(CONEXOES).filter(k => !g.con[id].includes(k));
    if (r < 0.25 && falta.length) { const k = um(falta, ctx.rnd); g.con[id].push(k); logT(g, `✨ Bênção! ${nome} ganhou a conexão ${CONEXOES[k]}.`); return mostrarTab(e, ctx); }
    if (r < 0.6) { logT(g, `✨ Bênção! ${nome} avança 3 casas.`); if (mover(e, ctx, id, 3)) return; return mostrarTab(e, ctx); }
    logT(g, `✨ Bênção! ${nome} joga de novo.`); g.f = "rolar"; g.ate = ctx.agora + 25000; return;
  }
  if (c.t === "semsinal") { g.semSinal[id] = true; logT(g, `📵 ${nome} ficou sem sinal: perde a próxima vez (alguém pode orar por ele!).`); return mostrarTab(e, ctx); }
  if (c.t === "trilha") { logT(g, `🥾 ${nome} achou um atalho na trilha: +3 casas.`); if (mover(e, ctx, id, 3)) return; return mostrarTab(e, ctx); }
  if (c.t === "agape" || c.t === "troca") {
    g.alvos = ativos(e).map(j => j.id).filter(x => x !== id); if (!g.alvos.length) return mostrarTab(e, ctx);
    g.escolhaTipo = c.t; g.f = "escolher"; g.ate = ctx.agora + 20000; return;
  }
  mostrarTab(e, ctx);
}
function responderTab(e, ctx, op) {
  const g = e.g, id = g.jog, ok = op === g.q.c; g.resp = { op, correta: g.q.c, ok };
  if (ok) { g.con[id].push(g.qCon); logT(g, `✅ ${primeiro(nomeDe(e, id))} acertou e ganhou a conexão ${CONEXOES[g.qCon]}!`); }
  else logT(g, `❌ ${primeiro(nomeDe(e, id))} errou a pergunta. Fica para a próxima!`);
  mostrarTab(e, ctx, 3500);
}
function escolherTab(e, ctx, alvo) {
  const g = e.g, id = g.jog; if (!g.alvos.includes(alvo)) erro("Escolha alguém da partida.");
  if (g.escolhaTipo === "agape") { g.agape[id]++; logT(g, `💛 Ágape! ${primeiro(nomeDe(e, id))} abençoou ${primeiro(nomeDe(e, alvo))}: +2 casas para ele.`); if (mover(e, ctx, alvo, 2)) return; }
  else { const t = g.pos[id]; g.pos[id] = g.pos[alvo]; g.pos[alvo] = t; logT(g, `🔄 ${primeiro(nomeDe(e, id))} trocou de lugar com ${primeiro(nomeDe(e, alvo))}.`); }
  g.escolhaTipo = null; mostrarTab(e, ctx);
}
function mostrarTab(e, ctx, ms = 1800) { const g = e.g; g.f = "mostrar"; g.ate = ctx.agora + ms; }
function passarVez(e, ctx) { novaVezTab(e, ctx, false); }
function fimTab(e, ctx, venc) {
  const g = e.g, base = ctx.global.premio ?? 150;
  const rk = e.jogadores.map(j => ({ id: j.id, pontos: g.con[j.id].length, info: `${g.con[j.id].length}/4 conexões · ${g.agape[j.id]} ágape`, premio: j.id === venc ? base : 0 }))
    .sort((a, b) => (b.id === venc) - (a.id === venc) || b.pontos - a.pontos);
  terminar(e, ctx, `${primeiro(nomeDe(e, venc))} se reconectou e venceu!`, rk);
}
function fimTabTempo(e, ctx) {
  const g = e.g; const best = ativos(e).map(j => j.id).sort((a, b) => g.con[b].length - g.con[a].length || g.pos[b] - g.pos[a] || g.agape[b] - g.agape[a])[0];
  if (best) fimTab(e, ctx, best); else terminar(e, ctx, "Partida encerrada.", []);
}

/* ===== OS DESCONECTADOS ===== */
const M = D.MAPA;
DEF.desconectados = {
  min: 4, max: 10, cfg: () => ({ discussao: 60 }),
  iniciar(e, ctx) {
    const ids = mist(e.jogadores.map(j => j.id), ctx.rnd), nImp = ids.length >= 8 ? 2 : 1;
    const papel = {}, tarefas = {}, cores = ["#E63946", "#F4A261", "#2A9D8F", "#457B9D", "#9B5DE5", "#F15BB5", "#00BBF9", "#8AC926", "#FFCA3A", "#6D4C41"];
    ids.forEach((id, i) => { papel[id] = i < nImp ? "imp" : "rec"; tarefas[id] = mist(M.tarefas.map(t => t.id), ctx.rnd).slice(0, 5); });
    const cor = {}; e.jogadores.forEach((j, i) => cor[j.id] = cores[i % cores.length]);
    e.g = { papel, tarefas, feitas: Object.fromEntries(ids.map(id => [id, []])), vivo: Object.fromEntries(ids.map(id => [id, true])), cor,
      cdMatar: Object.fromEntries(ids.map(id => [id, ctx.agora + 20000])), corpos: [], f: "jogando", ini: ctx.agora, fimJogo: ctx.agora + 15 * 60000,
      botao: {}, sab: null, cdSab: ctx.agora + 30000, reuniao: null, nReuniao: 0, eventos: [] };
  },
  acao(e, id, tipo, d, ctx) {
    const g = e.g, P = ctx.posicoes || {}, eu = P[id], vivo = g.vivo[id];
    if (tipo === "votar") {
      if (g.f !== "votacao" || !vivo) erro("Você não pode votar agora."); if (g.reuniao.votos[id] !== undefined) return;
      if (d.alvo !== "pular" && !g.vivo[d.alvo]) erro("Voto inválido."); g.reuniao.votos[id] = d.alvo;
      if (vivos(e).every(x => g.reuniao.votos[x] !== undefined)) apurarDes(e, ctx); return;
    }
    if (g.f !== "jogando") erro("Espere a reunião acabar.");
    if (tipo === "tarefa") {
      if (g.papel[id] !== "rec") erro("Você só está fingindo fazer tarefas. 😉");
      const t = M.tarefas.find(x => x.id === d.id); if (!t || !g.tarefas[id].includes(t.id) || g.feitas[id].includes(t.id)) return;
      if (!eu || dist(eu, t) > 110) erro("Chegue mais perto da tarefa.");
      g.feitas[id].push(t.id); checarDes(e, ctx); return;
    }
    if (!vivo) erro("Fantasmas só podem fazer tarefas.");
    if (tipo === "desconectar") {
      if (g.papel[id] !== "imp") erro("ação");
      if (ctx.agora < g.cdMatar[id]) erro("Ainda recarregando.");
      const alvo = d.alvo; if (!g.vivo[alvo] || g.papel[alvo] === "imp") erro("Alvo inválido.");
      if (!eu || !P[alvo] || dist(eu, P[alvo]) > 120) erro("Chegue mais perto.");
      g.vivo[alvo] = false; g.corpos.push({ id: alvo, x: P[alvo].x, y: P[alvo].y }); g.cdMatar[id] = ctx.agora + 25000; checarDes(e, ctx); return;
    }
    if (tipo === "reportar") {
      const c = g.corpos.find(x => x.id === d.corpo); if (!c || !eu || dist(eu, c) > 170) erro("Chegue mais perto.");
      return abrirReuniao(e, ctx, id, c.id);
    }
    if (tipo === "emergencia") {
      if (g.botao[id]) erro("Você já usou seu botão de emergência."); if (ctx.agora < g.ini + 20000) erro("O botão ainda está esquentando.");
      if (g.sab && g.sab.tipo === "radio") erro("Conserte a rádio primeiro!");
      if (!eu || dist(eu, M.botao) > 150) erro("Vá até a Fogueira para apertar o botão."); g.botao[id] = true; return abrirReuniao(e, ctx, id, null);
    }
    if (tipo === "sabotar") {
      if (g.papel[id] !== "imp") erro("ação"); if (g.sab) erro("Já tem uma sabotagem acontecendo."); if (ctx.agora < g.cdSab) erro("Sabotagem recarregando.");
      if (d.tipo === "apagao") g.sab = { tipo: "apagao", ate: ctx.agora + 30000, fix: {} };
      else if (d.tipo === "radio") g.sab = { tipo: "radio", ate: ctx.agora + 45000, fix: {} };
      else erro("Sabotagem inválida.");
      g.cdSab = ctx.agora + 50000; return;
    }
    if (tipo === "consertar") {
      if (!g.sab) return; const k = Number(d.k), c = M.consertos[k]; if (!c || !eu || dist(eu, c) > 110) erro("Chegue mais perto do painel.");
      g.sab.fix[k] = ctx.agora;
      if (g.sab.tipo === "apagao" || (g.sab.fix[0] && g.sab.fix[1] && Math.abs(g.sab.fix[0] - g.sab.fix[1]) <= 8000)) { g.eventos.push({ txt: g.sab.tipo === "radio" ? "📻 A rádio voltou ao ar!" : "💡 A luz voltou!" }); g.sab = null; g.cdSab = Math.max(g.cdSab, ctx.agora + 30000); }
      return;
    }
    erro("ação");
  },
  tick(e, ctx) {
    const g = e.g;
    if (g.f === "jogando") {
      if (ctx.agora >= g.fimJogo) return fimDes2(e, ctx, "imp", "O tempo acabou e o sinal não voltou!");
      if (g.sab && ctx.agora >= g.sab.ate) { if (g.sab.tipo === "radio") return fimDes2(e, ctx, "imp", "A rádio ficou fora do ar: o retiro perdeu o sinal!"); g.sab = null; }
    } else if (g.f === "discussao" && ctx.agora >= g.reuniao.ate) { g.f = "votacao"; g.reuniao.ate = ctx.agora + 30000; }
    else if (g.f === "votacao" && ctx.agora >= g.reuniao.ate) apurarDes(e, ctx);
    else if (g.f === "ejecao" && ctx.agora >= g.reuniao.ate) { if (checarDes(e, ctx)) return; g.f = "jogando"; g.reuniao = null; for (const id in g.cdMatar) g.cdMatar[id] = ctx.agora + 20000; }
  },
  aoSair(e, id, ctx) { e.g.vivo[id] = false; checarDes(e, ctx); },
  prazo: e => { const g = e.g; return g.reuniao ? g.reuniao.ate : Math.min(g.fimJogo, g.sab ? g.sab.ate : Infinity); },
  visao(e, id, agora) {
    const g = e.g, imp = g.papel[id] === "imp";
    const totalT = Object.keys(g.papel).filter(x => g.papel[x] === "rec").reduce((s, x) => s + g.tarefas[x].length, 0);
    const feitasT = Object.keys(g.papel).filter(x => g.papel[x] === "rec").reduce((s, x) => s + g.feitas[x].length, 0);
    const r = g.reuniao;
    return { f: g.f, papel: g.papel[id], vivo: g.vivo[id], cor: g.cor, vivos: g.vivo, parceiros: imp ? Object.keys(g.papel).filter(x => g.papel[x] === "imp" && x !== id) : [],
      tarefas: g.tarefas[id].map(t => ({ id: t, feita: g.feitas[id].includes(t) })), progresso: totalT ? feitasT / totalT : 0, corpos: g.corpos,
      cdMatar: imp ? g.cdMatar[id] : null, cdSab: imp ? g.cdSab : null, sab: g.sab ? { tipo: g.sab.tipo, ate: g.sab.ate, fix: Object.keys(g.sab.fix) } : null, botaoUsado: !!g.botao[id],
      reuniao: r ? { n: g.nReuniao, chamou: r.chamou, corpo: r.corpo, ate: r.ate, votaram: Object.keys(r.votos), meuVoto: r.votos[id] ?? null,
        votos: g.f === "ejecao" ? r.votos : null, ejetado: g.f === "ejecao" ? r.ejetado : undefined, eraImp: g.f === "ejecao" && r.ejetado ? g.papel[r.ejetado] === "imp" : null } : null,
      nReuniao: g.nReuniao, eventos: g.eventos.slice(-3), fimJogo: g.fimJogo };
  },
};
const vivos = e => e.jogadores.filter(j => !j.saiu && e.g.vivo[j.id]).map(j => j.id);
function abrirReuniao(e, ctx, quem, corpo) {
  const g = e.g; g.nReuniao++; g.f = "discussao"; g.sab = g.sab && g.sab.tipo === "apagao" ? null : g.sab;
  g.reuniao = { chamou: quem, corpo, ate: ctx.agora + (e.cfg.discussao || 60) * 1000, votos: {} };
}
function apurarDes(e, ctx) {
  const g = e.g, r = g.reuniao, cont = {}; Object.values(r.votos).forEach(a => cont[a] = (cont[a] || 0) + 1);
  const max = Math.max(0, ...Object.values(cont)), top = Object.keys(cont).filter(k => cont[k] === max);
  r.ejetado = top.length === 1 && top[0] !== "pular" ? top[0] : null;
  if (r.ejetado) g.vivo[r.ejetado] = false;
  g.corpos = []; g.f = "ejecao"; r.ate = ctx.agora + 7000;
}
function checarDes(e, ctx) {
  const g = e.g, v = vivos(e), imps = v.filter(id => g.papel[id] === "imp").length, recs = v.length - imps;
  const recIds = Object.keys(g.papel).filter(x => g.papel[x] === "rec");
  const total = recIds.reduce((s, x) => s + g.tarefas[x].length, 0), feitas = recIds.reduce((s, x) => s + g.feitas[x].length, 0);
  if (total && feitas >= total) { fimDes2(e, ctx, "rec", "Todas as tarefas foram feitas: o sinal voltou!"); return true; }
  if (imps === 0) { fimDes2(e, ctx, "rec", "Todos os Desconectados foram descobertos!"); return true; }
  if (g.f !== "discussao" && g.f !== "votacao" && imps >= recs) { fimDes2(e, ctx, "imp", "Os Desconectados dominaram o retiro!"); return true; }
  return false;
}
function fimDes2(e, ctx, lado, motivo) {
  const g = e.g, base = ctx.global.premio ?? 50;
  const rk = e.jogadores.map(j => ({ id: j.id, info: g.papel[j.id] === "imp" ? "Desconectado" : "Reconectado", premio: g.papel[j.id] === lado ? base : 0 })).sort((a, b) => b.premio - a.premio);
  terminar(e, ctx, lado === "rec" ? "Os Reconectados venceram!" : "Os Desconectados venceram!", rk, { motivo, papeis: g.papel, lado });
}

/* ---------------- ciclo de vida da partida ---------------- */
export function novaPartida(jogo, criador, agora) {
  const d = DEF[jogo]; if (!d) erro("Jogo desconhecido.");
  return { jogo, fase: "espera", host: criador.id, jogadores: [{ id: criador.id, nome: criador.nome, grupo: criador.grupo || null, saidas: 0, saiu: false }], cfg: d.cfg(), criado: agora, g: null, resultado: null, prazo: null };
}
/** a: { tipo, conta:{id,nome,grupo}, dados } · ctx: { agora, rnd, perguntas, posicoes, global } → { efeitos } */
export function processar(e, a, ctx) {
  ctx.efeitos = []; const d = DEF[e.jogo], id = a.conta.id, dados = a.dados || {};
  try {
    if (e.fase === "jogo" && d.tick) d.tick(e, ctx);
    const j = e.jogadores.find(x => x.id === id);
    switch (a.tipo) {
      case "tick": break;
      case "entrar":
        if (j && !j.saiu) break;
        if (e.fase !== "espera") erro("Essa partida já começou.");
        if (e.jogadores.length >= d.max) erro("A sala está cheia.");
        e.jogadores.push({ id, nome: a.conta.nome, grupo: a.conta.grupo || null, saidas: 0, saiu: false }); break;
      case "sair":
        if (!j) break;
        if (e.fase === "espera") { e.jogadores = e.jogadores.filter(x => x.id !== id); if (e.cfg.aposta) { delete e.cfg.aposta[id]; e.cfg.pronto = {}; }
          if (!e.jogadores.length) { e.fase = "fim"; e.resultado = { titulo: "Sala fechada.", ranking: [], cancelada: true }; }
          else if (e.host === id) e.host = e.jogadores[0].id; }
        else if (e.fase === "jogo" && !j.saiu) { j.saiu = true; d.aoSair && d.aoSair(e, id, ctx); }
        break;
      case "config":
        if (e.fase !== "espera") erro("A partida já começou."); if (id !== e.host) erro("Só quem criou a sala muda as regras.");
        if (d.validar) d.validar(e, dados, ctx); else Object.assign(e.cfg, dados); break;
      case "iniciar":
        if (e.fase !== "espera") break; if (id !== e.host) erro("Só quem criou a sala pode começar.");
        if (e.jogadores.length < d.min) erro(`Precisa de pelo menos ${d.min} jogador${d.min > 1 ? "es" : ""}.`);
        if (d.podeIniciar) d.podeIniciar(e, ctx);
        d.iniciar(e, ctx); e.fase = "jogo"; e.inicio = ctx.agora; break;
      case "saiu_app":
        if (e.fase === "jogo" && j) { j.saidas++; d.aoSaidaApp && d.aoSaidaApp(e, id, ctx); } break;
      default:
        if (!j || j.saiu) erro("Você não está nesta partida.");
        if (e.fase === "espera") { if (!(d.acaoEspera && d.acaoEspera(e, id, a.tipo, dados, ctx))) erro("A partida ainda não começou."); break; }
        if (e.fase !== "jogo") erro("A partida já terminou.");
        d.acao(e, id, a.tipo, dados, ctx);
    }
    if (e.fase === "jogo" && d.tick) d.tick(e, ctx);
    e.prazo = e.fase === "jogo" && d.prazo ? d.prazo(e, ctx.agora) : null;
    e.meta = e.fase === "jogo" && d.meta ? d.meta(e) : {};
    return { efeitos: ctx.efeitos };
  } catch (err) {
    if (err instanceof ErroJogo) return { erro: err.message };
    throw err;
  }
}
export function visao(e, id, agora) {
  const d = DEF[e.jogo];
  const base = { jogo: e.jogo, nome: D_NOMES[e.jogo], fase: e.fase, host: e.host, eu: id, min: d.min, max: d.max, agora, prazo: e.prazo,
    jogadores: e.jogadores.map(j => ({ id: j.id, nome: j.nome, grupo: j.grupo, saidas: j.saidas, saiu: j.saiu })), cfg: e.cfg, resultado: e.resultado };
  if (e.fase !== "espera" && e.g) { try { base.g = d.visao(e, id, agora); } catch (err) { base.g = null; } }
  return base;
}
