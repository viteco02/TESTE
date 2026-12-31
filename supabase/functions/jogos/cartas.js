// AgaBank — "Conectei!": jogo de cartas de 4 a 8 jogadores (regras; roda no servidor)
/* Cada um refaz três conexões: com Deus, com a família e com os amigos. Cada conexão é um trio de gestos.
   Todos escolhem uma carta ao mesmo tempo e elas viram juntas. Regra extra (opcional): passar outra carta ao vizinho. */
export const CONEXOES = {
  d: { nome: "Deus", com: "com Deus", gestos: ["Oração", "Bíblia", "Louvor"] },
  f: { nome: "Família", com: "com a família", gestos: ["Conversa", "Refeição", "Cuidado"] },
  a: { nome: "Amigos", com: "com os amigos", gestos: ["Escuta", "Risada", "Tempo junto"] },
};
const CX = Object.keys(CONEXOES);
/* alvo: "outro" escolhe outra pessoa · "todos" pode ser você também */
export const CARTAS = {
  wifi: { nome: "Wi-Fi do retiro", bom: true }, perdao: { nome: "Perdão", bom: true, alvo: "todos" }, abraco: { nome: "Abraço", bom: true, alvo: "outro" }, foco: { nome: "Modo foco", bom: true }, desafio: { nome: "Desafio bíblico", bom: true },
  ruido: { nome: { d: "Correria", f: "Celular na mesa", a: "Fofoca" }, mau: true, alvo: "outro" }, queda: { nome: "Queda de sinal", mau: true, alvo: "outro" }, aviao: { nome: "Modo avião", mau: true, alvo: "outro" },
};
export const nomeCarta = c => c.t === "gesto" ? CONEXOES[c.x].gestos[c.i] : c.t === "ruido" ? CARTAS.ruido.nome[c.x] : CARTAS[c.t].nome;
const NIV = { facil: { n: 1, vez: 45, perg: 20, mau: .7, queda: 0 }, medio: { n: 2, vez: 35, perg: 18, mau: 1, queda: 1 }, dificil: { n: 3, vez: 25, perg: 18, mau: 1.45, queda: 1.6 } };
const nv = e => NIV[e.cfg.nivel] || NIV.medio, MAO = 5, MAX_ROD = 30;

export function baralho(n, N, desafios) {
  const b = []; let id = 0; const poe = (q, o) => { for (let i = 0; i < Math.round(q); i++) b.push(Object.assign({ id: ++id }, o)); };
  for (const x of CX) { for (let i = 0; i < 3; i++) poe(n + 3, { t: "gesto", x, i }); poe((n * .55 + 1) * N.mau, { t: "ruido", x }); }
  poe(n * .6 + 1, { t: "wifi" }); poe(n * .55 + 1, { t: "perdao" }); poe(n * .5 + 1, { t: "abraco" }); poe(n * .5 + 1, { t: "foco" }); if (desafios) poe(n * .7 + 1, { t: "desafio" });
  poe((n * .5 + 1) * N.queda, { t: "queda" }); poe((n * .45 + 1) * N.mau, { t: "aviao" });
  return b;
}
const cheio = (P, x) => P[x].every(Boolean), feitos = P => CX.filter(x => cheio(P, x)).length, gestos = P => CX.reduce((s, x) => s + P[x].filter(Boolean).length, 0), copia = P => JSON.parse(JSON.stringify(P));
const faltam = (P, livre) => CX.flatMap(x => cheio(P, x) || (livre && P.r[x]) ? [] : P[x].map((v, i) => v ? null : { x, i }).filter(Boolean));

