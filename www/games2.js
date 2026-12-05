/* ================= OS DESCONECTADOS (mapa em tempo real) e BOMBA-RELÓGIO (um celular só) ================= */
{
const U = window.gUtil, { S, agir, agoraSrv, pr, nomeJ, avatar, timer, EU } = U;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// mesmo mapa do servidor (supabase/functions/jogos/dados.js)
const MAPA = {
  w: 1800, h: 1100,
  salas: [
    { id: "refeitorio", nome: "Refeitório", x: 80, y: 80, w: 420, h: 300, cor: "#E9C46A" },
    { id: "cozinha", nome: "Cozinha", x: 80, y: 440, w: 300, h: 240, cor: "#F4A261" },
    { id: "dormitorios", nome: "Dormitórios", x: 640, y: 80, w: 520, h: 220, cor: "#90BE6D" },
    { id: "fogueira", nome: "Fogueira", x: 760, y: 420, w: 280, h: 260, cor: "#E76F51" },
    { id: "auditorio", nome: "Auditório", x: 1300, y: 80, w: 420, h: 320, cor: "#8AB6D6" },
    { id: "estudio", nome: "Estúdio da Rádio", x: 1360, y: 470, w: 300, h: 220, cor: "#B5838D" },
    { id: "quadra", nome: "Quadra", x: 1250, y: 760, w: 470, h: 280, cor: "#2A9D8F" },
    { id: "lago", nome: "Lago", x: 80, y: 760, w: 460, h: 280, cor: "#4EA8DE" },
  ],
  corredores: [
    { x: 500, y: 170, w: 140, h: 90 }, { x: 860, y: 300, w: 80, h: 120 }, { x: 380, y: 520, w: 380, h: 80 },
    { x: 1040, y: 520, w: 320, h: 80 }, { x: 1440, y: 400, w: 80, h: 70 }, { x: 1160, y: 180, w: 140, h: 80 },
    { x: 860, y: 680, w: 80, h: 170 }, { x: 540, y: 850, w: 710, h: 80 }, { x: 180, y: 380, w: 100, h: 60 }, { x: 200, y: 680, w: 100, h: 80 },
  ],
  tarefas: [
    { id: "t1", x: 190, y: 170, tipo: "louca", nome: "Lavar a louça" }, { id: "t2", x: 220, y: 610, tipo: "ordenar", nome: "Organizar a despensa" },
    { id: "t3", x: 1040, y: 170, tipo: "disjuntor", nome: "Ligar a luz dos dormitórios" }, { id: "t4", x: 1600, y: 170, tipo: "fios", nome: "Consertar o som do auditório" },
    { id: "t5", x: 1400, y: 330, tipo: "versiculo", nome: "Preparar o versículo do telão" }, { id: "t6", x: 1560, y: 600, tipo: "radio", nome: "Sintonizar a rádio" },
    { id: "t7", x: 980, y: 640, tipo: "fogo", nome: "Acender a fogueira" }, { id: "t8", x: 200, y: 980, tipo: "encher", nome: "Encher as garrafas" },
    { id: "t9", x: 1500, y: 960, tipo: "disjuntor", nome: "Ligar os refletores da quadra" }, { id: "t10", x: 1320, y: 820, tipo: "ordenar", nome: "Guardar as bolas" },
    { id: "t11", x: 700, y: 140, tipo: "fios", nome: "Consertar o ventilador" }, { id: "t12", x: 440, y: 800, tipo: "fogo", nome: "Puxar a canoa" },
  ],
  atalhos: [[{ x: 330, y: 640 }, { x: 480, y: 810 }], [{ x: 700, y: 260 }, { x: 450, y: 330 }], [{ x: 1410, y: 650 }, { x: 1680, y: 800 }], [{ x: 1680, y: 350 }, { x: 1120, y: 260 }]],
  botao: { x: 900, y: 550 }, consertos: [{ x: 1420, y: 520, nome: "Estúdio" }, { x: 1350, y: 120, nome: "Auditório" }],
};
const RECTS = MAPA.salas.concat(MAPA.corredores);
const dentro = (x, y) => RECTS.some(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
const livre = (x, y) => [[-13, -8], [13, -8], [-13, 10], [13, 10]].every(([dx, dy]) => dentro(x + dx, y + dy));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

window._desD = null;
const D = { eu: null, outros: {}, joy: null, raf: 0, sync: 0, ultimaReuniao: 0, intro: 0, tarefaAberta: false, cv: null, dir: 1, passo: 0, ultEnvio: 0 };
window._desD = D;
window._desParar = () => { cancelAnimationFrame(D.raf); D.raf = 0; clearInterval(D.sync); D.sync = 0; D.eu = null; D.outros = {}; const t = $("#ds-tarefa"); if (t) t.remove(); document.body.classList.remove("gx-cheia"); };
function inicio(idx){ const a = idx / 10 * Math.PI * 2; return { x: MAPA.botao.x + Math.cos(a) * 95, y: MAPA.botao.y + 30 + Math.sin(a) * 70 }; }

window._desSync = async function(){
  const v = S.visao; if (!v) return;
  const eu = D.eu, mudou = eu && (Date.now() - D.ultEnvio > 1500 || !D.ultPos || Math.abs(D.ultPos.x - eu.x) + Math.abs(D.ultPos.y - eu.y) > 2);
  const r = await rpc("games_sync", { p_token: sessao.token, p_partida: S.id, p_x: mudou ? eu.x : null, p_y: mudou ? eu.y : null, p_versao: S.v });
  if (mudou) { D.ultPos = { x: eu.x, y: eu.y }; D.ultEnvio = Date.now(); }
  if (r.agora) S.offset = r.agora - Date.now();
  const agora = performance.now();
  for (const [id, [x, y]] of Object.entries(r.pos || {})) { const o = D.outros[id]; if (!o) D.outros[id] = { x, y, de: { x, y }, para: { x, y }, t: agora }; else { o.de = { x: o.x, y: o.y }; o.para = { x, y }; o.t = agora; if (o.para.x !== o.de.x) o.dir = o.para.x > o.de.x ? 1 : -1; } }
  if (r.visao && r.v > S.v) window._gAplicar(r.v, r.visao);
};

/* ---------------- tela ---------------- */
U.S.desMapa = MAPA;
window.gRegistrar("desconectados", {
  manter: true,
  chave: v => JSON.stringify([v.g.f === "jogando" ? "j" : "r", v.g.nReuniao, v.g.vivo, v.g.papel]),
  html(v, el) {
    const g = v.g, eu = EU();
    document.body.classList.add("gx-cheia");
    if (!D.eu) { const k = v.jogadores.findIndex(j => j.id === eu); D.eu = inicio(k); D.intro = Date.now() + 4500; D.ultimaReuniao = g.nReuniao; }
    if (g.f === "jogando" && g.nReuniao !== D.ultimaReuniao) { const k = v.jogadores.findIndex(j => j.id === eu); D.eu = inicio(k); D.ultimaReuniao = g.nReuniao; }
    el.innerHTML = `<div class="dc" id="dc"><canvas id="dc-cv"></canvas>
      <div class="dc-topo"><button class="gx-sair" id="gx-sair">✕</button>
        <div class="dc-prog"><small>📡 Sinal do retiro</small><div><i id="dc-prog"></i></div></div>
        <span class="dc-papel ${g.papel}">${g.papel === "imp" ? "📵 Desconectado" : "📡 Reconectado"}${g.vivo ? "" : " · 👻"}</span></div>
      <div class="dc-alerta hidden" id="dc-alerta"></div>
      <details class="dc-tar" id="dc-tar" open><summary>${g.papel === "imp" ? "Tarefas (de mentira)" : "Suas tarefas"}</summary><ul id="dc-lista"></ul></details>
      <div class="dc-bts">
        ${g.papel === "imp" && g.vivo ? `<button class="dc-b sab" id="dc-sab">⚡<small>Sabotar</small></button><button class="dc-b at hidden" id="dc-at">🕳️<small>Atalho</small></button><button class="dc-b mat" id="dc-mat">📵<small>Desconectar</small></button>` : ""}
        <button class="dc-b rep hidden" id="dc-rep">🚨<small>Reportar</small></button>
        <button class="dc-b usar" id="dc-usar" disabled>✋<small>Usar</small></button></div>
      <div class="dc-dica">Arraste o dedo na tela para andar</div>
      <div class="dc-intro ${Date.now() < D.intro ? "" : "hidden"}" id="dc-intro"><div>${g.papel === "imp" ? `<b class="imp">Você é um DESCONECTADO</b><small>Derrube o sinal sem ninguém perceber.${g.parceiros.length ? "<br>Seu parceiro: " + g.parceiros.map(p => esc(nomeJ(p))).join(", ") : ""}</small>` : `<b>Você é um RECONECTADO</b><small>Faça suas tarefas e descubra quem são os Desconectados.</small>`}</div></div>
      <div class="dc-reu hidden" id="dc-reu"></div></div>`;
    U.ligarSair = U.ligarSair; $("#gx-sair").onclick = () => { abrirModal(`<h3>Sair da partida?</h3><p>Você vira fantasma e deixa a galera na mão.</p><button class="btn" id="gx-sim">Sair</button><button class="btn claro" onclick="fecharModal()">Continuar</button>`);
      $("#gx-sim").onclick = async () => { fecharModal(); await agir("sair", {}, true); window.gFechar(); window.abrirGame("desconectados"); }; };
    D.cv = $("#dc-cv"); ajustar(); controles();
    $("#dc-usar").onclick = usar;
    const rep = $("#dc-rep"); rep.onclick = () => { const c = corpoPerto(); if (c) agir("reportar", { corpo: c.id }); };
    const mat = $("#dc-mat"); if (mat) mat.onclick = () => { const a = alvoPerto(); if (a) agir("desconectar", { alvo: a }); };
    const at = $("#dc-at"); if (at) at.onclick = () => { const p = atalhoPerto(); if (p) { D.eu = { x: p.x, y: p.y + 20 }; } };
    const sab = $("#dc-sab"); if (sab) sab.onclick = () => {
      abrirModal(`<h3>⚡ Sabotar</h3><button class="btn amarelo" id="sb-ap">💡 Apagão (a galera enxerga pouco por 30 s)</button><button class="btn amarelo" id="sb-rd">📻 Derrubar a rádio (se não consertarem em 45 s, vocês vencem!)</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
      $("#sb-ap").onclick = () => { fecharModal(); agir("sabotar", { tipo: "apagao" }); }; $("#sb-rd").onclick = () => { fecharModal(); agir("sabotar", { tipo: "radio" }); }; };
    this.atualizar(v);
    if (!D.raf) loop(); if (!D.sync) D.sync = 1;
  },
  atualizar(v) {
    const g = v.g; if (!$("#dc")) return;
    $("#dc-prog").style.width = Math.round(g.progresso * 100) + "%";
    $("#dc-lista").innerHTML = g.tarefas.map(t => { const d = MAPA.tarefas.find(x => x.id === t.id); return `<li class="${t.feita ? "ok" : ""}">${t.feita ? "✓" : "•"} ${esc(d.nome)}</li>`; }).join("");
    const al = $("#dc-alerta");
    if (g.sab && (g.sab.tipo === "radio" || g.papel !== "imp")) { al.classList.remove("hidden"); al.innerHTML = g.sab.tipo === "radio" ? `📻 RÁDIO FORA DO AR! Duas pessoas: painéis do Estúdio e do Auditório ao mesmo tempo ${timer(g.sab.ate)}` : `💡 APAGÃO! Vá ao painel do Estúdio para religar ${timer(g.sab.ate)}`; }
    else if (g.eventos.length && Date.now() - (D.evT || 0) < 4000) { al.classList.remove("hidden"); }
    else al.classList.add("hidden");
    reuniao(v);
  },
});

/* ---------------- reunião de emergência ---------------- */
function reuniao(v){
  const g = v.g, r = g.reuniao, box = $("#dc-reu"); if (!box) return;
  if (!r || g.f === "jogando") { box.classList.add("hidden"); return; }
  box.classList.remove("hidden");
  const vivos = v.jogadores.filter(j => g.vivos[j.id]), eu = EU();
  let h = `<div class="dc-reu-in"><div class="dc-sino">🔔</div><h3>${r.corpo ? `${esc(pr(nomeJ(r.chamou)))} encontrou ${esc(pr(nomeJ(r.corpo)))} sem sinal!` : `${esc(pr(nomeJ(r.chamou)))} chamou uma reunião de emergência!`}</h3>`;
  if (g.f === "discussao") h += `<p class="dc-fala">🗣️ Reúnam-se em roda e conversem cara a cara!<br>Quem estava onde? Quem viu algo suspeito?</p><div class="dc-t">Votação em ${timer(r.ate)}</div>`;
  if (g.f === "votacao") {
    const posso = g.vivo && r.meuVoto === null;
    h += `<div class="dc-t">Votem! ${timer(r.ate)}</div><div class="gx-votos">${vivos.filter(j => j.id !== eu).map(j => `<button class="gx-voto ${r.meuVoto === j.id ? "on" : ""}" data-v="${j.id}" ${posso ? "" : "disabled"}>${avatar(j.id, 30)} ${esc(j.nome)} ${r.votaram.includes(j.id) ? "<small>✓ votou</small>" : ""}</button>`).join("")}
      <button class="gx-voto ${r.meuVoto === "pular" ? "on" : ""}" data-v="pular" ${posso ? "" : "disabled"}>⏭️ Pular voto</button></div>
      <p class="gx-miud">${g.vivo ? (r.meuVoto ? "Voto registrado." : "Escolha com cuidado…") : "Fantasmas não votam."} ${r.votaram.length}/${vivos.length} votaram</p>`;
  }
  if (g.f === "ejecao") {
    const cont = {}; Object.values(r.votos || {}).forEach(a => cont[a] = (cont[a] || 0) + 1);
    h += r.ejetado ? `<div class="dc-ej">${avatar(r.ejetado, 64)}<b>${esc(nomeJ(r.ejetado))} foi expulso.</b><span class="${r.eraImp ? "imp" : ""}">${r.eraImp ? "Era um Desconectado! 🎯" : "Não era um Desconectado… 😬"}</span></div>`
      : `<div class="dc-ej"><b>Ninguém foi expulso.</b><span>${cont.pular ? cont.pular + " pularam o voto" : "A votação empatou."}</span></div>`;
  }
  box.innerHTML = h + `</div>`;
  $$("#dc-reu [data-v]").forEach(b => b.onclick = () => agir("votar", { alvo: b.dataset.v }));
}

/* ---------------- controles ---------------- */
function ajustar(){ const c = D.cv; if (!c) return; const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); c.width = r.width * dpr; c.height = r.height * dpr; D.dpr = dpr; }
window.addEventListener("resize", () => D.cv && ajustar());
function controles(){
  const c = D.cv, teclas = {};
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); D.joy = { ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 }; };
  c.onpointermove = e => { if (!D.joy) return; let dx = e.clientX - D.joy.ox, dy = e.clientY - D.joy.oy; const m = Math.hypot(dx, dy); if (m > 60) { dx *= 60 / m; dy *= 60 / m; } D.joy.dx = dx / 60; D.joy.dy = dy / 60; };
  c.onpointerup = c.onpointercancel = () => { D.joy = null; };
  D.teclas = teclas; window.onkeydown = e => { teclas[e.key] = true; }; window.onkeyup = e => { teclas[e.key] = false; };
}
const tarefaPerto = () => { const g = S.visao.g; return g.tarefas.filter(t => !t.feita).map(t => MAPA.tarefas.find(x => x.id === t.id)).find(t => dist(D.eu, t) < 85); };
const consertoPerto = () => { const g = S.visao.g; if (!g.sab || !g.vivo) return null; const k = MAPA.consertos.findIndex((c, i) => dist(D.eu, c) < 85 && (g.sab.tipo === "radio" || i === 0)); return k >= 0 ? k : null; };
const botaoPerto = () => S.visao.g.vivo && !S.visao.g.botaoUsado && dist(D.eu, MAPA.botao) < 120;
const corpoPerto = () => S.visao.g.vivo && S.visao.g.corpos.find(c => dist(D.eu, c) < 150);
const atalhoPerto = () => { for (const [a, b] of MAPA.atalhos) { if (dist(D.eu, a) < 60) return b; if (dist(D.eu, b) < 60) return a; } return null; };
function alvoPerto(){ const g = S.visao.g; let melhor = null, md = 110;
  for (const [id, o] of Object.entries(D.outros)) { if (!g.vivos[id] || g.parceiros.includes(id) || id === EU()) continue; const d = dist(D.eu, o); if (d < md) { md = d; melhor = id; } } return melhor; }
function usar(){
  const g = S.visao.g, k = consertoPerto();
  if (k !== null) return agir("consertar", { k });
  const t = tarefaPerto(); if (t) return abrirTarefa(t, g.papel === "imp");
  if (botaoPerto()) return abrirModal(`<h3>🔔 Reunião de emergência</h3><p>Chamar todo mundo para a Fogueira agora? Cada um só pode usar o botão uma vez.</p><button class="btn amarelo" id="em-sim">Tocar o sino!</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`), $("#em-sim").onclick = () => { fecharModal(); agir("emergencia"); };
}

/* ---------------- laço do jogo ---------------- */
let ultimo = performance.now(), envio = 0;
function loop(){
  D.raf = requestAnimationFrame(loop);
  const agora = performance.now(), dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
  const v = S.visao; if (!v || v.jogo !== "desconectados" || v.fase !== "jogo" || !D.eu || !D.cv || !document.body.contains(D.cv)) { if (!$("#dc-cv")) window._desParar(); return; }
  const g = v.g, mover = g.f === "jogando" && !D.tarefaAberta && Date.now() > D.intro;
  let dx = 0, dy = 0; if (D.joy) { dx = D.joy.dx; dy = D.joy.dy; }
  const T = D.teclas || {}; if (T.ArrowLeft || T.a) dx = -1; if (T.ArrowRight || T.d) dx = 1; if (T.ArrowUp || T.w) dy = -1; if (T.ArrowDown || T.s) dy = 1;
  if (mover && (dx || dy)) {
    const vel = (g.vivo ? 230 : 280) * dt, nx = D.eu.x + dx * vel, ny = D.eu.y + dy * vel;
    if (!g.vivo) { D.eu.x = Math.max(20, Math.min(MAPA.w - 20, nx)); D.eu.y = Math.max(20, Math.min(MAPA.h - 20, ny)); }
    else { if (livre(nx, D.eu.y)) D.eu.x = nx; if (livre(D.eu.x, ny)) D.eu.y = ny; }
    if (dx) D.dir = dx > 0 ? 1 : -1; D.passo += dt * 10;
  }
  for (const o of Object.values(D.outros)) { const f = Math.min(1, (agora - o.t) / 250); o.x = o.de.x + (o.para.x - o.de.x) * f; o.y = o.de.y + (o.para.y - o.de.y) * f; }
  if (agora - envio > 200 && !S.ocupado) { envio = agora; S.ocupado = true; window._desSync().catch(() => {}).finally(() => { S.ocupado = false; }); }
  desenharMapa(v, agora);
  // botões
  const usarB = $("#dc-usar"); if (usarB) { const k = g.f === "jogando" ? (consertoPerto() !== null || tarefaPerto() || botaoPerto()) : false; usarB.disabled = !k;
    usarB.innerHTML = consertoPerto() !== null ? "🔧<small>Consertar</small>" : botaoPerto() && !tarefaPerto() ? "🔔<small>Emergência</small>" : "✋<small>Usar</small>"; }
  const rep = $("#dc-rep"); if (rep) rep.classList.toggle("hidden", !(g.f === "jogando" && corpoPerto()));
  const mat = $("#dc-mat"); if (mat) { const cd = g.cdMatar - agoraSrv(); mat.disabled = g.f !== "jogando" || cd > 0 || !alvoPerto(); mat.querySelector("small").textContent = cd > 0 ? Math.ceil(cd / 1000) + "s" : "Desconectar"; }
  const sab = $("#dc-sab"); if (sab) { const cd = g.cdSab - agoraSrv(); sab.disabled = g.f !== "jogando" || cd > 0 || !!g.sab; sab.querySelector("small").textContent = cd > 0 ? Math.ceil(cd / 1000) + "s" : "Sabotar"; }
  const at = $("#dc-at"); if (at) at.classList.toggle("hidden", !(g.f === "jogando" && atalhoPerto()));
  const intro = $("#dc-intro"); if (intro && Date.now() > D.intro) intro.classList.add("hidden");
}
function desenharMapa(v, agora){
  const c = D.cv, ctx = c.getContext("2d"), g = v.g, W = c.width, H = c.height, esc2 = W / 640;
  const cam = { x: D.eu.x - W / esc2 / 2, y: D.eu.y - H / esc2 / 2 };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#1E3A2B"; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(esc2, 0, 0, esc2, -cam.x * esc2, -cam.y * esc2);
  // grama com pontinhos
  ctx.fillStyle = "#24452F"; for (let x = Math.floor(cam.x / 60) * 60; x < cam.x + W / esc2; x += 60) for (let y = Math.floor(cam.y / 60) * 60; y < cam.y + H / esc2; y += 60) ctx.fillRect(x + ((y / 60) % 2) * 30, y, 4, 4);
  ctx.fillStyle = "#CDB89A"; for (const r of MAPA.corredores) ctx.fillRect(r.x, r.y, r.w, r.h);
  for (const s of MAPA.salas) {
    ctx.fillStyle = "#EFE4D2"; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.fillStyle = s.cor + "66"; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = "#4A3024"; ctx.lineWidth = 6; ctx.strokeRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = "#4A3024"; ctx.font = "800 22px 'Museo Sans', Montserrat, sans-serif"; ctx.fillText(s.nome, s.x + 14, s.y + 30);
    moveis(ctx, s, agora);
  }
  ctx.fillStyle = "#CDB89A"; for (const r of MAPA.corredores) ctx.fillRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6); // abre as portas
  // atalhos
  for (const par of MAPA.atalhos) for (const p of par) { ctx.fillStyle = "#555"; ctx.fillRect(p.x - 18, p.y - 12, 36, 24); ctx.strokeStyle = "#999"; ctx.lineWidth = 2; for (let i = -12; i <= 12; i += 6) { ctx.beginPath(); ctx.moveTo(p.x + i, p.y - 10); ctx.lineTo(p.x + i, p.y + 10); ctx.stroke(); } }
  // botão de emergência
  const b = MAPA.botao; ctx.fillStyle = "#7A5641"; ctx.fillRect(b.x - 6, b.y - 10, 12, 50); ctx.fillStyle = "#E63946"; ctx.beginPath(); ctx.arc(b.x, b.y - 14, 18, 0, 7); ctx.fill(); ctx.font = "20px sans-serif"; ctx.fillText("🔔", b.x - 11, b.y - 6);
  // painéis de conserto
  if (g.sab) MAPA.consertos.forEach((p, i) => { if (g.sab.tipo === "apagao" && i) return; const pul = 0.5 + 0.5 * Math.sin(agora / 150); ctx.fillStyle = `rgba(230,57,70,${0.4 + pul * 0.5})`; ctx.fillRect(p.x - 22, p.y - 22, 44, 44); ctx.font = "26px sans-serif"; ctx.fillText(g.sab.fix.includes(String(i)) ? "✅" : "🔧", p.x - 14, p.y + 9); });
  // tarefas
  for (const t of g.tarefas) { if (t.feita) continue; const d = MAPA.tarefas.find(x => x.id === t.id), pul = 1 + 0.15 * Math.sin(agora / 200);
    ctx.fillStyle = "rgba(245,194,63,.9)"; ctx.beginPath(); ctx.arc(d.x, d.y, 20 * pul, 0, 7); ctx.fill(); ctx.fillStyle = "#2F1D14"; ctx.font = "900 24px sans-serif"; ctx.fillText("!", d.x - 5, d.y + 9); }
  // corpos
  for (const k of g.corpos) { boneco(ctx, k.x, k.y, g.cor[k.id], "", 1, agora, true); ctx.font = "22px sans-serif"; ctx.fillText("📵", k.x - 11, k.y - 30); }
  // jogadores
  const eu = EU(), vivoEu = g.vivo;
  for (const [id, o] of Object.entries(D.outros)) { if (!g.vivos[id] && vivoEu) continue; boneco(ctx, o.x, o.y, g.cor[id], pr(nomeJ(id)), g.vivos[id] ? 1 : .45, agora, false, o.dir || 1, g.parceiros.includes(id)); }
  boneco(ctx, D.eu.x, D.eu.y, g.cor[eu], pr(nomeJ(eu)), vivoEu ? 1 : .5, agora, false, D.dir, g.papel === "imp");
  // visão
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const raio = (g.papel === "imp" ? 380 : g.sab && g.sab.tipo === "apagao" ? 115 : 290) * esc2 * (vivoEu ? 1 : 1.3), cx = W / 2, cy = H / 2;
  const grad = ctx.createRadialGradient(cx, cy, raio * .65, cx, cy, raio); grad.addColorStop(0, "rgba(0,0,0,0)"); grad.addColorStop(1, "rgba(5,10,8,.93)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
}
function boneco(ctx, x, y, cor, nome, alfa, agora, caido, dir = 1, marcado){
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  if (caido) { ctx.rotate(Math.PI / 2); }
  else ctx.scale(dir, 1);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 24, 18, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = cor; roundRect(ctx, -16, -6, 32, 30, 10); ctx.fill();                           // moletom
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-3, 0, 6, 12);                               // zíper
  ctx.fillStyle = "#F2C9A0"; ctx.beginPath(); ctx.arc(0, -16, 13, 0, 7); ctx.fill();                 // cabeça
  ctx.fillStyle = "#3A251B"; ctx.beginPath(); ctx.arc(0, -20, 13, Math.PI, 0); ctx.fill();           // cabelo
  ctx.fillStyle = "#2F1D14"; ctx.fillRect(3, -17, 3, 4);                                             // olho
  ctx.strokeStyle = cor; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -16, 15, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); // fone
  ctx.restore();
  if (nome) { ctx.save(); ctx.globalAlpha = alfa; ctx.font = "800 15px 'Museo Sans', Montserrat, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = marcado ? "#FF6B6B" : "#fff"; ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.lineWidth = 3; ctx.strokeText(nome, x, y - 36); ctx.fillText(nome, x, y - 36); ctx.restore(); }
}
function roundRect(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function moveis(ctx, s, agora){
  ctx.save();
  if (s.id === "refeitorio") { ctx.fillStyle = "#A47148"; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ctx.fillRect(s.x + 120 + i * 100, s.y + 90 + j * 110, 70, 40); }
  if (s.id === "dormitorios") { for (let i = 0; i < 6; i++) { ctx.fillStyle = "#6D4C41"; ctx.fillRect(s.x + 60 + i * 75, s.y + 120, 50, 80); ctx.fillStyle = "#fff"; ctx.fillRect(s.x + 64 + i * 75, s.y + 124, 42, 18); } }
  if (s.id === "auditorio") { ctx.fillStyle = "#5E3E2E"; ctx.fillRect(s.x + 120, s.y + 50, 180, 30); ctx.fillStyle = "#7A5641"; for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) ctx.fillRect(s.x + 70 + j * 50, s.y + 130 + i * 40, 34, 20); }
  if (s.id === "fogueira") { const cx = s.x + s.w / 2, cy = s.y + s.h / 2 + 50; ctx.fillStyle = "#6D4C41"; ctx.fillRect(cx - 30, cy + 8, 60, 10);
    for (let i = 0; i < 3; i++) { const h = 30 + 8 * Math.sin(agora / 120 + i * 2); ctx.fillStyle = ["#E63946", "#F4A261", "#FFD166"][i]; ctx.beginPath(); ctx.moveTo(cx - 22 + i * 6, cy + 10); ctx.quadraticCurveTo(cx, cy - h - i * 4, cx + 22 - i * 6, cy + 10); ctx.fill(); }
    ctx.fillStyle = "#7A5641"; for (let a = 0; a < 6; a++) { const ang = a / 6 * Math.PI * 2; ctx.fillRect(cx + Math.cos(ang) * 95 - 20, cy - 30 + Math.sin(ang) * 70 - 6, 40, 12); } }
  if (s.id === "estudio") { ctx.fillStyle = "#3A251B"; ctx.fillRect(s.x + 100, s.y + 80, 140, 50); ctx.fillStyle = "#999"; ctx.fillRect(s.x + 160, s.y + 60, 6, 24); ctx.beginPath(); ctx.arc(s.x + 163, s.y + 56, 9, 0, 7); ctx.fill(); }
  if (s.id === "quadra") { ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 4; ctx.strokeRect(s.x + 40, s.y + 50, s.w - 80, s.h - 90); ctx.beginPath(); ctx.moveTo(s.x + s.w / 2, s.y + 50); ctx.lineTo(s.x + s.w / 2, s.y + s.h - 40); ctx.stroke(); ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h / 2 + 5, 40, 0, 7); ctx.stroke(); }
  if (s.id === "lago") { ctx.fillStyle = "#2E86C1"; ctx.beginPath(); ctx.ellipse(s.x + s.w / 2 + 20, s.y + s.h / 2 + 30, 150, 70, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#8D6E63"; ctx.fillRect(s.x + 330, s.y + 30, 20, 120); }
  if (s.id === "cozinha") { ctx.fillStyle = "#9E9E9E"; ctx.fillRect(s.x + 30, s.y + 50, 240, 30); ctx.fillStyle = "#616161"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(s.x + 60 + i * 55, s.y + 65, 9, 0, 7); ctx.fill(); } }
  ctx.restore();
}

/* ---------------- minijogos das tarefas ---------------- */
const VERSOS = [["“O Senhor é o meu ___; nada me faltará”", ["pastor", "rei", "escudo"], 0], ["“Eu sou a videira, vós, as ___”", ["folhas", "varas", "raízes"], 1], ["“Eis que estou à porta e ___”", ["chamo", "espero", "bato"], 2], ["“Lâmpada para os meus pés é tua ___”", ["palavra", "lei", "luz"], 0]];
function abrirTarefa(t, fingindo){
  D.tarefaAberta = true;
  const box = document.createElement("div"); box.id = "ds-tarefa"; box.className = "dc-tarefa"; document.body.appendChild(box);
  const fechar = () => { box.remove(); D.tarefaAberta = false; };
  const ok = () => { box.querySelector(".dc-tcorpo").innerHTML = `<div class="dc-tok">✅ Tarefa concluída!</div>`; setTimeout(fechar, 700); if (!fingindo) agir("tarefa", { id: t.id }); else toast("Você fingiu muito bem. 😉"); };
  box.innerHTML = `<div class="dc-tin"><div class="dc-tcab"><b>${esc(t.nome)}</b><button id="dt-x">✕</button></div><div class="dc-tcorpo"></div></div>`;
  box.querySelector("#dt-x").onclick = fechar;
  const c = box.querySelector(".dc-tcorpo"), mist = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  if (t.tipo === "fios") {
    const cores = mist(["#E63946", "#F5C23F", "#2A9D8F", "#457B9D"]), dir = mist(cores.slice()); let sel = null, feitos = 0;
    c.innerHTML = `<p>Ligue cada fio à mesma cor.</p><div class="dt-fios"><div>${cores.map(k => `<button class="dt-f e" data-c="${k}" style="background:${k}"></button>`).join("")}</div><div>${dir.map(k => `<button class="dt-f d" data-c="${k}" style="background:${k}"></button>`).join("")}</div></div>`;
    c.querySelectorAll(".dt-f.e").forEach(b => b.onclick = () => { if (b.disabled) return; c.querySelectorAll(".dt-f.e").forEach(x => x.classList.remove("on")); b.classList.add("on"); sel = b; });
    c.querySelectorAll(".dt-f.d").forEach(b => b.onclick = () => { if (!sel || b.disabled) return; if (sel.dataset.c === b.dataset.c) { sel.disabled = b.disabled = true; sel.textContent = b.textContent = "✓"; sel.classList.remove("on"); sel = null; if (++feitos === 4) ok(); } else { b.classList.add("treme"); setTimeout(() => b.classList.remove("treme"), 300); } });
  } else if (t.tipo === "radio") {
    const alvo = 88 + Math.floor(Math.random() * 20);
    c.innerHTML = `<p>Sintonize a Rádio Reconectados: <b>${alvo}.${Math.floor(Math.random() * 9)} FM</b></p><div class="dt-dial" id="dt-dial">88.0</div><input type="range" min="880" max="1080" value="880" id="dt-r"><p class="gx-miud">Deixe no número certo por um segundo.</p>`;
    let tm = null; const r = c.querySelector("#dt-r"); r.oninput = () => { const f = r.value / 10; c.querySelector("#dt-dial").textContent = f.toFixed(1); clearTimeout(tm); if (Math.floor(f) === alvo) tm = setTimeout(ok, 900); };
  } else if (t.tipo === "louca") {
    let n = 0; c.innerHTML = `<p>Esfregue cada prato até brilhar (toque várias vezes).</p><div class="dt-pratos">${[0, 1, 2].map(i => `<button class="dt-prato" data-i="${i}" data-n="0">🍽️</button>`).join("")}</div>`;
    c.querySelectorAll(".dt-prato").forEach(b => b.onclick = () => { const k = Number(b.dataset.n) + 1; b.dataset.n = k; b.style.filter = `brightness(${1 + k * .1})`; if (k === 5) { b.disabled = true; b.textContent = "✨"; if (++n === 3) ok(); } });
  } else if (t.tipo === "fogo" || t.tipo === "encher") {
    c.innerHTML = `<p>${t.tipo === "fogo" ? "Segure o botão para soprar até a barra encher." : "Segure o botão para encher até a marca."}</p><div class="dt-bar"><i id="dt-b"></i></div><button class="btn amarelo" id="dt-s">${t.tipo === "fogo" ? "🔥 Segure" : "💧 Segure"}</button>`;
    let v = 0, seg = false; const s = c.querySelector("#dt-s"), bar = c.querySelector("#dt-b");
    s.onpointerdown = () => seg = true; s.onpointerup = s.onpointerleave = s.onpointercancel = () => seg = false;
    const it = setInterval(() => { if (!document.body.contains(bar)) return clearInterval(it); v = Math.max(0, Math.min(100, v + (seg ? 4 : -1.5))); bar.style.width = v + "%"; if (v >= 100) { clearInterval(it); ok(); } }, 50);
  } else if (t.tipo === "disjuntor") {
    const alvo = [0, 1, 2, 3, 4].map(() => Math.random() < .5), est = alvo.map(x => !x);
    c.innerHTML = `<p>Deixe os interruptores iguais ao desenho.</p><div class="dt-alvo">${alvo.map(x => `<i class="${x ? "on" : ""}"></i>`).join("")}</div><div class="dt-sw">${est.map((x, i) => `<button class="${x ? "on" : ""}" data-i="${i}"></button>`).join("")}</div>`;
    c.querySelectorAll(".dt-sw button").forEach(b => b.onclick = () => { const i = Number(b.dataset.i); est[i] = !est[i]; b.classList.toggle("on", est[i]); if (est.every((x, k) => x === alvo[k])) ok(); });
  } else if (t.tipo === "ordenar") {
    const nums = mist([1, 2, 3, 4, 5, 6]); let prox = 1;
    c.innerHTML = `<p>Toque do 1 ao 6, em ordem.</p><div class="dt-nums">${nums.map(n => `<button data-n="${n}">${n}</button>`).join("")}</div>`;
    c.querySelectorAll(".dt-nums button").forEach(b => b.onclick = () => { if (Number(b.dataset.n) === prox) { b.disabled = true; if (++prox > 6) ok(); } else { prox = 1; c.querySelectorAll(".dt-nums button").forEach(x => x.disabled = false); } });
  } else {
    const [txt, ops, k] = VERSOS[Math.floor(Math.random() * VERSOS.length)];
    c.innerHTML = `<p>Complete o versículo do telão:</p><p><b>${txt}</b></p><div class="gx-ops">${ops.map((o, i) => `<button class="gx-op" data-i="${i}">${o}</button>`).join("")}</div>`;
    c.querySelectorAll("[data-i]").forEach(b => b.onclick = () => Number(b.dataset.i) === k ? ok() : (b.disabled = true));
  }
}

/* ================= BOMBA-RELÓGIO (offline, um celular passando de mão em mão) ================= */
const TEMAS = ["Personagens do Antigo Testamento", "Livros da Bíblia", "Animais da arca", "Coisas que a gente leva para o retiro", "Cidades bíblicas", "Frutas", "Louvores que você sabe cantar", "Discípulos de Jesus", "Milagres de Jesus",
  "Pessoas da sua equipe", "Mulheres da Bíblia", "Coisas que tem no refeitório", "Cores", "Profissões que aparecem na Bíblia", "Países", "Comidas de São Luís", "Parábolas de Jesus", "Instrumentos musicais", "Coisas que tem na natureza", "Frutos do Espírito"];
const PRENDAS = ["Imite um animal da arca 🦁", "Cante o refrão de um louvor 🎵", "Faça um elogio sincero para quem está à sua direita 💛", "Fale um versículo de cor 📖", "Dance por 10 segundos 💃", "Conte uma coisa engraçada que aconteceu no retiro 😂", "Faça a pose de um personagem bíblico 🗿", "Ore em uma frase pela pessoa à sua esquerda 🙏"];
let BB = { t: null, som: null };
window.bombaRelogio = function(el){
  const temas = TEMAS.slice().sort(() => Math.random() - .5); let k = 0;
  const tela = () => { clearTimeout(BB.t); el.innerHTML = `<div class="gx-cab"><button class="gx-sair" id="bb-x">✕</button><b>💣 Bomba-relógio</b></div>
    <div class="bb"><p class="gx-miud gx-centro">Um celular só. Formem uma roda!</p><div class="bb-bomba">💣</div>
    <ol class="gx-reg">${["Leia o tema em voz alta.", "Fale uma resposta e passe o celular para quem está do lado.", "Não vale repetir nem demorar!", "Quem estiver com o celular quando explodir paga uma prenda."].map(r => `<li>${r}</li>`).join("")}</ol>
    <button class="btn amarelo bb-go" id="bb-go">Acender o pavio 🔥</button></div>`;
    $("#bb-x").onclick = () => { clearTimeout(BB.t); window.voltarGames(); }; $("#bb-go").onclick = rodada; };
  const rodada = () => {
    const tema = temas[k++ % temas.length], dur = 18000 + Math.random() * 37000, ini = Date.now();
    el.innerHTML = `<div class="gx-cab"><button class="gx-sair" id="bb-x">✕</button><b>💣 Bomba-relógio</b></div><div class="bb ativa"><small>Tema</small><h2 class="bb-tema">${esc(tema)}</h2>
      <div class="bb-bomba pulsa" id="bb-b">💣</div><p class="bb-passa">Fale uma resposta e PASSE O CELULAR! 👉</p><button class="btn claro" id="bb-novo">Trocar tema</button></div>`;
    $("#bb-x").onclick = () => { clearTimeout(BB.t); window.voltarGames(); }; $("#bb-novo").onclick = rodada;
    const ac = window.AudioContext || window.webkitAudioContext; let au = null; try { au = new ac(); } catch (e) {}
    const tic = () => { const f = (Date.now() - ini) / dur; if (f >= 1) return boom(); const b = $("#bb-b"); if (b) b.style.animationDuration = Math.max(.15, 1 - f * .85) + "s";
      if (au) { const o = au.createOscillator(), gn = au.createGain(); o.frequency.value = 900 + f * 500; gn.gain.value = .08; o.connect(gn); gn.connect(au.destination); o.start(); o.stop(au.currentTime + .05); }
      BB.t = setTimeout(tic, Math.max(120, 700 - f * 580)); };
    const boom = () => { if (navigator.vibrate) navigator.vibrate([300, 100, 500]);
      if (au) { const n = au.createBufferSource(), buf = au.createBuffer(1, au.sampleRate * .8, au.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); n.buffer = buf; n.connect(au.destination); n.start(); }
      el.innerHTML = `<div class="gx-cab"><button class="gx-sair" id="bb-x">✕</button><b>💣 Bomba-relógio</b></div><div class="bb boom"><div class="bb-bum">💥 BUM!</div><p>Quem está com o celular paga a prenda:</p><h3>${PRENDAS[Math.floor(Math.random() * PRENDAS.length)]}</h3>
        <button class="btn amarelo" id="bb-de">Próxima rodada</button></div>`;
      $("#bb-x").onclick = () => window.voltarGames(); $("#bb-de").onclick = rodada; };
    BB.t = setTimeout(tic, 400);
  };
  tela();
};

/* ---------------- estilos ---------------- */
const css = document.createElement("style");
css.textContent = `
body.gx-cheia .abas,body.gx-cheia header,body.gx-cheia .topo{display:none!important}
.dc{position:fixed;inset:0;z-index:180;background:#0d1a13;touch-action:none;user-select:none;-webkit-user-select:none}
.dc canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.dc-topo{position:absolute;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));display:flex;gap:8px;align-items:center;z-index:2}
.dc-topo .gx-sair{background:rgba(0,0,0,.45);color:#fff}
.dc-prog{flex:1;background:rgba(0,0,0,.45);border-radius:12px;padding:5px 8px;color:#fff}.dc-prog small{font-size:10.5px;font-weight:800}.dc-prog div{height:8px;border-radius:6px;background:rgba(255,255,255,.2);overflow:hidden;margin-top:3px}.dc-prog i{display:block;height:100%;background:#8AC926;transition:width .5s}
.dc-papel{background:rgba(0,0,0,.55);color:#8AC926;font-weight:900;font-size:12px;padding:8px 10px;border-radius:12px}.dc-papel.imp{color:#FF6B6B}
.dc-alerta{position:absolute;left:8px;right:8px;top:calc(62px + env(safe-area-inset-top));z-index:2;background:rgba(200,40,40,.92);color:#fff;font-weight:900;font-size:13px;padding:8px 10px;border-radius:12px;animation:rlPulsa 1s infinite}
.dc-alerta .gx-timer b{color:#fff}
.dc-tar{position:absolute;left:8px;top:calc(62px + env(safe-area-inset-top));z-index:1;background:rgba(0,0,0,.5);color:#fff;border-radius:12px;padding:6px 10px;font-size:12px;max-width:60%;margin-top:42px}
.dc-tar summary{font-weight:900;cursor:pointer}.dc-tar ul{margin:4px 0 0;padding:0;list-style:none}.dc-tar li{margin:2px 0}.dc-tar li.ok{opacity:.5;text-decoration:line-through}
.dc-bts{position:absolute;right:10px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap-reverse;justify-content:flex-end;gap:10px;z-index:2;max-width:200px}
.dc-b{width:76px;height:76px;border-radius:50%;border:3px solid rgba(255,255,255,.7);background:rgba(0,0,0,.55);color:#fff;font-size:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer}
.dc-b small{font-size:10.5px;font-weight:900}.dc-b:disabled{opacity:.35}.dc-b.usar{background:rgba(245,194,63,.85);color:#2F1D14}.dc-b.rep{background:rgba(230,57,70,.9);animation:rlPulsa 1s infinite}
.dc-b.mat{background:rgba(160,20,30,.85)}.dc-b.sab{background:rgba(80,40,120,.85)}.dc-b.at{background:rgba(60,60,60,.85)}
.dc-dica{position:absolute;left:12px;bottom:calc(20px + env(safe-area-inset-bottom));color:rgba(255,255,255,.55);font-size:12px;font-weight:700;z-index:1;max-width:45%}
.dc-intro{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;padding:20px;animation:rlEntra .4s}
.dc-intro b{display:block;font-size:28px;color:#8AC926;font-weight:900}.dc-intro b.imp{color:#FF6B6B}.dc-intro small{display:block;font-size:15px;margin-top:10px;color:#ddd}
.dc-reu{position:absolute;inset:0;z-index:6;background:rgba(30,18,12,.96);color:#fff;overflow:auto;padding:calc(20px + env(safe-area-inset-top)) 16px 20px}
.dc-reu-in{max-width:460px;margin:0 auto;text-align:center}.dc-sino{font-size:56px;animation:rlPulsa .8s infinite}.dc-reu h3{color:var(--mostarda)}.dc-fala{font-size:17px;line-height:1.5}.dc-t{font-weight:900;font-size:18px;margin:8px 0}
.dc-reu .gx-voto{background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.2)}.dc-reu .gx-voto small{margin-left:auto;font-size:11px;opacity:.7}.dc-reu .gx-miud{color:#ccc}
.dc-ej{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:20px}.dc-ej b{font-size:22px}.dc-ej span{font-size:18px;color:#8AC926;font-weight:800}.dc-ej span.imp{color:#FF6B6B}
.dc-tarefa{position:fixed;inset:0;z-index:260;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px}
.dc-tin{background:#FBF6EE;color:#3A251B;border-radius:20px;width:100%;max-width:380px;padding:14px}.dc-tcab{display:flex;justify-content:space-between;align-items:center}.dc-tcab button{border:0;background:none;font-size:20px}
.dc-tok{font-size:24px;font-weight:900;text-align:center;padding:30px 0;color:#2E7D4F}
.dt-fios{display:flex;justify-content:space-between;margin:12px 0}.dt-fios>div{display:flex;flex-direction:column;gap:10px}.dt-f{width:70px;height:34px;border-radius:8px;border:3px solid transparent;color:#fff;font-weight:900}.dt-f.on{border-color:#2F1D14;transform:scale(1.08)}
.treme{animation:treme .3s}@keyframes treme{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.dt-dial{font-size:44px;font-weight:900;text-align:center;font-family:monospace}#dt-r{width:100%}
.dt-pratos{display:flex;justify-content:space-around;margin:14px 0}.dt-prato{font-size:46px;border:0;background:none}
.dt-bar{height:26px;border-radius:13px;background:#EADCC6;overflow:hidden;margin:12px 0}.dt-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#F4A261,#E63946)}
.dt-alvo,.dt-sw{display:flex;gap:8px;justify-content:center;margin:10px 0}.dt-alvo i{width:26px;height:12px;border-radius:6px;background:#ccc}.dt-alvo i.on{background:#2E7D4F}
.dt-sw button{width:42px;height:70px;border-radius:10px;border:3px solid #5E3E2E;background:linear-gradient(#ddd 50%,#999 50%)}.dt-sw button.on{background:linear-gradient(#2E7D4F 50%,#ddd 50%)}
.dt-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.dt-nums button{height:60px;font-size:26px;font-weight:900;border-radius:14px;border:2px solid #E0D2BE;background:#fff}.dt-nums button:disabled{opacity:.3}
.bb{text-align:center}.bb-bomba{font-size:110px;margin:10px 0}.bb-bomba.pulsa{animation:bbPul 1s infinite}@keyframes bbPul{50%{transform:scale(1.12) rotate(-4deg)}}
.bb-tema{font-size:26px;margin:4px 0;color:var(--cafe)}html.noite .bb-tema{color:var(--mostarda)}.bb-passa{font-weight:900;font-size:18px}.bb-go{font-size:20px;padding:16px}
.bb.boom{animation:bbBoom .5s}@keyframes bbBoom{0%{background:#E63946}100%{background:transparent}}.bb-bum{font-size:64px;font-weight:900;color:#E63946;margin:16px 0}
`;
document.head.appendChild(css);
}
