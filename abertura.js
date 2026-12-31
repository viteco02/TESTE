/* AgaBank · Abertura: as setas da logo se atraem, se tocam, fecham o circuito e o letreiro Reconectados nasce da energia entre elas.
   A cena é desenhada fora da linha principal do app (Worker), então o carregamento do resto do app não a faz engasgar. */
(() => {
const a = document.getElementById("abertura"); if (!a) return;
let cv = a.querySelector("canvas"); const marca = a.querySelector(".ab-marca"), ds = [...a.querySelectorAll("svg path")].map(p => p.getAttribute("d"));

/* tudo o que desenha fica aqui dentro: a mesma função roda no Worker ou, se ele não existir, na página */
function motor(cv, ds, img, avisa){
const g = cv.getContext("2d"), P1 = new Path2D(ds[0]), P2 = new Path2D(ds[1]), TAU = Math.PI * 2;
const tela = (w, h) => { w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h)); if (typeof document === "undefined") return new OffscreenCanvas(w, h); const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
/* medidas da arte oficial (reconectados.png): seta de cima, seta de baixo e letreiro */
const L = { w: 692, h: 336, cima: [408, 6, 279, 99], baixo: [408, 231, 279, 99], txt: [5, 104, 683, 115] };
const OURO = "#F3BE24", QUENTE = "#FFF3C4";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), fase = (t, i, f) => lim((t - i) / (f - i));
const sai = x => 1 - Math.pow(1 - x, 3), entra = x => x * x * x, vai = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, mix = (a, b, k) => a + (b - a) * k, macio = x => x * x * (3 - 2 * x);
const rnd = s => { let x = s | 0; return () => { x = (x + 0x6D2B79F5) | 0; let r = Math.imul(x ^ x >>> 15, 1 | x); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
/* tempos, em segundos */
const T = { chega: .85, puxa: 1.4, toca: 1.6, solta: 2.5, abre: 3.15, txt0: 2.6, txt1: 3.45, marca: 3.7, fim: 5.1 };
/* eixo de cada seta, da cauda à ponta: por onde a corrente corre */
const E1 = [], E2 = [];
for (let i = 0; i <= 12; i++) { const u = i / 12, q = 1 - u; E1.push([q * q * 24 + 2 * q * u * 42 + u * u * 92, q * q * 82 + 2 * q * u * 52 + u * u * 52]); E2.push([q * q * 256 + 2 * q * u * 238 + u * u * 186, q * q * 134 + 2 * q * u * 179 + u * u * 179 - 115.4]); }
for (let i = 1; i <= 18; i++) { E1.push([92 + 187 * i / 18, 52 - 2 * i / 18]); E2.push([186 - 186 * i / 18, 179 + 2 * i / 18 - 115.4]); }

/* o que não muda é pintado uma vez só e reaproveitado em todo quadro: brilho das setas, clarão e letreiro quente */
let W = 0, H = 0, D = 1, S = 1, B1 = null, B2 = null; const PAD = 44;
const quente = tela(img.width, img.height); { const q = quente.getContext("2d"); q.drawImage(img, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = QUENTE; q.fillRect(0, 0, quente.width, quente.height); }
const clarao = tela(256, 256); { const q = clarao.getContext("2d"), r = q.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, "rgba(255,240,190,.95)"], [.16, "rgba(255,205,90,.55)"], [.45, "rgba(243,150,28,.17)"], [1, "rgba(243,150,28,0)"]].forEach(p => r.addColorStop(...p)); q.fillStyle = r; q.fillRect(0, 0, 256, 256); }
function medir(w, h, d){ W = w; H = h; D = d; cv.width = Math.round(W * D); cv.height = Math.round(H * D); S = Math.min(W * .62, 330) / 279;
  const e = S * Math.min(D, 1.5), brilho = p => { const c = tela((279 + PAD * 2) * e, (120 + PAD * 2) * e), q = c.getContext("2d"); q.scale(e, e); q.translate(PAD, PAD); q.lineJoin = "round"; q.globalCompositeOperation = "lighter"; q.strokeStyle = "#F5A81E"; for (let i = 22; i; i--) { q.globalAlpha = .012 + .05 * Math.pow(1 - i / 22, 3); q.lineWidth = i * 3.6; q.stroke(p); } return c; };
  B1 = brilho(P1); B2 = brilho(P2); }

/* ---------- raios: cada um nasce, se contorce sem saltos e some; a forma é sempre função contínua do tempo ---------- */
const formas = new Map();
function forma(s, n){ const k = s * 64 + n; let o = formas.get(k); if (o) return o; if (formas.size > 600) formas.clear(); const r = rnd(s); o = [0, 0]; let d = 1; while (o.length < n + 1) { const m = [o[0]]; for (let i = 1; i < o.length; i++) m.push((o[i - 1] + o[i]) / 2 + (r() - .5) * d, o[i]); o = m; d *= .56; } formas.set(k, o); return o; }
function linha(x1, y1, x2, y2, s, u, n, cresce){ const A = forma(s, n), B = forma(s + 7777, n), k = macio(u), dx = x2 - x1, dy = y2 - y1, p = [], ate = cresce * n; for (let i = 0; i <= n; i++) { if (i > ate + 1) break; const f = Math.min(i, ate) / n, i0 = Math.min(n - 1, Math.floor(f * n)), z = f * n - i0, o = mix(mix(A[i0], A[i0 + 1], z), mix(B[i0], B[i0 + 1], z), k) * .34; p.push([x1 + dx * f - dy * o, y1 + dy * f + dx * o]); } return p; }
function faixa(p, w0, w1){ const n = p.length - 1; if (n < 1) return; const e = [], d = []; for (let i = 0; i <= n; i++) { const A = p[Math.max(0, i - 1)], B = p[Math.min(n, i + 1)], x = B[0] - A[0], y = B[1] - A[1], c = Math.hypot(x, y) || 1, w = mix(w0, w1, i / n); e.push([p[i][0] - y / c * w, p[i][1] + x / c * w]); d.push([p[i][0] + y / c * w, p[i][1] - x / c * w]); } g.moveTo(...e[0]); for (let i = 1; i <= n; i++) g.lineTo(...e[i]); for (let i = n; i >= 0; i--) g.lineTo(...d[i]); g.closePath(); }
function raio(x1, y1, x2, y2, s, u, forca, esp, galhos){
  if (forca < .02) return; const cr = Math.min(1, .25 + u / .22), p = linha(x1, y1, x2, y2, s, u, 16, cr), l = [[p, esp, esp * .28]], r = rnd(s + 31), an0 = Math.atan2(y2 - y1, x2 - x1), c0 = Math.hypot(x2 - x1, y2 - y1);
  for (let m = 0; m < galhos; m++) { const i = 3 + Math.floor(r() * 9), an = an0 + (r() < .5 ? -1 : 1) * (.45 + r() * .65), c = c0 * (.28 + r() * .3), q = p[i], cg = lim((u - .1) / .2); if (q && cg > 0) l.push([linha(q[0], q[1], q[0] + Math.cos(an) * c, q[1] + Math.sin(an) * c, s + 101 + m, u, 8, cg), esp * .55, esp * .15]); }
  for (const [w, o, c] of [[7.5, .1, "#F3951C"], [3.4, .27, "#FFB52E"], [1.15, 1, "#FFF8DF"]]) { g.globalAlpha = o * Math.min(1, forca); g.fillStyle = c; g.beginPath(); for (const [q, a, b] of l) faixa(q, a * w, b * w); g.fill(); } }
/* fonte de raios: nasce um atrás do outro, cada um com a sua vida (P segundos); as fontes são defasadas para nunca apagar tudo junto */
function fonte(id, P, t, f){ const c = t / P + (id * .618) % 1, n = Math.floor(c), u = c - n, s = (id * 9176 + n * 131) | 0; f(rnd(s), u, u < .1 ? u / .1 : Math.pow(1 - (u - .1) / .9, 1.25), s); }
const brilha = (x, y, r, o) => { if (o < .01) return; g.globalAlpha = Math.min(1, o); g.drawImage(clarao, x - r, y - r, r * 2, r * 2); };

function quadro(t){
  g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
  const lw = Math.min(W * .86, 460), k = lw / L.w, lx = (W - lw) / 2, ly = H * .45 - L.h * k / 2, cx = W / 2, cy = H * .45, FECHA = 64, dt = t - T.toca;
  /* aproximação: respiram, são puxadas, batem e devolvem o impacto como mola, sem pulo entre uma fase e outra */
  const z = fase(t, T.chega, T.puxa), respira = 3 + 4 * Math.sin(z * TAU) * Math.sin(z * Math.PI);
  const folga = dt < 0 ? mix(respira, FECHA, entra(fase(t, T.puxa, T.toca))) : FECHA + 9 * Math.exp(-dt * 6.5) * Math.sin(dt * 25);
  const c1 = sai(fase(t, .05, T.chega)), ab = vai(fase(t, T.solta, T.abre)), pulso = dt > 0 ? 1 + .045 * Math.exp(-dt * 5) * Math.sin(Math.min(dt * 14, Math.PI)) : 1;
  const ox = cx - 139.5 * S, oy = cy - 115.5 * S, kf = L.cima[2] * k / 279, e = mix(S, kf, ab);
  const A = { x: mix(ox - (1 - c1) * W * 1.1, lx + L.cima[0] * k, ab), y: mix(oy + folga * S / 2, ly + L.cima[1] * k, ab) };
  const B = { x: mix(ox + (1 - c1) * W * 1.1, lx + L.baixo[0] * k, ab), y: mix(oy - folga * S / 2, ly + L.baixo[1] * k - 132 * kf, ab) };
  const zx = x => cx + (x - cx) * pulso, zy = y => cy + (y - cy) * pulso, pa = (x, y) => [zx(A.x + x * e), zy(A.y + y * e)], pb = (x, y) => [zx(B.x + x * e), zy(B.y + y * e)];
  const energia = macio(fase(t, T.toca - .04, T.toca + .08)) * (1 - macio(fase(t, T.txt1 - .1, T.marca + .4))), calor = dt < 0 ? macio(fase(t, T.toca - .05, T.toca)) * .9 : Math.exp(-dt * 4.5) * .9;
  const vibra = .86 + .1 * Math.sin(t * 17) + .06 * Math.sin(t * 29 + 1);

  g.save(); g.translate(cx, cy); g.scale(pulso, pulso); g.translate(-cx, -cy);
  [[P1, A, 0, B1], [P2, B, 115.4, B2]].forEach(([p, o, dy, br], i) => {
    g.save(); g.translate(o.x, o.y + dy * e); g.scale(e, e); const v = 1 - c1;
    if (v > .004) for (let j = 6; j; j--) { g.globalAlpha = .13 * Math.min(1, v * 3) * (1 - j / 7); const d = (i ? 1 : -1) * j * 34 * v; g.translate(d, 0); g.fillStyle = OURO; g.fill(p); g.translate(-d, 0); }
    if (energia > .01) { g.globalCompositeOperation = "lighter"; g.globalAlpha = energia * vibra; g.drawImage(br, -PAD, -PAD, 279 + PAD * 2, 120 + PAD * 2); g.globalCompositeOperation = "source-over"; }
    g.globalAlpha = 1; g.fillStyle = OURO; g.fill(p); if (calor > .01) { g.globalAlpha = calor; g.fillStyle = QUENTE; g.fill(p); }
    /* a corrente corre por dentro da seta, da cauda à ponta */
    if (energia > .01) { g.clip(p); const E = i ? E2 : E1, n = E.length, pt = v => { const a0 = Math.min(n - 1, Math.floor(v)), a1 = Math.min(n - 1, a0 + 1), z = v - a0; return [mix(E[a0][0], E[a1][0], z), mix(E[a0][1], E[a1][1], z)]; };
      g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 15; g.strokeStyle = QUENTE; g.globalAlpha = energia * .125;
      for (let m = 0; m < 2; m++) { const h = ((Math.max(0, dt) * 1.7 + m * .5 + i * .25) % 1) * (n + 9); for (let c = 1; c <= 18; c++) { const de = Math.max(0, h - c * .56), ate = Math.min(n - 1, h); if (ate <= de) continue; g.beginPath(); g.moveTo(...pt(de)); for (let v = Math.floor(de) + 1; v < ate; v++) g.lineTo(...E[v]); g.lineTo(...pt(ate)); g.stroke(); } } }
    g.restore(); });
  g.restore(); g.globalCompositeOperation = "lighter";

  const D1 = pa(236, 79), D2 = pb(236, 135), F1 = pa(48, 84), F2 = pb(48, 149), N = [[D1, D2], [F1, F2]];
  /* antes do toque: a energia procura a outra seta, cada vez mais forte */
  const q0 = fase(t, T.chega - .15, T.puxa + .05) * (1 - fase(t, T.toca, T.toca + .1));
  if (q0 > 0) { N.forEach(([p, o], i) => { for (let j = 0; j < 3; j++) fonte(1 + i * 3 + j, .3 + j * .05, t, (r, u, v, s) => { const f = lim(q0 * 3 - j); raio(p[0] + (r() - .5) * 18 * S, p[1], o[0] + (r() - .5) * 18 * S, o[1], s, u, v * f, .8 + q0 * .6, j ? 1 : 0); }); brilha((p[0] + o[0]) / 2, (p[1] + o[1]) / 2, 62 * S * (.5 + q0), q0 * .5 * vibra); });
    const f = lim((q0 - .4) / .5); if (f > 0) for (let j = 0; j < 2; j++) fonte(11 + j, .3, t, (r, u, v, s) => { const x = 90 + r() * 100; raio(...pa(x, 67), ...pb(x + (r() - .5) * 50, 164), s, u, v * f, 1.05, 1); }); }
  /* circuito fechado: arcos escapando pelo contorno das setas */
  const q1 = macio(fase(t, T.toca - .03, T.toca + .05)) * (1 - macio(fase(t, T.solta - .1, T.solta + .3)));
  if (q1 > .01) { const golpe = dt > 0 ? Math.exp(-dt * 3.6) : 1;
    N.forEach(([p, o], i) => { const X = (p[0] + o[0]) / 2, Y = (p[1] + o[1]) / 2; brilha(X, Y, (70 + 120 * golpe) * S, q1 * (.42 + .6 * golpe) * vibra); for (let j = 0; j < 4; j++) fonte(20 + i * 4 + j, .28 + j * .035, t, (r, u, v, s) => { const an = r() * TAU + (u - .5) * .35, c = (44 + r() * 62) * S * (1 + golpe); raio(X, Y, X + Math.cos(an) * c, Y + Math.sin(an) * c, s, u, v * q1, 1.25 + golpe * .6, j < 3 ? 1 : 0); }); });
    for (let j = 0; j < 3; j++) fonte(30 + j, .3 + j * .04, t, (r, u, v, s) => { const x = 88 + r() * 108; raio(...pa(x + u * 8, 67), ...pb(x + (r() - .5) * 46 + u * 8, 164), s, u, v * q1, 1.2, 0); });
    for (let j = 0; j < 2; j++) { fonte(36 + j, .36 + j * .05, t, (r, u, v, s) => { const m = 60 + r() * 130; raio(...pa(m, 36), ...pa(m + (r() - .3) * 80, 6 - r() * 52), s, u, v * q1, 1.15, 1); }); fonte(40 + j, .36 + j * .05, t, (r, u, v, s) => { const m = 90 + r() * 130; raio(...pb(m, 195), ...pb(m - (r() - .3) * 80, 225 + r() * 52), s, u, v * q1, 1.15, 1); }); } }
  /* faíscas soltas no toque */
  if (dt > 0 && dt < .95) { const q = rnd(77); g.lineCap = "round"; g.lineWidth = 2; N.forEach(([p]) => { for (let j = 0; j < 22; j++) { const an = q() * TAU, v = (90 + q() * 300) * S, d = .35 + q() * .55, l = dt / d, cor = q() < .5; if (l > 1) continue; const px = u => p[0] + Math.cos(an) * v * u * (1 - u * .5), py = u => p[1] + Math.sin(an) * v * u * (1 - u * .5) + 420 * u * u, tr = Math.max(0, dt - .035); g.globalAlpha = (1 - l) * (1 - l * .4); g.strokeStyle = cor ? QUENTE : "#FFC93C"; g.beginPath(); g.moveTo(px(dt), py(dt)); g.lineTo(px(tr), py(tr)); g.stroke(); } }); }

  /* o letreiro nasce entre as setas e corre para os dois lados, ainda quente */
  const q = fase(t, T.txt0, T.txt1);
  if (q > 0) { const tx = lx + L.txt[0] * k, ty = ly + L.txt[1] * k, tw = L.txt[2] * k, th = L.txt[3] * k, meio = lx + (L.cima[0] + L.cima[2] / 2) * k, u = vai(q), e0 = mix(meio, tx, u), d0 = mix(meio, tx + tw, Math.min(1, u * 1.5));
    const peda = (im, x0, x1, o) => { x0 = Math.max(x0, e0, tx); x1 = Math.min(x1, d0, tx + tw); if (x1 - x0 < .05 || o <= .004) return; g.globalAlpha = o; const f = img.width / tw; g.drawImage(im, (x0 - tx) * f, 0, (x1 - x0) * f, img.height, x0, ty, x1 - x0, th); };
    g.globalCompositeOperation = "source-over"; peda(img, e0, d0, 1);
    const n = 24, fx = tw * .42, apaga = 1 - macio(fase(t, T.txt1 - .12, T.txt1 + .4)); if (apaga > 0) for (let j = 0; j < n; j++) { const o = Math.pow(1 - j / n, 1.5) * apaga, x0 = Math.round((e0 + fx * j / n) * D) / D, x1 = Math.round((e0 + fx * (j + 1) / n) * D) / D, y1 = Math.round((d0 - fx * j / n) * D) / D, y0 = Math.round((d0 - fx * (j + 1) / n) * D) / D; peda(quente, x0, x1, o); peda(quente, y0, y1, o); }
    g.globalCompositeOperation = "lighter"; const vd = 1 - macio(fase(q, .82, 1)), ve = macio(fase(q, 0, .1));
    if (vd > 0) { const dv = vd * ve, dd = dv * (1 - fase(u, .5, .68)); brilha(e0, ty + th / 2, th * 1.25, .75 * dv); brilha(d0, ty + th / 2, th * 1.25, .75 * dd);
      for (let j = 0; j < 3; j++) { fonte(50 + j, .24 + j * .03, t, (r, u, v, s) => raio(e0 + (r() - .5) * 12, ty - 18, e0 + (r() - .5) * 12, ty + th + 16, s, u, v * dv, 1.15, 1)); fonte(54 + j, .24 + j * .03, t, (r, u, v, s) => raio(d0 + (r() - .5) * 12, ty - 18, d0 + (r() - .5) * 12, ty + th + 16, s, u, v * dd, 1.15, 1)); }
      const f = dv * (1 - fase(u, .55, .85)); for (let j = 0; j < 2; j++) { fonte(60 + j, .28, t, (r, u, v, s) => raio(...pa(20 + r() * 40, 78), e0, ty + th * .2, s, u, v * f, 1.15, 1)); fonte(64 + j, .28, t, (r, u, v, s) => raio(...pb(20 + r() * 40, 160), e0, ty + th * .8, s, u, v * f, 1.15, 1)); } } }
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
}
/* laço: tempo real, com passo suavizado; se o aparelho não der conta, baixa a nitidez e mantém o movimento */
let t = 0, ant = 0, media = 0, n = 0, marcou = false, parado = false;
function passo(agora){ if (parado) return; const bruto = ant ? (agora - ant) / 1000 : 0; ant = agora; const d = Math.min(.05, bruto); media = media ? mix(media, d, .12) : d; t += n < 6 ? Math.min(d, .017) : Math.abs(d - media) < .006 ? media : d; n++;
  if (n > 14 && media > .0215 && D > 1.05) { medir(W, H, Math.max(1, D * .75)); n = 0; media = 0; }
  quadro(t); if (!marcou && t > T.marca) { marcou = true; avisa("marca"); } if (t > T.fim) { avisa("fim"); return; } requestAnimationFrame(passo); }
return { medir, quadro, T, anda: () => requestAnimationFrame(passo), para: () => { parado = true; } };
}

let acabou = false, M = null, wk = null; const dens = () => Math.min(window.devicePixelRatio || 1, 2);
const fim = () => { if (acabou) return; acabou = true; a.classList.add("sai"); setTimeout(() => { if (M) M.para(); if (wk) wk.terminate(); a.remove(); }, 420); };
const avisa = m => m === "marca" ? marca.classList.add("on") : m === "fim" ? fim() : 0;
a.addEventListener("click", fim); setTimeout(fim, 12000);
const img = new Image(); img.src = "img/reconectados-texto.png";
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
function naPagina(){ if (M || acabou) return; if (wk) { wk.terminate(); wk = null; const c = document.createElement("canvas"); cv.replaceWith(c); cv = c; } M = motor(cv, ds, img, avisa); M.medir(a.clientWidth, a.clientHeight, dens()); a._quadro = M.quadro; a._T = M.T; a._motor = M;
  if (calmo) { M.quadro(9); marca.classList.add("on"); return setTimeout(fim, 1200); } if (a._pausa) return;
  const vai = () => setTimeout(M.anda, 60); document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", vai, { once: true }) : vai(); }   // sem Worker, espera o app terminar de carregar para não engasgar
async function comecar(){
  if (calmo || a._pausa || !cv.transferControlToOffscreen || !window.Worker || !window.createImageBitmap) return naPagina();
  try { const bmp = await createImageBitmap(img); if (acabou) return;
    const cod = `const motor=${motor.toString()};let M;onmessage=e=>{const d=e.data;if(d.cv){M=motor(d.cv,d.ds,d.img,m=>postMessage(m));M.medir(d.w,d.h,d.d);postMessage("ok");M.anda()}else if(M)M.medir(d.w,d.h,d.d)}`;
    const url = URL.createObjectURL(new Blob([cod], { type: "text/javascript" })); let ok = false; wk = new Worker(url); const falha = () => { if (!ok) { ok = true; naPagina(); } };
    wk.onerror = falha; wk.onmessage = e => { if (e.data === "ok") { ok = true; a._worker = true; URL.revokeObjectURL(url); } else avisa(e.data); }; setTimeout(falha, 3000);
    const of = cv.transferControlToOffscreen(); wk.postMessage({ cv: of, ds, img: bmp, w: a.clientWidth, h: a.clientHeight, d: dens() }, [of, bmp]);
  } catch (e) { naPagina(); } }
addEventListener("resize", () => { if (acabou) return; const w = a.clientWidth, h = a.clientHeight; if (M) M.medir(w, h, dens()); else if (wk) wk.postMessage({ w, h, d: dens() }); });
img.complete && img.naturalWidth ? comecar() : img.addEventListener("load", comecar, { once: true }); img.addEventListener("error", fim, { once: true });
})();