/* escolha automática: serve para quem deixa o tempo acabar e para os robôs do protótipo */
/* em dupla, o que não serve para mim vai para o painel do meu par */
const parDe = (g, id, vivos) => g.eq ? vivos.find(o => o !== id && g.eq[o] === g.eq[id]) : undefined;
const serve = (P, x, i) => !cheio(P, x) && (P.r[x] || !P[x][i]);
export function sugere(g, id, rnd = Math.random, solto = 2) {
  const kk = o => g.eq ? g.eq[o] : o, par = parDe(g, id, g.vivos), meuP = g.pain[id], eu = feitos(meuP) === 3 && par !== undefined ? g.pain[par] : meuP, mao = g.maos[id], riv = g.vivos.filter(o => kk(o) !== kk(id)).sort((a, b) => gestos(g.pain[b]) - gestos(g.pain[a]) || rnd() - .5);
  const val = c => {
    if (c.t === "gesto") return !serve(eu, c.x, c.i) && par !== undefined && serve(g.pain[par], c.x, c.i) ? [5.5] : cheio(eu, c.x) ? [0] : eu.r[c.x] ? [5 + eu[c.x].filter(Boolean).length] : eu[c.x][c.i] ? [0] : [6 + eu[c.x].filter(Boolean).length * 2];
    if (c.t === "wifi") { const f = faltam(eu, true).sort((a, b) => eu[b.x].filter(Boolean).length - eu[a.x].filter(Boolean).length); return f.length ? [8, { ges: f[0] }] : [0]; }
    if (c.t === "perdao") return [CX.filter(x => eu.r[x]).length * 5 + .5, { alvo: eu === meuP ? id : par }];
    if (c.t === "abraco") return [6.5, { alvo: riv.length ? riv[riv.length - 1] : g.vivos.find(o => o !== id) }];
    if (c.t === "foco") return [1.5 + gestos(eu) * .5]; if (c.t === "desafio") return [6];
    const a = c.t === "ruido" ? riv.find(o => { const P = g.pain[o]; return !cheio(P, c.x) && !P.r[c.x]; }) : riv[0]; return a === undefined ? [0] : [2.5 + gestos(g.pain[a]) * .75, { alvo: a }];
  };
  const l = mao.map(c => { const [v, o] = val(c); return { c, v: v + rnd() * solto, z: v, o }; }).sort((a, b) => b.v - a.v);
  return Object.assign({ c: l[0].c.id, p: l.length > 1 ? l[l.length - 1].c.id : null, solta: !l[0].z }, l[0].o || {});
}

