// AgaBank — "Super Ágape": 32 personagens da Bíblia, 5 atributos, de 2 a 8 jogadores (regras; roda no servidor)
export const ATRIB = ["Poder", "Estratégia", "Velocidade", "Influência", "Energia"];
export const JESUS = "jesus";
const L = `adao Adão 78 65 70 72 75|eva Eva 65 82 75 78 70|noe Noé 82 85 55 75 88|abraao Abraão 75 82 65 90 82|sara Sara 60 78 55 82 85|isaque Isaque 68 70 60 72 80|jaco Jacó 72 90 75 80 78|jose José 75 95 72 88 90|moises Moisés 88 90 60 95 92|josue Josué 92 82 88 90 90|gideao Gideão 78 88 80 82 85|sansao Sansão 98 45 85 65 92|rute Rute 55 78 72 75 92|samuel Samuel 65 90 60 88 85|davi Davi 90 85 92 88 90|salomao Salomão 55 98 50 95 75|elias Elias 82 88 78 90 92|eliseu Eliseu 75 92 65 88 85|ester Ester 60 95 70 98 82|daniel Daniel 65 98 65 90 95|neemias Neemias 80 95 70 98 92|jo Jó 75 85 45 80 98|maria Maria 55 85 60 90 95|joaobatista João_Batista 82 78 85 90 92|pedro Pedro 90 65 88 92 85|joao João 65 88 60 90 85|tome Tomé 70 92 65 72 80|paulo Paulo 85 98 82 98 95|barnabe Barnabé 70 85 70 98 92|estevao Estêvão 75 90 65 88 95|timoteo Timóteo 65 88 82 85 90|jesus Jesus 99 99 99 99 99`;
export const CARTAS = Object.fromEntries(L.split("|").map(l => { const p = l.split(" "); return [p[0], { nome: p[1].replace("_", " "), v: p.slice(2).map(Number) }]; }));
const KS = Object.keys(CARTAS);
/* em cada atributo, quantas das outras cartas esta vence: é o que diz qual é o melhor atributo para escolher */
export const melhor = c => { const f = i => KS.filter(k => CARTAS[k].v[i] < CARTAS[c].v[i]).length; return [0, 1, 2, 3, 4].sort((a, b) => f(b) - f(a) || CARTAS[c].v[b] - CARTAS[c].v[a]); };
/* jesus: a tela dourada, que vem antes das cartas · anuncio: qual atributo saiu · vira: cartas aparecem · cena: quem levou · ler: espera todo mundo tocar em Continuar */
export const TEMPO = { vez: 25000, anuncio: 3000, vira: 3200, cena: 5200, jesus: 3600, ler: 9000 };
const LIMITES = { fim: 0, 10: 10, 15: 15 }, DUPLA = 5; // com 2 jogadores a partida tem sempre 5 minutos