export function criar({ erro, mist, terminar, premioColocacao, nomeDe }) {
  const pri = (e, id) => String(nomeDe(e, id)).split(" ")[0];
  const vivos = e => e.g.ordem.filter(id => { const j = e.jogadores.find(x => x.id === id); return j && !j.saiu; });
  const T = (g, id) => g.eq ? g.eq[id] : id, viz = (e, id) => { const v = vivos(e); return v[(v.indexOf(id) + 1) % v.length]; };
  const compra = (g, id, rnd) => { while (g.maos[id].length < MAO + (g.pain[id].casa ? 1 : 0)) { if (!g.monte.length) { if (!g.lixo.length) return; g.monte = mist(g.lixo, rnd); g.lixo = []; } g.maos[id].push(g.monte.pop()); } };
  const ev = (g, o, k) => { if (k !== undefined) { o.k = k; o.p = copia(g.pain[k]); } g.evs.push(o); };

  function rodada(e, ctx, ini) { const g = e.g; g.rod++; g.f = "escolher"; g.esc = {}; g.evs = []; g.viradas = {}; g.q = null; for (const id of vivos(e)) compra(g, id, ctx.rnd); g.ini = ini || ctx.agora; g.ate = g.ini + nv(e).vez * 1000; }
  /* um gesto chega ao painel: ocupa o lugar, ou tira o ruído daquela conexão */
  function gesto(e, k, x, i, por, ctx, como) {
    const g = e.g, P = g.pain[k]; if (cheio(P, x)) return false;
    if (P.r[x]) { P.r[x] = false; ev(g, { t: "limpa", por, x, i, como }, k); return "limpa"; }
    if (P[x][i]) return false;
    P[x][i] = true; ev(g, { t: "gesto", por, x, i, como }, k); if (cheio(P, x)) trio(e, k, x, por, ctx); return true;
  }
  /* trio completo: a conexão fica protegida para sempre e dá um presente */
  function trio(e, k, x, por, ctx) {
    const g = e.g, P = g.pain[k]; P.r[x] = false;
    if (x === "d") { CX.forEach(y => P.r[y] = false); P.escudo = true; } if (x === "f") P.casa = true;
    ev(g, { t: "trio", por, x }, k);
    if (x === "a" && feitos(P) < 3) { const f = faltam(P, true); if (f.length) { const q = f[Math.floor(ctx.rnd() * f.length)]; gesto(e, k, q.x, q.i, por, ctx, "amigos"); } }
  }
  function virar(e, ctx) {
    const g = e.g, v = mist(vivos(e), ctx.rnd), L = {}; g.evs = []; g.viradas = {}; g.desaf = [];
    for (const id of v) { const s = g.esc[id], m = g.maos[id], c = m.find(q => q.id === s.c); L[id] = Object.assign({}, s, { c }); g.viradas[id] = { c, alvo: s.alvo, solta: !!s.solta }; g.maos[id] = m.filter(q => q !== c); }
    const de = t => v.filter(id => L[id].c && L[id].c.t === t && !L[id].solta), foco = new Set(de("foco"));
    /* 1. modo avião: a carta da pessoa nem chega a valer */
    const fora = new Set(); const cancela = (por, alvo) => { const q = L[alvo]; if (!q || !q.c || q.c.t === "aviao" || q.c.t === "foco" || fora.has(alvo)) return ev(g, { t: "nada", por, alvo, c: "aviao" }); fora.add(alvo); g.maos[alvo].push(q.c); ev(g, { t: "aviao", por, alvo }); };
    for (const id of de("aviao")) { const a = L[id].alvo, d = defende(g, a, foco); if (d === "foco") { ev(g, { t: "volta", por: id, alvo: a, c: "aviao" }); } else if (d) ev(g, { t: "escudo", por: id, alvo: a }, a); else cancela(id, a); }
    const vale = t => de(t).filter(id => !fora.has(id)), jogou = new Set();
    /* 2. gestos e Wi-Fi */
    for (const id of vale("gesto")) { const c = L[id].c, r = gesto(e, destino(e, id, P => serve(P, c.x, c.i)), c.x, c.i, id, ctx); if (r === true) jogou.add(id); else if (!r) ev(g, { t: "repetida", por: id }); }
    for (const id of vale("wifi")) { const k = destino(e, id, P => faltam(P, true).length), P = g.pain[k], q = k === id ? L[id].ges : null, f = faltam(P, true); const z = f.find(y => q && y.x === q.x && y.i === q.i) || f[0]; if (z) gesto(e, k, z.x, z.i, id, ctx, "wifi"); else ev(g, { t: "nada", por: id, c: "wifi" }); }
    /* 3. os outros benefícios */
    for (const id of vale("perdao")) { const a = L[id].alvo, P = g.pain[a], n = CX.filter(x => P.r[x]).length; CX.forEach(x => P.r[x] = false); ev(g, { t: "perdao", por: id, alvo: a, n }, a); if (a !== id && n) sorte(e, id, id, ctx, "perdao"); }
    for (const id of vale("abraco")) { const a = L[id].alvo; ev(g, { t: "abraco", por: id, alvo: a }); sorte(e, id, id, ctx, "abraco"); sorte(e, a, id, ctx, "abraco"); }
    for (const id of foco) ev(g, { t: "foco", por: id });
    /* 4. malefícios */
    const ataca = (por, alvo, c, rebateu) => { const k = alvo, P = g.pain[k], d = rebateu ? null : defende(g, alvo, foco);
      if (d === "foco") { ev(g, { t: "volta", por, alvo, c: c.t, x: c.x }); if (!foco.has(por)) ataca(alvo, por, c, true); return; }
      if (d) return ev(g, { t: "escudo", por, alvo }, k);
      if (c.t === "ruido") { if (cheio(P, c.x) || P.r[c.x]) return ev(g, { t: "nada", por, alvo, c: "ruido", x: c.x }); P.r[c.x] = true; return ev(g, { t: "ruido", por, alvo, x: c.x }, k); }
      const x = CX.filter(y => !cheio(P, y) && P[y].some(Boolean)).sort((a, b) => P[b].filter(Boolean).length - P[a].filter(Boolean).length)[0]; if (!x) return ev(g, { t: "nada", por, alvo, c: "queda" });
      const i = P[x].map((y, n) => y ? n : -1).filter(n => n >= 0).sort(() => ctx.rnd() - .5)[0]; P[x][i] = false; ev(g, { t: "queda", por, alvo, x, i }, k); };
    for (const t of ["ruido", "queda"]) for (const id of vale(t)) ataca(id, L[id].alvo, L[id].c);
    g.desaf = vale("desafio");
    for (const id of v) { const c = L[id].c; if (c && !fora.has(id) && !jogou.has(id)) g.lixo.push(c); }
    mostra(g, ctx, true);
  }
  function mostra(g, ctx, vira) { const meio = g.desaf && g.desaf.length; g.f = "mostrar"; g.viu = {}; g.ini = ctx.agora; g.cena = ctx.agora + duracao(g.evs, vira); g.ate = g.cena + (meio ? 1200 : TEMPO.ler); }
  const defende = (g, a, foco) => foco.has(a) ? "foco" : g.pain[a].escudo ? (g.pain[a].escudo = false, "escudo") : null;
  const destino = (e, id, ok) => { const g = e.g; if (ok(g.pain[id])) return id; const p = parDe(g, id, vivos(e)); return p !== undefined && ok(g.pain[p]) ? p : id; };
  const venceu = (e, id) => vivos(e).filter(o => T(e.g, o) === T(e.g, id)).every(o => feitos(e.g.pain[o]) === 3);
  function sorte(e, id, por, ctx, como) { const g = e.g, k = destino(e, id, P => faltam(P, true).length), P = g.pain[k], f = faltam(P, true); if (!f.length) return; const q = f[Math.floor(ctx.rnd() * f.length)]; gesto(e, k, q.x, q.i, id, ctx, como); }

  function seguir(e, ctx) {
    const g = e.g;
    if (g.f === "mostrar" && g.desaf && g.desaf.length) { const l = g.desaf.filter(id => vivos(e).includes(id)); g.desaf = null; const q = l.length && ctx.perguntas(["at", "nt", "pers", "vers"], 1, [nv(e).n])[0]; if (q) { g.f = "pergunta"; g.q = { p: q.p, o: q.o, c: q.c, quem: l, r: {} }; g.evs = []; g.viradas = {}; g.ini = ctx.agora; g.ate = ctx.agora + nv(e).perg * 1000; return; } }
    if (vivos(e).some(id => venceu(e, id))) return fim(e, ctx);
    if (g.rod >= MAX_ROD) return fim(e, ctx, "O baralho cansou: venceu quem tinha mais gestos.");
    /* passa uma carta para quem está à esquerda */
    if (!g.passa) return rodada(e, ctx);
    const v = vivos(e), leva = v.map(id => { const p = (g.esc[id] || {}).p, m = g.maos[id], c = m.find(q => q.id === p); if (c) g.maos[id] = m.filter(q => q !== c); return c; });
    v.forEach((id, i) => { const c = leva[i]; if (c) { const para = v[(i + 1) % v.length]; g.maos[para].push(c); g.veio[para] = { c: c.id, de: id }; } else delete g.veio[v[(i + 1) % v.length]]; });
    rodada(e, ctx);
  }
  function corrige(e, ctx) { const g = e.g, q = g.q; g.evs = []; for (const id of q.quem) { const ok = q.r[id] === q.c; ev(g, { t: "resp", por: id, ok }); if (ok) sorte(e, id, id, ctx, "desafio"); } g.certa = q.o[q.c]; g.desaf = null; mostra(g, ctx, false); }

  function fim(e, ctx, motivo) {
    const g = e.g, base = ctx.global.premio ?? 30, v = vivos(e), ks = [...new Set(g.ordem.map(id => T(g, id)))];
    const l = ks.map(k => { const ids = g.ordem.filter(id => T(g, id) === k), n = ids.filter(id => v.includes(id)); return { k, ids, f: n.reduce((s, id) => s + feitos(g.pain[id]), 0) / (n.length || 1), n: n.reduce((s, id) => s + gestos(g.pain[id]), 0) / (n.length || 1) }; }).map(x => Object.assign(x, { fora: x.ids.every(id => !v.includes(id)) })).sort((a, b) => a.fora - b.fora || b.f - a.f || b.n - a.n);
    let pos = 0; l.forEach((x, i) => { if (i && (x.f !== l[i - 1].f || x.n !== l[i - 1].n || x.fora !== l[i - 1].fora)) pos = i; x.pos = pos; });
    const rk = l.flatMap(x => x.ids.map(id => ({ id, pos: x.pos + 1, info: v.includes(id) ? (feitos(g.pain[id]) === 3 ? "refez as 3 conexões" : `${feitos(g.pain[id])} ${feitos(g.pain[id]) === 1 ? "conexão" : "conexões"} · ${gestos(g.pain[id])} de 9 gestos`) : "saiu da mesa", premio: v.includes(id) ? premioColocacao(base, x.pos) : 0 })));
    const gan = l.filter(x => x.pos === 0).flatMap(x => x.ids).filter(id => v.includes(id)).map(id => pri(e, id));
    terminar(e, ctx, `${gan.length > 1 ? gan.slice(0, -1).join(", ") + " e " + gan[gan.length - 1] : gan[0]} ${gan.length > 1 ? "se reconectaram" : "se reconectou"}!`, rk, { motivo: motivo || null, posicoes: rk.map(r => r.pos) });
  }
  const todos = e => vivos(e).every(id => e.g.esc[id]);

  return {
    min: 4, max: 8,
    cfg: () => ({ modo: "solo", desafios: true, passa: false }),
    validar(e, c) { e.cfg.modo = c.modo === "duplas" ? "duplas" : "solo"; e.cfg.desafios = c.desafios !== false; e.cfg.passa = c.passa === true; return e.cfg; },
    podeIniciar(e) { if (e.cfg.modo === "duplas" && e.jogadores.length % 2) erro("Em duplas precisa de número par de jogadores."); },
    iniciar(e, ctx) {
      const ordem = mist(e.jogadores.map(j => j.id), ctx.rnd), m = ordem.length / 2, eq = e.cfg.modo === "duplas" ? Object.fromEntries(ordem.map((id, i) => [id, "e" + i % m])) : null;
      const g = e.g = { passa: !!e.cfg.passa, ordem, eq, pain: {}, maos: {}, monte: mist(baralho(ordem.length, nv(e), e.cfg.desafios), ctx.rnd), lixo: [], rod: 0, esc: {}, evs: [], viradas: {}, veio: {}, desaf: null, q: null, certa: null, comeco: ctx.agora };
      for (const id of ordem) { g.maos[id] = []; g.pain[id] = { d: [false, false, false], f: [false, false, false], a: [false, false, false], r: { d: false, f: false, a: false }, escudo: false, casa: false }; }
      rodada(e, ctx, ctx.agora + 3500);
    },
    acao(e, id, tipo, d, ctx) {
      const g = e.g; if (!vivos(e).includes(id)) erro("Você não está na mesa.");
      if (tipo === "escolher") {
        if (g.f !== "escolher") erro("Espere a próxima rodada."); if (g.esc[id]) erro("Você já escolheu."); const m = g.maos[id], c = m.find(q => q.id === Number(d.c)), p = m.find(q => q.id === Number(d.p));
        if (!c || (g.passa && m.length > 1 && (!p || c === p))) erro("Escolha uma carta para jogar" + (g.passa ? " e outra para passar." : "."));
        const s = { c: c.id, p: g.passa && p ? p.id : null, solta: !!d.solta }, def = CARTAS[c.t];
        if (!s.solta && def && def.alvo) { const a = vivos(e).find(o => String(o) === String(d.alvo)); if (a === undefined || (def.alvo === "outro" && a === id)) erro("Escolha em quem vai usar."); if (def.mau && T(g, a) === T(g, id)) erro("É a sua dupla!"); s.alvo = a; }
        if (c.t === "wifi" && d.ges && CONEXOES[d.ges.x]) s.ges = { x: d.ges.x, i: Number(d.ges.i) };
        g.esc[id] = s; if (todos(e)) virar(e, ctx); return;
      }
      if (tipo === "mudar") { if (g.f !== "escolher") erro("As cartas já viraram."); delete g.esc[id]; return; }
      if (tipo === "seguir") { if (g.f !== "mostrar" || (g.desaf && g.desaf.length)) return; g.viu[id] = true; if (vivos(e).every(o => g.viu[o])) seguir(e, ctx); return; }
      if (tipo === "responder") { if (g.f !== "pergunta" || !g.q.quem.includes(id) || g.q.r[id] !== undefined) return; g.q.r[id] = Number(d.op); if (g.q.quem.every(o => g.q.r[o] !== undefined || !vivos(e).includes(o))) corrige(e, ctx); return; }
      erro("ação");
    },
    tick(e, ctx) {
      const g = e.g; if (ctx.agora < g.ate) return;
      if (g.f === "escolher") { const G = Object.assign({}, g, { vivos: vivos(e) }); for (const id of G.vivos) if (!g.esc[id]) g.esc[id] = sugere(G, id, ctx.rnd); virar(e, ctx); }
      else if (g.f === "pergunta") corrige(e, ctx); else seguir(e, ctx);
    },
    aoSair(e, id, ctx) {
      const g = e.g, v = vivos(e); g.lixo.push(...g.maos[id]); g.maos[id] = []; delete g.esc[id];
      if (new Set(v.map(o => T(g, o))).size < 2) return fim(e, ctx, "Os outros jogadores saíram.");
      if (g.f === "escolher") { for (const o of v) if (g.esc[o] && g.esc[o].alvo === id) delete g.esc[o]; if (todos(e)) virar(e, ctx); } else if (g.f === "mostrar") { if (!(g.desaf && g.desaf.length) && v.every(o => g.viu[o])) seguir(e, ctx); } else if (g.f === "pergunta" && g.q.quem.every(o => g.q.r[o] !== undefined || !v.includes(o))) corrige(e, ctx);
    },
    prazo: e => e.g.ate,
    visao(e, id) {
      const g = e.g, v = vivos(e), dentro = v.includes(id), par = g.eq ? g.ordem.find(o => o !== id && g.eq[o] === g.eq[id]) : null, meu = g.esc[id];
      return { f: g.f, rod: g.rod, passa: g.passa, ordem: g.ordem, vivos: v, eq: g.eq, par, maoPar: par !== null && par !== undefined && v.includes(par) ? g.maos[par] : null, pain: g.pain, ini: g.ini, ate: g.ate, cena: g.cena, viu: g.f === "mostrar" ? v.filter(o => g.viu[o]) : [], meio: !!(g.f === "mostrar" && g.desaf && g.desaf.length), comeco: g.comeco,
        mao: g.maos[id] || [], esc: g.f === "escolher" ? (meu ? { c: meu.c, p: meu.p, alvo: meu.alvo } : null) : null, prontos: v.filter(o => g.esc[o]), para: dentro ? viz(e, id) : null, veio: g.veio[id] || null,
        viradas: g.f === "mostrar" ? g.viradas : {}, evs: g.f === "mostrar" ? g.evs : [], certa: g.f === "mostrar" ? g.certa : null, q: g.q && g.f === "pergunta" ? { p: g.q.p, o: g.q.o, quem: g.q.quem, minha: g.q.quem.includes(id), ja: g.q.r[id] !== undefined } : null };
    },
  };
}
/* quanto dura a cena da rodada (a tela usa a mesma conta); depois dela fica o resumo, até todos tocarem em Continuar ou o tempo de leitura acabar */
export const TEMPO = { vira: 5000, gesto: 550, segura: 2200, ganho: 2800, trio: 3800, outro: 3800, nada: 2600, fim: 400, ler: 15000 };
export const duracao = (evs, vira) => (vira ? TEMPO.vira : 400) + evs.reduce((s, x) => s + (x.t === "repetida" ? 0 : x.t === "gesto" ? (x.como ? TEMPO.ganho : TEMPO.gesto) : x.t === "trio" ? TEMPO.trio : x.t === "nada" ? TEMPO.nada : TEMPO.outro), 0) + (evs.some(x => x.t === "gesto" && !x.como) ? TEMPO.segura : 0) + TEMPO.fim;