export function criar({ erro, mist, terminar, premioColocacao, nomeDe }) {
  const pri = (e, id) => String(nomeDe(e, id)).split(" ")[0], sai = (e, id) => (e.jogadores.find(j => j.id === id) || {}).saiu !== false;
  const vivos = e => e.g.ordem.filter(id => !sai(e, id) && e.g.monte[id].length);
  const proximo = (e, id) => { const o = e.g.ordem, v = vivos(e), k = o.indexOf(id); for (let i = 1; i <= o.length; i++) { const x = o[(k + i) % o.length]; if (v.includes(x)) return x; } };

  function rodada(e, ctx, ini) {
    const g = e.g;
    /* quem ficou sem cartas está fora, na ordem em que saiu */
    const v = vivos(e), novos = g.ordem.filter(id => !v.includes(id) && !g.fora.includes(id)); g.fora.push(...novos); g.caiu = novos;
    if (v.length < 2) return fim(e, ctx);
    if (g.limite && ctx.agora >= g.limite) return fim(e, ctx, "O tempo acabou: venceu quem tinha mais cartas.");
    if (g.rod >= 1500) return fim(e, ctx, "Partida longa demais: venceu quem tinha mais cartas.");
    if (!v.includes(g.vez)) g.vez = proximo(e, g.vez);
    g.rod++; g.f = "escolher"; g.at = null; g.mesa = []; g.res = null; g.viu = {}; g.ini = ini || ctx.agora; g.ate = g.ini + TEMPO.vez;
    /* Jesus apareceu no topo do monte de alguém: ninguém escolhe nada, a pessoa já ganhou */
    if (v.some(id => g.monte[id][0] === JESUS)) revela(e, ctx);
  }
  function escolhe(e, ctx, at) { const g = e.g; g.at = at; g.f = "anuncio"; g.ini = ctx.agora; g.ate = ctx.agora + TEMPO.anuncio; }
  function revela(e, ctx) {
    const g = e.g, v = vivos(e); g.mesa = v.map(id => ({ id, c: g.monte[id].shift() }));
    const j = g.mesa.find(m => m.c === JESUS), mx = j ? 99 : Math.max(...g.mesa.map(m => CARTAS[m.c].v[g.at])), top = j ? [j] : g.mesa.filter(m => CARTAS[m.c].v[g.at] === mx), antes = g.pote.length;
    if (top.length > 1) {
      g.pote.push(...g.mesa.map(m => m.c)); g.res = { empate: top.map(m => m.id), jesus: false, levou: 0, pote: g.pote.length };
      /* todas as cartas foram para a mesa (ninguém tem com que desempatar): as cartas voltam divididas entre os empatados */
      if (!vivos(e).length) { const b = mist(g.pote, ctx.rnd); g.pote = []; b.forEach((c, i) => g.monte[top[i % top.length].id].push(c)); g.res.volta = true; }
    } else {
      const w = top[0].id; let l = g.pote.concat(g.mesa.map(m => m.c)); g.pote = [];
      /* Jesus não fica guardado: depois de vencer, vai para a mesa e é de quem ganhar a próxima rodada */
      const segue = !!j && g.segue && v.length > 1; if (segue) { l = l.filter(c => c !== JESUS); g.pote = [JESUS]; } g.jm = segue;
      g.monte[w].push(...mist(l, ctx.rnd)); g.ganhas[w] = (g.ganhas[w] || 0) + 1; g.res = { venc: w, jesus: !!j, levou: l.length, doPote: antes, segue }; g.vez = w;
      /* sobrou um só: o que está na mesa também é dele */
      if (vivos(e).length === 1 && g.pote.length) { g.monte[vivos(e)[0]].push(...g.pote); g.pote = []; g.res.segue = false; g.res.levou = l.length + 1; }
    }
    g.f = "mostrar"; g.viu = {}; g.ini = ctx.agora; g.cena = ctx.agora + TEMPO.cena + (j ? TEMPO.jesus : 0); g.ate = g.cena + TEMPO.ler;
  }
  /* só espera quem ainda tem carta */
  const leram = e => { const v = vivos(e); return v.length && v.every(id => e.g.viu[id]); };

  function fim(e, ctx, motivo) {
    const g = e.g, base = ctx.global.premio ?? 30, n = id => sai(e, id) ? -1 : g.monte[id].length;
    const l = g.ordem.slice().sort((a, b) => sai(e, a) - sai(e, b) || n(b) - n(a) || g.fora.indexOf(b) - g.fora.indexOf(a) || (g.ganhas[b] || 0) - (g.ganhas[a] || 0));
    let pos = 0; const rk = l.map((id, i) => { const a = l[i - 1]; if (i && !(n(a) === n(id) && n(id) > 0)) pos = i;
      return { id, pos: pos + 1, info: sai(e, id) ? "saiu da mesa" : (n(id) ? `${n(id)} carta${n(id) > 1 ? "s" : ""}` : "ficou sem cartas") + ` · venceu ${g.ganhas[id] || 0} rodada${g.ganhas[id] === 1 ? "" : "s"}`, premio: sai(e, id) ? 0 : premioColocacao(base, pos) }; });
    const w = rk.filter(r => r.pos === 1).map(r => pri(e, r.id)), tudo = n(l[0]) === 32;
    terminar(e, ctx, w.length > 1 ? `${w.slice(0, -1).join(", ")} e ${w[w.length - 1]} empataram!` : tudo ? `${w[0]} conquistou as 32 cartas!` : `${w[0]} venceu!`, rk, { motivo: motivo || null, posicoes: rk.map(r => r.pos) });
  }

  return {
    min: 2, max: 8,
    cfg: () => ({ duracao: "fim", segue: true }),
    validar(e, c) { if (c.duracao !== undefined && String(c.duracao) in LIMITES) e.cfg.duracao = String(c.duracao); if (c.segue !== undefined) e.cfg.segue = c.segue !== false; return e.cfg; },
    iniciar(e, ctx) {
      const ordem = mist(e.jogadores.map(j => j.id), ctx.rnd), b = mist(KS, ctx.rnd), q = Math.floor(32 / ordem.length), lim = ordem.length === 2 ? DUPLA : LIMITES[e.cfg.duracao];
      /* todos com a mesma quantidade; as cartas que sobram ficam na mesa, para quem vencer a primeira rodada */
      e.g = { ordem, monte: Object.fromEntries(ordem.map((id, i) => [id, b.slice(i * q, i * q + q)])), pote: b.slice(q * ordem.length), vez: ordem[0], rod: 0, fora: [], caiu: [], ganhas: {}, segue: e.cfg.segue !== false, limite: lim ? ctx.agora + 4000 + lim * 60000 : 0, comeco: ctx.agora };
      rodada(e, ctx, ctx.agora + 4000);
    },
    acao(e, id, tipo, d, ctx) {
      const g = e.g;
      if (tipo === "atributo") { if (g.f !== "escolher") return; if (g.vez !== id) erro("Agora não é a sua vez."); if (ctx.agora < g.ini) return; const k = Number(d.at); if (!(k >= 0 && k < 5 && k % 1 === 0)) erro("Escolha um atributo."); return escolhe(e, ctx, k); }
      if (tipo === "seguir") { if (g.f !== "mostrar" || ctx.agora < g.cena - 700) return; g.viu[id] = true; if (leram(e)) rodada(e, ctx); return; }
      erro("ação");
    },
    tick(e, ctx) { const g = e.g; if (ctx.agora < g.ate) return; if (g.f === "escolher") escolhe(e, ctx, melhor(g.monte[g.vez][0])[0]); else if (g.f === "anuncio") revela(e, ctx); else rodada(e, ctx); },
    aoSair(e, id, ctx) {
      const g = e.g; /* as cartas de quem saiu vão para a mesa */
      g.pote.push(...mist(g.monte[id], ctx.rnd)); g.monte[id] = []; const v = vivos(e);
      if (v.length < 2) { if (v.length) { g.monte[v[0]].push(...g.pote); g.pote = []; } return fim(e, ctx, "Os outros jogadores saíram."); }
      if (g.f === "mostrar") { if (leram(e)) rodada(e, ctx); } else if (g.vez === id) { g.rod--; g.vez = proximo(e, id); rodada(e, ctx); }
    },
    prazo: e => e.g.ate,
    visao(e, id) {
      const g = e.g, m = g.monte[id] || [], mostra = g.f === "mostrar";
      /* cada um vê a própria carta do topo, na vez ou esperando; a dos outros, só quando todas viram */
      return { f: g.f, rod: g.rod, ordem: g.ordem, vez: g.vez, at: g.at, ini: g.ini, ate: g.ate, cena: g.cena, limite: g.limite, n: Object.fromEntries(g.ordem.map(o => [o, g.monte[o].length])), pote: g.pote.length, potJ: !!g.jm && g.pote[0] === JESUS && g.f !== "mostrar", caiu: g.caiu, fora: g.fora,
        topo: m.length && (g.f === "escolher" || g.f === "anuncio") ? m[0] : null, mesa: mostra ? g.mesa : [], res: mostra ? g.res : null, viu: mostra ? vivos(e).filter(o => g.viu[o]) : [], vivos: vivos(e) };
    },
  };
}
