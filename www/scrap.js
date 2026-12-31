/* =====================================================================
   AgaBank — MEU SCRAPBOOK DO RETIRO (molduras papercraft) e RÁDIO
   ===================================================================== */
{
const W = 1080, H = 1350;
const hora = d => { const t = new Date(d), hoje = new Date().toDateString() === t.toDateString(); return (hoje ? "" : t.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " ") + t.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); };
const COR = { vinho: "#3D2028", cafe: "#2F1D14", most: "#F5C23F", lar: "#EE7A2C", creme: "#FFF6E6", papel: "#F6EBDA", kraft: "#C9A47A", ver: "#C8402E", azul: "#2C4B73", verde: "#3F7A55" };
const SETAS = new Path2D("M4.5 10.5V9a3 3 0 0 1 3-3H19M15.5 2.5L19.5 6l-4 3.5M19.5 13.5V15a3 3 0 0 1-3 3H5M8.5 14.5L4.5 18l4 3.5");

const css = document.createElement("style");
css.textContent = `
@font-face{font-family:"Caveat";src:url(fonts/caveat-bold.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Marker";src:url(fonts/permanentmarker-regular.woff2) format("woff2");font-display:swap}
.sb-topo{background:linear-gradient(135deg,#3D2028,#6B3A2A);color:#fff;border-radius:20px;padding:18px;position:relative;overflow:hidden}
.sb-topo h3{font-family:Marker,sans-serif;font-size:26px;margin:0;font-weight:400;letter-spacing:.5px}
.sb-topo p{margin:6px 0 0;opacity:.85;font-size:13.5px}
.sb-topo:after{content:"";position:absolute;right:-18px;top:-18px;width:96px;height:96px;border-radius:50%;background:rgba(245,194,63,.18)}
.sb-grade{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
.sb-mini{border:0;padding:0;background:none;cursor:pointer;border-radius:12px;overflow:hidden;box-shadow:0 6px 16px -8px rgba(0,0,0,.45);position:relative;aspect-ratio:4/5}
.sb-mini canvas{width:100%;height:100%;display:block}
.sb-mini.on{outline:4px solid var(--mostarda);outline-offset:2px}
.sb-palco{position:relative;margin-top:14px;border-radius:16px;overflow:hidden;box-shadow:0 18px 40px -18px rgba(0,0,0,.6);touch-action:none;background:#222}
.sb-palco canvas{width:100%;display:block}
.sb-dica{font-size:12.5px;color:var(--cinza);text-align:center;margin:8px 0 0}
.sb-acoes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.sb-acoes .btn{margin:0}
.sb-zoom{display:flex;align-items:center;gap:10px;margin-top:10px}
.sb-zoom input{flex:1;accent-color:var(--mostarda)}
.sb-fotos{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.sb-fotos button{flex:1;min-width:30%;margin:0;padding:10px 8px;font-size:13.5px}
.sb-fotos button.on{outline:3px solid var(--mostarda)}
.rd-topo{background:radial-gradient(circle at 85% 20%,rgba(245,194,63,.35),transparent 45%),linear-gradient(135deg,#2F1D14,#5A2E22);color:#fff;border-radius:20px;padding:18px;position:relative;overflow:hidden}
.rd-topo h3{margin:0;font-size:22px;font-weight:900;display:flex;align-items:center;gap:10px}
.rd-topo p{margin:6px 0 0;opacity:.85;font-size:13.5px}
.rd-onda{display:flex;gap:3px;align-items:flex-end;height:22px}
.rd-onda i{width:4px;border-radius:2px;background:var(--mostarda);animation:rd-o 1s ease-in-out infinite}
.rd-onda i:nth-child(2){animation-delay:.15s}.rd-onda i:nth-child(3){animation-delay:.3s}.rd-onda i:nth-child(4){animation-delay:.45s}
@keyframes rd-o{0%,100%{height:6px}50%{height:22px}}
.rd-item{background:var(--creme);border:1px solid var(--linha);border-radius:16px;padding:14px;margin-top:10px}
.rd-item .rd-cab{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:12.5px;color:var(--cinza)}
.rd-item .rd-linha{font-size:13px;margin-top:6px;color:var(--cinza)}.rd-item .rd-linha b{color:var(--cafe)}html.noite .rd-item .rd-linha b{color:#F3E9DC}
.rd-item .rd-quem{font-weight:800;font-size:15px;margin-top:6px}.rd-item .rd-quem span{font-weight:600;color:var(--cinza);font-size:13px}
.rd-item .rd-txt{font-size:15.5px;margin-top:8px;line-height:1.4;white-space:pre-wrap;word-break:break-word}
.rd-item .rd-mus{display:flex;gap:10px;align-items:center;margin-top:10px;background:rgba(245,194,63,.15);border-radius:12px;padding:10px}
.rd-item .rd-mus b{display:block}
.rd-play{width:46px;height:46px;border-radius:50%;border:0;background:var(--mostarda);color:#2F1D14;font-size:20px;flex:none;cursor:pointer;display:grid;place-items:center}
.rd-acoes{display:flex;gap:8px;margin-top:12px}
.rd-acoes .btn{margin:0;padding:11px 8px;font-size:14px}
.rd-st{font-size:11.5px;font-weight:900;padding:4px 9px;border-radius:20px;background:#EADCC6;color:#5B4636;white-space:nowrap}
.rd-st.no_ar{background:#2E7D4F;color:#fff}.rd-st.descartado{background:#ddd;color:#777}
html.noite .rd-st{background:#3D3028;color:#F3E9DC}html.noite .rd-st.no_ar{background:#2E7D4F;color:#fff}
.rd-player{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000;margin:10px 0}
.rd-player iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.rd-capa{position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;padding:0;border-radius:14px;overflow:hidden;background:#000;margin-top:10px;cursor:pointer}
.rd-capa img{width:100%;height:100%;object-fit:cover;display:block;opacity:.88}
.rd-capa i{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;background:var(--mostarda);color:#2F1D14;font-style:normal;font-size:28px;display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.45);padding-left:4px}
.rd-capa em{position:absolute;left:8px;top:8px;font-style:normal;font-size:11px;font-weight:900;background:rgba(0,0,0,.6);color:#fff;padding:4px 8px;border-radius:20px}
.rd-titmus{margin-top:8px}.rd-titmus b{display:block;font-size:15.5px}.rd-titmus small{color:var(--cinza)}
.rd-tocando{outline:3px solid var(--mostarda);outline-offset:2px}
.rd-colar{display:flex;gap:8px}.rd-colar input{flex:1;min-width:0}.rd-colar button{flex:none;margin:0;width:auto;padding:0 14px;border-radius:12px;border:2px solid var(--linha);background:var(--creme);font-weight:800;color:inherit;cursor:pointer}
html.noite .rd-colar button{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.15)}
.rd-prev{display:flex;gap:10px;align-items:center;margin-top:10px;padding:8px;border-radius:12px;background:rgba(245,194,63,.15)}
.rd-prev img{width:96px;aspect-ratio:16/9;object-fit:cover;border-radius:8px;flex:none}.rd-prev b{display:block;font-size:14px}.rd-prev small{display:block;font-size:12.5px;margin-top:2px}
.rd-prev.aviso{background:rgba(227,107,74,.16)}
#rd-dock{position:fixed;left:8px;right:8px;bottom:calc(70px + env(safe-area-inset-bottom));z-index:120;background:#2F1D14;color:#fff;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.5);padding:10px;display:grid;grid-template-columns:132px 1fr;gap:6px 10px;align-items:center;max-width:620px;margin:0 auto;border:1px solid rgba(245,194,63,.35)}
#rd-dock .dk-vid{grid-row:1/3;position:relative;width:132px;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#000}
#rd-dock .dk-vid iframe,#rd-dock .dk-vid>div{position:absolute;inset:0;width:100%;height:100%;border:0}
#rd-dock.grande{grid-template-columns:1fr}#rd-dock.grande .dk-vid{grid-row:auto;width:100%}
#rd-dock .dk-info{min-width:0}#rd-dock small{font-size:10.5px;font-weight:900;letter-spacing:1px;color:var(--mostarda)}
#rd-dock b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rd-dock span{display:block;font-size:12px;color:#D9CBBE;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rd-dock .dk-bts{display:flex;gap:6px}#rd-dock .dk-bts button{flex:1;height:40px;border:0;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;font-size:17px;font-weight:800;cursor:pointer}
#rd-dock .dk-bts button.am{background:var(--mostarda);color:#2F1D14}
#rd-dock .dk-erro{grid-column:1/-1;font-size:13px;background:rgba(227,107,74,.25);border-radius:10px;padding:8px}
body.dk-on{padding-bottom:150px}
#rd-dock .dk-erro button{margin-top:6px;width:100%;height:36px;border:0;border-radius:10px;background:var(--mostarda);color:#2F1D14;font-weight:800}
`;
document.head.appendChild(css);

/* ---------------- formatos ---------------- */
const FORMATOS = { post: { w: 1080, h: 1440, nome: "Post 3:4" }, story: { w: 1080, h: 1920, nome: "Story 9:16" }, paisagem: { w: 1920, h: 1080, nome: "Paisagem 16:9" } };
let CW = 1080, CH = 1440, FMT = "post";
function usarFormato(f){ FMT = f; CW = FORMATOS[f].w; CH = FORMATOS[f].h; }
/** pontos de referência de cada formato (onde vão a foto, o título e os enfeites) */
function geo(){
  if (FMT === "story") return { k: 1, foto: { cx: 540, cy: 900, w: 860, h: 1100 }, tit: { x: 540, y: 1625, w: 940 }, sub: { x: 540, y: 1730 }, topo: { x: 540, y: 200 },
    tl: [130, 250], tr: [950, 250], bl: [130, 1800], br: [950, 1800], ass: [540, 1830],
    dois: [{ cx: 370, cy: 640, w: 580, h: 690, rot: -5 }, { cx: 710, cy: 1130, w: 580, h: 690, rot: 5 }],
    tres: [{ cx: 540, cy: 470, w: 900, h: 560, rot: -2 }, { cx: 320, cy: 1080, w: 520, h: 600, rot: 3 }, { cx: 765, cy: 1360, w: 500, h: 520, rot: -4 }], vert: true };
  if (FMT === "paisagem") return { k: 1.12, foto: { cx: 700, cy: 540, w: 1120, h: 760 }, tit: { x: 1580, y: 430, w: 600 }, sub: { x: 1560, y: 640 }, topo: { x: 1560, y: 230 },
    tl: [130, 130], tr: [1790, 130], bl: [130, 950], br: [1790, 950], ass: [1560, 920],
    dois: [{ cx: 470, cy: 540, w: 600, h: 720, rot: -4 }, { cx: 1020, cy: 550, w: 600, h: 720, rot: 4 }],
    tres: [{ cx: 330, cy: 470, w: 500, h: 560, rot: -4 }, { cx: 820, cy: 500, w: 500, h: 560, rot: 3 }, { cx: 1310, cy: 470, w: 500, h: 560, rot: -2 }], vert: false };
  return { k: 1, foto: { cx: 540, cy: 650, w: 820, h: 880 }, tit: { x: 540, y: 1225, w: 940 }, sub: { x: 540, y: 1320 }, topo: { x: 540, y: 150 },
    tl: [130, 170], tr: [950, 170], bl: [130, 1330], br: [950, 1330], ass: [540, 1385],
    dois: [{ cx: 350, cy: 520, w: 500, h: 590, rot: -6 }, { cx: 730, cy: 790, w: 500, h: 590, rot: 5 }],
    tres: [{ cx: 540, cy: 330, w: 880, h: 420, rot: -2 }, { cx: 320, cy: 850, w: 480, h: 520, rot: 3 }, { cx: 765, cy: 1080, w: 470, h: 440, rot: -4 }], vert: true };
}
const cp = (o, extra) => Object.assign({}, o, extra || {});

/* ---------------- utilidades de desenho ---------------- */
function rnd(seed){ let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
const RAD = Math.PI / 180;
let _ruido = null;
function ruido(){
  if (_ruido) return _ruido;
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), d = x.createImageData(256, 256), r = rnd(9);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - 0.5) * 70; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; }
  x.putImageData(d, 0, 0); return (_ruido = c);
}
function textura(x, alfa = 1){ x.save(); x.globalAlpha = alfa; x.fillStyle = x.createPattern(ruido(), "repeat"); x.fillRect(-CW, -CH, CW * 3, CH * 3); x.restore(); }
function vinheta(x, a = .28){ const g = x.createRadialGradient(CW / 2, CH / 2, Math.min(CW, CH) * 0.3, CW / 2, CH / 2, Math.max(CW, CH) * 0.75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(60,30,10,${a})`); x.fillStyle = g; x.fillRect(0, 0, CW, CH); }
function fundoPapel(x, cor, seed = 1, fibras = true){
  x.fillStyle = cor; x.fillRect(0, 0, CW, CH); textura(x);
  if (fibras) { const r = rnd(seed); x.save(); x.strokeStyle = "rgba(80,50,30,.08)"; x.lineWidth = 1.5;
    for (let i = 0; i < 110; i++) { const px = r() * CW, py = r() * CH, a = r() * 6.28, l = 10 + r() * 30; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * .5 + 6, py + Math.sin(a) * l * .5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    x.restore(); }
  vinheta(x);
}
function gradiente(x, cores, horizontal = false){ const g = horizontal ? x.createLinearGradient(0, 0, CW, 0) : x.createLinearGradient(0, 0, 0, CH); cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, CW, CH); textura(x); }
function sombra(x, blur = 22, dy = 12, a = .35){ x.shadowColor = `rgba(30,12,5,${a})`; x.shadowBlur = blur; x.shadowOffsetY = dy; x.shadowOffsetX = 0; }
function semSombra(x){ x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetY = 0; }
function rasgado(cx, cy, w, h, rot, seed, lados = "tblr", amp = 7){
  const r = rnd(seed), p = new Path2D(), passo = 14, hw = w / 2, hh = h / 2, j = on => on ? (r() - 0.5) * amp * 2 : 0;
  p.moveTo(-hw, -hh);
  for (let t = -hw; t <= hw; t += passo) p.lineTo(t, -hh + j(lados.includes("t")));
  for (let t = -hh; t <= hh; t += passo) p.lineTo(hw + j(lados.includes("r")), t);
  for (let t = hw; t >= -hw; t -= passo) p.lineTo(t, hh + j(lados.includes("b")));
  for (let t = hh; t >= -hh; t -= passo) p.lineTo(-hw + j(lados.includes("l")), t);
  p.closePath(); return { path: p, cx, cy, rot };
}
function pintarForma(x, f, cor, sombraOn = true){
  x.save(); x.translate(f.cx, f.cy); x.rotate(f.rot * RAD);
  if (sombraOn) sombra(x); x.fillStyle = cor; x.fill(f.path); semSombra(x); x.clip(f.path); textura(x, .9); x.restore();
}
function faixa(x, txt, cx, cy, w, rot, cor, corTxt, tam = 54, seed = 3, fonte = "Mont"){
  const f = rasgado(cx, cy, w, tam * 2.1, rot, seed, "tblr", 7); pintarForma(x, f, cor);
  escrever(x, txt, cx, cy + 2, { tam, fonte, cor: corTxt, rot, largura: w - 50 });
}
function fita(x, cx, cy, w, rot, cor = "rgba(245,194,63,.78)", estampa = "listras"){
  const h = 54;
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD);
  const p = new Path2D(); p.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) p.lineTo(-w / 2 + (i % 2 ? 6 : 0), -h / 2 + i * h / 6);
  p.lineTo(w / 2, h / 2);
  for (let i = 6; i >= 0; i--) p.lineTo(w / 2 - (i % 2 ? 6 : 0), -h / 2 + i * h / 6);
  p.closePath();
  sombra(x, 6, 3, .18); x.fillStyle = cor; x.fill(p); semSombra(x); x.clip(p);
  x.globalAlpha = .35; x.strokeStyle = "#fff"; x.lineWidth = 7;
  if (estampa === "listras") for (let i = -w; i < w; i += 26) { x.beginPath(); x.moveTo(i, -h); x.lineTo(i + 40, h); x.stroke(); }
  else if (estampa === "bolinhas") { x.fillStyle = "#fff"; for (let i = -w / 2 + 12; i < w / 2; i += 26) for (let j = -h / 2 + 12; j < h / 2; j += 24) { x.beginPath(); x.arc(i + (j % 48 ? 13 : 0), j, 4.5, 0, 6.28); x.fill(); } }
  else if (estampa === "setas") { for (let i = -w / 2; i < w / 2; i += 46) pintarSetas(x, i, -h / 2 + 2, 40, .55); }
  x.globalAlpha = .25; textura(x);
  x.restore();
}
/* palavra RECONECTADOS sempre com o letreiro da logo oficial */
function marca(x, cx, cy, { alt = 60, larg = 0, escuro = false, alinhar = "center", sombraOn = false, brilho = null, singular = false } = {}){
  const r = (singular ? 637 : 683) / 115; if (larg && alt * r > larg) alt = larg / r;
  x.save(); if (brilho) { x.shadowColor = brilho; x.shadowBlur = alt * 0.5; } else if (sombraOn) sombra(x, 10, 5, .3);
  pintarRec(x, cx, cy, alt, escuro, alinhar, 1, singular); x.restore(); return alt * r;
}
function escrever(x, txt, cx, cy, { tam = 70, fonte = "Marker", cor = COR.cafe, rot = 0, alinhar = "center", contorno = null, largura = 0, sombraOn = false, brilhoCor = null, espaco = 0 } = {}){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD); x.textAlign = alinhar; x.textBaseline = "middle";
  x.font = fonte === "Mont" ? `400 ${tam * 1.08}px "Fjalla One", "Marva", Montserrat, sans-serif` : fonte === "MontB" ? `700 ${tam}px 'Marva', Montserrat, sans-serif` : fonte === "Serif" ? `800 ${tam}px Georgia, "Times New Roman", serif`
    : fonte === "Caveat" ? `700 ${tam}px Caveat, sans-serif` : `${tam}px ${fonte}, sans-serif`;
  if (espaco) try { x.letterSpacing = espaco + "px"; } catch (e) {}
  const linhas = String(txt).split("\n");
  linhas.forEach((l, i) => {
    const y = (i - (linhas.length - 1) / 2) * tam * 1.08;
    let mw = largura || undefined;
    if (brilhoCor) { x.shadowColor = brilhoCor; x.shadowBlur = tam * 0.5; x.fillStyle = cor; x.fillText(l, 0, y, mw); x.shadowBlur = tam * 0.2; }
    else if (sombraOn) sombra(x, 10, 5, .3);
    if (contorno) { x.lineJoin = "round"; x.strokeStyle = contorno; x.lineWidth = tam * 0.16; x.strokeText(l, 0, y, mw); }
    if (!brilhoCor) semSombra(x); x.fillStyle = cor; x.fillText(l, 0, y, mw);
  });
  x.restore();
}
function estrela(x, cx, cy, r, cor, rot = 0, pontas = 5){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD); x.beginPath();
  for (let i = 0; i < pontas * 2; i++) { const a = i * Math.PI / pontas - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  x.closePath(); sombra(x, 6, 3, .25); x.fillStyle = cor; x.fill(); semSombra(x); x.restore();
}
function brilho(x, cx, cy, r, cor = "#fff"){
  x.save(); x.translate(cx, cy); x.fillStyle = cor; x.beginPath();
  x.moveTo(0, -r); x.quadraticCurveTo(0, 0, r, 0); x.quadraticCurveTo(0, 0, 0, r); x.quadraticCurveTo(0, 0, -r, 0); x.quadraticCurveTo(0, 0, 0, -r); x.fill(); x.restore();
}
function coracao(x, cx, cy, s, cor, rot = 0, contorno = null){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD); x.scale(s / 30, s / 30); x.beginPath();
  x.moveTo(0, 10); x.bezierCurveTo(-22, -6, -14, -24, 0, -12); x.bezierCurveTo(14, -24, 22, -6, 0, 10); x.closePath();
  sombra(x, 6, 3, .25); x.fillStyle = cor; x.fill(); semSombra(x);
  if (contorno) { x.lineWidth = 2.5; x.strokeStyle = contorno; x.stroke(); }
  x.restore();
}
function adesivoSetas(x, cx, cy, s, rot = 0, fundo = COR.cafe){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD);
  sombra(x, 10, 5, .3); x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, s * 0.62, 0, 6.28); x.fill(); semSombra(x);
  x.fillStyle = fundo; x.beginPath(); x.arc(0, 0, s * 0.54, 0, 6.28); x.fill();
  pintarSetas(x, -s * 0.4, -s * 0.4, s * 0.8);
  x.restore();
}
function setas(x, cx, cy, s, cor = COR.most, larg = 2.6, alfa = 1){ pintarSetas(x, cx - s / 2, cy - s / 2, s, alfa); }
function moeda(x, cx, cy, r, rot = 0){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD);
  const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, "#FFE08A"); g.addColorStop(1, "#D9901E");
  sombra(x, 8, 4, .3); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); semSombra(x);
  x.strokeStyle = "#A8650C"; x.lineWidth = r * 0.08; x.beginPath(); x.arc(0, 0, r * 0.8, 0, 6.28); x.stroke();
  x.fillStyle = "#94570A"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 ${r}px AlfaGrega, serif`; x.fillText("α", -r * 0.18, -r * 0.02);
  x.font = `900 ${r * 0.8}px 'Marva', Montserrat, sans-serif`; x.fillText("$", r * 0.32, r * 0.04);
  x.restore();
}
function carimbo(x, cx, cy, r, linhas, cor = COR.ver, rot = -12){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD); x.globalAlpha = .85;
  x.strokeStyle = cor; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.stroke();
  x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r - 10, 0, 6.28); x.stroke();
  x.fillStyle = cor; x.textAlign = "center"; x.textBaseline = "middle";
  linhas.forEach((l, i) => { x.font = `900 ${i === 1 ? r * 0.42 : r * 0.2}px 'Marva', Montserrat, sans-serif`; x.fillText(l, 0, (i - 1) * r * 0.42); });
  x.font = `800 ${r * 0.13}px 'Marva', Montserrat, sans-serif`; const t = "★ RETIRO ESPIRITUAL ★ FEVEREIRO 2027 ";
  for (let i = 0; i < t.length; i++) { x.save(); x.rotate(i / t.length * 6.28); x.fillText(t[i], 0, -r + r * 0.2 + 2); x.restore(); }
  x.globalCompositeOperation = "destination-out"; const rr = rnd(5);
  for (let i = 0; i < 160; i++) { x.beginPath(); x.arc((rr() - .5) * r * 2, (rr() - .5) * r * 2, rr() * 3, 0, 6.28); x.fill(); }
  x.restore();
}
function carimboRet(x, cx, cy, l1, l2, cor = COR.ver, rot = -8, w = 420){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD); x.globalAlpha = .85; x.strokeStyle = cor; x.lineWidth = 6;
  x.strokeRect(-w / 2, -60, w, 120); x.lineWidth = 2; x.strokeRect(-w / 2 + 10, -50, w - 20, 100);
  x.fillStyle = cor; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "900 44px 'Marva', Montserrat, sans-serif"; x.fillText(l1, 0, -12, w - 40);
  x.font = "800 22px 'Marva', Montserrat, sans-serif"; x.fillText(l2, 0, 30, w - 40);
  x.globalCompositeOperation = "destination-out"; const rr = rnd(8); for (let i = 0; i < 120; i++) { x.beginPath(); x.arc((rr() - .5) * w, (rr() - .5) * 120, rr() * 3, 0, 6.28); x.fill(); }
  x.restore();
}
function setaRabisco(x, x0, y0, x1, y1, cor = COR.cafe){
  const mx = (x0 + x1) / 2 + (y1 - y0) * 0.25, my = (y0 + y1) / 2 - (x1 - x0) * 0.25;
  x.save(); x.strokeStyle = cor; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx, my, x1, y1); x.stroke();
  const a = Math.atan2(y1 - my, x1 - mx); x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 - Math.cos(a - .5) * 30, y1 - Math.sin(a - .5) * 30);
  x.moveTo(x1, y1); x.lineTo(x1 - Math.cos(a + .5) * 30, y1 - Math.sin(a + .5) * 30); x.stroke(); x.restore();
}
function bandeirolas(x, y, cores){
  x.save(); x.strokeStyle = "#5B4636"; x.lineWidth = 3; x.beginPath(); x.moveTo(-20, y); x.quadraticCurveTo(CW / 2, y + 90, CW + 20, y); x.stroke();
  const n = Math.round(CW / 98);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, px = -20 + t * (CW + 40), py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + 90) + t * t * y;
    x.save(); x.translate(px, py); x.rotate((t - 0.5) * 0.35); sombra(x, 5, 3, .2);
    x.fillStyle = cores[i % cores.length]; x.beginPath(); x.moveTo(-38, 0); x.lineTo(38, 0); x.lineTo(0, 78); x.closePath(); x.fill(); semSombra(x); x.restore();
  }
  x.restore();
}
function codigoBarras(x, x0, y0, w, h, cor = COR.cafe){ x.save(); x.fillStyle = cor; const r = rnd(77); let px = x0; while (px < x0 + w) { const lw = 2 + Math.floor(r() * 5); x.fillRect(px, y0, lw, h); px += lw + 2 + Math.floor(r() * 5); } x.restore(); }
const _ses = () => { try { return sessao; } catch (e) { return null; } }, _mc = () => { try { return minhaConta; } catch (e) { return null; } };
const primeiroNome = () => (_ses() && _ses().nome ? _ses().nome.split(" ")[0] : "Eu");
const nomeEq = () => (_mc() && _mc().grupo) || "minha equipe";
function assinatura(x, cx, cy, rot = 0, cor = COR.cafe, tam = 46){
  const eq = _mc() && _mc().grupo ? " · " + _mc().grupo : "";
  escrever(x, `— ${primeiroNome()}${eq}`, cx, cy, { tam, fonte: "Caveat", cor, rot });
}
function diaRetiro(){ const d = new Date(); return d.getMonth() === 1 && d.getDate() >= 5 && d.getDate() <= 10 ? d.getDate() : 5; }

/* ---------------- fotos (slots) ---------------- */
function caminhoSlot(s){
  const p = new Path2D(), hw = s.w / 2, hh = s.h / 2;
  if (s.forma === "circ") p.ellipse(0, 0, hw, hh, 0, 0, 6.28);
  else if (s.forma === "arco") { const r = Math.min(hw, hh); p.moveTo(-hw, hh); p.lineTo(-hw, -hh + r); p.ellipse(0, -hh + r, hw, r, 0, Math.PI, 0); p.lineTo(hw, hh); p.closePath(); }
  else if (s.forma === "cor") { const sx = hw / 17, sy = hh / 16.5; for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.2832;
      const px = 16 * Math.pow(Math.sin(a), 3), py = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) - 1.5;
      i ? p.lineTo(px * sx, py * sy) : p.moveTo(px * sx, py * sy); } p.closePath(); }
  else if (s.forma === "redondo") { const r = s.raio || 40; p.roundRect(-hw, -hh, s.w, s.h, r); }
  else p.rect(-hw, -hh, s.w, s.h);
  return p;
}
function desenharFoto(x, s, foto, i){
  x.save(); x.translate(s.cx, s.cy); x.rotate((s.rot || 0) * RAD);
  const p = caminhoSlot(s); x.clip(p);
  if (foto && foto.img) {
    const im = foto.img, base = Math.max(s.w / im.width, s.h / im.height), z = base * (foto.zoom || 1);
    const dw = im.width * z, dh = im.height * z;
    const ox = Math.max(-(dw - s.w) / 2, Math.min((dw - s.w) / 2, foto.dx || 0)), oy = Math.max(-(dh - s.h) / 2, Math.min((dh - s.h) / 2, foto.dy || 0));
    foto.dx = ox; foto.dy = oy;
    if (s.filtro) x.filter = s.filtro;
    x.drawImage(im, -dw / 2 + ox, -dh / 2 + oy, dw, dh); x.filter = "none";
    if (s.tom !== false) { x.globalCompositeOperation = "soft-light"; x.fillStyle = s.tom || "rgba(255,190,120,.18)"; x.fillRect(-s.w, -s.h, s.w * 2, s.h * 2); }
  } else {
    const g = x.createLinearGradient(-s.w / 2, -s.h / 2, s.w / 2, s.h / 2); g.addColorStop(0, "#E9D9C2"); g.addColorStop(1, "#CDB596");
    x.fillStyle = g; x.fillRect(-s.w, -s.h, s.w * 2, s.h * 2);
    x.strokeStyle = "rgba(90,60,40,.45)"; x.lineWidth = 4; x.setLineDash([16, 12]); x.stroke(p); x.setLineDash([]);
    x.fillStyle = "rgba(70,45,30,.75)"; x.textAlign = "center"; x.textBaseline = "middle";
    const t = Math.max(28, Math.min(54, Math.min(s.w, s.h) * 0.09));
    x.font = `900 ${t * 1.5}px 'Marva', Montserrat, sans-serif`; x.fillText("+", 0, -t * 0.9);
    x.font = `700 ${t}px Caveat, sans-serif`; x.fillText(s.rotulo || "toque pra pôr a foto", 0, t * 0.5);
  }
  x.restore();
}
function moldura(x, s, cor = "#fff", borda = 22, base = 0){
  x.save(); x.translate(s.cx, s.cy); x.rotate((s.rot || 0) * RAD);
  sombra(x, 26, 14, .38); x.fillStyle = cor;
  if (s.forma === "circ") { x.beginPath(); x.ellipse(0, 0, s.w / 2 + borda, s.h / 2 + borda, 0, 0, 6.28); x.fill(); }
  else if (s.forma === "arco") { x.fill(caminhoSlot(cp(s, { w: s.w + borda * 2, h: s.h + borda * 2 }))); }
  else { x.fillRect(-s.w / 2 - borda, -s.h / 2 - borda, s.w + borda * 2, s.h + borda * 2 + base); }
  semSombra(x); x.restore();
}
/** polaroid: foto com borda e espaço de legenda embaixo; devolve o centro da legenda */
function polaroid(x, s, f, i, legenda, corLeg = COR.cafe, tamLeg = 54){
  const base = Math.round(Math.min(s.w, s.h) * 0.17);
  moldura(x, s, "#FFFDF8", Math.round(Math.min(s.w, s.h) * 0.04) + 10, base); desenharFoto(x, s, f[i], i);
  if (legenda) { x.save(); x.translate(s.cx, s.cy); x.rotate((s.rot || 0) * RAD); escrever(x, legenda, 0, s.h / 2 + base / 2 + 14, { tam: tamLeg, fonte: "Caveat", cor: corLeg, largura: s.w }); x.restore(); }
}
/* encolhe a foto do formato quando precisa abrir espaço */
function fotoG(G, dw = 0, dh = 0, dy = 0, extra){ return cp(G.foto, Object.assign({ w: G.foto.w + dw, h: G.foto.h + dh, cy: G.foto.cy + dy }, extra || {})); }
function titulo(x, G, txt, o = {}){
  const t = G.vert ? txt : (o.linhas || txt.replace(/ (?=\S+$)/, "\n"));
  const opts = Object.assign({ tam: 74 * G.k, fonte: "Marker", cor: COR.cafe, largura: G.tit.w }, o); delete opts.linhas;
  escrever(x, t, G.tit.x, G.tit.y, opts);
}


/* ícones simples para as molduras de "conexão" */
function cxAvatar(x, cx, cy, r, nome, anel){
  if (anel) { const g = x.createLinearGradient(cx - r, cy + r, cx + r, cy - r); g.addColorStop(0, "#F5C23F"); g.addColorStop(1, "#C8402E"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r + 7, 0, 6.28); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, r + 2, 0, 6.28); x.fill(); }
  x.fillStyle = COR.cafe; x.beginPath(); x.arc(cx, cy, r - 2, 0, 6.28); x.fill(); setas(x, cx, cy, r * 1.1);
}
function cxIcone(x, tipo, cx, cy, t, cor, cheio){
  if (!t) return; x.save(); x.translate(cx, cy); x.strokeStyle = cor; x.fillStyle = cor; x.lineWidth = t * .09; x.lineJoin = "round"; x.lineCap = "round"; const k = t / 2;
  if (tipo === "coracao") { x.beginPath(); x.moveTo(0, k * .85); x.bezierCurveTo(-k * 1.5, -k * .1, -k * .75, -k * 1.15, 0, -k * .4); x.bezierCurveTo(k * .75, -k * 1.15, k * 1.5, -k * .1, 0, k * .85); x.closePath(); cheio ? x.fill() : x.stroke(); }
  else if (tipo === "balao") { x.beginPath(); x.arc(0, 0, k * .85, .9, Math.PI * 2 + .5); x.lineTo(k * .95, k * .95); x.closePath(); x.stroke(); }
  else if (tipo === "aviao") { x.beginPath(); x.moveTo(-k, -k * .15); x.lineTo(k, -k * .9); x.lineTo(k * .35, k * .9); x.lineTo(-k * .05, k * .05); x.closePath(); x.moveTo(-k * .05, k * .05); x.lineTo(k, -k * .9); x.stroke(); }
  else if (tipo === "salvar") { x.beginPath(); x.moveTo(-k * .65, -k); x.lineTo(k * .65, -k); x.lineTo(k * .65, k); x.lineTo(0, k * .45); x.lineTo(-k * .65, k); x.closePath(); x.stroke(); }
  else if (tipo === "wifi") { x.lineWidth = t * .11; for (let i = 1; i <= 3; i++) { x.beginPath(); x.arc(0, k * .7, k * .55 * i, -Math.PI * .78, -Math.PI * .22); x.stroke(); } x.beginPath(); x.arc(0, k * .7, t * .07, 0, 6.28); x.fill(); }
  else if (tipo === "raio") { x.beginPath(); x.moveTo(k * .2, -k); x.lineTo(-k * .6, k * .15); x.lineTo(0, k * .15); x.lineTo(-k * .2, k); x.lineTo(k * .6, -k * .15); x.lineTo(0, -k * .15); x.closePath(); x.fill(); }
  x.restore();
}
/* ---------------- as molduras ---------------- */
const MOLDURAS = [
  /* ======== 10 molduras novas (dezembro) ======== */
  { id: "azulejo", nome: "Azulejo", n: 1,
    slots: G => [G.vert ? fotoG(G, -70, FMT === "story" ? -40 : -110, FMT === "story" ? 0 : 10) : cp(G.foto, { cx: 660, w: 980, h: 720 })],
    desenhar(x, f, G){ const s = this.slots(G)[0], T = 180, A = "#1F4E9E", B = "#5B8AD0"; x.fillStyle = "#F4F7FB"; x.fillRect(0, 0, CW, CH);
      const petala = (r, l) => { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l, -r * .5, 0, -r); x.quadraticCurveTo(-l, -r * .5, 0, 0); x.fill(); };
      for (let i = 0; i < CW / T; i++) for (let j = 0; j < CH / T; j++) { x.save(); x.beginPath(); x.rect(i * T, j * T, T, T); x.clip(); x.fillStyle = (i + j) % 2 ? "#F7FAFE" : "#EEF3FA"; x.fillRect(i * T, j * T, T, T); x.translate(i * T + T / 2, j * T + T / 2);
        x.strokeStyle = A; x.lineWidth = 9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.arc(a * T / 2, b * T / 2, T * .36, 0, 6.29); x.stroke(); x.fillStyle = B; x.beginPath(); x.arc(a * T / 2, b * T / 2, T * .2, 0, 6.29); x.fill(); x.fillStyle = "#F5C23F"; x.beginPath(); x.arc(a * T / 2, b * T / 2, T * .07, 0, 6.29); x.fill(); }
        for (let k = 0; k < 8; k++) { x.rotate(Math.PI / 4); x.fillStyle = k % 2 ? A : B; petala(T * (k % 2 ? .38 : .27), T * .11); } x.fillStyle = "#F5C23F"; x.beginPath(); x.arc(0, 0, T * .06, 0, 6.29); x.fill(); x.restore();
        x.strokeStyle = "rgba(90,110,140,.45)"; x.lineWidth = 3; x.strokeRect(i * T, j * T, T, T); x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(i * T + 6, j * T + 6, T - 12, 5); }
      vinheta(x, .16); moldura(x, s, "#fff", 40); x.save(); x.strokeStyle = A; x.lineWidth = 12; x.strokeRect(s.cx - s.w / 2 - 22, s.cy - s.h / 2 - 22, s.w + 44, s.h + 44); x.strokeStyle = "#F5C23F"; x.lineWidth = 5; x.strokeRect(s.cx - s.w / 2 - 8, s.cy - s.h / 2 - 8, s.w + 16, s.h + 16); x.restore(); desenharFoto(x, s, f[0], 0);
      const cx = G.vert ? CW / 2 : 1570, cy = G.vert ? (FMT === "story" ? 1650 : 1270) : 540, w = G.vert ? 860 : 520, h = G.vert ? 230 : 420; x.save(); sombra(x, 24, 10, .35); x.fillStyle = A; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, 26); x.fill(); semSombra(x); x.strokeStyle = "#fff"; x.lineWidth = 5; x.beginPath(); x.roundRect(cx - w / 2 + 16, cy - h / 2 + 16, w - 32, h - 32, 16); x.stroke(); x.restore();
      if (G.vert) { escrever(x, "Lembrança do retiro", cx, cy - 38, { tam: 78, fonte: "Caveat", cor: "#fff" }); marca(x, cx, cy + 50, { alt: 66, larg: 560 }); } else { escrever(x, "Lembrança\ndo retiro", cx, cy - 60, { tam: 104, fonte: "Caveat", cor: "#fff" }); marca(x, cx, cy + 120, { alt: 60, larg: 410 }); } } },
  { id: "cordel", nome: "Folheto de cordel", n: 1,
    slots: G => [G.vert ? cp(G.foto, FMT === "story" ? { cy: 1010, w: 760, h: 830 } : { cy: 800, w: 720, h: 620 }) : { cx: 640, cy: 560, w: 900, h: 700 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], P = "#1C120C", v = G.vert, st = FMT === "story"; fundoPapel(x, "#E9A15B", 31); x.save(); x.strokeStyle = P; x.lineWidth = 16; x.strokeRect(44, 44, CW - 88, CH - 88); x.lineWidth = 5; x.strokeRect(68, 68, CW - 136, CH - 136);
      x.fillStyle = P; const d = 44; for (let i = 100; i < CW - 90; i += d) for (const y of [92, CH - 92]) { x.beginPath(); x.moveTo(i - 14, y); x.lineTo(i, y - 13); x.lineTo(i + 14, y); x.lineTo(i, y + 13); x.fill(); } x.restore();
      const cx = v ? CW / 2 : 1470, ty = v ? (st ? 270 : 236) : 250; escrever(x, "LITERATURA DE CORDEL", cx, ty - (v ? 84 : 90), { tam: 34, fonte: "Mont", cor: P, espaco: 6 });
      escrever(x, v ? `A HISTÓRIA DE ${primeiroNome().toUpperCase()}\nQUE SE RECONECTOU` : `A HISTÓRIA\nDE ${primeiroNome().toUpperCase()}\nQUE SE\nRECONECTOU`, cx, v ? ty + (st ? 60 : 30) : 450, { tam: v ? (st ? 98 : 80) : 94, fonte: "Mont", cor: P, largura: v ? CW - 200 : 620 });
      const sol = (px, py, r) => { x.save(); x.translate(px, py); x.fillStyle = P; for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(-r * .2, -r * 1.12); x.lineTo(0, -r * (i % 2 ? 1.75 : 1.5)); x.lineTo(r * .2, -r * 1.12); x.fill(); } x.beginPath(); x.arc(0, 0, r, 0, 6.29); x.fill(); x.fillStyle = "#E9A15B"; x.beginPath(); x.arc(-r * .33, -r * .15, r * .12, 0, 6.29); x.arc(r * .33, -r * .15, r * .12, 0, 6.29); x.fill(); x.strokeStyle = "#E9A15B"; x.lineWidth = r * .1; x.beginPath(); x.arc(0, r * .1, r * .42, .3, 2.84); x.stroke(); x.restore(); };
      const cacto = (px, py, h) => { x.save(); x.translate(px, py); x.strokeStyle = P; x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = h * .17; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -h); x.moveTo(0, -h * .32); x.lineTo(-h * .3, -h * .32); x.lineTo(-h * .3, -h * .66); x.moveTo(0, -h * .46); x.lineTo(h * .3, -h * .46); x.lineTo(h * .3, -h * .82); x.stroke(); x.strokeStyle = "#E9A15B"; x.lineWidth = h * .018; for (let i = 1; i < 11; i++) { x.beginPath(); x.moveTo(-h * .035, -i * h * .09); x.lineTo(h * .035, -i * h * .09 - h * .03); x.stroke(); } x.restore(); };
      moldura(x, s, P, 18); desenharFoto(x, cp(s, { filtro: "grayscale(1) contrast(1.45) sepia(.25)", tom: "rgba(233,161,91,.35)" }), f[0], 0);
      if (v) { const b = CH - (st ? 180 : 140); cacto(180, b, st ? 230 : 150); cacto(CW - 180, b, st ? 200 : 135); x.fillStyle = P; x.fillRect(100, b, CW - 200, 10); sol(CW - 172, s.cy - s.h / 2 - (st ? 26 : 34), st ? 58 : 46); marca(x, CW / 2, b - (st ? 100 : 66), { alt: st ? 74 : 60, larg: 520, escuro: true }); }
      else { sol(1150, 210, 50); cacto(1230, 910, 170); cacto(1730, 910, 150); x.fillStyle = P; x.fillRect(1150, 910, 660, 10); marca(x, 1480, 830, { alt: 50, larg: 330, escuro: true }); } } },
  { id: "vitral", nome: "Vitral", n: 1,
    slots: G => [G.vert ? { cx: CW / 2, cy: FMT === "story" ? 850 : 620, w: 740, h: 740, forma: "circ" } : { cx: 680, cy: 540, w: 740, h: 740, forma: "circ" }],
    desenhar(x, f, G){ const s = this.slots(G)[0], L = "#15110F", r = rnd(41), pal = ["#C8402E", "#EE7A2C", "#F5C23F", "#3F7A55", "#2C6BA8", "#6A3B8C", "#1D8A8A", "#E2574C"]; x.fillStyle = L; x.fillRect(0, 0, CW, CH); const N = 24, an = [s.w / 2 + 34, 520, 690, 900, 1500];
      for (let a = 0; a < an.length - 1; a++) for (let i = 0; i < N; i++) { const o = a % 2 ? Math.PI / N : 0, a0 = i / N * 6.2832 + o, a1 = (i + 1) / N * 6.2832 + o, p = (q, t) => [s.cx + Math.cos(t) * q, s.cy + Math.sin(t) * q], pts = [p(an[a], a0), p(an[a], a1), p(an[a + 1], a1), p(an[a + 1], (a0 + a1) / 2), p(an[a + 1], a0)]; const c = pal[Math.floor(r() * pal.length)];
        x.beginPath(); pts.forEach((q, k) => k ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.fillStyle = c; x.fill(); x.save(); x.clip(); const g = x.createRadialGradient(s.cx, s.cy, an[a], s.cx, s.cy, an[a + 1]); g.addColorStop(0, "rgba(255,245,200,.30)"); g.addColorStop(1, "rgba(0,0,0,.18)"); x.fillStyle = g; x.fill(); x.restore(); x.strokeStyle = L; x.lineWidth = 11; x.lineJoin = "round"; x.stroke(); }
      const g = x.createRadialGradient(s.cx, s.cy, 200, s.cx, s.cy, 1100); g.addColorStop(0, "rgba(255,240,180,.16)"); g.addColorStop(1, "rgba(10,0,20,.38)"); x.fillStyle = g; x.fillRect(0, 0, CW, CH); textura(x, .25);
      x.fillStyle = L; x.beginPath(); x.arc(s.cx, s.cy, s.w / 2 + 30, 0, 6.29); x.fill(); x.strokeStyle = COR.most; x.lineWidth = 12; x.beginPath(); x.arc(s.cx, s.cy, s.w / 2 + 14, 0, 6.29); x.stroke(); desenharFoto(x, s, f[0], 0);
      const v = G.vert, cx = v ? CW / 2 : 1500, cy = v ? (FMT === "story" ? 1560 : 1225) : 540, w = v ? 880 : 640, h = v ? 250 : 420; x.fillStyle = "rgba(21,17,15,.93)"; x.strokeStyle = COR.most; x.lineWidth = 7; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, 40); x.fill(); x.stroke(); escrever(x, v ? "a luz passa por nós" : "a luz\npassa por nós", cx, cy - (v ? 40 : 55), { tam: v ? 84 : 98, fonte: "Caveat", cor: "#FFF3CF" }); marca(x, cx, cy + (v ? 60 : 125), { alt: 58, larg: 500 }); } },
  { id: "quebracabeca", nome: "A peça que faltava", n: 1,
    slots: G => [G.vert ? { cx: 540, cy: FMT === "story" ? 860 : 625, w: 900, h: FMT === "story" ? 1200 : 900 } : { cx: 690, cy: 540, w: 1160, h: 870 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story", nc = v ? 3 : 4, nl = st ? 4 : 3, w = s.w / nc, h = s.h / nl; fundoPapel(x, "#2F5F6B", 51); x.save(); x.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { x.beginPath(); x.arc(i * 60 + (j % 2) * 30, j * 60, 5, 0, 6.29); x.fill(); } x.restore();
      const sin = (a, b, k) => ((a * 7 + b * 13 + k * 5) % 2 ? 1 : -1), lado = (p, x0, y0, x1, y1, d) => { if (!d) return p.lineTo(x1, y1); const dx = x1 - x0, dy = y1 - y0, q = Math.min(w, h) / Math.hypot(dx, dy) * .23 * d, P = (t, n) => [x0 + dx * t + dy * n * q, y0 + dy * t - dx * n * q]; p.lineTo(...P(.4, 0)); p.bezierCurveTo(...P(.46, .1), ...P(.36, .45), ...P(.38, .7)); p.bezierCurveTo(...P(.4, 1.12), ...P(.6, 1.12), ...P(.62, .7)); p.bezierCurveTo(...P(.64, .45), ...P(.54, .1), ...P(.6, 0)); p.lineTo(x1, y1); };
      const peca = (c, l) => { const p = new Path2D(), X = s.cx - s.w / 2 + c * w, Y = s.cy - s.h / 2 + l * h; p.moveTo(X, Y); lado(p, X, Y, X + w, Y, l ? sin(c, l, 1) : 0); lado(p, X + w, Y, X + w, Y + h, c < nc - 1 ? sin(c + 1, l, 2) : 0); lado(p, X + w, Y + h, X, Y + h, l < nl - 1 ? -sin(c, l + 1, 1) : 0); lado(p, X, Y + h, X, Y, c ? -sin(c, l, 2) : 0); p.closePath(); return p; };
      const fc = nc - 1, fl = nl - 1, tudo = (c, l, dx, dy, rot) => { const p = peca(c, l), X = s.cx - s.w / 2 + (c + .5) * w, Y = s.cy - s.h / 2 + (l + .5) * h; x.save(); x.translate(X + dx, Y + dy); x.rotate(rot * RAD); x.translate(-X, -Y); if (dx) sombra(x, 34, 18, .5); else sombra(x, 8, 5, .4); x.fillStyle = "#EDE3D2"; x.fill(p); semSombra(x); x.save(); x.clip(p); desenharFoto(x, s, f[0], 0); x.restore(); x.lineWidth = 5; x.strokeStyle = "rgba(255,255,255,.55)"; x.stroke(p); x.lineWidth = 2; x.strokeStyle = "rgba(30,15,5,.55)"; x.stroke(p); x.restore(); };
      for (let l = 0; l < nl; l++) for (let c = 0; c < nc; c++) if (c !== fc || l !== fl) tudo(c, l, 0, 0, 0); const b = peca(fc, fl); x.save(); x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 4; x.setLineDash([14, 12]); x.stroke(b); x.restore(); tudo(fc, fl, v ? 28 : 60, v ? (st ? 150 : 118) : 60, 13);
      if (v) { const y = st ? 1640 : 1265; escrever(x, "a peça que faltava", 390, y, { tam: st ? 94 : 82, fonte: "Caveat", cor: "#FFF3CF", largura: 620 }); marca(x, 390, y + (st ? 105 : 84), { alt: 56, larg: 480 }); } else { escrever(x, "a peça\nque faltava", 1640, 360, { tam: 106, fonte: "Caveat", cor: "#FFF3CF", largura: 460 }); marca(x, 1640, 530, { alt: 56, larg: 420 }); } } },
  { id: "figurinha", nome: "Figurinha rara", n: 1,
    slots: G => [G.vert ? { cx: 540, cy: FMT === "story" ? 860 : 640, w: 760, h: FMT === "story" ? 980 : 800 } : { cx: 640, cy: 540, w: 800, h: 800 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story"; gradiente(x, ["#12305E", "#0B1D3C"]); x.save(); x.globalAlpha = .14; x.fillStyle = "#fff"; for (let i = -4; i < 30; i++) { x.save(); x.translate(i * 110, 0); x.transform(1, 0, -.5, 1, 0, 0); x.fillRect(0, 0, 38, CH); x.restore(); } x.restore();
      const cw = s.w + 110, base = st ? 330 : 250, chh = s.h + 110 + base, X = s.cx - cw / 2, Y = v ? s.cy - s.h / 2 - 55 : 40, H2 = v ? chh : CH - 80; x.save(); sombra(x, 50, 22, .55); const g = x.createLinearGradient(X, Y, X + cw, Y + H2); ["#FFD1E8", "#FFF3B8", "#C4F5DB", "#BFE0FF", "#E3CCFF", "#FFE0B0", "#C9F7F0", "#FFD1E8"].forEach((c, i) => g.addColorStop(i / 7, c)); x.fillStyle = g; x.beginPath(); x.roundRect(X, Y, cw, H2, 46); x.fill(); semSombra(x); x.clip(); x.globalAlpha = .3; x.fillStyle = "#fff"; for (let i = -10; i < 26; i++) { x.save(); x.translate(X + i * 90, Y); x.transform(1, 0, .6, 1, 0, 0); x.fillRect(0, 0, i % 3 ? 12 : 34, H2); x.restore(); } const r = rnd(3); for (let i = 0; i < 60; i++) brilho(x, X + r() * cw, Y + r() * H2, 6 + r() * 16); x.restore();
      const sf = v ? s : cp(s, { cy: 460, h: 740 }); desenharFoto(x, s, f[0], 0); x.strokeStyle = "#fff"; x.lineWidth = 10; x.strokeRect(s.cx - s.w / 2, s.cy - s.h / 2, s.w, s.h);
      adesivoSetas(x, s.cx - s.w / 2 + 40, s.cy - s.h / 2 + 40, 150, -8); x.save(); x.translate(s.cx + s.w / 2 - 60, s.cy - s.h / 2 + 60); x.rotate(.12); estrela(x, 0, 0, 118, COR.ver, 0, 12); escrever(x, "RARA", 0, 0, { tam: 44, fonte: "Mont", cor: "#fff" }); x.restore();
      const nome = (cx, y, w) => { x.save(); sombra(x, 14, 8, .35); x.fillStyle = COR.vinho; x.beginPath(); x.moveTo(cx - w / 2 + 34, y - 62); x.lineTo(cx + w / 2, y - 62); x.lineTo(cx + w / 2 - 34, y + 62); x.lineTo(cx - w / 2, y + 62); x.fill(); x.restore(); escrever(x, primeiroNome().toUpperCase(), cx, y + 2, { tam: 86, fonte: "Mont", cor: COR.most, largura: w - 120 }); };
      const est = [["FÉ", 99], ["LOUVOR", 97], ["GINCANA", 95], ["SONO", 12]], dados = (cx, y, w, cor, t) => est.forEach(([k, n], i) => { const px = cx + (i - 1.5) * w / 4; escrever(x, String(n), px, y, { tam: t, fonte: "Mont", cor: cor }); escrever(x, k, px, y + t * .82, { tam: t * .36, fonte: "MontB", cor }); });
      if (v) { nome(s.cx, s.cy + s.h / 2 + 10, s.w + 60); dados(s.cx, s.cy + s.h / 2 + (st ? 160 : 132), s.w, COR.vinho, st ? 92 : 74); marca(x, CW / 2, st ? 1790 : CH - 44, { alt: st ? 66 : 44, larg: 560 }); }
      else { escrever(x, "FIGURINHA RARA", 1490, 230, { tam: 60, fonte: "Mont", cor: "#BFD8FF", espaco: 4 }); nome(1490, 370, 680); dados(1490, 550, 700, "#fff", 100); marca(x, 1490, 830, { alt: 76, larg: 600 }); } } },
  { id: "aviao", nome: "Janela do avião", n: 1,
    slots: G => [G.vert ? { cx: 540, cy: FMT === "story" ? 800 : 600, w: 660, h: FMT === "story" ? 960 : 820, forma: "redondo", raio: 300 } : { cx: 960, cy: 470, w: 700, h: 760, forma: "redondo", raio: 300 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story"; gradiente(x, ["#F2F0EC", "#DAD6CF", "#C8C3BB"]); const jan = (cx, foto) => { x.save(); x.translate(cx, s.cy); const R = (d, c, b) => { x.beginPath(); x.roundRect(-s.w / 2 - d, -s.h / 2 - d, s.w + d * 2, s.h + d * 2, 300 + d); if (b) { x.shadowColor = "rgba(60,50,40,.45)"; x.shadowBlur = b; x.shadowOffsetY = 14; } x.fillStyle = c; x.fill(); x.shadowColor = "transparent"; }; R(92, "#E7E3DC", 50); const g = x.createLinearGradient(0, -s.h / 2, 0, s.h / 2); g.addColorStop(0, "#BDB7AD"); g.addColorStop(1, "#F8F6F2"); R(58, g); R(20, "#8F8A82"); if (!foto) { const q = x.createLinearGradient(0, -s.h / 2, 0, s.h / 2); q.addColorStop(0, "#3F7FC4"); q.addColorStop(.6, "#F6C08A"); q.addColorStop(1, "#fff"); R(0, q); } x.restore(); };
      const passo = s.w + 330; jan(s.cx - passo, false); jan(s.cx + passo, false); jan(s.cx, true); desenharFoto(x, s, f[0], 0);
      x.save(); x.translate(s.cx, s.cy); x.beginPath(); x.roundRect(-s.w / 2, -s.h / 2, s.w, s.h, 300); x.clip(); const g = x.createLinearGradient(0, -s.h / 2, 0, -s.h / 2 + 150); g.addColorStop(0, "#EFEBE4"); g.addColorStop(1, "#CFC9BF"); x.fillStyle = g; sombra(x, 24, 10, .5); x.fillRect(-s.w / 2, -s.h / 2, s.w, 118); semSombra(x); x.fillStyle = "#AFA89D"; x.beginPath(); x.roundRect(-70, -s.h / 2 + 86, 140, 16, 8); x.fill(); x.globalAlpha = .13; x.fillStyle = "#fff"; x.rotate(.45); x.fillRect(-s.w * .4, -s.h, 90, s.h * 2); x.fillRect(-s.w * .22, -s.h, 26, s.h * 2); x.restore();
      const y0 = v ? (st ? 1450 : 1140) : 905, w = v ? 900 : 1500, h = v ? (st ? 330 : 250) : 150, cx = CW / 2; x.save(); sombra(x, 24, 12, .3); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(cx - w / 2, y0, w, h, 28); x.fill(); semSombra(x); x.fillStyle = COR.vinho; x.beginPath(); x.roundRect(cx - w / 2, y0, w, v ? 72 : 20, [28, 28, 0, 0]); x.fill(); x.restore();
      if (v) { escrever(x, "CARTÃO DE EMBARQUE", cx - w / 2 + 40, y0 + 38, { tam: 32, fonte: "Mont", cor: "#fff", alinhar: "left", espaco: 3 }); marca(x, cx + w / 2 - 40, y0 + 36, { alt: 34, larg: 300, alinhar: "right" }); const l = st ? 1 : .82; [["PASSAGEIRO", primeiroNome(), 0], ["DESTINO", "Mais perto do céu", .3], ["ASSENTO", "7A", .83]].forEach(([a, b, p]) => { escrever(x, a, cx - w / 2 + 40 + p * (w - 40), y0 + 72 + 62 * l, { tam: 26, fonte: "MontB", cor: "#7A6A5C", alinhar: "left" }); escrever(x, b, cx - w / 2 + 40 + p * (w - 40), y0 + 72 + 122 * l, { tam: 54, fonte: "Mont", cor: COR.cafe, alinhar: "left", largura: p === .3 ? 430 : 240 }); }); if (st) codigoBarras(x, cx - w / 2 + 40, y0 + 254, w - 80, 46); }
      else { escrever(x, primeiroNome(), cx - w / 2 + 50, y0 + 84, { tam: 62, fonte: "Mont", cor: COR.cafe, alinhar: "left", largura: 340 }); escrever(x, "Destino: mais perto do céu", cx + 20, y0 + 84, { tam: 52, fonte: "Mont", cor: COR.ver, largura: 620 }); marca(x, cx + w / 2 - 50, y0 + 84, { alt: 50, larg: 340, alinhar: "right", escuro: true }); } } },
  { id: "constelacao", nome: "Constelação", n: 1,
    slots: G => [G.vert ? { cx: 540, cy: FMT === "story" ? 760 : 580, w: 640, h: 640, forma: "circ" } : { cx: 640, cy: 540, w: 700, h: 700, forma: "circ" }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story", r = rnd(61); gradiente(x, ["#070B22", "#141B4A", "#33265E"]); const nb = (cx, cy, R, c) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, CW, CH); }; nb(CW * .8, CH * .2, 620, "rgba(214,90,140,.28)"); nb(CW * .15, CH * .7, 700, "rgba(70,130,230,.3)"); nb(CW * .7, CH * .85, 520, "rgba(245,160,70,.18)");
      for (let i = 0; i < 420; i++) { x.globalAlpha = .3 + r() * .7; x.fillStyle = r() > .85 ? "#FFE3A0" : "#fff"; x.beginPath(); x.arc(r() * CW, r() * CH, r() * r() * 3.4 + .6, 0, 6.29); x.fill(); } x.globalAlpha = 1; const R = s.w / 2, n = 13, p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 - 1.2, q = R + 66 + (i * 37 % 5) * 24; p.push([s.cx + Math.cos(a) * q, s.cy + Math.sin(a) * q]); }
      const fora = v ? [[110, st ? 230 : 110, 9], [970, st ? 260 : 120, 11], [90, s.cy + 420, 6], [1000, s.cy + 400, 3]] : [[110, 120, 9], [1180, 110, 11], [110, 960, 6], [1160, 970, 3]]; x.save(); x.strokeStyle = "rgba(255,227,160,.75)"; x.lineWidth = 3; x.shadowColor = "#FFD36B"; x.shadowBlur = 14; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); fora.forEach(([a, b, i]) => { x.moveTo(a, b); x.lineTo(...p[i]); }); x.stroke(); x.restore(); [...p, ...fora].forEach((q, i) => { nb.length; x.save(); x.shadowColor = "#FFE3A0"; x.shadowBlur = 26; brilho(x, q[0], q[1], i % 3 ? 22 : 36, "#FFF6DA"); x.restore(); });
      x.save(); x.shadowColor = "rgba(255,211,107,.8)"; x.shadowBlur = 60; x.fillStyle = "#FFE3A0"; x.beginPath(); x.arc(s.cx, s.cy, R + 10, 0, 6.29); x.fill(); x.restore(); desenharFoto(x, s, f[0], 0);
      const cx = v ? CW / 2 : 1500, y = v ? (st ? 1360 : 1124) : 420; escrever(x, v ? "Conta o número das estrelas,\nchama-as a todas pelos seus nomes." : "Conta o número\ndas estrelas,\nchama-as a todas\npelos seus nomes.", cx, y, { tam: v ? (st ? 74 : 66) : 84, fonte: "Caveat", cor: "#fff", largura: v ? 960 : 700 }); escrever(x, "Salmos 147:4", cx, y + (v ? 124 : 240), { tam: 34, fonte: "Mont", cor: COR.most, espaco: 3 }); marca(x, cx, v ? (st ? 1680 : 1370) : 860, { alt: 60, larg: 520 }); } },
  { id: "varal", nome: "Varal de memórias", n: 2,
    slots: G => G.vert ? (FMT === "story" ? [{ cx: 400, cy: 640, w: 560, h: 560, rot: -5 }, { cx: 690, cy: 1250, w: 560, h: 520, rot: 4 }] : [{ cx: 320, cy: 500, w: 430, h: 470, rot: -4 }, { cx: 770, cy: 770, w: 430, h: 470, rot: 4 }]) : [{ cx: 520, cy: 500, w: 600, h: 500, rot: -3 }, { cx: 1330, cy: 540, w: 600, h: 500, rot: 3 }],
    desenhar(x, f, G){ const sl = this.slots(G), v = G.vert, st = FMT === "story"; gradiente(x, ["#1B2347", "#5B3A66", "#D9704A", "#F4B25C"]); const g = x.createRadialGradient(CW / 2, CH * 1.02, 60, CW / 2, CH * 1.02, 800); g.addColorStop(0, "rgba(255,230,160,.7)"); g.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = g; x.fillRect(0, 0, CW, CH); x.save(); x.fillStyle = "#2A1830"; x.beginPath(); x.moveTo(0, CH); for (let i = 0; i <= CW; i += 20) x.lineTo(i, CH - (v ? 140 : 180) - Math.sin(i / 160) * 34 - Math.sin(i / 57) * 12); x.lineTo(CW, CH); x.fill(); x.restore();
      const corda = (y, q, luz) => { x.save(); x.strokeStyle = "#F0DDBE"; x.lineWidth = 6; x.beginPath(); x.moveTo(-20, y); x.quadraticCurveTo(CW / 2, y + q, CW + 20, y - 20); x.stroke(); if (luz) for (let i = 0; i < (v ? 9 : 15); i++) { const t = (i + .5) / (v ? 9 : 15), px = -20 + t * (CW + 40), py = (1 - t) ** 2 * y + 2 * t * (1 - t) * (y + q) + t * t * (y - 20); x.strokeStyle = "#2A1830"; x.lineWidth = 8; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + 20); x.stroke(); x.save(); x.shadowColor = "#FFD36B"; x.shadowBlur = 50; x.fillStyle = "#FFEBB0"; x.beginPath(); x.arc(px, py + 40, 19, 0, 6.29); x.fill(); x.fill(); x.restore(); } x.restore(); };
      const topo = i => { const s = sl[i]; return s.cy - s.h / 2 - 40; }; corda(v ? (st ? 120 : 70) : 70, 110, true); if (v) { corda(topo(0) - 34, 40); corda(topo(1) - 46, 70); } else corda(topo(0) - 60, 140);
      sl.forEach((s, i) => { polaroid(x, s, f, i, null); x.save(); x.translate(s.cx, s.cy); x.rotate(s.rot * RAD); [-1, 1].forEach(k => { x.save(); x.translate(k * s.w * .34, -s.h / 2 - 44); sombra(x, 8, 4, .4); x.fillStyle = "#D9A867"; x.beginPath(); x.roundRect(-14, -44, 28, 92, 7); x.fill(); semSombra(x); x.fillStyle = "#8C6A48"; x.fillRect(-16, -8, 32, 9); x.restore(); }); x.restore(); });
      if (v) { escrever(x, "varal de memórias", CW / 2, st ? 1690 : 1200, { tam: st ? 96 : 88, fonte: "Caveat", cor: "#fff", sombraOn: true }); marca(x, CW / 2, st ? 1850 : 1388, { alt: 52, larg: 520 }); } else { escrever(x, "varal de memórias", 560, 990, { tam: 92, fonte: "Caveat", cor: "#fff", sombraOn: true }); marca(x, 1420, 995, { alt: 58, larg: 560 }); } } },
  { id: "postal", nome: "Cartão-postal", n: 1,
    slots: G => [G.vert ? { cx: 540, cy: FMT === "story" ? 690 : 500, w: 880, h: FMT === "story" ? 940 : 720 } : { cx: 600, cy: 540, w: 920, h: 800 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story"; x.fillStyle = "#FBF5E8"; x.fillRect(0, 0, CW, CH); const B = 46; x.save(); x.beginPath(); x.rect(0, 0, CW, CH); x.rect(B, B, CW - 2 * B, CH - 2 * B); x.clip("evenodd"); for (let i = -CH / 60 - 4, k = 0; i < (CW + CH) / 60 + 4; i++, k++) { x.fillStyle = ["#C8402E", "#FBF5E8", "#2C4B73", "#FBF5E8"][k % 4]; x.save(); x.transform(1, 0, -.6, 1, 0, 0); x.fillRect(i * 60 + CH * .3, 0, 60, CH); x.restore(); } x.restore(); for (let k = 0; k < 1; k++) textura(x);
      desenharFoto(x, s, f[0], 0); x.save(); x.strokeStyle = "rgba(60,35,20,.3)"; x.lineWidth = 3; x.strokeRect(s.cx - s.w / 2, s.cy - s.h / 2, s.w, s.h); x.restore();
      const selo = (cx, cy, w, rot) => { const h = w * 1.22; x.save(); x.translate(cx, cy); x.rotate(rot * RAD); sombra(x, 12, 6, .35); x.fillStyle = "#fff"; x.fillRect(-w / 2, -h / 2, w, h); semSombra(x); x.fillStyle = "#FBF5E8"; const d = w / 9; for (let i = 0; i <= 9; i++) [-h / 2, h / 2].forEach(y => { x.beginPath(); x.arc(-w / 2 + i * d, y, d * .3, 0, 6.29); x.fill(); }); for (let i = 0; i <= 11; i++) [-w / 2, w / 2].forEach(q => { x.beginPath(); x.arc(q, -h / 2 + i * h / 11, d * .3, 0, 6.29); x.fill(); }); const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#3D2028"); g.addColorStop(1, "#EE7A2C"); x.fillStyle = g; x.fillRect(-w * .4, -h * .42, w * .8, h * .84); setas(x, 0, -h * .06, w * .62); escrever(x, "2027", 0, h * .3, { tam: w * .19, fonte: "Mont", cor: "#fff" }); x.restore(); };
      const onda = (cx, cy, r) => { x.save(); x.globalAlpha = .7; x.strokeStyle = COR.cafe; x.lineWidth = 5; [r, r * .76].forEach(q => { x.beginPath(); x.arc(cx, cy, q, 0, 6.29); x.stroke(); }); escrever(x, "FEV", cx, cy - 18, { tam: r * .34, fonte: "Mont", cor: COR.cafe }); escrever(x, "2027", cx, cy + 24, { tam: r * .34, fonte: "Mont", cor: COR.cafe }); for (let i = 0; i < 5; i++) { x.beginPath(); for (let t = 0; t <= 230; t += 8) { const y = cy - r * .6 + i * r * .3 + Math.sin(t / 22) * 9; t ? x.lineTo(cx + r + t, y) : x.moveTo(cx + r, y); } x.stroke(); } x.restore(); };
      const nomeL = primeiroNome(); if (v) { const y = s.cy + s.h / 2; escrever(x, "Queria que você\nestivesse aqui!", 100, y + (st ? 200 : 170), { tam: st ? 116 : 104, fonte: "Caveat", cor: "#2C4B73", alinhar: "left", largura: 600 }); escrever(x, "— " + nomeL, 100, y + (st ? 390 : 330), { tam: 70, fonte: "Caveat", cor: COR.ver, alinhar: "left" }); selo(870, y + (st ? 230 : 190), st ? 230 : 210, 3); onda(600, y + (st ? 370 : 330), 84); marca(x, 100, st ? 1730 : CH - 118, { alt: 62, larg: 520, escuro: true, alinhar: "left" }); if (st) { x.save(); x.strokeStyle = "rgba(60,35,20,.35)"; x.lineWidth = 3; x.beginPath(); x.moveTo(100, 1660); x.lineTo(980, 1660); x.stroke(); x.restore(); } }
      else { escrever(x, "Queria que você\nestivesse aqui!", 1120, 520, { tam: 112, fonte: "Caveat", cor: "#2C4B73", alinhar: "left", largura: 700 }); escrever(x, "— " + nomeL, 1120, 700, { tam: 74, fonte: "Caveat", cor: COR.ver, alinhar: "left" }); selo(1720, 230, 210, 3); onda(1340, 230, 92); x.save(); x.strokeStyle = "rgba(60,35,20,.35)"; x.lineWidth = 3; x.beginPath(); x.moveTo(1120, 800); x.lineTo(1810, 800); x.stroke(); x.restore(); marca(x, 1120, 880, { alt: 66, larg: 600, escuro: true, alinhar: "left" }); } } },
  { id: "boletim", nome: "Boletim do retiro", n: 1,
    slots: G => [G.vert ? (FMT === "story" ? { cx: 540, cy: 660, w: 780, h: 720, rot: -2 } : { cx: 540, cy: 512, w: 680, h: 470, rot: -2 }) : { cx: 500, cy: 560, w: 720, h: 760, rot: -2 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story", A = "#23406B"; x.fillStyle = "#8FB3A3"; x.fillRect(0, 0, CW, CH); textura(x); vinheta(x, .2); x.save(); sombra(x, 40, 18, .4); x.fillStyle = "#FFFDF6"; x.fillRect(50, 50, CW - 100, CH - 100); semSombra(x); x.strokeStyle = A; x.lineWidth = 6; x.strokeRect(74, 74, CW - 148, CH - 148); x.restore();
      const hx = v ? CW / 2 : 1370; escrever(x, "BOLETIM DO RETIRO", hx, v ? (st ? 150 : 134) : 150, { tam: v ? 76 : 80, fonte: "Mont", cor: A }); escrever(x, `Aluno(a): ${primeiroNome()}     Turma: ${nomeEq()}`, hx, v ? (st ? 226 : 200) : 226, { tam: 32, fonte: "MontB", cor: "#5E3E2E", largura: v ? 880 : 760 }); moldura(x, s, "#fff", 20); desenharFoto(x, s, f[0], 0);
      x.save(); x.translate(s.cx - s.w / 2 + 90, s.cy - s.h / 2 - 20); x.rotate(-.18); x.strokeStyle = "#8A8F98"; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(-14, 70); x.lineTo(-14, -30); x.arc(4, -30, 18, Math.PI, 0); x.lineTo(22, 60); x.arc(8, 60, 14, 0, Math.PI); x.lineTo(-6, -12); x.stroke(); x.restore();
      const m = [["Louvor", "10"], ["Amizade", "10"], ["Gincana", "9,5"], ["Comer bem", "10"], ["Arrumar a cama", "4,0"], ["Dormir cedo", "1,5"]], L = v ? 120 : 960, W = v ? 840 : 820, y0 = v ? s.cy + s.h / 2 + (st ? 90 : 64) : 300, lh = v ? (st ? 88 : 74) : 86, itens = v && !st ? [m[0], m[1], m[2], m[4], m[5]] : m; itens.forEach(([a, n], i) => { const y = y0 + i * lh; x.fillStyle = i % 2 ? "#F3EEDF" : "#E6EDF3"; x.fillRect(L, y - lh / 2, W, lh - 6); escrever(x, a, L + 30, y - 2, { tam: 42, fonte: "MontB", cor: COR.cafe, alinhar: "left" }); escrever(x, n, L + W - 90, y - 2, { tam: 66, fonte: "Caveat", cor: parseFloat(n) < 5 ? COR.ver : A }); if (parseFloat(n) < 5) { x.save(); x.strokeStyle = COR.ver; x.lineWidth = 5; x.beginPath(); x.ellipse(L + W - 90, y - 2, 62, 34, -.1, .2, 6.2); x.stroke(); x.restore(); } });
      const yb = y0 + itens.length * lh; carimboRet(x, v ? CW - 330 : 1560, v ? yb + (st ? 60 : 30) : yb + 66, "APROVADO", "e reconectado", "#2F7D4F", -7, 400); marca(x, v ? 120 : L, v ? yb + (st ? 70 : 34) : yb + 66, { alt: 50, larg: v ? 400 : 340, escuro: true, alinhar: "left" }); } },
  { id: "favorito", nome: "Meu momento favorito", n: 1,
    slots: G => [cp(G.foto, { rot: -3, h: G.foto.h - 80, cy: G.foto.cy - 30 })],
    desenhar(x, f, G){ fundoPapel(x, "#E8D3B5", 11); const s = this.slots(G)[0];
      polaroid(x, s, f, 0, null);
      titulo(x, G, "meu momento favorito", { tam: 68 * G.k, rot: -2 });
      fita(x, s.cx, s.cy - s.h / 2 - 20, 300, 4, "rgba(245,194,63,.85)", "listras");
      fita(x, G.bl[0] + 30, G.bl[1] - 260, 220, -40, "rgba(238,122,44,.7)", "bolinhas");
      estrela(x, G.tr[0], G.tr[1], 46, COR.most, 12); estrela(x, G.tr[0] + 50, G.tr[1] + 100, 24, COR.lar, -8); brilho(x, G.tl[0], G.tl[1] + 80, 30);
      const [ax, ay] = FMT === "paisagem" ? [G.tit.x, G.tit.y - 230] : FMT === "post" ? [G.br[0] + 10, s.cy + s.h / 2 - 40] : [G.br[0], G.br[1] - 40];
      adesivoSetas(x, ax, ay, 120, 10); assinatura(x, G.ass[0], G.ass[1], -2) } },
  { id: "gincana", nome: "Eu arrasando na gincana", n: 1,
    slots: G => [G.vert ? fotoG(G, -60, -170, 95, { rot: 2 }) : fotoG(G, -60, -100, 40, { rot: 2 })],
    desenhar(x, f, G){ fundoPapel(x, "#F3E3C7", 21);
      x.save(); x.fillStyle = "rgba(61,32,40,.07)"; for (let i = 0; i < 30; i++) x.fillRect(0, i * 100, CW, 50); x.restore();
      const s = this.slots(G)[0]; moldura(x, s, "#fff", 26); desenharFoto(x, s, f[0], 0);
      x.save(); x.translate(s.cx, s.cy); x.rotate(s.rot * RAD); x.strokeStyle = COR.lar; x.lineWidth = 9; x.lineCap = "round";
      x.beginPath(); x.ellipse(-10, 10, s.w / 2 + 40, s.h / 2 + 30, -0.04, 0.3, 6.1); x.stroke(); x.restore();
      const tx = G.vert ? 540 : G.tit.x, ty = G.vert ? G.topo.y + (FMT === "story" ? 40 : 0) : G.topo.y + 60;
      faixa(x, "EU ARRASANDO", tx, ty, G.vert ? 900 : 560, -2, COR.vinho, COR.most, 76 * G.k);
      escrever(x, "na gincana!", tx + 60, ty + 132 * G.k, { tam: 72 * G.k, fonte: "Caveat", cor: COR.vinho, rot: -2 });
      carimbo(x, G.br[0] - 30, G.br[1] - 120, 130, ["", "+100", "PONTOS"], COR.ver, -14);
      fita(x, s.cx - s.w / 2 + 40, s.cy - s.h / 2 + 10, 200, -28, "rgba(63,122,85,.7)", "listras");
      estrela(x, G.bl[0], G.bl[1] - 40, 44, COR.most, -10);
      assinatura(x, G.vert ? 420 : G.tit.x + 40, G.vert ? G.ass[1] : 640, -3) } },
  { id: "adorando", nome: "Eu adorando a Deus", n: 1,
    slots: G => [fotoG(G, -120, -60, -10, { forma: "arco" })],
    desenhar(x, f, G){ gradiente(x, ["#F7C873", "#EE8A4A", "#7A3A3A"], !G.vert);
      const s = this.slots(G)[0];
      x.save(); x.translate(s.cx, s.cy - s.h * 0.2); for (let i = 0; i < 24; i++) { x.rotate(6.28 / 24); x.fillStyle = i % 2 ? "rgba(255,240,200,.16)" : "rgba(255,255,255,.06)"; x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -1600); x.lineTo(90, -1600); x.fill(); } x.restore();
      moldura(x, s, "#FFF7EA", 28); desenharFoto(x, s, f[0], 0);
      titulo(x, G, "eu adorando a Deus", { tam: 88 * G.k, fonte: "Caveat", cor: "#fff", sombraOn: true });
      escrever(x, "“Venham! Adoremos prostrados.” Sl 95:6", G.sub.x, G.sub.y, { tam: 32, fonte: "Caveat", cor: "#FFE9C9" });
      coracao(x, G.tl[0] + 20, G.tl[1], 70, COR.ver, -16, "#fff"); brilho(x, G.tr[0], G.tr[1], 38); brilho(x, G.tr[0] + 50, G.tr[1] + 80, 18);
      adesivoSetas(x, G.br[0], G.br[1] - (G.vert ? 220 : 60), 120, -8) } },
  { id: "reconectado", nome: "Reconectado(a)", n: 1,
    slots: G => { const d = Math.min(G.foto.w, G.foto.h) - 140; return [{ cx: G.vert ? 540 : 720, cy: G.vert ? G.foto.cy - 40 : 540, w: d, h: d, forma: "circ" }]; },
    desenhar(x, f, G){ x.fillStyle = COR.cafe; x.fillRect(0, 0, CW, CH); textura(x, .8);
      for (let i = 0; i < CW / 170; i++) for (let j = 0; j < CH / 170; j++) setas(x, i * 170 + 85, j * 170 + 85, 120, COR.most, 2.6, .07);
      const s = this.slots(G)[0], R = s.w / 2 + 70;
      x.save(); x.translate(s.cx, s.cy); x.strokeStyle = COR.most; x.lineWidth = 26; x.lineCap = "round";
      x.beginPath(); x.arc(0, 0, R, -2.6, -0.3); x.stroke(); x.beginPath(); x.arc(0, 0, R, 0.55, 2.85); x.stroke();
      const ponta = a => { x.save(); x.rotate(a); x.translate(R, 0); x.beginPath(); x.moveTo(-44, -30); x.lineTo(0, 22); x.lineTo(44, -30); x.stroke(); x.restore(); };
      ponta(-0.3); ponta(2.85); x.restore();
      moldura(x, s, COR.creme, 18); desenharFoto(x, s, f[0], 0);
      marca(x, G.tit.x, G.tit.y, { alt: G.vert ? 100 : 78, larg: G.tit.w, singular: true, sombraOn: true });
      escrever(x, "com Deus, com a galera, comigo", G.sub.x, G.sub.y + (G.vert ? 0 : 60), { tam: 50 * G.k, fonte: "Caveat", cor: COR.creme, largura: G.tit.w });
      escrever(x, "2027", G.tl[0], G.vert ? G.tl[1] - 40 : G.tl[1], { tam: 50, fonte: "Mont", cor: COR.most, rot: -8 }) } },
  { id: "equipe", nome: "Minha equipe é a melhor", n: 1,
    slots: G => [fotoG(G, G.vert ? 80 : 0, G.vert ? -220 : -120, G.vert ? 60 : 50, { rot: -1.5 })],
    desenhar(x, f, G){ fundoPapel(x, "#EFE2CB", 51); bandeirolas(x, 50, [COR.most, COR.ver, COR.azul, COR.lar, COR.verde]);
      const s = this.slots(G)[0]; moldura(x, s, "#fff", 26); desenharFoto(x, s, f[0], 0);
      if (G.vert) escrever(x, "minha equipe é a melhor", 540, G.topo.y + 130, { tam: 72, fonte: "Marker", cor: COR.vinho, rot: -2, largura: 960 });
      else escrever(x, "minha equipe\né a melhor", G.tit.x, G.tit.y - 40, { tam: 66, fonte: "Marker", cor: COR.vinho, rot: -2 });
      faixa(x, nomeEq().toUpperCase(), G.vert ? 560 : G.tit.x, G.vert ? G.tit.y + 20 : G.sub.y + 60, G.vert ? 680 : 520, 3, COR.most, COR.cafe, 56 * G.k, 53);
      fita(x, s.cx - s.w / 2 + 30, s.cy - s.h / 2 + 20, 180, -38, "rgba(44,75,115,.65)", "bolinhas"); fita(x, s.cx + s.w / 2 - 30, s.cy + s.h / 2 - 20, 180, -30, "rgba(200,64,46,.65)", "listras");
      assinatura(x, G.ass[0] - (G.vert ? 200 : 0), G.ass[1], -2) } },
  { id: "amigos", nome: "Amigos pra eternidade", n: 2,
    slots: G => G.dois.map((s, i) => cp(s, i ? { rotulo: "foto 2" } : {})),
    desenhar(x, f, G){ fundoPapel(x, "#F4D9CF", 61);
      x.save(); x.strokeStyle = "rgba(200,64,46,.14)"; x.lineWidth = 3; for (let i = 0; i < CW + CH; i += 46) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - CH, CH); x.stroke(); } x.restore();
      const sl = this.slots(G); sl.forEach((s, i) => polaroid(x, s, f, i, null));
      fita(x, sl[0].cx, sl[0].cy - sl[0].h / 2 - 20, 230, -12, "rgba(245,194,63,.85)", "bolinhas"); fita(x, sl[1].cx + 40, sl[1].cy - sl[1].h / 2 - 20, 200, 18, "rgba(238,122,44,.7)", "listras");
      const tx = G.vert ? 500 : G.tit.x + 40, ty = FMT === "story" ? 1775 : FMT === "post" ? 1310 : G.tit.y;
      escrever(x, "amigos", tx, ty, { tam: 88 * G.k, fonte: "Marker", cor: COR.vinho, rot: -4 });
      escrever(x, "pra eternidade ♥", tx + 70, ty + 85, { tam: 64 * G.k, fonte: "Caveat", cor: COR.ver, rot: -6 });
      coracao(x, G.tr[0], G.tr[1], 80, COR.ver, 14, "#fff"); coracao(x, G.tr[0] + 60, G.tr[1] + 110, 40, COR.lar, -10); brilho(x, G.tl[0], G.tl[1], 26) } },
  { id: "agapix", nome: "Fiquei rico(a) de Agapix", n: 1,
    slots: G => { const d = G.vert ? 560 : 520; return [{ cx: G.vert ? 540 : 700, cy: G.vert ? G.foto.cy - 20 : 520, w: d, h: d, forma: "circ" }]; },
    desenhar(x, f, G){ fundoPapel(x, "#E7EFE4", 71); const s = this.slots(G)[0];
      const nw = G.vert ? 1000 : 1240, nh = G.vert ? 760 : 760;
      x.save(); x.translate(s.cx, s.cy); x.rotate(-3 * RAD); sombra(x, 26, 14, .35);
      x.fillStyle = "#F7F1DD"; x.fillRect(-nw / 2, -nh / 2, nw, nh); semSombra(x);
      x.strokeStyle = "#5E8C64"; x.lineWidth = 10; x.strokeRect(-nw / 2 + 30, -nh / 2 + 30, nw - 60, nh - 60); x.lineWidth = 3; x.strokeRect(-nw / 2 + 50, -nh / 2 + 50, nw - 100, nh - 100);
      x.globalAlpha = .22; x.lineWidth = 1.5; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(0, 0, 140 + i * 9, 90 + i * 6, i * 0.08, 0, 6.28); x.stroke(); } x.globalAlpha = 1;
      x.fillStyle = "#2F5E3A"; x.font = "900 64px 'Marva', Montserrat, sans-serif"; x.textAlign = "left"; x.fillText("100", -nw / 2 + 70, -nh / 2 + 140); x.textAlign = "right"; x.fillText("100", nw / 2 - 70, nh / 2 - 80);
      x.textAlign = "center"; x.font = "800 30px 'Marva', Montserrat, sans-serif"; linhaRec(x, "AGABANK ·", "2027", 0, -nh / 2 + 72, 24, true); x.restore();
      moldura(x, s, "#5E8C64", 12); desenharFoto(x, s, f[0], 0);
      const tx = G.vert ? 540 : G.tit.x + 10, ty = G.vert ? G.tit.y - 30 : G.tit.y + 300;
      escrever(x, "fiquei rico(a) de", tx - 20, ty - 70, { tam: 60, fonte: "Caveat", cor: COR.cafe, rot: -3 });
      x.save(); x.translate(tx, ty + 20); x.rotate(-3 * RAD); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = COR.verde;
      x.font = "900 92px 'Marva', Montserrat, sans-serif"; x.fillText("AGAPIX", 40, 0); x.font = "800 100px AlfaGrega, serif"; x.fillText("α", -200, -4); x.restore();
      moeda(x, G.tl[0], G.tl[1], 70, -12); moeda(x, G.tl[0] + 90, G.tl[1] - 60, 44, 20); if (G.vert) { moeda(x, G.br[0], G.br[1] - 60, 80, 8); moeda(x, G.br[0] + 40, G.br[1] - 170, 46, -14); } else { moeda(x, G.br[0] + 20, G.br[1] + 40, 80, 8); moeda(x, G.br[0] - 100, G.br[1] + 80, 46, -14); } moeda(x, G.bl[0], G.bl[1], 54, 10) } },
  { id: "chorei", nome: "Chorei (de alegria)", n: 1,
    slots: G => [fotoG(G, -40, -80, -20, { rot: 3 })],
    desenhar(x, f, G){ fundoPapel(x, "#DCE7F0", 81);
      x.save(); x.strokeStyle = "rgba(44,75,115,.15)"; x.lineWidth = 2; for (let y = 120; y < CH; y += 52) { x.beginPath(); x.moveTo(0, y); x.lineTo(CW, y); x.stroke(); } x.strokeStyle = "rgba(200,64,46,.3)"; x.beginPath(); x.moveTo(110, 0); x.lineTo(110, CH); x.stroke(); x.restore();
      const s = this.slots(G)[0]; moldura(x, s, "#fff", 28, 0); desenharFoto(x, s, f[0], 0);
      fita(x, s.cx - s.w / 2 + 60, s.cy - s.h / 2, 220, -20, "rgba(44,75,115,.6)", "bolinhas"); fita(x, s.cx + s.w / 2 - 60, s.cy + s.h / 2, 220, -20, "rgba(44,75,115,.6)", "bolinhas");
      titulo(x, G, "aqui eu chorei", { tam: 82 * G.k, cor: COR.azul, rot: -2, linhas: "aqui eu\nchorei" });
      escrever(x, "(de alegria) e tá tudo bem", G.sub.x, G.sub.y + (G.vert ? 0 : 80), { tam: 56 * G.k, fonte: "Caveat", cor: COR.cafe, rot: -2, largura: G.tit.w });
      const gota = (cx, cy, s2) => { x.save(); x.translate(cx, cy); x.scale(s2, s2); sombra(x, 6, 3, .2); x.fillStyle = "#7FB3E0"; x.beginPath(); x.moveTo(0, -30); x.bezierCurveTo(16, -6, 22, 8, 0, 22); x.bezierCurveTo(-22, 8, -16, -6, 0, -30); x.fill(); semSombra(x); x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.ellipse(-6, 4, 4, 7, 0.4, 0, 6.28); x.fill(); x.restore(); };
      gota(G.tr[0], G.tr[1], 2.2); gota(G.tr[0] + 60, G.tr[1] + 100, 1.3); gota(G.bl[0] + 40, G.bl[1] - 200, 1.6); coracao(x, G.br[0], G.br[1] - 20, 56, COR.ver, 12) } },
  { id: "oracao", nome: "Hora da oração", n: 1,
    slots: G => [fotoG(G, -80, -60, -20, { rot: -2 })],
    desenhar(x, f, G){ gradiente(x, ["#1B2340", "#3D2028"]);
      const r = rnd(91); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,240,200,${.3 + r() * .6})`; x.beginPath(); x.arc(r() * CW, r() * CH, r() * 3 + 1, 0, 6.28); x.fill(); }
      x.save(); x.fillStyle = "#FFE7A8"; x.beginPath(); x.arc(G.tr[0] - 40, G.tr[1], 80, 0, 6.28); x.fill(); x.fillStyle = "#1E2542"; x.beginPath(); x.arc(G.tr[0] - 5, G.tr[1] - 25, 74, 0, 6.28); x.fill(); x.restore();
      const s = this.slots(G)[0]; moldura(x, s, "#F6EBDA", 26, 0); desenharFoto(x, s, f[0], 0);
      titulo(x, G, "hora da oração", { tam: 92 * G.k, fonte: "Caveat", cor: "#FFE7A8" });
      escrever(x, "“Não andem ansiosos por coisa alguma…” Fp 4:6", G.sub.x, G.sub.y + (G.vert ? 0 : 60), { tam: 32, fonte: "Caveat", cor: "#E6DCCF", largura: G.tit.w });
      brilho(x, G.tl[0], G.tl[1], 34, "#FFE7A8"); brilho(x, G.tl[0] + 60, G.tl[1] + 80, 16, "#FFE7A8");
      adesivoSetas(x, G.bl[0], G.bl[1] - 60, 110, -10, "#1B2340") } },
  { id: "dia", nome: "Mais um dia no retiro", n: 1,
    slots: G => [fotoG(G, G.vert ? -60 : -120, G.vert ? -140 : -60, G.vert ? 110 : 20, { rot: 2, cx: G.foto.cx + (G.vert ? 40 : -40) })],
    desenhar(x, f, G){ fundoPapel(x, "#EADBC3", 101);
      const cx0 = G.vert ? 240 : G.tit.x, cy0 = G.vert ? G.topo.y + 110 : G.topo.y + 120;
      const cal = rasgado(cx0, cy0, 320, 340, -6, 103, "b", 10); pintarForma(x, cal, "#fff");
      x.save(); x.translate(cx0, cy0); x.rotate(-6 * RAD); x.fillStyle = COR.ver; x.fillRect(-160, -170, 320, 92);
      x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "900 52px 'Marva', Montserrat, sans-serif"; x.fillText("FEV", 0, -105);
      x.fillStyle = COR.cafe; x.font = "900 145px 'Marva', Montserrat, sans-serif"; x.fillText(String(diaRetiro()).padStart(2, "0"), 0, 68);
      x.font = "700 34px Caveat, sans-serif"; x.fillText("2027", 0, 130); x.restore();
      const s = this.slots(G)[0]; moldura(x, s, "#fff", 24); desenharFoto(x, s, f[0], 0);
      if (G.vert) escrever(x, "mais um dia\nno retiro", 730, G.topo.y + 100, { tam: 70, fonte: "Marker", cor: COR.vinho, rot: 3 });
      else escrever(x, "mais um dia\nno retiro", G.tit.x, G.sub.y + 60, { tam: 66, fonte: "Marker", cor: COR.vinho, rot: 3 });
      fita(x, s.cx, s.cy - s.h / 2 - 10, 240, 6, "rgba(245,194,63,.85)", "setas");
      if (G.vert) { setaRabisco(x, 130, G.bl[1] - 40, 250, G.bl[1] - 140, COR.cafe); escrever(x, "eu!", 90, G.bl[1], { tam: 60, fonte: "Caveat", cor: COR.cafe }); }
      assinatura(x, G.vert ? 680 : G.ass[0], G.ass[1], -2) } },
  { id: "melhores", nome: "Melhores momentos (3 fotos)", n: 3,
    slots: G => G.tres.map((s, i) => cp(s, i ? { rotulo: "foto " + (i + 1) } : {})),
    desenhar(x, f, G){ x.fillStyle = COR.cafe; x.fillRect(0, 0, CW, CH); textura(x, .9);
      x.save(); x.fillStyle = "rgba(245,194,63,.12)"; for (let i = 0; i < CW / 100 + 1; i++) x.fillRect(i * 100, 0, 46, CH); x.restore();
      const sl = this.slots(G); sl.forEach((s, i) => { moldura(x, s, "#FFFDF8", 20, i === 1 ? 90 : 0); desenharFoto(x, s, f[i], i); });
      if (G.vert) { const ty = FMT === "story" ? 860 : 650, tx = FMT === "story" ? 840 : 830; escrever(x, "melhores", tx, ty, { tam: 74, fonte: "Marker", cor: COR.most, rot: -6 }); escrever(x, "momentos", tx + 10, ty + 82, { tam: 74, fonte: "Marker", cor: "#fff", rot: -6 }); }
      else escrever(x, "melhores momentos", 960, 1000, { tam: 76, fonte: "Marker", cor: COR.most, rot: -2 });
      fita(x, sl[0].cx - sl[0].w / 2 + 40, sl[0].cy - sl[0].h / 2 + 10, 190, -30, "rgba(238,122,44,.8)", "listras");
      { const mx = G.vert ? 280 : 1700, my = G.vert ? G.bl[1] - 20 : 120; x.save(); x.fillStyle = COR.most; x.font = "700 46px Caveat, sans-serif"; linhaRec(x, "", "2027", mx, my, 30, false); x.restore(); } } },
  { id: "antes", nome: "Primeiro dia × último dia", n: 2,
    slots: G => G.vert ? [{ cx: 290, cy: G.foto.cy - 20, w: 460, h: FMT === "story" ? 760 : 600, rot: -3, rotulo: "primeiro dia" }, { cx: 790, cy: G.foto.cy, w: 460, h: FMT === "story" ? 760 : 600, rot: 3, rotulo: "último dia" }]
      : [{ cx: 470, cy: 470, w: 600, h: 580, rot: -3, rotulo: "primeiro dia" }, { cx: 1450, cy: 470, w: 600, h: 580, rot: 3, rotulo: "último dia" }],
    desenhar(x, f, G){ fundoPapel(x, "#F1E6D2", 121); const sl = this.slots(G);
      sl.forEach((s, i) => { escrever(x, i ? "como eu saí" : "como eu cheguei", s.cx, s.cy - s.h / 2 - 70, { tam: 52, fonte: "Caveat", cor: COR.cafe, rot: i ? 4 : -4 });
        polaroid(x, s, f, i, null); x.save(); x.translate(s.cx, s.cy); x.rotate(s.rot * RAD); escrever(x, i ? "último dia" : "dia 1", 0, s.h / 2 + 64, { tam: 54, fonte: "Marker", cor: i ? COR.ver : COR.azul }); x.restore(); });
      adesivoSetas(x, (sl[0].cx + sl[1].cx) / 2, (sl[0].cy + sl[1].cy) / 2, 130, 0);
      faixa(x, "TRANSFORMADO(A) DE VERDADE", G.vert ? 540 : 960, G.vert ? G.ass[1] - 50 : 1000, G.vert ? 880 : 900, -1, COR.vinho, COR.most, 50) } },
  { id: "lugar", nome: "O lugar mais especial", n: 1,
    slots: G => [fotoG(G, -60, G.vert ? -280 : -200, G.vert ? -40 : -30, { rot: -2 })],
    desenhar(x, f, G){ fundoPapel(x, "#E9DCC1", 131);
      x.save(); x.strokeStyle = "rgba(91,70,54,.18)"; x.lineWidth = 3; const r = rnd(133);
      for (let i = 0; i < 12; i++) { x.beginPath(); let y = r() * CH; x.moveTo(0, y); for (let xx = 0; xx <= CW; xx += 120) x.lineTo(xx, y += (r() - .5) * 80); x.stroke(); } x.restore();
      const s = this.slots(G)[0], pw = s.w + 120, ph = s.h + 260;
      x.save(); x.translate(s.cx, s.cy + 70); x.rotate(-2 * RAD); sombra(x, 28, 14, .35); x.fillStyle = "#FFFBF2"; x.fillRect(-pw / 2, -ph / 2, pw, ph); semSombra(x);
      x.lineWidth = 10; x.setLineDash([36, 22]); x.strokeStyle = COR.ver; x.strokeRect(-pw / 2 + 20, -ph / 2 + 20, pw - 40, ph - 40);
      x.lineDashOffset = 29; x.strokeStyle = COR.azul; x.strokeRect(-pw / 2 + 20, -ph / 2 + 20, pw - 40, ph - 40); x.setLineDash([]); x.restore();
      desenharFoto(x, s, f[0], 0);
      escrever(x, "o lugar mais especial", s.cx, s.cy + s.h / 2 + 95, { tam: 60, fonte: "Marker", cor: COR.cafe, rot: -2, largura: s.w });
      x.save(); x.translate(G.tr[0] - 30, G.tr[1] + 60); x.rotate(8 * RAD); sombra(x, 10, 5, .3); x.fillStyle = "#fff"; x.fillRect(-100, -120, 200, 240); semSombra(x);
      x.fillStyle = COR.vinho; x.fillRect(-82, -102, 164, 204); x.restore(); setas(x, G.tr[0] - 30, G.tr[1] + 50, 110);
      escrever(x, "5–10 FEV", G.tr[0] - 30, G.tr[1] + 150, { tam: 28, fonte: "Mont", cor: "#fff", rot: 8 });
      carimbo(x, G.br[0] - 60, G.br[1] - 80, 110, ["", "2027", "RETIRO"], COR.azul, 12);
      assinatura(x, G.vert ? 360 : 1640, G.vert ? G.ass[1] : 560, -2) } },
  { id: "ingresso", nome: "Lembrança do Reconectados", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: G.foto.cy - (FMT === "story" ? 120 : 110), w: 820, h: FMT === "story" ? 880 : 620 }] : [{ cx: 620, cy: 540, w: 760, h: 760 }],
    desenhar(x, f, G){ x.fillStyle = COR.vinho; x.fillRect(0, 0, CW, CH); textura(x, .9); const s = this.slots(G)[0];
      const vert = G.vert, tw = vert ? 940 : 1720, th = vert ? (FMT === "story" ? 1560 : 1220) : 900, tcx = CW / 2, tcy = CH / 2 + (vert ? 20 : 0);
      x.save(); x.translate(tcx, tcy); sombra(x, 30, 16, .45); x.fillStyle = COR.creme; x.fillRect(-tw / 2, -th / 2, tw, th); semSombra(x);
      x.globalCompositeOperation = "destination-out";
      if (vert) { const py = th / 2 - 210; x.beginPath(); x.arc(-tw / 2, py, 46, 0, 6.28); x.fill(); x.beginPath(); x.arc(tw / 2, py, 46, 0, 6.28); x.fill(); x.globalCompositeOperation = "source-over";
        x.strokeStyle = "rgba(61,32,40,.4)"; x.lineWidth = 4; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(-tw / 2 + 50, py); x.lineTo(tw / 2 - 50, py); x.stroke(); }
      else { const px = tw / 2 - 360; x.beginPath(); x.arc(px, -th / 2, 46, 0, 6.28); x.fill(); x.beginPath(); x.arc(px, th / 2, 46, 0, 6.28); x.fill(); x.globalCompositeOperation = "source-over";
        x.strokeStyle = "rgba(61,32,40,.4)"; x.lineWidth = 4; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(px, -th / 2 + 50); x.lineTo(px, th / 2 - 50); x.stroke(); }
      x.setLineDash([]); x.restore();
      desenharFoto(x, s, f[0], 0);
      const bx = vert ? 540 : 1330, by = vert ? s.cy + s.h / 2 + 90 : 380;
      escrever(x, "LEMBRANÇA DO", bx, by, { tam: 42, fonte: "Mont", cor: COR.vinho });
      marca(x, bx, by + 82, { alt: vert ? 74 : 64, larg: vert ? 820 : 600, escuro: true });
      escrever(x, "RETIRO ESPIRITUAL · 5 A 10 DE FEV 2027", bx, by + 160, { tam: 26, fonte: "MontB", cor: COR.cafe, largura: vert ? 860 : 620 });
      if (vert) { codigoBarras(x, 260, tcy + th / 2 - 150, 420, 64); escrever(x, "ENTRADA ♥ 2027", 840, tcy + th / 2 - 118, { tam: 24, fonte: "Mont", cor: COR.vinho }); }
      else { codigoBarras(x, 1700, 300, 120, 480); escrever(x, "ENTRADA ♥ 2027", 1700, 870, { tam: 20, fonte: "Mont", cor: COR.vinho }); }
      adesivoSetas(x, G.tl[0] + 30, G.tl[1] + 10, 120, -10); fita(x, G.tr[0] - 40, G.tr[1], 240, 30, "rgba(245,194,63,.85)", "listras") } },
  { id: "agape", nome: "Ágape: amor que reconecta", n: 1,
    slots: G => { const d = G.vert ? 780 : 760; return [{ cx: G.vert ? 540 : 700, cy: G.vert ? G.foto.cy - 30 : 520, w: d, h: d * 0.92, forma: "cor" }]; },
    desenhar(x, f, G){ fundoPapel(x, "#F6DCD3", 151);
      const r = rnd(153); for (let i = 0; i < 36; i++) coracao(x, r() * CW, r() * CH, 14 + r() * 26, `rgba(200,64,46,${.12 + r() * .15})`, (r() - .5) * 60);
      const s = this.slots(G)[0];
      x.save(); x.translate(s.cx, s.cy + 14); sombra(x, 30, 16, .35); x.fillStyle = "#fff"; x.scale(1.07, 1.07); x.fill(caminhoSlot(s)); semSombra(x); x.restore();
      x.save(); x.translate(s.cx, s.cy); x.strokeStyle = COR.ver; x.lineWidth = 5; x.setLineDash([3, 12]); x.lineCap = "round"; x.scale(1.035, 1.035); x.stroke(caminhoSlot(s)); x.restore();
      desenharFoto(x, s, f[0], 0);
      titulo(x, G, "ÁGAPE", { tam: 120, fonte: "Mont", cor: COR.ver, linhas: "ÁGAPE" });
      escrever(x, "o amor que reconecta", G.sub.x, G.sub.y + (G.vert ? 0 : -40), { tam: 62 * G.k, fonte: "Caveat", cor: COR.cafe, largura: G.tit.w });
      fita(x, s.cx - s.w * 0.32, s.cy - s.h * 0.45, 200, -35, "rgba(200,64,46,.55)", "bolinhas"); fita(x, s.cx + s.w * 0.32, s.cy - s.h * 0.45, 200, 35, "rgba(200,64,46,.55)", "bolinhas") } },

  /* ---------- novas: estilos diferentes ---------- */
  { id: "revista", nome: "Capa de revista", n: 1,
    slots: () => [{ cx: CW / 2, cy: CH / 2, w: CW, h: CH, tom: "rgba(255,170,90,.12)" }],
    desenhar(x, f, G){ const s = this.slots(G)[0]; desenharFoto(x, s, f[0], 0);
      let g = x.createLinearGradient(0, 0, 0, CH * 0.35); g.addColorStop(0, "rgba(20,8,10,.65)"); g.addColorStop(1, "rgba(20,8,10,0)"); x.fillStyle = g; x.fillRect(0, 0, CW, CH * 0.35);
      g = x.createLinearGradient(0, CH * 0.55, 0, CH); g.addColorStop(0, "rgba(20,8,10,0)"); g.addColorStop(1, "rgba(20,8,10,.75)"); x.fillStyle = g; x.fillRect(0, CH * 0.55, CW, CH * 0.45);
      const mt = G.vert ? 150 : 120;
      marca(x, CW / 2, mt + (FMT === "story" ? 40 : 0), { alt: G.vert ? 150 : 160, larg: CW - 110, sombraOn: true });
      escrever(x, "EDIÇÃO 2027 · RETIRO ESPIRITUAL · Nº 1", CW / 2, mt + (FMT === "story" ? 40 : 0) + (G.vert ? 100 : 112), { tam: 26, fonte: "MontB", cor: COR.most, espaco: 3 });
      const lx = 70, ly = CH - (G.vert ? (FMT === "story" ? 520 : 430) : 330);
      x.save(); x.fillStyle = COR.most; x.fillRect(lx, ly - 40, 190, 50); x.restore(); escrever(x, "EXCLUSIVO", lx + 95, ly - 15, { tam: 30, fonte: "Mont", cor: COR.cafe });
      escrever(x, `${primeiroNome()} conta tudo`, lx, ly + 60, { tam: 70, fonte: "Mont", cor: "#fff", alinhar: "left", largura: CW - 140 });
      escrever(x, "sobre os 5 dias que mudaram tudo", lx, ly + 130, { tam: 40, fonte: "MontB", cor: "#FFE9C9", alinhar: "left", largura: CW - 140 });
      escrever(x, "+ Agapix, gincana e muito louvor", lx, ly + 190, { tam: 34, fonte: "Caveat", cor: COR.most, alinhar: "left" });
      x.save(); x.fillStyle = "#fff"; x.fillRect(CW - 220, CH - 160, 170, 110); x.restore(); codigoBarras(x, CW - 205, CH - 145, 140, 70); escrever(x, "R$ ∞", CW - 135, CH - 62, { tam: 18, fonte: "MontB", cor: COR.cafe });
      adesivoSetas(x, CW - 120, mt + (G.vert ? 260 : 270) + (FMT === "story" ? 40 : 0), 110, 10) } },
  { id: "jornal", nome: "Jornal: notícia extra", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 930 : 760, w: 960, h: FMT === "story" ? 760 : 560, filtro: "grayscale(1) contrast(1.15)", tom: false }]
      : [{ cx: 640, cy: 680, w: 1160, h: 620, filtro: "grayscale(1) contrast(1.15)", tom: false }],
    desenhar(x, f, G){ fundoPapel(x, "#EFE9DC", 161, false); const s = this.slots(G)[0], st = FMT === "story" ? 60 : 0;
      x.fillStyle = "#1E1A17"; x.textAlign = "center";
      { const al = G.vert ? 92 : 100, wO = (x.font = `800 ${al * 1.15}px Georgia, serif`, x.measureText("O ").width), wM = al * 637 / 115, x0 = CW / 2 - (wO + wM) / 2;
        escrever(x, "O", x0 + wO * 0.4, 110 + st, { tam: al * 1.15, fonte: "Serif", cor: "#1E1A17" }); marca(x, x0 + wO, 110 + st, { alt: al, larg: CW - 120 - wO, escuro: true, singular: true, alinhar: "left" }); }
      x.fillRect(40, 180 + st, CW - 80, 6); x.fillRect(40, 236 + st, CW - 80, 2);
      escrever(x, `EDIÇÃO EXTRA · ${diaRetiro()} DE FEVEREIRO DE 2027 · RETIRO ESPIRITUAL`, CW / 2, 210 + st, { tam: 24, fonte: "MontB", cor: "#1E1A17", largura: CW - 100 });
      const h1 = `EXTRA! ${primeiroNome().toUpperCase()} VIVE ${G.vert ? "\n" : ""}O MELHOR RETIRO DA VIDA`;
      escrever(x, h1, CW / 2, (G.vert ? 330 : 300) + st, { tam: G.vert ? 64 : 58, fonte: "Mont", cor: "#1E1A17", largura: CW - 80 });
      x.save(); x.strokeStyle = "#1E1A17"; x.lineWidth = 3; x.strokeRect(s.cx - s.w / 2 - 8, s.cy - s.h / 2 - 8, s.w + 16, s.h + 16); x.restore();
      desenharFoto(x, s, f[0], 0);
      const linhas = ["Testemunhas afirmam que a pessoa", "foi vista louvando, orando e rindo", "como nunca. Fontes do AgaBank", "confirmam: saldo de alegria lotado."];
      const ly = s.cy + s.h / 2 + 50, colW = G.vert ? (CW - 120) / 2 : 560, cols = G.vert ? [60, CW / 2 + 10] : [1300];
      if (G.vert) cols.forEach((cx, k) => linhas.forEach((l, i) => escrever(x, (k ? linhas[(i + 2) % 4] : l), cx, ly + i * 36, { tam: 26, fonte: "Serif", cor: "#2A2420", alinhar: "left", largura: colW })));
      else { linhas.concat(linhas).forEach((l, i) => escrever(x, l, 1300, 420 + i * 40, { tam: 26, fonte: "Serif", cor: "#2A2420", alinhar: "left", largura: 560 })); escrever(x, "“Melhor fim de semana\nda minha vida”", 1580, 800, { tam: 40, fonte: "Serif", cor: COR.ver }); }
      carimboRet(x, G.vert ? CW - 250 : 1640, G.vert ? s.cy - s.h / 2 + 30 : 960, "URGENTE", "RETIRO 2027", COR.ver, 8, 380) } },
  { id: "filme", nome: "Filme fotográfico (3 fotos)", n: 3,
    slots: G => { const v = G.vert, n = 3, out = [];
      for (let i = 0; i < n; i++) out.push(v ? { cx: 540, cy: (FMT === "story" ? 420 : 300) + i * (FMT === "story" ? 470 : 380), w: 720, h: FMT === "story" ? 420 : 330, rotulo: "foto " + (i + 1) }
        : { cx: 380 + i * 580, cy: 520, w: 520, h: 600, rotulo: "foto " + (i + 1) });
      return out; },
    desenhar(x, f, G){ fundoPapel(x, "#E3D6C2", 171); const sl = this.slots(G), v = G.vert;
      x.save(); x.translate(CW / 2, CH / 2 - (v ? 30 : 30)); x.rotate((v ? -2 : -1.5) * RAD); sombra(x, 30, 14, .45);
      const fw = v ? 900 : 1820, fh = v ? (FMT === "story" ? 1480 : 1200) : 780; x.fillStyle = "#151210"; x.fillRect(-fw / 2, -fh / 2, fw, fh); semSombra(x);
      x.fillStyle = "#E8DCCB"; if (v) { for (let y = -fh / 2 + 30; y < fh / 2 - 30; y += 60) { x.fillRect(-fw / 2 + 26, y, 40, 30); x.fillRect(fw / 2 - 66, y, 40, 30); } }
      else { for (let xx = -fw / 2 + 30; xx < fw / 2 - 30; xx += 60) { x.fillRect(xx, -fh / 2 + 22, 30, 36); x.fillRect(xx, fh / 2 - 58, 30, 36); } }
      x.restore();
      x.save(); x.translate(CW / 2, CH / 2 - 30); x.rotate((v ? -2 : -1.5) * RAD); x.translate(-CW / 2, -CH / 2 + 30);
      sl.forEach((s, i) => { desenharFoto(x, s, f[i], i); escrever(x, `${i + 1}A`, v ? s.cx + s.w / 2 + 40 : s.cx - s.w / 2 + 40, v ? s.cy : s.cy + s.h / 2 + 30, { tam: 22, fonte: "MontB", cor: "#F0A33A" }); });
      escrever(x, "AGAPIX 400 · RETIRO 2027 · ◀ 05 ◀ 06 ◀ 07", v ? 110 : CW / 2, v ? CH / 2 : 900, { tam: 22, fonte: "MontB", cor: "#F0A33A", rot: v ? -90 : 0, espaco: 3 });
      x.restore();
      if (v) escrever(x, "rolo de memórias", 540, CH - 90, { tam: 66, fonte: "Marker", cor: COR.cafe, rot: -2 });
      else escrever(x, "rolo de memórias", 1650, 1010, { tam: 50, fonte: "Marker", cor: COR.cafe, rot: -2 });
      fita(x, G.tr[0] - 40, G.tr[1] - 30, 220, 32, "rgba(245,194,63,.85)", "listras") } },
  { id: "recibo", nome: "Comprovante do AgaBank", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 560 : 470, w: 600, h: FMT === "story" ? 600 : 460, filtro: "grayscale(1) contrast(1.2) brightness(1.05)", tom: false }]
      : [{ cx: 640, cy: 540, w: 560, h: 720, filtro: "grayscale(1) contrast(1.2) brightness(1.05)", tom: false }],
    desenhar(x, f, G){ gradiente(x, ["#F5C23F", "#EE7A2C"], !G.vert); const s = this.slots(G)[0], v = G.vert;
      for (let i = 0; i < 30; i++) moeda(x, (i * 197) % CW, (i * 331) % CH, 26, i * 20);
      const rw = v ? 720 : 1400, rh = v ? CH - 150 : 940, rx = CW / 2, ry = CH / 2;
      x.save(); x.translate(rx, ry); x.rotate((v ? 2 : 1) * RAD); sombra(x, 30, 16, .4);
      const p = new Path2D(); p.moveTo(-rw / 2, -rh / 2); for (let t = -rw / 2; t <= rw / 2; t += 24) p.lineTo(t, -rh / 2 + (Math.round(t / 24) % 2 ? 10 : 0));
      p.lineTo(rw / 2, rh / 2); for (let t = rw / 2; t >= -rw / 2; t -= 24) p.lineTo(t, rh / 2 - (Math.round(t / 24) % 2 ? 10 : 0)); p.closePath();
      x.fillStyle = "#FBF8F1"; x.fill(p); semSombra(x); x.restore();
      x.save(); x.translate(rx, ry); x.rotate((v ? 2 : 1) * RAD); x.translate(-rx, -ry);
      desenharFoto(x, s, f[0], 0);
      const L = v ? 540 - rw / 2 + 60 : 960, R = v ? 540 + rw / 2 - 60 : 960 + 560, top = v ? s.cy + s.h / 2 + 50 : 140;
      const tx = (t, y, o) => escrever(x, t, o && o.c ? (L + R) / 2 : L, y, Object.assign({ tam: 30, fonte: "MontB", cor: "#2A2420", alinhar: o && o.c ? "center" : "left", largura: R - L }, o || {}));
      tx("AGABANK", top, { c: 1, tam: 44, fonte: "Mont" }); tx("COMPROVANTE DE MOMENTO", top + 50, { c: 1, tam: 26 });
      const itens = [["Abraços recebidos", "∞"], ["Louvor", "100%"], ["Novos amigos", "+ muitos"], ["Agapix ganhos", "α$ ✓"], ["Saudade", "garantida"]];
      x.save(); x.strokeStyle = "#2A2420"; x.setLineDash([6, 6]); x.lineWidth = 2; x.beginPath(); x.moveTo(L, top + 85); x.lineTo(R, top + 85); x.stroke(); x.restore();
      itens.forEach(([a, b], i) => { tx(a, top + 130 + i * 48); escrever(x, b, R, top + 130 + i * 48, { tam: 30, fonte: "MontB", cor: "#2A2420", alinhar: "right" }); });
      const ty2 = top + 130 + itens.length * 48 + 20;
      x.save(); x.strokeStyle = "#2A2420"; x.setLineDash([6, 6]); x.lineWidth = 2; x.beginPath(); x.moveTo(L, ty2); x.lineTo(R, ty2); x.stroke(); x.restore();
      tx("TOTAL", ty2 + 50, { tam: 40, fonte: "Mont" }); escrever(x, "INESQUECÍVEL", R, ty2 + 50, { tam: 40, fonte: "Mont", cor: COR.ver, alinhar: "right" });
      tx(`Titular: ${primeiroNome()} · ${nomeEq()}`, ty2 + 110, { tam: 26 });
      codigoBarras(x, L + 40, ty2 + 150, R - L - 80, 70, "#2A2420");
      tx("obrigado por se reconectar ♥", ty2 + 260, { c: 1, tam: 40, fonte: "Caveat" });
      x.restore() } },
  { id: "passaporte", nome: "Passaporte do retiro", n: 1,
    slots: G => G.vert ? [{ cx: 330, cy: FMT === "story" ? 560 : 470, w: 420, h: 540 }] : [{ cx: 430, cy: 520, w: 520, h: 660 }],
    desenhar(x, f, G){ x.fillStyle = "#24324F"; x.fillRect(0, 0, CW, CH); textura(x, .8); const s = this.slots(G)[0], v = G.vert;
      const pw = v ? 960 : 1760, ph = v ? CH - 160 : 940;
      x.save(); x.translate(CW / 2, CH / 2); sombra(x, 30, 16, .5); x.fillStyle = "#F1EEE4"; x.fillRect(-pw / 2, -ph / 2, pw, ph); semSombra(x);
      x.globalAlpha = .12; x.strokeStyle = COR.azul; x.lineWidth = 1.5; for (let i = 0; i < 70; i++) { x.beginPath(); x.ellipse(0, 0, 60 + i * 12, 40 + i * 9, i * 0.05, 0, 6.28); x.stroke(); } x.globalAlpha = 1; x.restore();
      escrever(x, "PASSAPORTE · RETIRO ESPIRITUAL", CW / 2, CH / 2 - ph / 2 + 60, { tam: 34, fonte: "Mont", cor: COR.azul, espaco: 2, largura: pw - 80 });
      moldura(x, s, "#fff", 10); desenharFoto(x, s, f[0], 0);
      const dx = v ? 590 : 760, dy = s.cy - s.h / 2 + 20;
      const campo = (rot, val, k) => { escrever(x, rot, dx, dy + k * 92, { tam: 20, fonte: "MontB", cor: "#7A7466", alinhar: "left" }); escrever(x, val, dx, dy + k * 92 + 34, { tam: 36, fonte: "Mont", cor: "#222", alinhar: "left", largura: v ? 420 : 520 }); };
      campo("NOME / NAME", (_ses() && _ses().nome || "Acampante").toUpperCase(), 0); campo("EQUIPE", nomeEq().toUpperCase(), 1);
      campo("DESTINO", "", 2); marca(x, dx, dy + 2 * 92 + 34, { alt: 32, escuro: true, alinhar: "left" }); campo("VALIDADE", "PARA SEMPRE", 3); if (v) campo("EMISSÃO", "05 FEV 2027", 4);
      const mrz = `P<BRA<RETIRO<2027<<${(_ses() && _ses().nome || "ACAMPANTE").toUpperCase().replace(/[^A-Z]/g, "<")}<<<<<<<<<<<<<<<`;
      escrever(x, mrz.slice(0, v ? 36 : 56), CW / 2, CH / 2 + ph / 2 - 110, { tam: v ? 30 : 34, fonte: "monospace", cor: "#333", largura: pw - 80 });
      escrever(x, "2027<<05FEV<<ÁGAPE<<AMOR<<FÉ<<ALEGRIA<<<<<<<<<<<<<<".slice(0, v ? 36 : 56), CW / 2, CH / 2 + ph / 2 - 66, { tam: v ? 30 : 34, fonte: "monospace", cor: "#333", largura: pw - 80 });
      carimbo(x, v ? 780 : 1500, v ? s.cy + s.h / 2 + 170 : 330, 120, ["", "ENTRADA", "05·FEV"], COR.ver, -14);
      carimboRet(x, v ? 330 : 1400, v ? s.cy + s.h / 2 + 200 : 720, "ENTRADA LIBERADA", "APROVADO · 2027", COR.verde, 6, 420) } },
  { id: "neon", nome: "Noite de louvor (neon)", n: 1,
    slots: G => [fotoG(G, -120, -160, 20, { forma: "redondo", raio: 30 })],
    desenhar(x, f, G){ x.fillStyle = "#1A1013"; x.fillRect(0, 0, CW, CH);
      x.save(); x.strokeStyle = "rgba(255,255,255,.04)"; x.lineWidth = 3; for (let y = 0; y < CH; y += 60) { for (let xx = (y / 60 % 2) * 60; xx < CW; xx += 120) x.strokeRect(xx, y, 120, 60); } x.restore(); textura(x, .6);
      const s = this.slots(G)[0];
      x.save(); x.translate(s.cx, s.cy); x.strokeStyle = "#FF4FA3"; x.lineWidth = 10; x.shadowColor = "#FF4FA3"; x.shadowBlur = 40; x.stroke(caminhoSlot(cp(s, { w: s.w + 40, h: s.h + 40, raio: 46 }))); x.stroke(caminhoSlot(cp(s, { w: s.w + 40, h: s.h + 40, raio: 46 }))); x.restore();
      desenharFoto(x, s, f[0], 0);
      const ty = G.vert ? G.tit.y + 10 : G.tit.y;
      escrever(x, "louvor", G.tit.x, ty, { tam: (G.vert ? 150 : 140), fonte: "Caveat", cor: "#FFF3B0", brilhoCor: "#F5C23F" });
      escrever(x, "a noite toda", G.sub.x, G.sub.y + (G.vert ? 20 : 80), { tam: 56, fonte: "Caveat", cor: "#FFD6EC", brilhoCor: "#FF4FA3" });
      x.save(); x.shadowColor = "#4FD8FF"; x.shadowBlur = 30; setas(x, G.tl[0] + 10, G.tl[1], 120, "#9DEBFF", 2.2); x.restore();
      x.save(); x.shadowColor = "#FF4FA3"; x.shadowBlur = 30; coracao(x, G.tr[0], G.tr[1], 80, "rgba(0,0,0,0)", 10, "#FF9ACB"); x.restore();
      { x.save(); x.shadowColor = "#4FD8FF"; x.shadowBlur = 18; x.fillStyle = "#9DEBFF"; x.font = "900 32px 'Marva', Montserrat, sans-serif"; linhaRec(x, "", "2027", G.vert ? 540 : G.tit.x, G.ass[1], 36, false); x.restore(); } } },
  { id: "postit", nome: "Mural de recados", n: 1,
    slots: G => [fotoG(G, -160, -260, G.vert ? -40 : -40, { rot: -3 })],
    desenhar(x, f, G){ x.fillStyle = "#B88A5A"; x.fillRect(0, 0, CW, CH); const r = rnd(181);
      for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${90 + r() * 60},${55 + r() * 40},${25 + r() * 20},.35)`; x.fillRect(r() * CW, r() * CH, 3, 3); } vinheta(x, .35);
      const s = this.slots(G)[0]; polaroid(x, s, f, 0, "meu retiro ♥", COR.cafe, 52);
      const pin = (cx, cy, cor) => { x.save(); sombra(x, 8, 6, .4); x.fillStyle = cor; x.beginPath(); x.arc(cx, cy, 20, 0, 6.28); x.fill(); semSombra(x); x.fillStyle = "rgba(255,255,255,.5)"; x.beginPath(); x.arc(cx - 6, cy - 6, 6, 0, 6.28); x.fill(); x.restore(); };
      pin(s.cx, s.cy - s.h / 2 - 10, COR.ver);
      const notas = [["Deus é fiel!", "#FFE873"], ["dia\ninesquecível", "#9EE6B8"], ["volta logo\n2028 🙏", "#FFB3C7"], ["amei a\nminha equipe", "#A8D8FF"]];
      const pos = G.vert ? [[G.tl[0] + 40, G.tl[1] + 60], [G.tr[0] - 40, G.tr[1] + 60], [G.bl[0] + 60, G.bl[1] - 150], [G.br[0] - 60, G.br[1] - 150]]
        : [[1560, 220], [1780, 470], [1500, 760], [1780, 900]];
      notas.forEach(([t, c], i) => { const [cx, cy] = pos[i], rr = (i % 2 ? 6 : -5);
        x.save(); x.translate(cx, cy); x.rotate(rr * RAD); sombra(x, 16, 10, .35); x.fillStyle = c; x.fillRect(-120, -110, 240, 220); semSombra(x); x.restore();
        escrever(x, t, cx, cy + 6, { tam: 44, fonte: "Caveat", cor: "#2A2420", rot: rr, largura: 210 }); pin(cx, cy - 95, ["#3F7A55", "#2C4B73", "#C8402E", "#F5C23F"][i]); }) } },
  { id: "museu", nome: "Obra de arte (museu)", n: 1,
    slots: G => [fotoG(G, -220, -260, G.vert ? -60 : -30)],
    desenhar(x, f, G){ gradiente(x, ["#3B2F2A", "#231B18"]); const s = this.slots(G)[0];
      const lg = x.createRadialGradient(s.cx, s.cy - s.h * 0.6, 50, s.cx, s.cy, Math.max(s.w, s.h)); lg.addColorStop(0, "rgba(255,230,180,.35)"); lg.addColorStop(1, "rgba(255,230,180,0)"); x.fillStyle = lg; x.fillRect(0, 0, CW, CH);
      const b = 70; x.save(); x.translate(s.cx, s.cy); sombra(x, 40, 24, .6);
      const og = x.createLinearGradient(-s.w / 2 - b, -s.h / 2 - b, s.w / 2 + b, s.h / 2 + b); og.addColorStop(0, "#F7D68A"); og.addColorStop(.3, "#B9852E"); og.addColorStop(.55, "#FBE3A1"); og.addColorStop(.8, "#9C6A1F"); og.addColorStop(1, "#E8C070");
      x.fillStyle = og; x.fillRect(-s.w / 2 - b, -s.h / 2 - b, s.w + b * 2, s.h + b * 2); semSombra(x);
      x.strokeStyle = "rgba(90,55,10,.6)"; x.lineWidth = 6; x.strokeRect(-s.w / 2 - b + 14, -s.h / 2 - b + 14, s.w + b * 2 - 28, s.h + b * 2 - 28); x.strokeRect(-s.w / 2 - 10, -s.h / 2 - 10, s.w + 20, s.h + 20);
      x.fillStyle = "#F4EEDF"; x.fillRect(-s.w / 2 - 8, -s.h / 2 - 8, s.w + 16, s.h + 16); x.restore();
      desenharFoto(x, s, f[0], 0);
      const px = G.vert ? 540 : G.tit.x, py = G.vert ? s.cy + s.h / 2 + b + 130 : 540, pw2 = G.vert ? 640 : 520;
      x.save(); sombra(x, 12, 6, .4); x.fillStyle = "#EFE6D2"; x.fillRect(px - pw2 / 2, py - 90, pw2, 180); semSombra(x); x.restore();
      marca(x, px, py - 45, { alt: 34, larg: pw2 - 60, escuro: true, singular: true });
      escrever(x, `${primeiroNome()}, 2027`, px, py + 8, { tam: 28, fonte: "MontB", cor: "#4A4038" });
      escrever(x, "Técnica: muito louvor sobre amizade", px, py + 50, { tam: 24, fonte: "Serif", cor: "#6A6056", largura: pw2 - 40 }) } },
  { id: "cinema", nome: "Pôster de cinema", n: 1,
    slots: () => [{ cx: CW / 2, cy: CH / 2, w: CW, h: CH, tom: "rgba(255,140,60,.2)" }],
    desenhar(x, f, G){ const s = this.slots(G)[0]; desenharFoto(x, s, f[0], 0);
      const g = x.createLinearGradient(0, CH * 0.45, 0, CH); g.addColorStop(0, "rgba(12,6,8,0)"); g.addColorStop(.6, "rgba(12,6,8,.85)"); g.addColorStop(1, "rgba(12,6,8,.95)"); x.fillStyle = g; x.fillRect(0, 0, CW, CH);
      const g2 = x.createLinearGradient(0, 0, 0, CH * 0.2); g2.addColorStop(0, "rgba(12,6,8,.7)"); g2.addColorStop(1, "rgba(12,6,8,0)"); x.fillStyle = g2; x.fillRect(0, 0, CW, CH * 0.2);
      const v = G.vert, base = v ? CH - (FMT === "story" ? 380 : 330) : CH - 300;
      escrever(x, `ESTRELANDO ${(_ses() && _ses().nome || "VOCÊ").toUpperCase()}`, CW / 2, 80 + (FMT === "story" ? 50 : 0), { tam: 28, fonte: "MontB", cor: "#EDE3D6", espaco: 6, largura: CW - 100 });
      escrever(x, "EM CARTAZ", CW / 2, base - 120, { tam: 30, fonte: "MontB", cor: COR.most, espaco: 10 });
      marca(x, CW / 2, base - 20, { alt: v ? 140 : 160, larg: CW - 140, sombraOn: true });
      escrever(x, "UMA HISTÓRIA REAL DE FÉ, AMIZADE E MUITO AGAPIX", CW / 2, base + 70, { tam: 26, fonte: "MontB", cor: "#E6D6C2", largura: CW - 120 });
      escrever(x, "DIREÇÃO DE ARTE MINISTÉRIO JOVEM ÁGAPE · TRILHA SONORA O LOUVOR DA GALERA · PRODUÇÃO AGABANK · ELENCO TODOS OS ACAMPANTES", CW / 2, base + 125, { tam: 16, fonte: "MontB", cor: "#9C8F82", largura: CW - 120 });
      escrever(x, "5 A 10 DE FEVEREIRO · SÓ NOS RETIROS", CW / 2, base + 175, { tam: 32, fonte: "Mont", cor: COR.most, largura: CW - 120 }) } },
  { id: "vinil", nome: "Capa de disco (vinil)", n: 1,
    slots: G => { const d = G.vert ? 760 : 820; return [{ cx: G.vert ? 470 : 720, cy: G.vert ? G.foto.cy - 40 : 520, w: d, h: d }]; },
    desenhar(x, f, G){ fundoPapel(x, "#E9E2D6", 191, false); const s = this.slots(G)[0];
      const R = s.w * 0.48, dcx = s.cx + s.w * 0.36, dcy = s.cy;
      x.save(); sombra(x, 30, 12, .45); x.fillStyle = "#111"; x.beginPath(); x.arc(dcx, dcy, R, 0, 6.28); x.fill(); semSombra(x);
      x.strokeStyle = "rgba(255,255,255,.06)"; x.lineWidth = 2; for (let r = R * 0.38; r < R; r += 8) { x.beginPath(); x.arc(dcx, dcy, r, 0, 6.28); x.stroke(); }
      x.fillStyle = COR.most; x.beginPath(); x.arc(dcx, dcy, R * 0.32, 0, 6.28); x.fill(); x.fillStyle = "#111"; x.beginPath(); x.arc(dcx, dcy, 10, 0, 6.28); x.fill(); x.restore();
      escrever(x, "α$", dcx + R * 0.14, dcy - R * 0.12, { tam: 46, fonte: "Mont", cor: COR.cafe });
      x.save(); sombra(x, 30, 16, .45); x.fillStyle = "#fff"; x.fillRect(s.cx - s.w / 2, s.cy - s.h / 2, s.w, s.h); semSombra(x); x.restore();
      desenharFoto(x, s, f[0], 0);
      x.save(); x.fillStyle = "rgba(20,10,12,.55)"; x.fillRect(s.cx - s.w / 2, s.cy + s.h / 2 - 150, s.w, 150); x.restore();
      marca(x, s.cx - s.w / 2 + 40, s.cy + s.h / 2 - 95, { alt: 52, larg: s.w - 80, alinhar: "left" });
      escrever(x, `${primeiroNome()} · ao vivo no retiro 2027`, s.cx - s.w / 2 + 40, s.cy + s.h / 2 - 40, { tam: 34, fonte: "Caveat", cor: COR.most, alinhar: "left", largura: s.w - 80 });
      const lx = G.vert ? 540 : G.tit.x + 40, ly = G.vert ? s.cy + s.h / 2 + 130 : 860;
      escrever(x, "LADO A: Deus · LADO B: os amigos", lx, ly, { tam: 34, fonte: "MontB", cor: COR.cafe, largura: G.vert ? 940 : 420 });
      escrever(x, "faixa bônus: o abraço do último dia", lx, ly + 60, { tam: 40, fonte: "Caveat", cor: COR.vinho, largura: G.vert ? 940 : 420 }) } },
  /* ======== 10 molduras novas (bem diferentes entre si) ======== */
  { id: "chat", nome: "Conversa no celular", n: 1,
    slots: G => { const v = G.vert, st = FMT === "story";
      return [v ? { cx: 620, cy: st ? 860 : 700, w: 700, h: st ? 860 : 640, forma: "redondo", raio: 26 } : { cx: 1340, cy: 520, w: 820, h: 560, forma: "redondo", raio: 26 }]; },
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story";
      gradiente(x, ["#EFE4D2", "#E4D3BB"]); const r = rnd(41); x.save(); x.globalAlpha = .07; x.fillStyle = COR.cafe;
      for (let i = 0; i < 70; i++) { const px = r() * CW, py = r() * CH; i % 3 ? coracao(x, px, py, 16 + r() * 10, COR.cafe, r() * 40 - 20) : estrela(x, px, py, 12 + r() * 8, COR.cafe, r() * 40); } x.restore();
      const hTop = st ? 210 : 150; x.fillStyle = COR.cafe; x.fillRect(0, 0, CW, hTop);
      x.fillStyle = "#5E3E2E"; x.beginPath(); x.arc(90, hTop - 72, 44, 0, 6.28); x.fill(); setas(x, 90, hTop - 72, 64);
      escrever(x, "Galera do retiro 🙏", 158, hTop - 92, { tam: 40, fonte: "MontB", cor: "#fff", alinhar: "left" });
      escrever(x, "online · 214 participantes", 158, hTop - 46, { tam: 26, fonte: "MontB", cor: "#C8B49C", alinhar: "left" });
      const bolha = (txt, lx, ly, eu, w) => { x.font = "700 34px 'Marva', Montserrat, sans-serif"; const tw = Math.min(w || 640, x.measureText(txt).width + 56), bx = eu ? lx - tw : lx;
        x.save(); sombra(x, 8, 3, .18); x.fillStyle = eu ? "#FFE7A3" : "#FFFDF8"; x.beginPath(); x.roundRect(bx, ly - 38, tw, 76, 24); x.fill(); semSombra(x); x.restore();
        escrever(x, txt, bx + 28, ly, { tam: 34, fonte: "MontB", cor: COR.cafe, alinhar: "left", largura: tw - 56 }); };
      const sx = s.cx - s.w / 2, sy = s.cy - s.h / 2;
      x.save(); sombra(x, 14, 5, .22); x.fillStyle = "#FFE7A3"; x.beginPath(); x.roundRect(sx - 14, sy - 14, s.w + 28, s.h + 74, 30); x.fill(); semSombra(x); x.restore();
      desenharFoto(x, s, f[0], 0);
      escrever(x, "21:47 ✓✓", s.cx + s.w / 2 - 6, s.cy + s.h / 2 + 32, { tam: 26, fonte: "MontB", cor: "#7A8C9A", alinhar: "right" });
      if (v) { bolha("Cadê vocês?? 👀", 60, hTop + 70, false); bolha("MANO QUE FOTO 😭🔥", 60, s.cy + s.h / 2 + 130, false);
        bolha(`${primeiroNome()}: melhor dia da minha vida`, CW - 60, s.cy + s.h / 2 + 240, true, 900);
        x.save(); x.fillStyle = "#FFFDF8"; x.beginPath(); x.roundRect(0, CH - 110, CW, 110, 0); x.fill(); x.restore();
        x.fillStyle = "#F1E9DC"; x.beginPath(); x.roundRect(40, CH - 88, CW - 190, 66, 33); x.fill();
        escrever(x, "Mensagem", 80, CH - 55, { tam: 30, fonte: "MontB", cor: "#B5A48F", alinhar: "left" });
        x.fillStyle = COR.most; x.beginPath(); x.arc(CW - 85, CH - 55, 40, 0, 6.28); x.fill(); escrever(x, "➤", CW - 82, CH - 55, { tam: 36, fonte: "MontB", cor: COR.cafe }); }
      else { bolha("Cadê vocês?? 👀", 80, 270, false); bolha("Chegou a foto!!", 80, 380, false); bolha("MANO QUE FOTO 😭🔥", 80, 490, false);
        bolha(`${primeiroNome()}: melhor dia da minha vida`, 900, 640, true, 760); bolha("🙏🙏🙏", 80, 760, false);
        marca(x, 80, 960, { alt: 54, escuro: true, alinhar: "left" }); escrever(x, "2027", 80 + 54 * 683 / 115 + 20, 960, { tam: 52, fonte: "Mont", cor: COR.cafe, alinhar: "left" }); } } },

  { id: "hq", nome: "Página de gibi", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 880 : 690, w: 960, h: FMT === "story" ? 900 : 700 }] : [{ cx: 640, cy: 560, w: 1180, h: 900 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert;
      x.fillStyle = "#FFFBEF"; x.fillRect(0, 0, CW, CH);
      x.save(); x.fillStyle = "rgba(238,122,44,.18)"; for (let py = 0; py < CH; py += 22) for (let px = (py / 22) % 2 * 11; px < CW; px += 22) { x.beginPath(); x.arc(px, py, 4.5, 0, 6.28); x.fill(); } x.restore();
      const painel = (px, py, w, h, cor) => { x.fillStyle = cor || "#fff"; x.fillRect(px, py, w, h); x.lineWidth = 10; x.strokeStyle = "#111"; x.strokeRect(px, py, w, h); };
      const sx = s.cx - s.w / 2, sy = s.cy - s.h / 2;
      if (v) { const top = FMT === "story" ? 150 : 50; painel(sx, top, s.w, sy - top - 30, COR.most);
        escrever(x, "ENQUANTO ISSO, NO RETIRO…", CW / 2, (top + sy - 30) / 2, { tam: 52, fonte: "Mont", cor: "#111", largura: s.w - 60 }); }
      else { painel(1270, 50, 600, 200, COR.most); escrever(x, "ENQUANTO ISSO,\nNO RETIRO…", 1570, 150, { tam: 54, fonte: "Mont", cor: "#111", largura: 540 }); }
      desenharFoto(x, s, f[0], 0); x.lineWidth = 12; x.strokeStyle = "#111"; x.strokeRect(sx, sy, s.w, s.h);
      const burst = (cx, cy, r, cor, txt, tam) => { x.save(); x.translate(cx, cy); x.rotate(-8 * RAD); x.beginPath();
        for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, rr = i % 2 ? r * .62 : r; x.lineTo(Math.cos(a) * rr * 1.25, Math.sin(a) * rr); } x.closePath();
        x.fillStyle = cor; x.fill(); x.lineWidth = 8; x.strokeStyle = "#111"; x.stroke(); x.restore(); escrever(x, txt, cx, cy, { tam, fonte: "Mont", cor: "#111", rot: -8, largura: r * 1.8 }); };
      const balao = (cx, cy, w, h, txt, cauda) => { x.save(); x.fillStyle = "#fff"; x.strokeStyle = "#111"; x.lineWidth = 7; x.beginPath(); x.ellipse(cx, cy, w / 2, h / 2, 0, 0, 6.28);
        x.moveTo(cx - w * .12, cy + h * .4); x.lineTo(cauda[0], cauda[1]); x.lineTo(cx + w * .05, cy + h * .45); x.fill(); x.stroke(); x.restore();
        escrever(x, txt, cx, cy, { tam: 44, fonte: "Marker", cor: "#111", largura: w * .8 }); };
      if (v) { const by = sy + s.h + 40, bh = CH - by - (FMT === "story" ? 140 : 50);
        painel(sx, by, s.w * .48, bh, "#fff"); painel(sx + s.w * .52, by, s.w * .48, bh, COR.lar);
        balao(sx + s.w * .24, by + bh / 2, s.w * .4, bh * .7, "QUE DIA!!", [sx + s.w * .1, by + bh - 20]);
        burst(sx + s.w * .76, by + bh / 2, Math.min(bh * .42, 190), COR.most, `${primeiroNome().toUpperCase()}\nVOLTOU!`, 40); }
      else { painel(1270, 290, 600, 340, "#fff"); balao(1570, 460, 480, 250, "QUE DIA!!", [1330, 610]);
        painel(1270, 670, 600, 360, COR.lar); burst(1570, 850, 160, COR.most, `${primeiroNome().toUpperCase()}\nVOLTOU!`, 42); }
      escrever(x, "POW!", sx + s.w - 120, sy + 70, { tam: 74, fonte: "Mont", cor: COR.most, contorno: "#111", rot: 12 }) } },

  { id: "pixel", nome: "Game 8-bit", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 930 : 720, w: 800, h: FMT === "story" ? 960 : 760 }] : [{ cx: 760, cy: 560, w: 1000, h: 680 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], P = 20;
      x.fillStyle = "#1B1035"; x.fillRect(0, 0, CW, CH);
      const r = rnd(7); for (let i = 0; i < 90; i++) { x.fillStyle = ["#F5C23F", "#fff", "#7FD4FF", "#FF7AA8"][i % 4]; const px = Math.floor(r() * CW / P) * P, py = Math.floor(r() * CH / P) * P; x.fillRect(px, py, P / 2, P / 2); }
      const mono = (txt, cx, cy, tam, cor, al = "center") => { x.save(); x.font = `900 ${tam}px "Courier New", monospace`; x.textAlign = al; x.textBaseline = "middle"; x.fillStyle = "#000"; x.fillText(txt, cx + 4, cy + 4); x.fillStyle = cor; x.fillText(txt, cx, cy); x.restore(); };
      const sx = s.cx - s.w / 2, sy = s.cy - s.h / 2;
      for (let k = 3; k >= 1; k--) { x.fillStyle = ["#F5C23F", "#EE7A2C", "#C8402E"][k - 1]; x.fillRect(sx - k * P, sy - k * P + P, s.w + k * 2 * P, s.h + k * 2 * P - 2 * P); x.fillRect(sx - k * P + P, sy - k * P, s.w + k * 2 * P - 2 * P, s.h + k * 2 * P); }
      desenharFoto(x, cp(s, { tom: false }), f[0], 0);
      const top = G.vert ? (FMT === "story" ? 170 : 70) : 70;
      mono(`P1 ${primeiroNome().toUpperCase().slice(0, 10)}`, 50, top, 44, "#fff", "left");
      mono("α$ 009999", CW - 50, top, 44, COR.most, "right");
      for (let i = 0; i < 3; i++) { const hx = 60 + i * 64, hy = top + 70; x.fillStyle = "#FF4D6D"; [[1,0],[2,0],[4,0],[5,0],[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[1,3],[2,3],[3,3],[4,3],[5,3],[2,4],[3,4],[4,4],[3,5]].forEach(([a, b]) => x.fillRect(hx + a * 7, hy + b * 7, 7, 7)); }
      mono("FÉ ▮▮▮▮▮▮▮▮▮▯", CW - 50, top + 90, 32, "#7FD4FF", "right");
      if (G.vert) { const by = sy + s.h + 110; mono("LEVEL 2027", CW / 2, by, 64, COR.most); marca(x, CW / 2, by + 90, { alt: 58, larg: 760 });
        mono("▶ PRESS START", CW / 2, by + (FMT === "story" ? 230 : 180), 40, "#fff"); }
      else { mono("LEVEL", 1620, 330, 60, COR.most); mono("2027", 1620, 410, 80, COR.most); marca(x, 1620, 540, { alt: 52, larg: 500 }); mono("▶ PRESS START", 1620, 700, 36, "#fff");
        mono("HIGH SCORE", 1620, 850, 30, "#7FD4FF"); mono("214 ACAMPANTES", 1620, 900, 30, "#fff"); } } },

  { id: "mapa", nome: "Mapa do tesouro", n: 1,
    slots: G => G.vert ? [{ cx: 600, cy: FMT === "story" ? 1000 : 760, w: 640, h: FMT === "story" ? 760 : 640, rot: 4 }] : [{ cx: 1300, cy: 520, w: 660, h: 640, rot: 4 }],
    desenhar(x, f, G){ const s = this.slots(G)[0];
      fundoPapel(x, "#DDBF8C", 71); vinheta(x, .55);
      x.save(); x.strokeStyle = "rgba(90,55,25,.28)"; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); const yy = CH * (i + 1) / 10; x.moveTo(0, yy); for (let xx = 0; xx <= CW; xx += 60) x.lineTo(xx, yy + Math.sin(xx / 90 + i) * 14); x.stroke(); } x.restore();
      const ini = G.vert ? [150, FMT === "story" ? 300 : 230] : [180, 200];
      const fim = [s.cx - s.w / 2 + 40, s.cy - s.h / 2 + 40];
      x.save(); x.strokeStyle = COR.ver; x.lineWidth = 9; x.setLineDash([26, 20]); x.lineCap = "round"; x.beginPath(); x.moveTo(ini[0], ini[1]);
      x.bezierCurveTo(ini[0] + 420, ini[1] - 40, ini[0] - 60, (ini[1] + fim[1]) / 2 + 160, fim[0] - 60, fim[1] - 60); x.stroke(); x.restore();
      escrever(x, "INÍCIO", ini[0], ini[1] - 56, { tam: 40, fonte: "Mont", cor: COR.cafe });
      x.fillStyle = COR.cafe; x.beginPath(); x.arc(ini[0], ini[1], 16, 0, 6.28); x.fill();
      const f2 = rasgado(s.cx, s.cy, s.w + 30, s.h + 30, s.rot, 9, "tblr", 9); pintarForma(x, f2, "#F4E6C8");
      desenharFoto(x, cp(s, { filtro: "sepia(.35) contrast(1.05)" }), f[0], 0);
      escrever(x, "✕", s.cx + s.w / 2 - 50, s.cy + s.h / 2 - 50, { tam: 140, fonte: "Mont", cor: COR.ver, rot: 8, sombraOn: true });
      const rosa = G.vert ? [CW - 170, FMT === "story" ? 330 : 250] : [CW - 170, CH - 170], R = 110;
      x.save(); x.translate(rosa[0], rosa[1]); x.fillStyle = "rgba(47,29,20,.85)"; x.strokeStyle = COR.cafe; x.lineWidth = 4;
      x.beginPath(); x.arc(0, 0, R * .78, 0, 6.28); x.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? R * .55 : R; x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, -l); x.lineTo(12, 0); x.lineTo(-12, 0); x.closePath(); x.fillStyle = i % 2 ? COR.kraft : COR.cafe; x.fill(); x.restore(); } x.restore();
      escrever(x, "N", rosa[0], rosa[1] - R - 30, { tam: 40, fonte: "Mont", cor: COR.cafe });
      const tx = G.vert ? 540 : 520, ty = G.vert ? s.cy + s.h / 2 + 130 : 860;
      escrever(x, "Aqui encontrei\no maior tesouro", tx, ty, { tam: G.vert ? 64 : 70, fonte: "Caveat", cor: COR.cafe, largura: G.vert ? 900 : 760, rot: -2 });
      escrever(x, `— ${primeiroNome()}, fev. 2027`, tx + 120, ty + (G.vert ? 110 : 130), { tam: 42, fonte: "Caveat", cor: COR.ver }) } },

  { id: "cassete", nome: "Fita cassete", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 640 : 430, w: 780, h: FMT === "story" ? 760 : 560 }] : [{ cx: 470, cy: 540, w: 700, h: 820 }],
    desenhar(x, f, G){ const s = this.slots(G)[0];
      gradiente(x, ["#2C4B73", "#1D2F4B"]); x.save(); x.strokeStyle = "rgba(255,255,255,.06)"; x.lineWidth = 30; for (let i = -CH; i < CW + CH; i += 90) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + CH, CH); x.stroke(); } x.restore();
      moldura(x, s, "#F6EBDA", 22, 0); desenharFoto(x, s, f[0], 0);
      const cw = G.vert ? 900 : 1000, ch = cw * .62, ccx = G.vert ? 540 : 1390, ccy = G.vert ? s.cy + s.h / 2 + ch / 2 + 70 : 470;
      x.save(); x.translate(ccx, ccy); x.rotate((G.vert ? -3 : 3) * RAD); sombra(x, 30, 16, .5);
      x.fillStyle = "#222"; x.beginPath(); x.roundRect(-cw / 2, -ch / 2, cw, ch, 34); x.fill(); semSombra(x);
      x.fillStyle = "#F5C23F"; x.beginPath(); x.roundRect(-cw / 2 + 40, -ch / 2 + 36, cw - 80, ch * .55, 16); x.fill();
      x.fillStyle = COR.lar; x.fillRect(-cw / 2 + 40, -ch / 2 + 36 + ch * .14, cw - 80, 26); x.fillStyle = COR.ver; x.fillRect(-cw / 2 + 40, -ch / 2 + 36 + ch * .14 + 26, cw - 80, 14);
      escrever(x, `MIXTAPE DO RETIRO · LADO A · ${primeiroNome().toUpperCase()}`, -cw / 2 + 70, -ch / 2 + 82, { tam: 34, fonte: "Mont", cor: COR.cafe, alinhar: "left" });
      x.fillStyle = "#3A3A3A"; x.beginPath(); x.roundRect(-cw * .3, -ch * .02, cw * .6, ch * .26, 60); x.fill();
      [-1, 1].forEach(k => { x.save(); x.translate(k * cw * .19, ch * .11); x.fillStyle = "#EEE"; x.beginPath(); x.arc(0, 0, ch * .1, 0, 6.28); x.fill();
        x.fillStyle = "#222"; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.fillRect(-4, -ch * .07, 8, 18); } x.restore(); });
      x.fillStyle = "#555"; x.beginPath(); x.moveTo(-cw * .32, ch / 2); x.lineTo(-cw * .26, ch * .32); x.lineTo(cw * .26, ch * .32); x.lineTo(cw * .32, ch / 2); x.fill();
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { x.fillStyle = "#777"; x.beginPath(); x.arc(a * (cw / 2 - 24), b * (ch / 2 - 24), 9, 0, 6.28); x.fill(); });
      x.restore();
      const tx = G.vert ? 540 : 1390, ty = G.vert ? Math.min(CH - 80, ccy + ch / 2 + 90) : 900;
      escrever(x, "♪ as músicas que tocaram meu coração", tx, ty, { tam: 50, fonte: "Caveat", cor: "#F6EBDA", largura: G.vert ? 960 : 900 }) } },

  { id: "procurase", nome: "Procura-se", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 880 : 690, w: 640, h: FMT === "story" ? 700 : 560 }] : [{ cx: 640, cy: 560, w: 600, h: 620 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert;
      x.fillStyle = "#6B4527"; x.fillRect(0, 0, CW, CH); x.save(); x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = 3; for (let i = 0; i < CW; i += 140) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, CH); x.stroke(); } x.restore();
      const pw = v ? 920 : 1000, ph = v ? CH - (FMT === "story" ? 240 : 100) : 960, pcx = v ? 540 : 640, pcy = CH / 2;
      const fp = rasgado(pcx, pcy, pw, ph, v ? -1.5 : 1, 31, "tblr", 12); pintarForma(x, fp, "#EAD7AE");
      x.save(); x.globalAlpha = .25; x.fillStyle = "#8A5A2B"; const r = rnd(5); for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(pcx + (r() - .5) * pw, pcy + (r() - .5) * ph, 10 + r() * 50, 0, 6.28); x.fill(); } x.restore();
      const topo = pcy - ph / 2;
      escrever(x, "PROCURA-SE", pcx, topo + (v ? 100 : 90), { tam: v ? 120 : 110, fonte: "Serif", cor: "#3B2312", largura: pw - 80 });
      moldura(x, s, "#3B2312", 10); desenharFoto(x, cp(s, { filtro: "sepia(.6) contrast(1.1)", tom: false }), f[0], 0);
      const by = s.cy + s.h / 2;
      if (v) { escrever(x, primeiroNome().toUpperCase(), pcx, by + 80, { tam: 72, fonte: "Serif", cor: "#3B2312", largura: pw - 100 });
        escrever(x, "visto(a) pela última vez louvando a Deus", pcx, by + 150, { tam: 34, fonte: "Serif", cor: "#5A3A20", largura: pw - 100 });
        escrever(x, "RECOMPENSA: α$ 1.000", pcx, by + 230, { tam: 58, fonte: "Mont", cor: COR.ver, largura: pw - 100 }); }
      else { escrever(x, primeiroNome().toUpperCase(), 1450, 400, { tam: 90, fonte: "Serif", cor: "#F1DDB3", largura: 700 });
        escrever(x, "visto(a) pela última vez\nlouvando a Deus", 1450, 540, { tam: 42, fonte: "Serif", cor: "#F1DDB3", largura: 700 });
        escrever(x, "RECOMPENSA\nα$ 1.000", 1450, 730, { tam: 70, fonte: "Mont", cor: COR.most, largura: 700 }); }
      [[pcx - pw / 2 + 40, topo + 40], [pcx + pw / 2 - 40, topo + 40]].forEach(([a, b]) => { x.fillStyle = "#555"; x.beginPath(); x.arc(a, b, 12, 0, 6.28); x.fill(); }) } },

  { id: "cracha", nome: "Crachá do retiro", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 930 : 700, w: FMT === "story" ? 520 : 400, h: FMT === "story" ? 600 : 440, forma: "redondo", raio: 30 }] : [{ cx: 710, cy: 690, w: 440, h: 520, forma: "redondo", raio: 30 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert;
      gradiente(x, ["#F3E9DC", "#E3D2BA"]);
      const cw = v ? 760 : 1100, ch = v ? (FMT === "story" ? 1300 : 1120) : 760, ccx = v ? 540 : 960, ccy = v ? CH / 2 + 60 : 600;
      x.save(); x.strokeStyle = COR.lar; x.lineWidth = 46; x.beginPath(); x.moveTo(ccx - 160, -20); x.lineTo(ccx - 30, ccy - ch / 2 + 10); x.moveTo(ccx + 160, -20); x.lineTo(ccx + 30, ccy - ch / 2 + 10); x.stroke();
      x.strokeStyle = "rgba(0,0,0,.15)"; x.lineWidth = 4; x.setLineDash([10, 12]); x.stroke(); x.restore();
      x.save(); sombra(x, 30, 16, .35); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(ccx - cw / 2, ccy - ch / 2, cw, ch, 40); x.fill(); semSombra(x); x.restore();
      x.save(); x.beginPath(); x.roundRect(ccx - cw / 2, ccy - ch / 2, cw, ch, 40); x.clip(); x.fillStyle = COR.cafe; x.fillRect(ccx - cw / 2, ccy - ch / 2, cw, v ? 230 : 200); x.restore();
      x.fillStyle = "#D9CBB8"; x.beginPath(); x.roundRect(ccx - 70, ccy - ch / 2 + 26, 140, 26, 13); x.fill();
      marca(x, ccx, ccy - ch / 2 + (v ? 120 : 110), { alt: v ? 64 : 58, larg: cw - 100 });
      escrever(x, "RETIRO ESPIRITUAL 2027", ccx, ccy - ch / 2 + (v ? 190 : 170), { tam: 26, fonte: "MontB", cor: COR.most, espaco: 4 });
      desenharFoto(x, s, f[0], 0);
      const nx = v ? ccx : ccx + 180, ny = v ? s.cy + s.h / 2 + 60 : ccy - 20, al = v ? "center" : "left", nxx = v ? nx : ccx - cw / 2 + 560;
      escrever(x, "ACAMPANTE", nxx, ny - (v ? 0 : 140), { tam: 30, fonte: "MontB", cor: COR.lar, alinhar: al, espaco: 6 });
      escrever(x, primeiroNome(), nxx, ny + (v ? 68 : -60), { tam: v ? 76 : 90, fonte: "Mont", cor: COR.cafe, alinhar: al, largura: v ? cw - 80 : 480 });
      escrever(x, nomeEq(), nxx, ny + (v ? 130 : 30), { tam: 40, fonte: "Caveat", cor: COR.cafe, alinhar: al, largura: v ? cw - 80 : 480 });
      const qx = v ? ccx - 250 : nxx, qy = v ? s.cy + s.h / 2 + 175 : ccy + 110; const r = rnd(99);
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (r() > .5 || (i < 3 && j < 3) || (i > 8 && j < 3) || (i < 3 && j > 8)) { x.fillStyle = COR.cafe; x.fillRect(qx + i * 12, qy + j * 12, 12, 12); }
      escrever(x, "5 a 10 · FEV", v ? ccx + 120 : nxx + 330, qy + 72, { tam: 38, fonte: "MontB", cor: COR.cafe }) } },

  { id: "caderno", nome: "Caderno do retiro", n: 1,
    slots: G => G.vert ? [{ cx: 600, cy: FMT === "story" ? 860 : 660, w: 620, h: FMT === "story" ? 700 : 560, rot: -4 }] : [{ cx: 1300, cy: 520, w: 640, h: 600, rot: 4 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert;
      x.fillStyle = "#FDFBF4"; x.fillRect(0, 0, CW, CH);
      x.strokeStyle = "rgba(80,140,200,.35)"; x.lineWidth = 2; for (let y = 140; y < CH; y += 52) { x.beginPath(); x.moveTo(0, y); x.lineTo(CW, y); x.stroke(); }
      x.strokeStyle = "rgba(200,64,46,.5)"; x.lineWidth = 3; x.beginPath(); x.moveTo(150, 0); x.lineTo(150, CH); x.stroke();
      for (let y = 40; y < CH; y += 70) { x.fillStyle = "#D8D0C2"; x.beginPath(); x.arc(70, y + 20, 16, 0, 6.28); x.fill(); x.strokeStyle = "#888"; x.lineWidth = 6; x.beginPath(); x.arc(52, y + 20, 26, -1.2, 1.2); x.stroke(); }
      escrever(x, "Querido diário,", v ? 190 : 190, v ? (FMT === "story" ? 220 : 120) : 120, { tam: 72, fonte: "Caveat", cor: "#1F4F8A", alinhar: "left" });
      moldura(x, s, "#fff", 16, 0); desenharFoto(x, s, f[0], 0); fita(x, s.cx, s.cy - s.h / 2 - 14, 240, -6, "rgba(127,212,255,.6)", "listras");
      const tx = v ? 190 : 190, ty = v ? s.cy + s.h / 2 + 110 : 300, lw = v ? 820 : 760;
      ["hoje eu entendi que Deus nunca", "desistiu de mim. ri muito, chorei", "um pouco e voltei pra casa diferente."].forEach((l, i) => escrever(x, l, tx, ty + i * 78, { tam: 52, fonte: "Caveat", cor: "#1F4F8A", alinhar: "left", largura: lw }));
      escrever(x, `— ${primeiroNome()} ♥`, tx + lw - 40, ty + 3 * 78 + 10, { tam: 52, fonte: "Caveat", cor: COR.ver, alinhar: "right" });
      coracao(x, v ? CW - 120 : 1000, v ? (FMT === "story" ? 220 : 120) : 140, 40, COR.ver, 12); estrela(x, v ? CW - 200 : 900, v ? (FMT === "story" ? 260 : 170) : 180, 26, COR.most, -10);
      setaRabisco(x, v ? 330 : 960, v ? s.cy + s.h / 2 + 40 : 520, v ? s.cx - s.w / 2 + 40 : s.cx - s.w / 2 - 10, v ? s.cy + s.h / 2 - 40 : 520, "#1F4F8A") } },

  { id: "lousa", nome: "Lousa de giz", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 900 : 700, w: 760, h: FMT === "story" ? 820 : 620, rot: 2 }] : [{ cx: 1280, cy: 540, w: 760, h: 640, rot: 2 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert;
      x.fillStyle = "#7A5332"; x.fillRect(0, 0, CW, CH); x.fillStyle = "#2E3F35"; x.fillRect(36, 36, CW - 72, CH - 72);
      x.save(); x.globalAlpha = .08; x.fillStyle = "#fff"; const r = rnd(13); for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(r() * CW, r() * CH, 80 + r() * 160, 20 + r() * 40, r() * 3, 0, 6.28); x.fill(); } x.restore();
      const giz = (t, cx, cy, tam, cor = "#F4F1E8", o = {}) => escrever(x, t, cx, cy, Object.assign({ tam, fonte: "Caveat", cor }, o));
      giz("Lição de hoje:", v ? 540 : 400, v ? (FMT === "story" ? 210 : 130) : 140, v ? 74 : 78);
      x.save(); x.strokeStyle = "rgba(244,241,232,.8)"; x.lineWidth = 6; x.beginPath(); const lx = v ? 330 : 150, ly = v ? (FMT === "story" ? 255 : 175) : 190; x.moveTo(lx, ly); x.lineTo(lx + (v ? 420 : 500), ly + 6); x.stroke(); x.restore();
      x.save(); x.translate(s.cx, s.cy); x.rotate(s.rot * RAD); x.strokeStyle = "rgba(244,241,232,.85)"; x.lineWidth = 7; x.setLineDash([18, 14]); x.strokeRect(-s.w / 2 - 26, -s.h / 2 - 26, s.w + 52, s.h + 52); x.restore();
      moldura(x, s, "#F4F1E8", 10); desenharFoto(x, s, f[0], 0);
      fita(x, s.cx - s.w / 2 + 30, s.cy - s.h / 2, 150, -35, "rgba(245,194,63,.8)", "lisa"); fita(x, s.cx + s.w / 2 - 30, s.cy - s.h / 2, 150, 35, "rgba(245,194,63,.8)", "lisa");
      if (v) { const by = s.cy + s.h / 2 + 110; giz("Deus + eu + a galera = ♥", 540, by, 70, COR.most); giz(`aluno(a): ${primeiroNome()} · nota 10`, 540, by + 90, 50); }
      else { giz("Deus", 400, 380, 90, COR.most); giz("+ eu", 400, 480, 90); giz("+ a galera", 400, 580, 90); x.save(); x.strokeStyle = "#F4F1E8"; x.lineWidth = 6; x.beginPath(); x.moveTo(220, 650); x.lineTo(600, 650); x.stroke(); x.restore();
        giz("= ♥", 400, 730, 110, "#FF8FA3"); giz(`aluno(a): ${primeiroNome()} · nota 10`, 400, 880, 50); }
      x.fillStyle = "#F4F1E8"; x.fillRect(CW - 260, CH - 80, 90, 22); x.fillStyle = COR.most; x.fillRect(CW - 150, CH - 82, 70, 24) } },

  { id: "calendario", nome: "Calendário 2027", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 640 : 470, w: 920, h: FMT === "story" ? 760 : 560 }] : [{ cx: 520, cy: 540, w: 880, h: 900 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert;
      x.fillStyle = "#F7F2EA"; x.fillRect(0, 0, CW, CH);
      const top = s.cy - s.h / 2; x.fillStyle = COR.cafe;
      if (v) { for (let i = 0; i < 14; i++) { x.fillStyle = "#555"; x.beginPath(); x.roundRect(70 + i * 68, top - 70, 14, 50, 7); x.fill(); } }
      desenharFoto(x, s, f[0], 0);
      const gx = v ? 60 : 1010, gy = v ? s.cy + s.h / 2 + 50 : 140, gw = v ? CW - 120 : 850, gh = v ? CH - gy - (FMT === "story" ? 150 : 50) : 860;
      x.fillStyle = COR.cafe; x.fillRect(gx, gy, gw, 110);
      escrever(x, "FEVEREIRO", gx + 40, gy + 56, { tam: 64, fonte: "Mont", cor: "#fff", alinhar: "left" }); escrever(x, "2027", gx + gw - 40, gy + 56, { tam: 64, fonte: "Mont", cor: COR.most, alinhar: "right" });
      const dias = ["D", "S", "T", "Q", "Q", "S", "S"], cw2 = gw / 7, rows = 5, ch2 = (gh - 170) / (rows + 0.6);
      dias.forEach((d, i) => escrever(x, d, gx + cw2 * (i + .5), gy + 150, { tam: 32, fonte: "MontB", cor: COR.lar }));
      for (let dia = 1; dia <= 28; dia++) { const pos = dia + 0 - 1 + 1, col = (pos) % 7, row = Math.floor(pos / 7);
        const cx = gx + cw2 * (col + .5), cy = gy + 200 + ch2 * (row + .5) - ch2 * .1, ret = dia >= 5 && dia <= 10;
        if (ret) { x.save(); x.fillStyle = dia === 5 || dia === 10 ? COR.most : "rgba(245,194,63,.45)"; x.beginPath(); x.roundRect(cx - cw2 / 2 + 4, cy - ch2 / 2 + 4, cw2 - 8, ch2 - 8, 16); x.fill(); x.restore(); }
        escrever(x, String(dia), cx, cy, { tam: Math.min(48, ch2 * .5), fonte: ret ? "Mont" : "MontB", cor: ret ? COR.cafe : "#8C7B6B" }); }
      const c5 = { x: gx + cw2 * (5 % 7 + .5), y: gy + 200 + ch2 * (Math.floor(5 / 7) + .5) - ch2 * .1 };
      escrever(x, "← o melhor retiro!", gx + cw2 * 4.6, gy + 200 + ch2 * 4.5, { tam: 52, fonte: "Caveat", cor: COR.ver, rot: -4 }) } },
  /* ======== 10 molduras de CONEXÃO (redes, sinal, reconectar) ======== */
  { id: "feed", nome: "Post no feed", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 860 : 700, w: 1000, h: FMT === "story" ? 1000 : 820 }] : [{ cx: 600, cy: 480, w: 920, h: 680 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story", sx = s.cx - s.w / 2, sy = s.cy - s.h / 2;
      gradiente(x, v ? ["#FBF6EE", "#F1E6D3"] : ["#FBF6EE", "#EFE2CC"], !v);
      if (st) { x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, CW, 150); escrever(x, "Reconectados", 60, 95, { tam: 52, fonte: "Caveat", cor: COR.cafe, alinhar: "left" }); cxIcone(x, "coracao", CW - 170, 95, 50, COR.cafe); cxIcone(x, "aviao", CW - 80, 95, 50, COR.cafe); }
      const hy = sy - 80; cxAvatar(x, sx + 50, hy, 42, primeiroNome(), true);
      escrever(x, primeiroNome().toLowerCase() + ".reconectado", sx + 112, hy - 18, { tam: 34, fonte: "MontB", cor: COR.cafe, alinhar: "left" });
      escrever(x, "Retiro Reconectados · Litoral", sx + 112, hy + 22, { tam: 26, fonte: "MontB", cor: "#8C7B6B", alinhar: "left" });
      escrever(x, "•••", sx + s.w - 20, hy, { tam: 40, fonte: "MontB", cor: COR.cafe, alinhar: "right" });
      desenharFoto(x, s, f[0], 0);
      const iy = sy + s.h + 60; cxIcone(x, "coracao", sx + 40, iy, 58, "#E63946", true); cxIcone(x, "balao", sx + 130, iy, 54, COR.cafe); cxIcone(x, "aviao", sx + 220, iy, 54, COR.cafe); cxIcone(x, "salvar", sx + s.w - 30, iy, 54, COR.cafe);
      for (let i = 0; i < 4; i++) { x.fillStyle = i ? "#C9B79C" : "#2C7BE5"; x.beginPath(); x.arc(s.cx - 36 + i * 24, iy, 8, 0, 6.28); x.fill(); }
      escrever(x, "Curtido por a galera do retiro e outras 213 pessoas", sx, iy + 70, { tam: 32, fonte: "MontB", cor: COR.cafe, alinhar: "left", largura: s.w });
      escrever(x, `${primeiroNome().toLowerCase()}.reconectado  sinal fraco, conexão fortíssima ✨`, sx, iy + 124, { tam: 32, fonte: "MontB", cor: "#4A3024", alinhar: "left", largura: s.w });
      escrever(x, "#Reconectados2027  #semfiltro  #ágape", sx, iy + 176, { tam: 30, fonte: "MontB", cor: "#2C7BE5", alinhar: "left", largura: s.w });
      if (!v) { const R = 1500; marca(x, R, 300, { alt: 60, larg: 560, escuro: true }); escrever(x, "1 publicação nova", R, 420, { tam: 46, fonte: "Mont", cor: COR.cafe });
        escrever(x, "a mais curtida\ndo retiro", R, 560, { tam: 70, fonte: "Caveat", cor: COR.ver, rot: -4 }); cxIcone(x, "coracao", R, 800, 160, "#E63946", true); escrever(x, "214", R, 800, { tam: 50, fonte: "Mont", cor: "#fff" }); } } },

  { id: "enquete", nome: "Story com enquete", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: CH / 2, w: CW, h: CH }] : [{ cx: 960, cy: 540, w: 1920, h: 1080 }],
    desenhar(x, f, G){ const v = G.vert, s = this.slots(G)[0]; desenharFoto(x, cp(s, { tom: false }), f[0], 0);
      const gr = x.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, "rgba(0,0,0,.45)"); gr.addColorStop(.22, "rgba(0,0,0,0)"); gr.addColorStop(.7, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.4)"); x.fillStyle = gr; x.fillRect(0, 0, CW, CH);
      const top = FMT === "story" ? 70 : 40, n = 5, gap = 10, bw = (CW - 80 - gap * (n - 1)) / n;
      for (let i = 0; i < n; i++) { x.fillStyle = i < 3 ? "#fff" : "rgba(255,255,255,.4)"; x.beginPath(); x.roundRect(40 + i * (bw + gap), top, i === 3 ? bw * .55 : bw, 8, 4); x.fill(); if (i === 3) { x.fillStyle = "rgba(255,255,255,.4)"; x.beginPath(); x.roundRect(40 + i * (bw + gap) + bw * .55, top, bw * .45, 8, 4); x.fill(); } }
      cxAvatar(x, 90, top + 80, 40, primeiroNome(), true); escrever(x, primeiroNome().toLowerCase() + "  ·  agora", 148, top + 80, { tam: 32, fonte: "MontB", cor: "#fff", alinhar: "left" });
      const px = v ? CW / 2 : CW * .72, py = v ? CH * .62 : CH * .52, pw = v ? 760 : 640;
      x.save(); sombra(x, 30, 12, .35); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(px - pw / 2, py - 190, pw, 380, 40); x.fill(); semSombra(x); x.restore();
      x.save(); x.translate(px, py - 190); x.rotate(-3 * RAD); x.fillStyle = COR.most; x.beginPath(); x.roundRect(-pw * .42, -50, pw * .84, 100, 22); x.fill(); x.restore();
      escrever(x, "Valeu a pena se desconectar?", px, py - 192, { tam: 40, fonte: "Mont", cor: COR.cafe, rot: -3, largura: pw * .78 });
      const op = (txt, pct, y, on) => { x.save(); x.fillStyle = "#EFE7DA"; x.beginPath(); x.roundRect(px - pw / 2 + 40, y - 46, pw - 80, 92, 46); x.fill();
        const gg = x.createLinearGradient(px - pw / 2, 0, px + pw / 2, 0); gg.addColorStop(0, "#F5C23F"); gg.addColorStop(1, "#EE7A2C"); x.fillStyle = on ? gg : "#DCCFBC";
        x.beginPath(); x.roundRect(px - pw / 2 + 40, y - 46, (pw - 80) * pct / 100, 92, 46); x.fill(); x.restore();
        escrever(x, txt, px - pw / 2 + 80, y, { tam: 40, fonte: "MontB", cor: COR.cafe, alinhar: "left" }); escrever(x, pct + "%", px + pw / 2 - 80, y, { tam: 40, fonte: "Mont", cor: COR.cafe, alinhar: "right" }); };
      op("MUITO! 🙌", 97, py - 30, true); op("talvez", 3, py + 90, false);
      x.save(); sombra(x, 16, 6, .3); x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.roundRect(v ? 60 : 80, v ? CH * .3 : 230, 330, 110, 28); x.fill(); x.restore();
      cxIcone(x, "wifi", (v ? 60 : 80) + 60, (v ? CH * .3 : 230) + 56, 56, COR.cafe); escrever(x, "sem Wi-Fi\ndesde sexta", (v ? 60 : 80) + 220, (v ? CH * .3 : 230) + 56, { tam: 30, fonte: "MontB", cor: COR.cafe });
      marca(x, v ? CW / 2 : CW * .72, v ? CH - (FMT === "story" ? 150 : 90) : CH - 110, { alt: 52, larg: 600, brilho: "rgba(0,0,0,.6)" }); } },

  { id: "wifi", nome: "Conectado à rede certa", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 1240 : 1010, w: 820, h: FMT === "story" ? 640 : 520, forma: "redondo", raio: 36 }] : [{ cx: 1380, cy: 560, w: 860, h: 700, forma: "redondo", raio: 36 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story";
      gradiente(x, ["#F4F1EC", "#E8E2D8"]);
      const L = v ? 70 : 90, W = v ? CW - 140 : 860; let y = v ? (st ? 190 : 90) : 120;
      escrever(x, "‹  Ajustes", L, y, { tam: 34, fonte: "MontB", cor: "#2C7BE5", alinhar: "left" }); y += 90;
      escrever(x, "Wi-Fi", L, y, { tam: 78, fonte: "Mont", cor: COR.cafe, alinhar: "left" }); y += 80;
      const linha = (a, b, cor, chk, h = 100) => { x.save(); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(L, y, W, h, 26); x.fill(); x.restore();
        escrever(x, a, L + 40, y + h / 2, { tam: 38, fonte: "MontB", cor: cor || COR.cafe, alinhar: "left", largura: W - 260 });
        if (b) escrever(x, b, L + W - 40, y + h / 2, { tam: 32, fonte: "MontB", cor: "#8C7B6B", alinhar: "right" }); if (chk) escrever(x, "✓", L + 46, y + h / 2, { tam: 44, fonte: "MontB", cor: "#2C7BE5" }); y += h + 18; };
      x.save(); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(L, y, W, 120, 26); x.fill(); x.restore();
      escrever(x, "✓", L + 46, y + 60, { tam: 46, fonte: "MontB", cor: "#2C7BE5" }); escrever(x, "Reconectados_2027", L + 100, y + 44, { tam: 40, fonte: "MontB", cor: COR.cafe, alinhar: "left" });
      escrever(x, "Conectado · sinal máximo", L + 100, y + 88, { tam: 28, fonte: "MontB", cor: "#3F7A55", alinhar: "left" }); cxIcone(x, "wifi", L + W - 70, y + 60, 60, COR.cafe); y += 150;
      escrever(x, "OUTRAS REDES", L + 20, y, { tam: 26, fonte: "MontB", cor: "#8C7B6B", alinhar: "left" }); y += 30;
      linha("   Ansiedade_5G", "esquecida", "#B5A48F"); linha("   Rede_da_Comparação", "bloqueada", "#B5A48F");
      if (!v) linha("   Notificações_Infinitas", "desligada", "#B5A48F");
      moldura(x, s, "#fff", 18); desenharFoto(x, s, f[0], 0);
      const by = v ? s.cy + s.h / 2 + (st ? 120 : 80) : 980;
      if (v) { escrever(x, "senha: ágape", CW / 2, by, { tam: 60, fonte: "Caveat", cor: COR.ver, rot: -3 }); }
      else { escrever(x, "senha: ágape", 520, 930, { tam: 66, fonte: "Caveat", cor: COR.ver, rot: -3 }); marca(x, 1380, 1000, { alt: 46, larg: 600, escuro: true }); } } },

  { id: "bateria", nome: "Bateria recarregada", n: 1,
    slots: G => G.vert ? [{ cx: 520, cy: FMT === "story" ? 900 : 720, w: 760, h: FMT === "story" ? 980 : 760, forma: "redondo", raio: 50 }] : [{ cx: 860, cy: 540, w: 1240, h: 640, forma: "redondo", raio: 50 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story", sx = s.cx - s.w / 2, sy = s.cy - s.h / 2;
      gradiente(x, ["#102A1E", "#0B1F16"]); const r = rnd(12); x.save(); for (let i = 0; i < 40; i++) { x.globalAlpha = .08 + r() * .1; cxIcone(x, "raio", r() * CW, r() * CH, 30 + r() * 50, "#7CF29C"); } x.restore();
      const pad = 26; x.save(); x.shadowColor = "rgba(124,242,156,.7)"; x.shadowBlur = 50; x.strokeStyle = "#7CF29C"; x.lineWidth = 20; x.beginPath(); x.roundRect(sx - pad, sy - pad, s.w + pad * 2, s.h + pad * 2, 70); x.stroke(); x.restore();
      x.fillStyle = "#7CF29C"; if (v) { x.beginPath(); x.roundRect(s.cx - 120, sy - pad - 70, 240, 60, 18); x.fill(); } else { x.beginPath(); x.roundRect(sx + s.w + pad + 10, s.cy - 110, 60, 220, 18); x.fill(); }
      desenharFoto(x, s, f[0], 0);
      x.save(); x.beginPath(); x.roundRect(sx, sy, s.w, s.h, 50); x.clip(); x.fillStyle = "rgba(124,242,156,.18)"; for (let i = 0; i < 5; i++) { v ? x.fillRect(sx, sy + s.h - (i + 1) * s.h / 5 + 6, s.w, 4) : x.fillRect(sx + (i + 1) * s.w / 5 - 6, sy, 4, s.h); } x.restore();
      const ty = v ? sy + s.h + pad + (st ? 150 : 110) : 0;
      if (v) { escrever(x, "100%", CW / 2, ty, { tam: 120, fonte: "Mont", cor: "#7CF29C", brilhoCor: "rgba(124,242,156,.8)" });
        escrever(x, "BATERIA ESPIRITUAL RECARREGADA", CW / 2, ty + 100, { tam: 38, fonte: "Mont", cor: "#fff", largura: 960 });
        if (st) marca(x, CW / 2, ty + 200, { alt: 50, larg: 600 }); }
      else { escrever(x, "100%", 1700, 380, { tam: 150, fonte: "Mont", cor: "#7CF29C", brilhoCor: "rgba(124,242,156,.8)" }); escrever(x, "BATERIA\nESPIRITUAL\nRECARREGADA", 1700, 600, { tam: 50, fonte: "Mont", cor: "#fff" }); marca(x, 1700, 820, { alt: 40, larg: 360 }); }
 } },

  { id: "perfil", nome: "Meu perfil reconectado", n: 1,
    slots: G => G.vert ? [{ cx: 220, cy: FMT === "story" ? 420 : 300, w: 300, h: 300, forma: "circ" }] : [{ cx: 250, cy: 250, w: 280, h: 280, forma: "circ" }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story";
      x.fillStyle = "#FFFDF8"; x.fillRect(0, 0, CW, CH);
      if (st) { escrever(x, "‹", 60, 110, { tam: 70, fonte: "MontB", cor: COR.cafe, alinhar: "left" }); escrever(x, primeiroNome().toLowerCase() + ".reconectado", CW / 2, 110, { tam: 40, fonte: "MontB", cor: COR.cafe }); }
      const ring = x.createLinearGradient(s.cx - s.w / 2, s.cy + s.h / 2, s.cx + s.w / 2, s.cy - s.h / 2); ring.addColorStop(0, "#F5C23F"); ring.addColorStop(.5, "#EE7A2C"); ring.addColorStop(1, "#C8402E");
      x.fillStyle = ring; x.beginPath(); x.arc(s.cx, s.cy, s.w / 2 + 22, 0, 6.28); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(s.cx, s.cy, s.w / 2 + 10, 0, 6.28); x.fill();
      desenharFoto(x, s, f[0], 0);
      const nx = v ? 440 : 600, ny = s.cy - 40, nums = [["7", "posts"], ["214", "seguidores"], ["∞", "conexões"]];
      nums.forEach(([a, b], i) => { const cx = nx + 80 + i * (v ? 200 : 260); escrever(x, a, cx, ny, { tam: 60, fonte: "Mont", cor: COR.cafe }); escrever(x, b, cx, ny + 56, { tam: 28, fonte: "MontB", cor: "#8C7B6B" }); });
      let y = s.cy + s.h / 2 + 80; const L = v ? 70 : 110, W = v ? CW - 140 : 800;
      escrever(x, primeiroNome(), L, y, { tam: 48, fonte: "MontB", cor: COR.cafe, alinhar: "left" }); y += 62;
      ["📍 Retiro Reconectados 2027", "🙏 reconectado com Deus, a família e os amigos", "📵 sem sinal, com propósito", `🤝 ${nomeEq()}`].forEach(l => { escrever(x, l, L, y, { tam: 34, fonte: "MontB", cor: "#4A3024", alinhar: "left", largura: W }); y += 52; });
      y += 30; if (!v) y = Math.min(y, 880); const bw = (W - 20) / 2; x.fillStyle = "#EFE7DA"; x.beginPath(); x.roundRect(L, y, bw, 84, 20); x.fill(); escrever(x, "Seguindo ✓", L + bw / 2, y + 42, { tam: 34, fonte: "MontB", cor: COR.cafe });
      x.fillStyle = COR.most; x.beginPath(); x.roundRect(L + bw + 20, y, bw, 84, 20); x.fill(); escrever(x, "Mensagem", L + bw * 1.5 + 20, y + 42, { tam: 34, fonte: "MontB", cor: COR.cafe }); y += 150;
      const dest = [["Louvor", "🎶"], ["Gincana", "🏆"], ["Praia", "🌊"], ["Fogueira", "🔥"], ["Amigos", "🤝"]], nd = v ? 4 : 5, gap = v ? W / nd : 820 / 5, L2 = v ? L : 1000;
      if (!v) { y = 560; escrever(x, "Destaques", L2, 470, { tam: 40, fonte: "MontB", cor: COR.cafe, alinhar: "left" }); }
      for (let i = 0; i < nd; i++) { const cx = L2 + gap * (i + .5); x.strokeStyle = "#D8C9B2"; x.lineWidth = 4; x.beginPath(); x.arc(cx, y + 60, 66, 0, 6.28); x.stroke();
        x.fillStyle = ["#FFE7A3", "#FFD3B8", "#BFE9E2", "#F7C2BB", "#C9D8F5"][i]; x.beginPath(); x.arc(cx, y + 60, 56, 0, 6.28); x.fill(); escrever(x, dest[i][1], cx, y + 62, { tam: 50, fonte: "MontB", cor: COR.cafe }); escrever(x, dest[i][0], cx, y + 160, { tam: 28, fonte: "MontB", cor: COR.cafe }); }
      if (!v) marca(x, 1410, 900, { alt: 56, larg: 640, escuro: true });
      y += 240; if (v && y < CH - 120) { x.fillStyle = "#EFE7DA"; x.fillRect(0, y, CW, 2); marca(x, CW / 2, Math.min(CH - 100, y + 120), { alt: 56, larg: 640, escuro: true }); } } },

  { id: "notificacoes", nome: "Tela de bloqueio", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: CH / 2, w: CW, h: CH }] : [{ cx: 960, cy: 540, w: 1920, h: 1080 }],
    desenhar(x, f, G){ const v = G.vert, st = FMT === "story", s = this.slots(G)[0]; desenharFoto(x, cp(s, { tom: false, filtro: "brightness(.85)" }), f[0], 0);
      const gr = x.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(.45, "rgba(0,0,0,.05)"); gr.addColorStop(1, "rgba(0,0,0,.45)"); x.fillStyle = gr; x.fillRect(0, 0, CW, CH);
      const cxh = v ? CW / 2 : 520, top = v ? (st ? 230 : 140) : 170;
      escrever(x, "🔒", cxh, top - 70, { tam: 40, fonte: "MontB", cor: "#fff" });
      escrever(x, "sexta-feira, 9 de fevereiro", cxh, top, { tam: 38, fonte: "MontB", cor: "#fff" });
      escrever(x, "21:47", cxh, top + 175, { tam: 210, fonte: "Mont", cor: "#fff", sombraOn: true });
      const cards = [["AgaBank", "agora", "Você recebeu α$ 50 da sua equipe 💛"], [nomeEq(), "2 min", "bora pra fogueira!! 🔥"], ["Versículo do dia", "7 min", "“Eis que estou convosco todos os dias.” Mt 28:20"], ["Bateria", "15 min", "Bateria espiritual em 100% ⚡"]];
      const cw = v ? CW - 100 : 760, cx0 = v ? 50 : CW - 860; let y = v ? (st ? CH - 860 : CH - 760) : 140;
      cards.forEach(([a, t, b], i) => { x.save(); x.fillStyle = "rgba(255,251,242,.86)"; sombra(x, 20, 8, .25); x.beginPath(); x.roundRect(cx0, y, cw, 160, 34); x.fill(); semSombra(x); x.restore();
        x.fillStyle = i === 0 ? COR.cafe : ["", "#2A9D8F", COR.vinho, "#3F7A55"][i]; x.beginPath(); x.roundRect(cx0 + 28, y + 30, 64, 64, 16); x.fill();
        if (i === 0) setas(x, cx0 + 60, y + 62, 44); else escrever(x, ["", "👥", "📖", "⚡"][i], cx0 + 60, y + 64, { tam: 36, fonte: "MontB", cor: "#fff" });
        escrever(x, a.toUpperCase(), cx0 + 114, y + 50, { tam: 26, fonte: "MontB", cor: "#6B5A4A", alinhar: "left" }); escrever(x, t, cx0 + cw - 30, y + 50, { tam: 26, fonte: "MontB", cor: "#8C7B6B", alinhar: "right" });
        escrever(x, b, cx0 + 114, y + 108, { tam: 33, fonte: "MontB", cor: COR.cafe, alinhar: "left", largura: cw - 150 }); y += 182; });
      if (v) { x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.roundRect(CW / 2 - 140, CH - (st ? 60 : 36), 280, 10, 5); x.fill(); }
      else marca(x, 520, 900, { alt: 56, larg: 640, brilho: "rgba(0,0,0,.6)" }); } },

  { id: "plugue", nome: "Conexão estabelecida", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 900 : 700, w: 700, h: FMT === "story" ? 860 : 640, forma: "redondo", raio: 40 }] : [{ cx: 960, cy: 520, w: 820, h: 620, forma: "redondo", raio: 40 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story", sx = s.cx - s.w / 2, sy = s.cy - s.h / 2;
      gradiente(x, ["#2B1A12", "#3E271B"]); textura(x, .8);
      const cabo = (pts, cor) => { x.save(); x.lineCap = "round"; x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 34; x.beginPath(); x.moveTo(pts[0], pts[1] + 10); x.bezierCurveTo(pts[2], pts[3] + 10, pts[4], pts[5] + 10, pts[6], pts[7] + 10); x.stroke();
        x.strokeStyle = cor; x.lineWidth = 28; x.beginPath(); x.moveTo(pts[0], pts[1]); x.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); x.stroke();
        x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = 6; x.stroke(); x.restore(); };
      const plug = (px, py, ang, cor, macho) => { x.save(); x.translate(px, py); x.rotate(ang); sombra(x, 12, 6, .4); x.fillStyle = cor; x.beginPath(); x.roundRect(-70, -50, 140, 100, 22); x.fill(); semSombra(x);
        x.fillStyle = "rgba(255,255,255,.2)"; x.fillRect(-60, -40, 120, 14); if (macho) { x.fillStyle = "#D9D9D9"; x.fillRect(70, -30, 46, 18); x.fillRect(70, 12, 46, 18); } x.restore(); };
      if (v) { const yA = sy - 120, yB = sy + s.h + 120;
        cabo([-40, yA - 90, 180, yA - 110, 220, yA, CW / 2 - 140, yA], COR.most); cabo([CW + 40, yB + 90, CW - 180, yB + 110, CW - 220, yB, CW / 2 + 140, yB], "#2A9D8F");
        plug(CW / 2 - 140, yA, 0, COR.most, true); plug(CW / 2 + 140, yB, Math.PI, "#2A9D8F", true); }
      else { cabo([-40, 200, 200, 220, 280, 520, sx - 130, s.cy], COR.most); cabo([CW + 40, 880, CW - 200, 860, CW - 280, 520, sx + s.w + 130, s.cy], "#2A9D8F");
        plug(sx - 130, s.cy, 0, COR.most, true); plug(sx + s.w + 130, s.cy, Math.PI, "#2A9D8F", true); }
      x.save(); x.shadowColor = "rgba(245,194,63,.9)"; x.shadowBlur = 60; x.fillStyle = "#FFF6E6"; x.beginPath(); x.roundRect(sx - 18, sy - 18, s.w + 36, s.h + 36, 52); x.fill(); x.restore();
      desenharFoto(x, s, f[0], 0);
      for (const [bx, by] of [[sx - 10, sy - 10], [sx + s.w + 10, sy + s.h + 10]]) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; x.strokeStyle = COR.most; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(bx + Math.cos(a) * 30, by + Math.sin(a) * 30); x.lineTo(bx + Math.cos(a) * 58, by + Math.sin(a) * 58); x.stroke(); }
      if (v) { const ty = st ? 1660 : CH - 130; escrever(x, "CONEXÃO ESTABELECIDA", CW / 2, ty, { tam: 64, fonte: "Mont", cor: COR.most, largura: 960 }); escrever(x, "e dessa vez, sem cabo nenhum", CW / 2, ty + 80, { tam: 48, fonte: "Caveat", cor: "#E9DCCF" });
        if (st) marca(x, CW / 2, 200, { alt: 56, larg: 620 }); }
      else { escrever(x, "CONEXÃO ESTABELECIDA", 960, 940, { tam: 70, fonte: "Mont", cor: COR.most }); marca(x, 960, 110, { alt: 50, larg: 600 }); } } },

  { id: "rede", nome: "Minha rede restaurada", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 920 : 700, w: 380, h: 380, forma: "circ" }] : [{ cx: 760, cy: 540, w: 400, h: 400, forma: "circ" }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story";
      gradiente(x, ["#0E1B2E", "#172C45"]); const r = rnd(33), nos = [];
      for (let i = 0; i < 70; i++) nos.push([r() * CW, r() * CH, 3 + r() * 5]);
      x.save(); x.strokeStyle = "rgba(127,212,255,.12)"; x.lineWidth = 2; nos.forEach((a, i) => nos.slice(i + 1).forEach(b => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 190) { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } }));
      x.fillStyle = "rgba(127,212,255,.45)"; nos.forEach(n => { x.beginPath(); x.arc(n[0], n[1], n[2], 0, 6.28); x.fill(); }); x.restore();
      const R = v ? 330 : 360, laços = [["DEUS", "🙏", "#F5C23F"], ["FAMÍLIA", "🏠", "#EE7A2C"], ["AMIGOS", "🤝", "#2A9D8F"], ["PROPÓSITO", "🎯", "#7FD4FF"]];
      laços.forEach(([n, ic, cor], i) => { const a = -Math.PI / 2 + i * Math.PI / 2 + Math.PI / 4, px = s.cx + Math.cos(a) * R * 1.25, py = s.cy + Math.sin(a) * R * (v ? 1.35 : 1.05);
        x.save(); x.shadowColor = cor; x.shadowBlur = 24; x.strokeStyle = cor; x.lineWidth = 8; x.setLineDash([2, 16]); x.lineCap = "round"; x.beginPath(); x.moveTo(s.cx, s.cy); x.lineTo(px, py); x.stroke(); x.restore();
        x.save(); x.shadowColor = cor; x.shadowBlur = 40; x.fillStyle = cor; x.beginPath(); x.arc(px, py, 78, 0, 6.28); x.fill(); x.restore();
        x.fillStyle = "#0E1B2E"; x.beginPath(); x.arc(px, py, 64, 0, 6.28); x.fill(); escrever(x, ic, px, py + 2, { tam: 58, fonte: "MontB", cor: "#fff" }); escrever(x, n, px, py + 118, { tam: 36, fonte: "Mont", cor: cor, espaco: 3 }); });
      x.save(); x.shadowColor = "#fff"; x.shadowBlur = 50; x.fillStyle = "#fff"; x.beginPath(); x.arc(s.cx, s.cy, s.w / 2 + 16, 0, 6.28); x.fill(); x.restore();
      desenharFoto(x, s, f[0], 0); escrever(x, primeiroNome().toUpperCase(), s.cx, s.cy + s.h / 2 + 60, { tam: 40, fonte: "Mont", cor: "#fff", espaco: 4 });
      if (v) { escrever(x, "minha rede foi restaurada", CW / 2, st ? 220 : 90, { tam: 66, fonte: "Caveat", cor: "#fff" }); marca(x, CW / 2, CH - (st ? 170 : 90), { alt: 54, larg: 640 }); }
      else { escrever(x, "minha rede\nfoi restaurada", 1560, 420, { tam: 92, fonte: "Caveat", cor: "#fff" }); escrever(x, "4 de 4 conexões ativas", 1560, 610, { tam: 40, fonte: "Mont", cor: "#7FD4FF" }); marca(x, 1560, 760, { alt: 48, larg: 520 }); } } },

  { id: "chamada", nome: "Chamada em grupo", n: 1,
    slots: G => G.vert ? [{ cx: 540, cy: FMT === "story" ? 760 : 560, w: 1000, h: FMT === "story" ? 1000 : 760, forma: "redondo", raio: 30 }] : [{ cx: 700, cy: 500, w: 1260, h: 820, forma: "redondo", raio: 30 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story", sx = s.cx - s.w / 2, sy = s.cy - s.h / 2;
      x.fillStyle = "#1A1614"; x.fillRect(0, 0, CW, CH);
      const tt = v ? sy - 50 : 50; escrever(x, "Reconectados · chamada em grupo", v ? 50 : 70, tt, { tam: 32, fonte: "MontB", cor: "#fff", alinhar: "left" }); escrever(x, "● 214 na chamada", v ? CW - 50 : 1330, tt, { tam: 30, fonte: "MontB", cor: "#4ADE80", alinhar: "right" });
      desenharFoto(x, s, f[0], 0); x.save(); x.strokeStyle = "#4ADE80"; x.lineWidth = 8; x.beginPath(); x.roundRect(sx, sy, s.w, s.h, 30); x.stroke(); x.restore();
      x.fillStyle = "rgba(0,0,0,.55)"; x.beginPath(); x.roundRect(sx + 24, sy + s.h - 80, 300, 56, 16); x.fill(); escrever(x, "🎙 " + primeiroNome() + " (você)", sx + 44, sy + s.h - 52, { tam: 30, fonte: "MontB", cor: "#fff", alinhar: "left" });
      const gente = [["Equipe", "#EE7A2C"], ["Mãe", "#2A9D8F"], ["Pai", "#457B9D"], ["Pastor", "#9B5DE5"], ["Amigo", "#E63946"], ["+209", "#5B4636"]];
      const tw = v ? (CW - 100 - 40) / 3 : 480, th = v ? (st ? 360 : 280) : 245;
      gente.slice(0, 3).forEach(([n, c], i) => { const tx = v ? 50 + (i % 3) * (tw + 20) : 1380, ty = v ? sy + s.h + 30 + Math.floor(i / 3) * (th + 20) : 120 + i * 0 + (i < 3 ? i * (th + 20) : 0);
        x.fillStyle = "#2A2420"; x.beginPath(); x.roundRect(tx, ty, tw, th, 24); x.fill();
        x.fillStyle = c; x.beginPath(); x.arc(tx + tw / 2, ty + th / 2 - 16, Math.min(tw, th) * .24, 0, 6.28); x.fill(); escrever(x, n === "+209" ? n : n[0], tx + tw / 2, ty + th / 2 - 14, { tam: Math.min(tw, th) * .22, fonte: "Mont", cor: "#fff" });
        escrever(x, n, tx + tw / 2, ty + th - 30, { tam: 28, fonte: "MontB", cor: "#ddd" }); });
      const by = v ? CH - (st ? 160 : 90) : 1000, bx = v ? CW / 2 : 700, bts = [["🎙", "#3A3330"], ["📷", "#3A3330"], ["🤗", COR.most], ["❤️", "#E63946"]];
      bts.forEach(([ic, c], i) => { const px = bx + (i - 1.5) * 140; x.fillStyle = c; x.beginPath(); x.arc(px, by, 52, 0, 6.28); x.fill(); escrever(x, ic, px, by + 2, { tam: 46, fonte: "MontB", cor: "#fff" }); });
      if (!v) { escrever(x, "ninguém quis\ndesligar", 1620, 900, { tam: 60, fonte: "Caveat", cor: COR.most }); }
      else if (st) escrever(x, "ninguém quis desligar", CW / 2, 120, { tam: 58, fonte: "Caveat", cor: COR.most }); } },

  { id: "atualizacao", nome: "Atualização instalada", n: 1,
    slots: G => G.vert ? (FMT === "story" ? [{ cx: 540, cy: 640, w: 520, h: 520, forma: "redondo", raio: 110 }] : [{ cx: 540, cy: 320, w: 400, h: 400, forma: "redondo", raio: 90 }]) : [{ cx: 480, cy: 520, w: 600, h: 600, forma: "redondo", raio: 130 }],
    desenhar(x, f, G){ const s = this.slots(G)[0], v = G.vert, st = FMT === "story";
      gradiente(x, ["#F7F4EF", "#ECE6DC"]);
      const gg = x.createLinearGradient(s.cx - s.w / 2, s.cy - s.h / 2, s.cx + s.w / 2, s.cy + s.h / 2); gg.addColorStop(0, "#F5C23F"); gg.addColorStop(1, "#EE7A2C");
      x.save(); sombra(x, 40, 18, .3); x.fillStyle = gg; x.beginPath(); x.roundRect(s.cx - s.w / 2 - 16, s.cy - s.h / 2 - 16, s.w + 32, s.h + 32, (s.raio || 100) + 16); x.fill(); x.restore();
      desenharFoto(x, s, f[0], 0);
      const L = v ? 80 : 900, W = v ? CW - 160 : 900; let y = v ? s.cy + s.h / 2 + 110 : 180;
      escrever(x, "ATUALIZAÇÃO INSTALADA", v ? CW / 2 : L, y, { tam: 34, fonte: "Mont", cor: "#3F7A55", alinhar: v ? "center" : "left", espaco: 4 }); y += 80;
      escrever(x, primeiroNome() + " 2.027", v ? CW / 2 : L, y, { tam: 96, fonte: "Mont", cor: COR.cafe, alinhar: v ? "center" : "left", largura: W }); y += 70;
      escrever(x, "Reconectados · 5 dias · 100% instalado", v ? CW / 2 : L, y, { tam: 30, fonte: "MontB", cor: "#8C7B6B", alinhar: v ? "center" : "left" }); y += 50;
      x.fillStyle = "#DCD3C5"; x.beginPath(); x.roundRect(L, y, W, 16, 8); x.fill(); x.fillStyle = "#3F7A55"; x.beginPath(); x.roundRect(L, y, W, 16, 8); x.fill(); y += 80;
      x.save(); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(L, y - 20, W, st ? 640 : v ? 460 : 560, 30); x.fill(); x.restore(); y += 40;
      escrever(x, "O que há de novo:", L + 40, y, { tam: 40, fonte: "MontB", cor: COR.cafe, alinhar: "left" }); y += 70;
      const itens = [["+", "Conexão com Deus reestabelecida", "#3F7A55"], ["+", "Amizades novas (e para sempre)", "#3F7A55"], ["+", "Mais paciência em casa", "#3F7A55"], ["−", "Removido: tempo infinito no celular", COR.ver], ["−", "Corrigido: ansiedade em segundo plano", COR.ver]];
      itens.slice(0, v && !st ? 4 : 5).forEach(([s1, t, c]) => { escrever(x, s1, L + 60, y, { tam: 46, fonte: "Mont", cor: c }); escrever(x, t, L + 100, y, { tam: 34, fonte: "MontB", cor: "#4A3024", alinhar: "left", largura: W - 140 }); y += 76; });
      if (st) marca(x, CW / 2, CH - 110, { alt: 52, larg: 600, escuro: true }); if (!v) marca(x, L + W / 2, 1000, { alt: 44, larg: 560, escuro: true }); } },
];

/* ---------------- editor ---------------- */
let atual = 0, fotos = [], slotSel = 0, formato = "post";
// gancho para conferir as molduras (usado nos testes)
window.__sb = { MOLDURAS, usarFormato, fontes: () => fontesProntas(), pintar: (c, i, fmt, fs) => { fotos = fs; pintar(c, i, true, fmt); }, tam: () => [CW, CH] };
async function fontesProntas(){ try { await setasProntas(); } catch (e) {} try { await Promise.all(["400 40px Marker", "700 40px Caveat", "400 40px 'Fjalla One'", "900 40px 'Marva', Montserrat", "700 40px 'Marva', Montserrat", "800 40px AlfaGrega"].map(f => document.fonts.load(f, "Aáα$"))); } catch (e) {} }
function pintar(c, i, comFotos, fmt){
  usarFormato(fmt); const x = c.getContext("2d"); x.save(); x.scale(c.width / CW, c.height / CH);
  const m = MOLDURAS[i], G = geo(); m.desenhar.call(m, x, comFotos ? fotos : [], G); x.restore();
}
function slotsAtuais(){ usarFormato(formato); return MOLDURAS[atual].slots(geo()); }
window.scrapbook = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  el.innerHTML = `<div class="sb-topo"><h3>Meu scrapbook do retiro</h3><p>Escolha o formato e a moldura, coloque sua foto e poste! 📸✨ ${MOLDURAS.length} molduras exclusivas do ${REC()}.</p></div>
    ${seg("sb-fmt", [["post", "Post 3:4"], ["story", "Story 9:16"], ["paisagem", "Paisagem 16:9"]], formato)}
    <div class="sb-palco" id="sb-palco"><canvas id="sb-cv"></canvas></div>
    <p class="sb-dica">Toque na foto para trocar · arraste para ajustar · dois dedos para aproximar</p>
    <div class="sb-fotos" id="sb-fotos"></div>
    <div class="sb-zoom"><span style="font-size:13px">−</span><input type="range" id="sb-zoom" min="1" max="3" step="0.01" value="1"><span style="font-size:13px">+</span></div>
    <div class="sb-acoes"><button class="btn claro" id="sb-foto">📷 Escolher foto</button><button class="btn amarelo" id="sb-salvar">Salvar e postar</button></div>
    <h2>Molduras</h2><div class="sb-grade" id="sb-grade"></div>
    <input type="file" id="sb-arq" accept="image/*" hidden>`;
  await fontesProntas();
  const cv = $("#sb-cv"), arq = $("#sb-arq");
  const tamanhoCanvas = () => { usarFormato(formato); cv.width = CW; cv.height = CH; };
  const redesenhar = () => { pintar(cv, atual, true, formato); const f = fotos[slotSel]; $("#sb-zoom").value = f && f.zoom || 1; };
  const miniaturas = () => {
    const F = FORMATOS[formato], tw = F.w > F.h ? 300 : 216, th = Math.round(tw * F.h / F.w);
    $("#sb-grade").style.gridTemplateColumns = F.w > F.h ? "repeat(2,1fr)" : "repeat(3,1fr)";
    $("#sb-grade").innerHTML = MOLDURAS.map((m, i) => `<button class="sb-mini ${i === atual ? "on" : ""}" data-m="${i}" aria-label="${esc(m.nome)}" style="aspect-ratio:${F.w}/${F.h}"><canvas width="${tw}" height="${th}"></canvas></button>`).join("");
    const bs = $$("#sb-grade .sb-mini"); let k = 0;
    const lote = () => { for (let n = 0; n < 4 && k < bs.length; n++, k++) pintar(bs[k].querySelector("canvas"), k, false, formato); if (k < bs.length) requestAnimationFrame(lote); };
    lote();
    bs.forEach((b, i) => b.onclick = () => { atual = i; slotSel = 0; bs.forEach(o => o.classList.toggle("on", o === b)); montarFotos(); redesenhar(); $("#sb-palco").scrollIntoView({ behavior: "smooth", block: "start" }); });
  };
  function montarFotos(){
    const sl = slotsAtuais();
    $("#sb-fotos").innerHTML = sl.length > 1 ? sl.map((s, i) => `<button class="btn claro ${i === slotSel ? "on" : ""}" data-s="${i}">${fotos[i] && fotos[i].img ? "✓ " : ""}Foto ${i + 1}</button>`).join("") : "";
    $$("#sb-fotos [data-s]").forEach(b => b.onclick = () => { slotSel = Number(b.dataset.s); montarFotos(); redesenhar(); });
  }
  ligarSeg("sb-fmt", k => { formato = k; fotos.forEach(f => { if (f) { f.dx = 0; f.dy = 0; } }); tamanhoCanvas(); miniaturas(); montarFotos(); redesenhar(); });
  tamanhoCanvas(); miniaturas(); montarFotos(); redesenhar();
  const escolher = () => arq.click();
  $("#sb-foto").onclick = escolher;
  arq.onchange = () => { const file = arq.files[0]; if (!file) return; const url = URL.createObjectURL(file); const im = new Image();
    im.onload = () => { fotos[slotSel] = { img: im, zoom: 1, dx: 0, dy: 0 }; arq.value = "";
      const sl = slotsAtuais(); if (slotSel < sl.length - 1 && !(fotos[slotSel + 1] && fotos[slotSel + 1].img)) slotSel++;
      montarFotos(); redesenhar(); };
    im.src = url; };
  $("#sb-zoom").oninput = e => { const f = fotos[slotSel]; if (!f) return; f.zoom = Number(e.target.value); redesenhar(); };
  const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height]; };
  const qualSlot = (px, py) => { const sl = slotsAtuais(); for (let i = sl.length - 1; i >= 0; i--) { const s = sl[i], a = -(s.rot || 0) * RAD, dx = px - s.cx, dy = py - s.cy;
      const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(lx) < s.w / 2 && Math.abs(ly) < s.h / 2) return i; } return -1; };
  const toques = new Map(); let arrasto = null, pinca = null, moveu = false;
  cv.onpointerdown = ev => { cv.setPointerCapture(ev.pointerId); toques.set(ev.pointerId, pos(ev)); moveu = false;
    if (toques.size === 1) { const [px, py] = pos(ev); const i = qualSlot(px, py); if (i >= 0) { if (i !== slotSel) { slotSel = i; montarFotos(); } arrasto = { px, py, f: fotos[i] }; } }
    if (toques.size === 2) { const [a, b] = [...toques.values()]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: fotos[slotSel] && fotos[slotSel].zoom || 1 }; arrasto = null; } };
  cv.onpointermove = ev => { if (!toques.has(ev.pointerId)) return; toques.set(ev.pointerId, pos(ev));
    if (pinca && toques.size === 2 && fotos[slotSel]) { const [a, b] = [...toques.values()]; fotos[slotSel].zoom = Math.max(1, Math.min(3, pinca.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinca.d)); moveu = true; redesenhar(); return; }
    if (arrasto && arrasto.f) { const [px, py] = pos(ev), s = slotsAtuais()[slotSel], a = -(s.rot || 0) * RAD;
      const ddx = px - arrasto.px, ddy = py - arrasto.py; if (Math.hypot(ddx, ddy) > 6) moveu = true;
      arrasto.f.dx += ddx * Math.cos(a) - ddy * Math.sin(a); arrasto.f.dy += ddx * Math.sin(a) + ddy * Math.cos(a); arrasto.px = px; arrasto.py = py; redesenhar(); } };
  cv.onpointerup = cv.onpointercancel = ev => { toques.delete(ev.pointerId); if (toques.size < 2) pinca = null;
    if (!moveu && arrasto && toques.size === 0) escolher();
    if (toques.size === 0) arrasto = null; };
  $("#sb-salvar").onclick = async () => {
    const sl = slotsAtuais(); if (sl.some((s, i) => !(fotos[i] && fotos[i].img))) return toast(sl.length > 1 ? "Coloque todas as fotos da moldura." : "Escolha sua foto primeiro 📷");
    const b = $("#sb-salvar"); b.disabled = true; b.textContent = "Gerando…";
    try { redesenhar(); await agaEnviar(cv, `reconectados-${MOLDURAS[atual].id}-${formato}.jpg`, "outros"); }
    finally { b.disabled = false; b.textContent = "Salvar e postar"; }
  };
};
window.MOLDURAS_SCRAP = MOLDURAS;
window._scrapTeste = { usarFormato, geo, FORMATOS, pintar: (c, i, fmt, fts) => { const old = fotos; fotos = fts; pintar(c, i, true, fmt); fotos = old; } };

/* ================= RÁDIO ================= */
const STATUS_TXT = { novo: "Na fila", vai_tocar: "Vai tocar 🎧", proxima: "É a próxima! 🔥", no_ar: "Já tocou ✓", descartado: "Não vai tocar" };
const STATUS_REC = { novo: "Na fila", vai_tocar: "Vai ser lido 📻", proxima: "É o próximo! 🔥", no_ar: "Já foi lido ✓", descartado: "Não vai ao ar" };
const stTxt = r => (r.tipo === "musica" ? STATUS_TXT : STATUS_REC)[r.status] || r.status;
function linkInfo(u){
  if (!u) return null;
  let m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/i);
  if (m) return { tipo: "YouTube", id: m[1], embed: `https://www.youtube.com/embed/${m[1]}?autoplay=1&playsinline=1&rel=0`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  m = u.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/(\w+)/i);
  if (m) return { tipo: "Spotify", embed: `https://open.spotify.com/embed/${m[1]}/${m[2]}` };
  if (/deezer\./i.test(u)) return { tipo: "Deezer" };
  if (/music\.apple\./i.test(u)) return { tipo: "Apple Music" };
  if (/soundcloud\./i.test(u)) return { tipo: "SoundCloud" };
  if (/instagram\./i.test(u)) return { tipo: "Instagram" };
  if (/drive\.google\./i.test(u)) return { tipo: "Google Drive" };
  return { tipo: "Link" };
}
window.linkInfo = linkInfo;
function abrirLink(u){ try { window.open(u, "_blank"); } catch (e) { location.href = u; } }
/* link colado: tira texto extra, mostra a capa e busca o nome da música */
const limparLink = v => { const m = String(v || "").match(/https?:\/\/\S+/i); return m ? m[0].replace(/[).,;!?]+$/, "") : String(v || "").trim(); };
async function ytDados(url){
  const tenta = async u => { const r = await fetch(u); if (r.status === 401 || r.status === 403) return { bloqueado: true };
    if (!r.ok) throw new Error(); const j = await r.json(); if (j.error) { if (/401|403|embed/i.test(j.error)) return { bloqueado: true }; throw new Error(); }
    return { titulo: j.title, canal: j.author_name }; };
  try { return await tenta("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(url)); } catch (e) {}
  try { return await tenta("https://noembed.com/embed?url=" + encodeURIComponent(url)); } catch (e) {}
  return null;
}
window._ytDados = ytDados;
function ligarLinkMusica(){
  const inp = $("#rd-link"), prev = $("#rd-prev"), mus = $("#rd-mus"); let t = null, ultimo = "", autoNome = "";
  const ver = async () => {
    const v = limparLink(inp.value); if (v === ultimo) return; ultimo = v;
    if (!v) { prev.innerHTML = ""; return; }
    const li = linkInfo(v);
    if (!li || li.tipo !== "YouTube") { prev.innerHTML = /^https?:/i.test(v) ? `<div class="rd-prev aviso"><div><b>Link do ${li ? li.tipo : "navegador"}</b><small>O estúdio vai precisar abrir em outro app. Para tocar direto no estúdio, mande um link do <b>YouTube</b>.</small></div></div>` : ""; return; }
    prev.innerHTML = `<div class="rd-prev"><img src="${li.thumb}" alt=""><div><b>Link do YouTube ✓</b><small id="rd-pn">Buscando o nome da música…</small></div></div>`;
    const d = await ytDados(v); if (limparLink(inp.value) !== v) return;
    const pn = $("#rd-pn"); if (!pn) return;
    if (d && d.bloqueado) { prev.firstElementChild.classList.add("aviso");
      pn.innerHTML = "⚠️ O dono desse vídeo não deixa ele tocar fora do YouTube. Procure outra versão (com letra, ao vivo…) para tocar direto no estúdio."; return; }
    if (d && d.titulo) { pn.innerHTML = `<b style="font-size:13.5px">${esc(d.titulo)}</b>${d.canal ? esc(d.canal) : ""} · pronto para tocar 🎧`;
      if (!mus.value.trim() || mus.value === autoNome) { autoNome = d.titulo.slice(0, 120); mus.value = autoNome; } }
    else pn.textContent = "Pronto para tocar no estúdio 🎧";
  };
  inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(ver, 350); });
  inp.addEventListener("blur", () => { inp.value = limparLink(inp.value); ver(); });
  $("#rd-cola").onclick = async () => {
    try { const txt = await navigator.clipboard.readText(); if (!txt) throw new Error(); inp.value = limparLink(txt); ver(); }
    catch (e) { inp.focus(); toast("Toque e segure no campo e escolha Colar."); }
  };
}
window.radioCliente = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  let modo = window._rdModo || "recado";
  el.innerHTML = `<div class="rd-topo"><h3><span class="rd-onda"><i></i><i></i><i></i><i></i></span>Rádio ${REC()}</h3><p>Mande um recado pra ser lido no ar ou peça sua música. Vai direto pro estúdio! 🎙️</p></div>
    ${seg("rd-seg", [["recado", "📻 Recado"], ["musica", "🎵 Pedir música"]], modo)}
    <div class="bloco" id="rd-form"></div>
    <h2>Meus envios</h2><div id="rd-meus"><div class="vazio">Carregando…</div></div>`;
  const form = () => {
    $("#rd-form").innerHTML = modo === "recado" ? `
      <label>Para quem? (opcional)</label><input id="rd-para" maxlength="60" placeholder="ex.: Equipe Azul, minha mãe, todo mundo">
      <label>Seu recado</label><textarea id="rd-txt" rows="4" maxlength="400" placeholder="Escreve aqui o recado que vai ser lido na rádio…"></textarea>
      <label class="lembrar"><input type="checkbox" id="rd-anon"><span class="chave"></span>Enviar sem me identificar</label>
      <div id="t-erro" class="erro hidden"></div><button class="btn amarelo" id="rd-env">Mandar pra rádio</button>` : `
      <label>Link da música no YouTube</label><div class="rd-colar"><input id="rd-link" inputmode="url" maxlength="500" placeholder="cole o link: https://youtu.be/…"><button type="button" id="rd-cola">📋 Colar</button></div>
      <p style="font-size:12.5px;margin:6px 2px 0">No YouTube, toque em <b>Compartilhar › Copiar link</b> e cole aqui. A música chega no estúdio pronta: é só apertar play.</p>
      <div id="rd-prev"></div>
      <label>Qual música?</label><input id="rd-mus" maxlength="120" placeholder="nome da música – artista (preenche sozinho com o link)">
      <label>Dedicatória (opcional)</label><input id="rd-txt" maxlength="200" placeholder="ex.: pra galera do quarto 3!">
      <label>Para quem? (opcional)</label><input id="rd-para" maxlength="60" placeholder="ex.: Equipe Verde">
      <label class="lembrar"><input type="checkbox" id="rd-anon"><span class="chave"></span>Pedir sem me identificar</label>
      <div id="t-erro" class="erro hidden"></div><button class="btn amarelo" id="rd-env">Pedir música</button>`;
    if (modo === "musica") ligarLinkMusica();
    $("#rd-env").onclick = async () => {
      const b = $("#rd-env"), e = $("#t-erro"); e.classList.add("hidden"); b.disabled = true;
      if (modo === "musica") { const lk = $("#rd-link"); lk.value = limparLink(lk.value); }
      try {
        await rpc("radio_enviar", { p_token: sessao.token, p_tipo: modo, p_texto: $("#rd-txt").value, p_para: $("#rd-para").value,
          p_musica: modo === "musica" ? $("#rd-mus").value : null, p_link: modo === "musica" ? $("#rd-link").value : null, p_anonimo: $("#rd-anon").checked });
        toast(modo === "musica" ? "Pedido enviado pro estúdio! 🎵" : "Recado enviado pra rádio! 📻"); form(); meus();
      } catch (ex) { e.textContent = ex.message; e.classList.remove("hidden"); }
      b.disabled = false;
    };
  };
  const meus = async () => {
    try { const l = await rpc("radio_meus", { p_token: sessao.token });
      $("#rd-meus").innerHTML = l.length ? l.map(r => `<div class="rd-item"><div class="rd-cab"><span>${r.tipo === "musica" ? "🎵 Música" : "📻 Recado"}${r.anonimo ? " · anônimo" : ""} · ${hora(r.criado_em)}</span><span class="rd-st ${r.status}">${stTxt(r)}</span></div>
        ${r.musica ? `<div class="rd-txt"><b>${esc(r.musica)}</b></div>` : ""}${r.texto ? `<div class="rd-txt">${esc(r.texto)}</div>` : ""}${r.para ? `<div class="rd-linha">para: <b>${esc(r.para)}</b></div>` : ""}
        ${r.status === "descartado" && r.motivo ? `<div class="rd-linha">motivo: ${esc(r.motivo)}</div>` : ""}</div>`).join("")
        : `<div class="vazio">Você ainda não mandou nada pra rádio.</div>`;
    } catch (e) { $("#rd-meus").innerHTML = `<div class="vazio">${esc(e.message)}</div>`; }
  };
  ligarSeg("rd-seg", k => { modo = window._rdModo = k; form(); });
  form(); meus();
};

/* ---------- Player do estúdio: toca o YouTube dentro do app, em fila ---------- */
let ytApi = null;
function carregarYT(){
  if (window.YT && YT.Player) return Promise.resolve(YT);
  if (ytApi) return ytApi;
  ytApi = new Promise((res, rej) => {
    const ant = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (ant) ant(); res(YT); };
    const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api";
    sc.onerror = () => { ytApi = null; rej(new Error("Sem internet para carregar o YouTube.")); }; document.head.appendChild(sc);
  });
  return ytApi;
}
const telaAcesa = on => { try { const C = window.Capacitor, A = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins.AlertaOracao; if (A && A.telaAcesa) A.telaAcesa({ ligada: !!on }); } catch (e) {} };
const Toca = { fila: [], atual: null, player: null, marcado: null, aoMudar: null };
window._toca = Toca;
function dockFechar(){ try { Toca.player && Toca.player.destroy(); } catch (e) {} Toca.player = null; Toca.atual = null; Toca.fila = [];
  const d = $("#rd-dock"); if (d) d.remove(); document.body.classList.remove("dk-on"); telaAcesa(false); if (Toca.aoMudar) Toca.aoMudar(); }
function dockMontar(){
  let d = $("#rd-dock"); if (d) return d;
  d = document.createElement("div"); d.id = "rd-dock";
  d.innerHTML = `<div class="dk-vid"><div id="dk-yt"></div></div>
    <div class="dk-info"><small>🎧 TOCANDO AGORA</small><b id="dk-tit"></b><span id="dk-sub"></span></div>
    <div class="dk-bts"><button id="dk-pp" class="am" aria-label="Pausar">⏸</button><button id="dk-prox" aria-label="Próxima">⏭</button><button id="dk-tam" aria-label="Tela maior">⤢</button><button id="dk-x" aria-label="Parar">✕</button></div>`;
  document.body.appendChild(d); document.body.classList.add("dk-on");
  $("#dk-pp").onclick = () => { const p = Toca.player; if (!p || !p.getPlayerState) return; p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo(); };
  $("#dk-prox").onclick = () => tocarProxima();
  $("#dk-tam").onclick = () => d.classList.toggle("grande");
  $("#dk-x").onclick = dockFechar;
  return d;
}
function dockTexto(p){
  $("#dk-tit").textContent = p.musica || "Pedido de música";
  $("#dk-sub").textContent = (p.nome && !p.anonimo ? "pedido de " + p.nome : "pedido anônimo") + (p.para ? " · para " + p.para : "") + (Toca.fila.length ? ` · ${Toca.fila.length} na fila` : "");
  const er = $("#rd-dock .dk-erro"); if (er) er.remove();
}
function dockErro(p){
  const d = $("#rd-dock"); if (!d || d.querySelector(".dk-erro")) return;
  const e = document.createElement("div"); e.className = "dk-erro";
  e.innerHTML = `⚠️ Esse vídeo não deixa tocar fora do YouTube.<button type="button">Abrir no app do YouTube</button>`;
  d.appendChild(e); e.querySelector("button").onclick = () => { abrirLink(p.link); marcarTocou(p); };
}
async function marcarTocou(p){
  if (Toca.marcado === p.id) return; Toca.marcado = p.id;
  try { await rpc("radio_situacao", { p_token: sessao.token, p_id: Number(p.id), p_status: "no_ar", p_motivo: null }); } catch (e) {}
  if (Toca.aoMudar) Toca.aoMudar();
}
function tocarProxima(){
  const p = Toca.fila.shift();
  if (!p) { try { Toca.player && Toca.player.stopVideo(); } catch (e) {} toast("Fim da fila de músicas 🎧"); return dockFechar(); }
  tocarPedido(p, Toca.fila);
}
async function tocarPedido(p, resto){
  const li = linkInfo(p.link);
  if (!li || li.tipo !== "YouTube") return false;
  Toca.atual = p; Toca.fila = resto || []; Toca.marcado = null;
  dockMontar(); dockTexto(p); telaAcesa(true); $("#dk-pp").textContent = "⏳";
  if (Toca.aoMudar) Toca.aoMudar();
  let Y; try { Y = await carregarYT(); } catch (e) { toast(e.message); dockErro(p); return true; }
  if (Toca.atual !== p) return true;
  if (Toca.player && Toca.player.loadVideoById) { Toca.player.loadVideoById(li.id); return true; }
  Toca.player = new Y.Player("dk-yt", { videoId: li.id, host: "https://www.youtube.com",
    playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin },
    events: {
      onReady: ev => { try { ev.target.playVideo(); } catch (e) {} },
      onStateChange: ev => {
        const pp = $("#dk-pp"); if (pp) pp.textContent = ev.data === 1 ? "⏸" : "▶";
        if (ev.data === 1 && Toca.atual) marcarTocou(Toca.atual);   // começou a tocar: quem pediu é avisado
        if (ev.data === 0) tocarProxima();                          // acabou: vai para a próxima sozinha
      },
      onError: () => { if (Toca.atual) dockErro(Toca.atual); }
    } });
  return true;
}
const ordemFila = l => l.slice().sort((a, b) => (["proxima", "vai_tocar", "novo"].indexOf(a.status) - ["proxima", "vai_tocar", "novo"].indexOf(b.status)) || (new Date(a.criado_em) - new Date(b.criado_em)));

/* Estúdio: radialista (login Rádio) e gerente */
let abaEst = "recados", _estTimer = null;
window.estAba = k => { abaEst = k; };
const MOTIVOS = ["Não combina com o momento", "Link não funciona", "Já tocou hoje", "Fila cheia, não deu tempo", "Conteúdo não permitido"];
const MOTIVOS_REC = ["Conteúdo não permitido", "Recado repetido", "Fila cheia, não deu tempo", "Melhor entregar pessoalmente"];
const hm2 = s => { const d = new Date(s); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
window.estudioRadio = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  const souGerente = sessao.papel === "gerente";
  let fila = { itens: [], contagem: {} }, avisos = [];
  const marcar = async (id, st, motivo, silencio) => { try { await rpc("radio_situacao", { p_token: sessao.token, p_id: Number(id), p_status: st, p_motivo: motivo || null });
      if (!silencio) toast({ vai_tocar: "Separado para o próximo bloco", proxima: "Marcado como o próximo 🔥", no_ar: "✓ Foi ao ar", descartado: "Não vai ao ar", novo: "De volta pra fila" }[st]); desenhar(); } catch (e) { toast(e.message); } };
  const naoVai = (id, rec) => {
    abrirModal(`<h3>Não vai ao ar</h3><p>A pessoa recebe um aviso. Quer dizer o motivo?</p>
      <div class="valores">${(rec ? MOTIVOS_REC : MOTIVOS).map(m => `<button class="chip" type="button" data-mt="${esc(m)}">${esc(m)}</button>`).join("")}</div>
      <label>Motivo (opcional)</label><input id="mt-txt" maxlength="140" placeholder="escreva ou toque numa opção">
      <button class="btn perigo" id="mt-ok">Não vai ao ar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $$("#modal-corpo [data-mt]").forEach(b => b.onclick = () => { $("#mt-txt").value = b.dataset.mt; $$("#modal-corpo [data-mt]").forEach(o => o.classList.toggle("on", o === b)); });
    $("#mt-ok").onclick = () => { fecharModal(); marcar(id, "descartado", $("#mt-txt").value); };
  };
  /* ---------- modo leitura: tela cheia com letra grande ---------- */
  const lerNoAr = (lista, idx = 0) => {
    const fechar = () => { const o = $("#est-leitura"); if (o) o.remove(); desenhar(); };
    if (!lista.length || idx >= lista.length) { fechar(); toast("Fim da fila de leitura 🎙️"); return; }
    const p = lista[idx]; let ov = $("#est-leitura");
    if (!ov) { ov = document.createElement("div"); ov.id = "est-leitura"; document.body.appendChild(ov); }
    const aviso = p._aviso;
    ov.innerHTML = `<div class="lt-top"><span>${aviso ? "📢 Aviso da organização" : "📻 Recado"} · ${idx + 1} de ${lista.length}</span><button id="lt-x">✕</button></div>
      <div class="lt-corpo">${aviso ? "" : `<div class="lt-de">${p.nome && !p.anonimo ? `De <b>${esc(p.nome)}</b>` : "De <b>alguém especial</b> (anônimo)"}${p.para ? ` para <b>${esc(p.para)}</b>` : ""}:</div>`}
        <div class="lt-txt">${esc(p.texto || "")}</div></div>
      <div class="lt-acoes"><button class="btn amarelo" id="lt-ok">✓ Li no ar · próximo</button><button class="btn claro" id="lt-pular">Pular</button></div>`;
    $("#lt-x").onclick = fechar;
    $("#lt-pular").onclick = () => lerNoAr(lista, idx + 1);
    $("#lt-ok").onclick = async () => { try { if (aviso) await rpc("radio_aviso_lido", { p_token: sessao.token, p_id: p.id, p_lido: true }); else await rpc("radio_situacao", { p_token: sessao.token, p_id: p.id, p_status: "no_ar", p_motivo: null }); } catch (e) { toast(e.message); }
      lerNoAr(lista, idx + 1); };
  };
  const cartao = p => {
    const li = linkInfo(p.link), mus = p.tipo === "musica", ativo = ["novo", "vai_tocar", "proxima"].includes(p.status);
    return `<div class="rd-item ${p.status === "proxima" ? "rd-proxima" : ""} ${mus ? "" : "rd-rec"} ${Toca.atual && Toca.atual.id === p.id ? "rd-tocando" : ""}" data-id="${p.id}"><div class="rd-cab"><span>${mus ? "🎵 Música" : "📻 Recado"} · ${hora(p.criado_em)}</span><span class="rd-st ${p.status}">${stTxt(p)}</span></div>
      <div class="rd-quem">${p.nome ? esc(p.nome) + (p.grupo ? ` <span>· ${esc(p.grupo)}</span>` : "") + (p.anonimo ? ` <span class="etq">anônimo no ar</span>` : "") : "🙈 Anônimo"}</div>
      ${p.para ? `<div class="rd-linha">para: <b>${esc(p.para)}</b></div>` : ""}
      ${p.texto ? `<div class="rd-txt ${mus ? "" : "grande"}">${esc(p.texto)}</div>` : ""}
      ${mus && li && li.tipo === "YouTube" ? `<button class="rd-capa" data-play="${p.id}" aria-label="Tocar"><img src="${li.thumb}" alt="" loading="lazy"><em>YouTube</em><i>▶</i></button>
        <div class="rd-titmus"><b>${esc(p.musica || "Música pelo link")}</b><small>${Toca.atual && Toca.atual.id === p.id ? "🎧 tocando agora" : "toque na capa para tocar aqui no estúdio"}</small></div>`
      : mus ? `<div class="rd-mus">${p.link ? `<button class="rd-play" data-play="${p.id}" aria-label="Tocar">▶</button>` : `<span style="font-size:26px">🎵</span>`}
        <div style="min-width:0"><b>${esc(p.musica || "Música pelo link")}</b><small style="color:var(--cinza)">${li ? li.tipo + " — abre em outro app" : "sem link — procure pelo nome"}</small></div></div>` : ""}
      ${ativo ? `<div class="rd-acoes rd-4">
          ${mus ? "" : `<button class="btn amarelo" data-ler="${p.id}">🎙️ Ler agora</button>`}
          ${p.status !== "proxima" ? `<button class="btn claro" data-st="proxima" data-i="${p.id}">${mus ? "É a próxima" : "É o próximo"}</button>` : ""}
          ${mus ? `<button class="btn amarelo" data-st="no_ar" data-i="${p.id}">✓ Tocou</button>` : `<button class="btn claro" data-st="no_ar" data-i="${p.id}">✓ Lido</button>`}
          <button class="btn claro" data-nao="${p.id}">Não vai</button></div>`
        : `<div class="rd-acoes"><button class="btn claro" data-st="novo" data-i="${p.id}">Voltar pra fila</button></div>`}
      ${p.status === "descartado" && p.motivo ? `<div class="rd-linha">motivo: ${esc(p.motivo)}</div>` : ""}
      ${p.atendido_por ? `<div class="rd-linha">por ${esc(p.atendido_por)} · ${hora(p.atendido_em)}</div>` : ""}</div>`; };
  const roteiro = async () => {
    const h = new Date().getHours(), sauda = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
    let prog = [], plac = null, dev = null;
    try { prog = await rpc("programacao", { p_token: sessao.token }); } catch (e) {}
    try { dev = await rpc("devocionais", { p_token: sessao.token }); } catch (e) {}
    const agora = Date.now(), prox = prog.filter(a => new Date(a.inicio).getTime() > agora).slice(0, 2);
    const atual = prog.filter(a => new Date(a.inicio).getTime() <= agora).pop();
    const m = dev && (dev.itens.find(x => x.dia === dev.hoje && x.aberta) || dev.itens.find(x => x.aberta));
    const rec = fila.itens.filter(p => p.tipo !== "musica").length, mus = fila.itens.filter(p => p.tipo === "musica").length;
    const top = plac && plac.equipes ? plac.equipes.slice(0, 3) : [];
    return `<div class="rt-card"><span class="etq am">Roteiro pronto para falar</span>
      <p class="rt-fala">“${sauda}, acampamento! Aqui é a Rádio ${REC()}. Agora são <b>${hm2(new Date())}</b>.”</p>
      ${atual ? `<p class="rt-fala">“Neste momento: <b>${esc(atual.titulo)}</b>${atual.local ? " — " + esc(atual.local) : ""}.”</p>` : ""}
      ${prox.length ? `<p class="rt-fala">“Fiquem ligados: ${prox.map(a => `às <b>${hm2(a.inicio)}</b> tem <b>${esc(a.titulo)}</b>${a.local ? " (" + esc(a.local) + ")" : ""}`).join("; e ")}.”</p>` : ""}
      ${top.length ? `<p class="rt-fala">“No placar das equipes: ${top.map((e, i) => `${i + 1}º lugar, <b>${esc(e.grupo)}</b>`).join("; ")}.”</p>` : ""}
      ${m ? `<p class="rt-fala">“Palavra do dia: <b>${esc(m.referencia || "")}</b> — ${esc(m.texto_biblico || m.titulo)}”</p>` : ""}
      <p class="rt-fala">“Na fila hoje: <b>${rec}</b> recado(s) e <b>${mus}</b> música(s). Mande o seu pelo app, em Retiro › Rádio!”</p></div>`;
  };
  const desenhar = async (silencioso) => {
    const st = abaEst === "historico" ? "todos" : "fila";
    try { fila = await rpc("radio_fila", { p_token: sessao.token, p_status: st }); } catch (e) { if (!silencioso) el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
    try { avisos = await rpc("radio_avisos", { p_token: sessao.token }); } catch (e) { avisos = []; }
    if (!document.body.contains(el)) return clearInterval(_estTimer);
    if (silencioso && document.activeElement && el.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (silencioso && ($("#est-leitura") || $("#rt-ler") || abaEst === "roteiro")) return;
    const ativos = fila.itens.filter(p => ["novo", "vai_tocar", "proxima"].includes(p.status));
    const recados = ativos.filter(p => p.tipo !== "musica"), musicas = ativos.filter(p => p.tipo === "musica");
    const avPend = avisos.filter(a => !a.lido);
    let corpo = "";
    if (abaEst === "recados") corpo = (recados.length ? `<button class="btn amarelo rd-seq" id="est-seq">🎙️ Ler todos em sequência (${recados.length})</button>` : "")
      + (recados.length ? recados.map(cartao).join("") : `<div class="vazio">Nenhum recado esperando. Quando chegar, aparece aqui na hora. 📻</div>`);
    const tocaveis = ordemFila(musicas.filter(p => { const li = linkInfo(p.link); return li && li.tipo === "YouTube"; }));
    if (abaEst === "musicas") corpo = (tocaveis.length ? `<button class="btn amarelo rd-seq" id="est-tocar">▶ Tocar a fila toda (${tocaveis.length})</button><p style="font-size:12.5px;margin:-4px 4px 10px;color:var(--cinza)">Uma depois da outra, sozinha. Quem pediu é avisado quando a música começa.</p>` : "")
      + (musicas.length ? musicas.map(cartao).join("") : `<div class="vazio">Nenhum pedido de música na fila. 🎧</div>`);
    if (abaEst === "avisos") corpo = (souGerente ? `<div class="bloco"><label>Novo aviso para a rádio ler</label><textarea id="av-txt" maxlength="600" placeholder="ex.: O almoço vai atrasar 15 minutos. Equipe Azul, encontro na quadra às 15h."></textarea><button class="btn amarelo" id="av-env">Mandar para o estúdio</button></div>` : "")
      + (avPend.length ? `<button class="btn amarelo rd-seq" id="av-seq">📢 Ler avisos em sequência (${avPend.length})</button>` : "")
      + (avisos.length ? avisos.map(a => `<div class="rd-item rd-rec ${a.lido ? "rd-lido" : ""}"><div class="rd-cab"><span>📢 Aviso · ${hora(a.criado_em)}${a.autor ? " · " + esc(a.autor.split(" ")[0]) : ""}</span><span class="rd-st ${a.lido ? "no_ar" : "novo"}">${a.lido ? "Lido" : "Para ler"}</span></div>
          <div class="rd-txt grande">${esc(a.texto)}</div>
          <div class="rd-acoes">${a.lido ? `<button class="btn claro" data-av="${a.id}" data-v="0">Marcar como não lido</button>` : `<button class="btn amarelo" data-avler="${a.id}">🎙️ Ler agora</button><button class="btn claro" data-av="${a.id}" data-v="1">✓ Lido</button>`}</div>
          ${a.lido_por ? `<div class="rd-linha">lido por ${esc(a.lido_por)} · ${hora(a.lido_em)}</div>` : ""}</div>`).join("") : `<div class="vazio">Nenhum aviso da organização por enquanto.</div>`);
    if (abaEst === "roteiro") corpo = `<div id="rt-c"><div class="vazio">Montando o roteiro…</div></div>`;
    if (abaEst === "historico") { const fe = fila.itens.filter(p => !["novo", "vai_tocar", "proxima"].includes(p.status)); corpo = fe.length ? fe.map(cartao).join("") : `<div class="vazio">Nada no histórico ainda.</div>`; }
    el.innerHTML = `<div class="rd-topo"><h3><span class="rd-onda"><i></i><i></i><i></i><i></i></span>Estúdio da Rádio</h3><p>${recados.length} recado(s) · ${musicas.length} música(s) · ${avPend.length} aviso(s) para ler</p></div>
      ${seg("est-seg", [["recados", `📻 Recados (${recados.length})`], ["musicas", `🎵 Músicas (${musicas.length})`], ["avisos", `📢 Avisos (${avPend.length})`], ["roteiro", "🎙️ Roteiro"], ["historico", "Histórico"]], abaEst)}
      <div id="est-lista">${corpo}</div>`;
    ligarSeg("est-seg", k => { abaEst = k; desenhar(); });
    if (abaEst === "roteiro") { if (window.roteiroRadio) roteiroRadio($("#rt-c"), { rec: recados.length, mus: musicas.length, avisos: avPend.length });
      else roteiro().then(h => { const c = $("#rt-c"); if (c) c.innerHTML = h + `<button class="btn claro" id="rt-at">Atualizar roteiro</button>`; if ($("#rt-at")) $("#rt-at").onclick = () => desenhar(); }); }
    $$("#est-lista [data-st]").forEach(b => b.onclick = () => marcar(b.dataset.i, b.dataset.st));
    $$("#est-lista [data-nao]").forEach(b => b.onclick = () => naoVai(b.dataset.nao, (fila.itens.find(p => String(p.id) === b.dataset.nao) || {}).tipo !== "musica"));
    $$("#est-lista [data-play]").forEach(b => b.onclick = async () => { const p = fila.itens.find(i => String(i.id) === b.dataset.play);
      const resto = tocaveis.filter(x => x.id !== p.id); if (!(await tocarPedido(p, resto))) tocar(p); });
    if ($("#est-tocar")) $("#est-tocar").onclick = () => tocarPedido(tocaveis[0], tocaveis.slice(1));
    $$("#est-lista [data-ler]").forEach(b => b.onclick = () => { const k = recados.findIndex(p => String(p.id) === b.dataset.ler); lerNoAr(recados.slice(k)); });
    if ($("#est-seq")) $("#est-seq").onclick = () => lerNoAr(recados);
    const avL = avPend.map(a => Object.assign({ _aviso: true }, a));
    if ($("#av-seq")) $("#av-seq").onclick = () => lerNoAr(avL);
    $$("#est-lista [data-avler]").forEach(b => b.onclick = () => { const k = avL.findIndex(a => String(a.id) === b.dataset.avler); lerNoAr(avL.slice(k)); });
    $$("#est-lista [data-av]").forEach(b => b.onclick = async () => { try { await rpc("radio_aviso_lido", { p_token: sessao.token, p_id: Number(b.dataset.av), p_lido: b.dataset.v === "1" }); desenhar(); } catch (e) { toast(e.message); } });
    if ($("#av-env")) $("#av-env").onclick = async () => { try { await rpc("ger_radio_aviso", { p_token: sessao.token, p_texto: $("#av-txt").value }); toast("Aviso enviado para o estúdio 📢"); desenhar(); } catch (e) { toast(e.message); } };
  };
  const tocar = p => {
    const li = linkInfo(p.link);
    abrirModal(`<h3>🎵 ${esc(p.musica || "Pedido de música")}</h3>
      ${p.nome ? `<p>Pedido de <b>${esc(p.nome)}</b>${p.para ? ` para <b>${esc(p.para)}</b>` : ""}</p>` : `<p>Pedido anônimo${p.para ? ` para <b>${esc(p.para)}</b>` : ""}</p>`}
      ${p.texto ? `<p style="font-style:italic">“${esc(p.texto)}”</p>` : ""}
      ${li && li.embed ? `<div class="rd-player"><iframe src="${li.embed}" allow="autoplay; encrypted-media; clipboard-write" allowfullscreen></iframe></div>` : ""}
      <button class="btn amarelo" id="rd-abrir">Abrir no ${li ? li.tipo : "navegador"}</button>
      <button class="btn claro" id="rd-tocou">✓ Tocou — marcar</button>
      <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
    $("#rd-abrir").onclick = () => abrirLink(p.link);
    $("#rd-tocou").onclick = () => { fecharModal(); marcar(p.id, "no_ar"); };
  };
  Toca.aoMudar = () => { if (document.body.contains(el)) desenhar(true); };
  await desenhar();
  clearInterval(_estTimer); _estTimer = setInterval(() => { if (!document.hidden && $("#modal").classList.contains("hidden")) desenhar(true); }, 8000);
};

/* ================= MEMÓRIAS (fotos e vídeos para o acervo) ================= */
const URL_FN = (window.SUPABASE_URL || (typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : "")) + "/functions/v1/memorias";
async function fnMemorias(corpo){
  if (window.__memoriasDemo) return window.__memoriasDemo(Object.assign({ token: sessao.token }, corpo));
  const r = await fetch(URL_FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }, body: JSON.stringify(Object.assign({ token: sessao.token }, corpo)) });
  const j = await r.json().catch(() => ({ erro: "Sem resposta do servidor." }));
  if (!r.ok || (j && j.erro)) throw new Error(j.erro || "Falha no envio.");
  return j;
}
function subirArquivo(url, file, progresso){
  if (window.__memoriasDemo) return new Promise(res => { let p = 0; const t = setInterval(() => { p += 0.2; progresso(Math.min(1, p)); if (p >= 1) { clearInterval(t); res(); } }, 150); });
  return new Promise((res, rej) => { const xh = new XMLHttpRequest(); xh.open("PUT", url); xh.setRequestHeader("Content-Type", file.type || "application/octet-stream"); xh.setRequestHeader("x-upsert", "false");
    xh.upload.onprogress = e => e.lengthComputable && progresso(e.loaded / e.total);
    xh.onload = () => xh.status < 300 ? res() : rej(new Error("O envio falhou (" + xh.status + ")."));
    xh.onerror = () => rej(new Error("Sem internet. Tente de novo.")); xh.send(file); });
}
const fmtTam = b => b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
/* ---------- Google Drive do gerente: cópia automática das memórias ---------- */
const codigoApps = segredo => `// AgaBank → Google Drive (cole tudo isto no Apps Script)
const SEGREDO = "${segredo}";
const PASTA_PRINCIPAL = "Reconectados 2027 — acervo do retiro";

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.segredo !== SEGREDO) return saida({ erro: "Chave errada" });
    const trava = LockService.getScriptLock(); trava.waitLock(20000);
    let pasta = achar(DriveApp.getRootFolder(), PASTA_PRINCIPAL);
    String(b.subpasta || "").split("/").filter(String).forEach(n => pasta = achar(pasta, n));
    trava.releaseLock();
    return saida({ token: ScriptApp.getOAuthToken(), pasta: pasta.getId() });
  } catch (err) { return saida({ erro: String(err) }); }
}
function achar(pai, nome) { const it = pai.getFoldersByName(nome); return it.hasNext() ? it.next() : pai.createFolder(nome); }
function saida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function autorizar() { DriveApp.getRootFolder().getName(); }
`;
async function painelDrive(el){
  let d; try { d = await rpc("ger_drive", { p_token: sessao.token }); } catch (e) { el.innerHTML = ""; return; }
  el.innerHTML = `<div class="bloco"><h4>☁️ Cópia no seu Google Drive</h4>
    ${d.url ? `<p style="font-size:13.5px"><span class="etq ve">● Ligado</span> Toda foto e vídeo enviado (e as fotos do Reconeclicado) vai também para a pasta <b>Reconectados 2027 — acervo do retiro</b> no seu Drive.</p>
      <p style="font-size:13px;margin-top:6px">${d.enviados} já copiado(s) · ${d.pendentes} esperando</p>
      <div class="linha2" style="margin-top:10px"><button class="btn claro" id="dr-sinc">Enviar os que faltam</button><button class="btn claro" id="dr-testar">Testar ligação</button></div>
      <button class="btn claro" id="dr-config" style="margin-top:8px">Trocar o link</button>`
    : `<p style="font-size:13.5px">Ligue uma vez e tudo que a galera mandar vai direto para o seu Google Drive, organizado por dia. Leva uns 5 minutos.</p><button class="btn amarelo" id="dr-config">Ligar meu Google Drive</button>`}</div>`;
  if ($("#dr-sinc")) $("#dr-sinc").onclick = async () => { const b = $("#dr-sinc"); b.disabled = true; let total = 0;
    try { for (let i = 0; i < 20; i++) { b.textContent = `Enviando… ${total}`; const r = await fnMemorias({ acao: "drive_sincronizar" }); total += r.feitos;
        if (r.erros && r.erros.length) { toast("Erro: " + r.erros[0]); break; } if (!r.feitos) break; }
      toast(total ? `${total} arquivo(s) copiados para o Drive ☁️` : "Nada pendente."); } catch (e) { toast(e.message); }
    painelDrive(el); };
  if ($("#dr-testar")) $("#dr-testar").onclick = async () => { try { const r = await fnMemorias({ acao: "drive_testar" }); toast(r.ok ? "Ligação com o Drive funcionando ✅" : "Sem link configurado"); } catch (e) { toast(e.message); } };
  $("#dr-config").onclick = () => {
    abrirModal(`<h3>Ligar o Google Drive</h3>
      <ol class="dr-passos"><li>No computador, abra <b>script.google.com</b> com a conta Google onde quer guardar tudo e clique em <b>Novo projeto</b>.</li>
      <li>Apague o que estiver lá e cole o código abaixo (botão “Copiar código”).</li>
      <li>Escolha a função <b>autorizar</b> no topo e clique em <b>Executar</b>. Aceite as permissões do Drive (em “Avançado”, clique para continuar).</li>
      <li>Clique em <b>Implantar › Nova implantação</b>, tipo <b>App da Web</b>. Em “Executar como”: <b>Eu</b>. Em “Quem pode acessar”: <b>Qualquer pessoa</b>. Implante.</li>
      <li>Copie o <b>URL do app da Web</b> (termina em /exec) e cole aqui embaixo.</li></ol>
      <textarea id="dr-cod" readonly rows="6" style="width:100%;font-family:monospace;font-size:11px">${esc(codigoApps(d.segredo))}</textarea>
      <button class="btn claro" id="dr-copiar">Copiar código</button>
      <label>URL do app da Web</label><input id="dr-url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(d.url || "")}">
      <button class="btn amarelo" id="dr-salvar">Salvar e testar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#dr-copiar").onclick = async () => { try { await navigator.clipboard.writeText(codigoApps(d.segredo)); toast("Código copiado"); } catch (e) { $("#dr-cod").select(); document.execCommand("copy"); toast("Código copiado"); } };
    $("#dr-salvar").onclick = async () => { try { await rpc("ger_drive_salvar", { p_token: sessao.token, p_url: $("#dr-url").value });
        const r = await fnMemorias({ acao: "drive_testar" }); fecharModal(); toast(r.ok ? "Drive ligado ✅ Os próximos envios já vão para lá." : "Link removido."); painelDrive(el); }
      catch (e) { toast(e.message); } };
  };
}
window.memorias = async function(alvo, gerente){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  el.innerHTML = `<div class="rd-topo" style="background:radial-gradient(circle at 85% 20%,rgba(245,194,63,.35),transparent 45%),linear-gradient(135deg,#3D2028,#2C4B73)"><h3>💾 Memórias que ficam pra sempre</h3>
      <p>Mande as fotos e vídeos que você mais gostou. Eles vão para o acervo do Ministério Jovem e podem aparecer no mural, nos vídeos e nas próximas programações. ✨</p></div>
    <div class="bloco"><label>Legenda (opcional)</label><input id="me-leg" maxlength="200" placeholder="ex.: noite da fogueira, equipe Azul">
      <button class="btn amarelo" id="me-escolher" style="margin-top:12px">📤 Escolher fotos e vídeos</button>
      <p style="font-size:12.5px;margin:8px 2px 0">Pode escolher vários de uma vez. Cada arquivo até 50 MB (vídeos curtos).</p>
      <input type="file" id="me-arq" accept="image/*,video/*" multiple hidden>
      <div id="me-fila"></div></div>
    ${gerente ? `<div id="me-drive"></div>` : ""}
    <h2>${gerente ? "Acervo do retiro" : "O que eu já enviei"}</h2><div id="me-lista"><div class="vazio">Carregando…</div></div>`;
  if (gerente) painelDrive($("#me-drive"));
  const lista = async () => {
    try { const l = await fnMemorias({ acao: "listar", todas: !!gerente });
      $("#me-lista").innerHTML = l.length ? `${gerente ? `<p style="font-size:13px;margin:0 2px 8px">${l.length} arquivo(s) · ${fmtTam(l.reduce((s, m) => s + (m.tamanho || 0), 0))}</p>` : ""}<div class="me-grade">${l.map(m => `<div class="me-item" data-id="${m.id}">
          ${m.tipo === "video" ? `<video src="${m.url}" preload="metadata" muted playsinline></video><span class="me-play">▶</span>` : `<img src="${m.url}" loading="lazy" alt="">`}
          ${gerente ? `<small>${esc(m.nome.split(" ")[0])}${m.legenda ? " · " + esc(m.legenda) : ""}</small>` : m.legenda ? `<small>${esc(m.legenda)}</small>` : ""}</div>`).join("")}</div>`
        : `<div class="vazio">${gerente ? "Ainda ninguém enviou memórias." : "Você ainda não enviou nada. Bora guardar os melhores momentos! 📸"}</div>`;
      $$("#me-lista .me-item").forEach(d => d.onclick = () => { const m = l.find(x => String(x.id) === d.dataset.id); ver(m); });
    } catch (e) { $("#me-lista").innerHTML = `<div class="vazio">${esc(e.message)}</div>`; }
  };
  const ver = m => {
    abrirModal(`${m.tipo === "video" ? `<video src="${m.url}" controls playsinline style="width:100%;border-radius:14px;max-height:60vh;background:#000"></video>` : `<img src="${m.url}" style="width:100%;border-radius:14px">`}
      <p style="margin-top:10px">${gerente ? `<b>${esc(m.nome)}</b>${m.grupo ? " · " + esc(m.grupo) : ""}<br>` : ""}${m.legenda ? esc(m.legenda) + "<br>" : ""}<small>${hora(m.criado_em)} · ${fmtTam(m.tamanho || 0)}</small></p>
      <a class="btn amarelo" href="${m.url}" download target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none">Baixar</a>
      <button class="btn claro" id="me-tirar">${gerente ? "Tirar do acervo" : "Apagar este envio"}</button>
      <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
    $("#me-tirar").onclick = async () => { try { await fnMemorias({ acao: "tirar", id: m.id }); fecharModal(); toast("Removido"); lista(); } catch (e) { toast(e.message); } };
  };
  $("#me-escolher").onclick = () => $("#me-arq").click();
  $("#me-arq").onchange = async ev => {
    const files = [...ev.target.files]; ev.target.value = ""; if (!files.length) return;
    const leg = $("#me-leg").value;
    const fila = $("#me-fila"); fila.innerHTML = files.map((f, i) => `<div class="me-up" id="me-up-${i}"><span>${f.type.startsWith("video") ? "🎬" : "🖼️"} ${esc(f.name.slice(0, 28))}</span><small>${fmtTam(f.size)}</small><div class="me-barra"><i></i></div></div>`).join("");
    let ok = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i], linha = $("#me-up-" + i), barra = linha.querySelector("i");
      try {
        if (f.size > 50 * 1048576) throw new Error("maior que 50 MB");
        const ext = (f.name.split(".").pop() || "").slice(0, 5);
        const r = await fnMemorias({ acao: "enviar", mime: f.type || (ext === "mp4" ? "video/mp4" : "image/jpeg"), tamanho: f.size, legenda: leg, ext });
        await subirArquivo(r.url, f, p => barra.style.width = Math.round(p * 100) + "%");
        await fnMemorias({ acao: "confirmar", id: r.id });
        linha.classList.add("ok"); linha.querySelector("small").textContent = "✓ enviado"; ok++;
      } catch (e) { linha.classList.add("erro"); linha.querySelector("small").textContent = "✗ " + e.message; }
    }
    if (ok) { toast(`${ok} memória(s) guardada(s) ✨`); $("#me-leg").value = ""; lista(); }
  };
  lista();
};

/* ================= AMIGO DE ORAÇÃO ================= */
window.amigoOracao = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  let aba = window._amAba || "oro";
  const desenhar = async (p) => {
    if (!p) { try { p = await rpc("amigo_painel", { p_token: sessao.token }); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; } }
    rpc("amigo_lidas", { p_token: sessao.token }).catch(() => {});
    const bolha = m => `<div class="am-msg ${m.eu ? "eu" : ""}"><div>${esc(m.texto)}</div><small>${hora(m.criado_em)}</small></div>`;
    const topo = `<div class="rd-topo" style="background:radial-gradient(circle at 85% 20%,rgba(255,180,200,.3),transparent 45%),linear-gradient(135deg,#3D2028,#7A3A4A)"><h3>🙏 Amigo de oração</h3>
      <p>Você sorteia alguém para orar durante o retiro inteiro — em segredo. Na terça à noite os amigos de oração são revelados!</p></div>`;
    if (!p.alvo) {
      el.innerHTML = topo + `<div class="bloco" style="text-align:center"><div style="font-size:64px;line-height:1;margin:6px 0">🎁</div>
        <h4>Quem será o seu amigo de oração?</h4><p>O sorteio é <b>uma vez só</b> e não dá para trocar. Ore por essa pessoa todos os dias e, se puder, tente se aproximar dela 😉</p>
        <button class="btn amarelo" id="am-sort" style="font-size:17px;padding:16px">✨ Descobrir meu amigo de oração</button></div>` + caixaOrantes(p);
      $("#am-sort").onclick = () => abrirModal(`<h3>Sortear agora?</h3><p>Depois de sortear, <b>não dá para trocar</b>. Combinado?</p>
        <button class="btn amarelo" id="am-conf">Sim, sortear!</button><button class="btn claro" onclick="fecharModal()">Ainda não</button>`) || ($("#am-conf").onclick = sortear);
      ligarCaixas(p); return;
    }
    el.innerHTML = topo + seg("am-seg", [["oro", "🙏 Por quem eu oro"], ["oram", `💌 Quem ora por mim${p.orantes.length ? " (" + p.orantes.length + ")" : ""}`]], aba) + `<div id="am-c"></div>`;
    ligarSeg("am-seg", k => { aba = window._amAba = k; corpo(); });
    const corpo = () => {
      if (aba === "oro") {
        $("#am-c").innerHTML = `<div class="bloco am-alvo"><span class="etq am">Eu oro por</span><h4 style="font-size:24px;margin-top:8px">${esc(p.alvo.nome)}</h4>${p.alvo.grupo ? `<p>${esc(p.alvo.grupo)}</p>` : ""}
          <p style="font-size:13px">Só você sabe disso. Mande mensagens anônimas: ela vê “seu amigo de oração secreto”.</p></div>
          <div class="am-chat" id="am-chat">${p.enviadas.length ? p.enviadas.map(bolha).join("") : `<div class="vazio" style="margin:0">Que tal começar? Diga que está orando e pergunte pelo que orar 🙏</div>`}</div>
          <div class="valores" style="margin-top:8px">${["Estou orando por você hoje 🙏", "Tem algum pedido de oração?", "Deus tem um plano lindo pra você ✨"].map(t => `<button class="chip" type="button" data-pr="${esc(t)}">${esc(t)}</button>`).join("")}</div>
          <div class="am-envio"><textarea id="am-txt" rows="2" maxlength="600" placeholder="Escreva para ${esc(p.alvo.nome.split(" ")[0])} (anônimo)…"></textarea><button class="btn amarelo" id="am-env">Enviar</button></div>`;
        $$("#am-c [data-pr]").forEach(b => b.onclick = () => { $("#am-txt").value = b.dataset.pr; $("#am-txt").focus(); });
        $("#am-env").onclick = () => enviar(null);
      } else { $("#am-c").innerHTML = caixaOrantes(p, true); ligarCaixas(p); }
      const ch = $("#am-chat"); if (ch) ch.scrollTop = ch.scrollHeight;
    };
    corpo();
  };
  const caixaOrantes = (p, sozinho) => {
    if (!p.orantes.length) return sozinho ? `<div class="vazio">Ninguém sorteou você ainda… mas logo alguém vai estar orando por você! 💛</div>` : "";
    return `<h2>${sozinho ? "" : "💌 Quem ora por mim"}</h2>` + p.orantes.map(o => `<div class="bloco"><span class="etq ${p.revelado ? "ve" : ""}">${p.revelado ? "Revelado! 🎉" : "Amigo de oração secreto" + (p.orantes.length > 1 ? " " + o.n : "")}</span>
      ${p.revelado ? `<h4 style="margin-top:8px">${esc(o.nome)}</h4>${o.grupo ? `<p>${esc(o.grupo)}</p>` : ""}` : `<p style="margin-top:8px">Alguém está orando por você em segredo. Você pode responder e contar seus pedidos de oração.</p>`}
      <div class="am-chat">${o.mensagens.length ? o.mensagens.map(m => `<div class="am-msg ${m.eu ? "eu" : ""}"><div>${esc(m.texto)}</div><small>${hora(m.criado_em)}</small></div>`).join("") : `<div class="vazio" style="margin:0">Nenhuma mensagem ainda.</div>`}</div>
      <div class="am-envio"><textarea rows="2" maxlength="600" data-par="${o.par}" placeholder="Responder (${p.revelado ? esc(o.nome.split(" ")[0]) : "sem saber quem é"})…"></textarea><button class="btn amarelo" data-resp="${o.par}">Responder</button></div></div>`).join("");
  };
  const ligarCaixas = p => document.querySelectorAll("[data-resp]").forEach(b => b.onclick = () => enviar(b.dataset.resp));
  const enviar = async par => {
    const ta = par ? $(`textarea[data-par="${par}"]`) : $("#am-txt"); const t = ta.value.trim(); if (!t) return;
    try { const p = await rpc("amigo_enviar", { p_token: sessao.token, p_texto: t, p_par: par }); toast("Mensagem enviada 💌"); desenhar(p); } catch (e) { toast(e.message); }
  };
  const sortear = async () => {
    fecharModal();
    abrirModal(`<div style="text-align:center;padding:10px 0"><div class="am-roleta" id="am-rol">🙏</div><h3 id="am-nome" style="margin-top:12px">Sorteando…</h3></div>`);
    const nomes = ["🙏", "💛", "✨", "🕊️", "📖", "🔥"]; let i = 0; const t = setInterval(() => { const e = $("#am-rol"); if (e) e.textContent = nomes[i++ % nomes.length]; }, 120);
    try { const p = await rpc("amigo_sortear", { p_token: sessao.token }); await new Promise(r => setTimeout(r, 1800)); clearInterval(t);
      $("#am-rol").textContent = "🎉"; $("#am-nome").innerHTML = `Você vai orar por<br><span style="font-size:30px;color:var(--mostarda)">${esc(p.alvo.nome)}</span>`;
      $("#modal-corpo").insertAdjacentHTML("beforeend", `<p style="text-align:center">É segredo! 🤫 Ore por essa pessoa todos os dias do retiro.</p><button class="btn amarelo" onclick="fecharModal()">Amém!</button>`);
      try { if (navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch (e) {}
      desenhar(p);
    } catch (e) { clearInterval(t); fecharModal(); toast(e.message); }
  };
  if (!el.id) el.id = "am-raiz";
  desenhar();
};

/* ================= VÍDEOS PARA MEDITAR ================= */
window.videosMeditacao = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo; if (!el) return;
  let l = []; try { l = await rpc("videos_meditacao", { p_token: sessao.token }); } catch (e) { l = []; }
  const card = v => { const li = linkInfo(v.url) || {};
    return `<button class="vd-card" data-v="${v.id}"><div class="vd-capa">${li.thumb ? `<img src="${li.thumb}" alt="" loading="lazy">` : `<div class="vd-sem">${v.tipo === "amigo" ? "🙋" : "🎙️"}</div>`}<span class="vd-play">▶</span></div>
      <b>${esc(v.titulo)}</b><small>${esc(v.autor || "")}</small></button>`; };
  const embreve = (tipo, n) => Array.from({ length: n }, () => `<div class="vd-card vd-breve"><div class="vd-capa"><div class="vd-sem">${tipo === "amigo" ? "🙋" : "🎙️"}</div><span class="vd-tag">em breve</span></div>
      <b>${tipo === "amigo" ? "Meditação de um amigo" : "Meditação de um pastor"}</b><small>chega por aqui</small></div>`).join("");
  const prat = (tipo, titulo, sub) => { const vs = l.filter(v => (v.tipo || "pastor") === tipo);
    return `<div class="vd-prat"><div class="vd-tit"><b>${titulo}</b><small>${sub}</small></div><div class="vd-fila">${vs.map(card).join("") + (vs.length < 2 ? embreve(tipo, 2 - vs.length) : "")}</div></div>`; };
  el.innerHTML = `<h2>🎬 Vídeos para meditar</h2>${prat("pastor", "Pastores", "Uma palavra para o seu coração")}${prat("amigo", "Amigos do retiro", "Gente como a gente contando o que Deus fez")}`;
  el.querySelectorAll(".vd-card[data-v]").forEach(b => b.onclick = () => { const v = l.find(x => String(x.id) === b.dataset.v), li = linkInfo(v.url) || {};
    abrirModal(`<h3>${esc(v.titulo)}</h3>${v.autor ? `<p>${esc(v.autor)}</p>` : ""}
      ${li.embed && li.tipo === "YouTube" ? `<div class="rd-player"><iframe src="${li.embed}" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>` : ""}
      <button class="btn ${li.tipo === "YouTube" ? "claro" : "amarelo"}" id="vd-abrir">Abrir no ${esc(li.tipo || "navegador")}</button><button class="btn claro" onclick="fecharModal()">Fechar</button>`);
    $("#vd-abrir").onclick = () => abrirLink(v.url); });
};
window.gVideos = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  const l = await rpc("ger_videos", { p_token: sessao.token });
  el.innerHTML = `<button class="btn amarelo" id="vd-novo">+ Vídeo para meditar</button>
    <p style="font-size:13px;margin:8px 2px">Vídeos de pastores e de amigos do retiro (YouTube, Instagram, Drive…). Sem dia: aparece sempre. Com dia: aparece a partir daquele dia.</p>
    ${l.length ? l.map(v => `<div class="lote-item"><div style="flex:1;min-width:0"><div style="font-weight:800">${v.tipo === "amigo" ? "🙋" : "🎙️"} ${esc(v.titulo)}</div><div style="font-size:12.5px;color:var(--cinza)">${v.tipo === "amigo" ? "Amigo" : "Pastor"} · ${esc(v.autor || "")}${v.dia ? " · a partir de " + v.dia.split("-").reverse().slice(0, 2).join("/") : " · sempre"}</div></div>
      <button class="mini cl" data-ed="${v.id}">✎</button><button class="mini cl" data-rm="${v.id}">✕</button></div>`).join("") : `<div class="vazio">Nenhum vídeo ainda.</div>`}`;
  const form = v => { abrirModal(`<h3>${v ? "Editar vídeo" : "Novo vídeo"}</h3>
      <label>Título</label><input id="vd-t" maxlength="100" value="${esc(v ? v.titulo : "")}" placeholder="ex.: O que é estar reconectado?">
      <label>É de quem?</label><select id="vd-tp"><option value="pastor" ${!v || v.tipo !== "amigo" ? "selected" : ""}>Pastor</option><option value="amigo" ${v && v.tipo === "amigo" ? "selected" : ""}>Amigo do retiro</option></select>
      <label>Nome de quem fala</label><input id="vd-a" maxlength="80" value="${esc(v && v.autor || "")}" placeholder="ex.: Pr. Fulano">
      <label>Link do vídeo</label><input id="vd-u" inputmode="url" maxlength="500" value="${esc(v ? v.url : "")}" placeholder="https://youtu.be/…">
      <label>A partir de qual dia? (opcional)</label><input id="vd-d" type="date" value="${v && v.dia || ""}">
      <div id="t-erro" class="erro hidden"></div><button class="btn amarelo" id="vd-ok">Salvar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#vd-ok").onclick = async () => { try { await rpc("ger_salvar_video2", { p_token: sessao.token, p_id: v ? v.id : null, p_titulo: $("#vd-t").value, p_autor: $("#vd-a").value, p_url: $("#vd-u").value, p_dia: $("#vd-d").value || null, p_tipo: $("#vd-tp").value });
      fecharModal(); toast("Vídeo salvo ✔"); gVideos(el); } catch (e) { mostrarErro(e.message); } }; };
  $("#vd-novo").onclick = () => form(null);
  el.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => form(l.find(v => String(v.id) === b.dataset.ed)));
  el.querySelectorAll("[data-rm]").forEach(b => b.onclick = async () => { if (!confirmar2(b)) return; try { await rpc("ger_tirar_video", { p_token: sessao.token, p_id: Number(b.dataset.rm) }); gVideos(el); } catch (e) { toast(e.message); } });
};
function confirmar2(b){ if (b.dataset.conf) return true; b.dataset.conf = 1; b.textContent = "Tirar?"; setTimeout(() => { delete b.dataset.conf; b.textContent = "✕"; }, 2500); return false; }

/* gerente: amigos de oração */
window.gAmigos = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  const r = await rpc("ger_amigos", { p_token: sessao.token });
  el.innerHTML = `<div class="bloco"><h4>Amigo de oração</h4><p><b style="font-size:20px">${r.total - r.faltam.length} de ${r.total}</b> acampantes já abriram o seu amigo de oração.</p>
      <div class="am-pc"><i style="width:${r.total ? Math.round(100 * (r.total - r.faltam.length) / r.total) : 0}%"></i></div>
      <button class="btn ${r.revelado ? "claro" : "amarelo"}" id="am-rev">${r.revelado ? "Esconder de novo" : "🎉 Revelar os amigos de oração"}</button>
      <p style="font-size:12.5px;margin-top:8px">${r.revelado ? "Revelado: cada pessoa já vê quem orou por ela." : "Na terça à noite, toque para revelar. Todos recebem um aviso."}</p></div>
    <div class="bloco"><h4>${r.faltam.length ? `Ainda não abriram · ${r.faltam.length}` : "Todo mundo já abriu"}</h4>${r.faltam.length ? `<div class="am-falta">${r.faltam.map(f => `<span>${esc(f.nome)}</span>`).join("")}</div>
      <button class="btn amarelo" id="am-lemb">Lembrar quem ainda não abriu</button>` : "<p>Todos os acampantes já sabem por quem orar.</p>"}</div>
    <h2>Quem ora por quem</h2>${r.pares.length ? `<div class="lista">${r.pares.map(p => `<div class="item"><div class="meio"><div class="t1">${esc(p.orante)} <span style="color:var(--cinza);font-weight:600">ora por</span> ${esc(p.alvo)}</div>
      <div class="t2">${esc(p.orante_grupo || "")} → ${esc(p.alvo_grupo || "")} · ${p.msgs} mensagem(ns)</div></div></div>`).join("")}</div>` : `<div class="vazio">Ninguém sorteou ainda.</div>`}`;
  if ($("#am-lemb")) $("#am-lemb").onclick = async e => { const b = e.currentTarget; b.disabled = true; try { const x = await rpc("ger_amigos_lembrar", { p_token: sessao.token }); toast(`Aviso enviado para ${x.avisados} ${x.avisados === 1 ? "pessoa" : "pessoas"}`); b.textContent = "Aviso enviado"; } catch (er) { b.disabled = false; toast(er.message); } };
  $("#am-rev").onclick = () => { const vai = !r.revelado;
    abrirModal(`<h3>${vai ? "Revelar agora?" : "Esconder de novo?"}</h3><p>${vai ? "Cada acampante vai ver quem orou por ele e recebe uma notificação." : "Os nomes voltam a ficar em segredo."}</p>
      <button class="btn amarelo" id="am-rv-ok">${vai ? "Sim, revelar!" : "Esconder"}</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#am-rv-ok").onclick = async () => { try { await rpc("ger_revelar_amigos", { p_token: sessao.token, p_valor: vai }); fecharModal(); toast(vai ? "Amigos de oração revelados 🎉" : "Escondido"); gAmigos(el); } catch (e) { toast(e.message); } }; };
};

/* ================= RECONECLICADO — concurso da foto mais criativa ================= */
const CW9 = 1920, CH9 = 1080;
let _logoRec = null;
function logoRec(){
  if (_logoRec) return _logoRec;
  _logoRec = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "img/reconectados.png"; });
  return _logoRec;
}
function espacado(x, txt, ref, y, esp, alinhar = "center"){
  const larg = [...txt].reduce((s, ch) => s + x.measureText(ch).width + esp, -esp);
  let px = alinhar === "center" ? ref - larg / 2 : alinhar === "right" ? ref - larg : ref; x.textAlign = "left";
  [...txt].forEach(ch => { x.fillText(ch, px, y); px += x.measureText(ch).width + esp; });
}
/* Moldura paisagem 16:9: só uma faixa em cima e outra embaixo — o meio é a foto inteira */
function molduraRec(x, logo){
  const M = 64;
  // faixa de cima
  let g = x.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, "rgba(28,15,10,.9)"); g.addColorStop(.6, "rgba(28,15,10,.55)"); g.addColorStop(1, "rgba(28,15,10,0)");
  x.fillStyle = g; x.fillRect(0, 0, CW9, 300);
  if (logo) { const lw = 360, lh = lw * logo.height / logo.width; x.drawImage(logo, M, 34, lw, lh); }
  x.textBaseline = "alphabetic";
  x.fillStyle = "#F3E9DC"; x.font = "800 30px 'Marva', Montserrat"; espacado(x, "RETIRO ESPIRITUAL 2027", CW9 - M, 92, 7, "right");
  x.fillStyle = COR.most; x.font = "700 24px 'Marva', Montserrat"; espacado(x, "5 A 10 DE FEVEREIRO", CW9 - M, 134, 4, "right");
  // faixa de baixo
  g = x.createLinearGradient(0, CH9 - 330, 0, CH9);
  g.addColorStop(0, "rgba(28,15,10,0)"); g.addColorStop(.45, "rgba(28,15,10,.62)"); g.addColorStop(1, "rgba(28,15,10,.94)");
  x.fillStyle = g; x.fillRect(0, CH9 - 330, CW9, 330);
  x.textAlign = "left";
  x.fillStyle = "#fff"; x.font = "700 50px Caveat"; x.fillText("a foto mais criativa do retiro", M, CH9 - 150);
  x.fillStyle = COR.most; x.font = "900 88px 'Marva', Montserrat";
  x.save(); x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 14; x.fillText("#RECONECLICADO", M - 4, CH9 - 62); x.restore();
  x.fillStyle = "#F3E9DC"; x.font = "700 24px 'Marva', Montserrat"; espacado(x, "MINISTÉRIO JOVEM ÁGAPE", CW9 - M, CH9 - 70, 4, "right");
  x.fillStyle = COR.most; x.fillRect(CW9 - M - 120, CH9 - 112, 120, 5);
  x.textAlign = "center";
}
function desenharRec(cv, img, st, logo){
  const x = cv.getContext("2d");
  x.fillStyle = "#1C0F0A"; x.fillRect(0, 0, CW9, CH9);
  if (img) {
    const s = Math.max(CW9 / img.width, CH9 / img.height) * st.zoom, w = img.width * s, h = img.height * s;
    const mx = (w - CW9) / 2, my = (h - CH9) / 2;
    st.dx = Math.max(-mx, Math.min(mx, st.dx)); st.dy = Math.max(-my, Math.min(my, st.dy));
    x.drawImage(img, (CW9 - w) / 2 + st.dx, (CH9 - h) / 2 + st.dy, w, h);
  }
  molduraRec(x, logo);
}
window._recTeste = { desenharRec, logoRec, fontesProntas: () => fontesProntas() };

function editorRec(file, aoEnviar){
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = async () => {
    await fontesProntas(); const logo = await logoRec();
    const st = { zoom: 1, dx: 0, dy: 0 };
    abrirModal(`<h3 style="margin-bottom:6px">📸 Sua foto no Reconeclicado</h3>
      <p style="font-size:13px;margin:0 0 10px">Arraste para ajustar. A foto sai sempre deitada (paisagem 16:9).</p>
      <div class="rc-tela"><canvas id="rc-cv" width="${CW9}" height="${CH9}"></canvas></div>
      <label style="margin-top:10px">Zoom</label><input type="range" id="rc-zoom" min="1" max="3" step="0.01" value="1" style="width:100%">
      <label>Título da foto (opcional)</label><input id="rc-leg" maxlength="120" placeholder="ex.: o pulo da equipe Café">
      <button class="btn amarelo" id="rc-env">Enviar para o concurso</button>
      <button class="btn claro" id="rc-salvar">Salvar no celular</button>
      <button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    const cv = $("#rc-cv"), draw = () => desenharRec(cv, img, st, logo); draw();
    $("#rc-zoom").oninput = e => { st.zoom = +e.target.value; draw(); };
    let ini = null, pinça = null; const toques = new Map();
    const escala = () => CW9 / cv.getBoundingClientRect().width;
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); toques.set(e.pointerId, [e.clientX, e.clientY]); ini = { x: e.clientX, y: e.clientY, dx: st.dx, dy: st.dy };
      if (toques.size === 2) { const [a, b] = [...toques.values()]; pinça = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: st.zoom }; } };
    cv.onpointermove = e => { if (!toques.has(e.pointerId)) return; toques.set(e.pointerId, [e.clientX, e.clientY]);
      if (toques.size === 2 && pinça) { const [a, b] = [...toques.values()]; st.zoom = Math.max(1, Math.min(3, pinça.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinça.d)); $("#rc-zoom").value = st.zoom; }
      else if (ini) { const k = escala(); st.dx = ini.dx + (e.clientX - ini.x) * k; st.dy = ini.dy + (e.clientY - ini.y) * k; }
      draw(); };
    cv.onpointerup = cv.onpointercancel = e => { toques.delete(e.pointerId); pinça = null; if (!toques.size) ini = null; else { const [p] = [...toques.values()]; ini = { x: p[0], y: p[1], dx: st.dx, dy: st.dy }; } };
    $("#rc-salvar").onclick = async () => { try { draw(); await compartilharImagem(cv.toDataURL("image/jpeg", 0.92), `reconeclicado-${Date.now()}.jpg`); } catch (e) { toast(e.message || "Não deu para salvar."); } };
    $("#rc-env").onclick = async () => {
      const bt = $("#rc-env"); bt.disabled = true; bt.textContent = "Enviando… 0%";
      try {
        draw();
        const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", 0.9));
        const arq = new File([blob], "reconeclicado.jpg", { type: "image/jpeg" });
        const r = await fnMemorias({ acao: "concurso_enviar" });
        await subirArquivo(r.url, arq, p => bt.textContent = `Enviando… ${Math.round(p * 100)}%`);
        if (window.__memoriasDemo) window.__concursoUltima = cv.toDataURL("image/jpeg", 0.8);
        await fnMemorias({ acao: "concurso_confirmar", caminho: r.caminho, legenda: $("#rc-leg").value });
        URL.revokeObjectURL(url); fecharModal(); toast("Foto inscrita no Reconeclicado! 🏆"); aoEnviar && aoEnviar();
      } catch (e) { bt.disabled = false; bt.textContent = "Enviar para o concurso"; toast(e.message); }
    };
  };
  img.onerror = () => toast("Não consegui abrir essa imagem. Tente outra.");
  img.src = url;
}

const FASE_REC = {
  fechado: ["Em breve", "O concurso abre durante o retiro. Fica de olho! 👀"],
  envio: ["Inscrições abertas", "Mande a sua foto mais criativa. Uma por pessoa — dá para trocar até a votação começar."],
  votacao: ["Votação aberta", "Escolha as fotos mais criativas. Você tem 3 votos e as fotos aparecem sem o nome do autor."],
  resultado: ["Resultado", "Estas foram as fotos mais criativas do retiro! 🏆"]
};
window.reconeclicado = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  const topo = `<div class="rd-topo rc-topo"><h3>📸 Reconeclicado</h3><p>O concurso da foto mais criativa do ${REC()} 2027. Sua foto ganha a moldura oficial do retiro, no formato paisagem 16:9.</p></div>`;
  el.innerHTML = topo + `<div id="rc-c"><div class="vazio">Carregando…</div></div>`;
  let p = null;
  const escolher = () => { const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.onchange = () => i.files[0] && editorRec(i.files[0], carregar); i.click(); };
  const ver = f => {
    abrirModal(`<img src="${f.url}" style="width:100%;border-radius:14px;display:block">
      ${f.legenda ? `<p style="margin-top:10px;font-weight:700">“${esc(f.legenda)}”</p>` : ""}
      ${f.nome ? `<p style="margin-top:4px">por <b>${esc(f.nome)}</b>${f.grupo ? " · " + esc(f.grupo) : ""}${f.votos != null ? ` · ${f.votos} voto(s)` : ""}</p>` : ""}
      ${p.fase === "votacao" && !f.minha ? `<button class="btn ${f.votei ? "claro" : "amarelo"}" id="rc-v1">${f.votei ? "Tirar meu voto" : "❤️ Votar nesta foto"}</button>` : ""}
      <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
    if ($("#rc-v1")) $("#rc-v1").onclick = () => { fecharModal(); votar(f.id); };
  };
  const votar = async id => { try { p = await fnMemorias({ acao: "concurso_votar", id }); desenhar(); } catch (e) { toast(e.message); } };
  const desenhar = () => {
    const [tit, txt] = FASE_REC[p.fase] || FASE_REC.fechado;
    let h = `<div class="bloco"><span class="etq am">${tit}</span><p style="margin-top:8px">${txt}</p>
      ${p.fase !== "fechado" ? `<p style="font-size:13px;color:var(--cinza);margin-top:4px">${p.total} foto(s) inscrita(s)</p>` : ""}</div>`;
    if (p.fase === "envio") {
      h += p.minha ? `<h2>Minha foto inscrita</h2><div class="bloco rc-minha">${p.minha.removida ? `<p style="color:var(--vermelho,#C8402E)">Sua foto foi retirada pela organização. Envie outra.</p>` : ""}
          <img src="${p.minha.url}" alt="" data-minha>${p.minha.legenda ? `<p style="margin-top:8px;font-weight:700">“${esc(p.minha.legenda)}”</p>` : ""}
          <button class="btn claro" id="rc-trocar">Trocar minha foto</button></div>`
        : `<button class="btn amarelo" id="rc-part" style="margin-top:12px">📸 Participar com uma foto</button>`;
      h += `<div class="bloco"><h4>Como funciona</h4><ul class="rc-regras"><li>Uma foto por pessoa, sempre deitada (paisagem 16:9).</li><li>A moldura do retiro entra automaticamente em cima e embaixo.</li><li>Na votação, ninguém vê de quem é cada foto.</li><li>Cada um tem 3 votos e não vale votar na própria.</li></ul></div>`;
    }
    if (p.fase === "votacao") {
      h += `<p class="rc-votos">Você usou <b>${p.votos_usados} de 3</b> votos</p>` + (p.fotos.length ? `<div class="rc-grade">${p.fotos.map(f => `<div class="rc-item ${f.votei ? "votei" : ""}" data-f="${f.id}">
          <img src="${f.url}" loading="lazy" alt="">${f.minha ? `<span class="rc-sua">sua foto</span>` : `<button class="rc-cor" data-v="${f.id}" aria-label="Votar">${f.votei ? "❤️" : "🤍"}</button>`}</div>`).join("")}</div>` : `<div class="vazio">Nenhuma foto inscrita.</div>`);
    }
    if (p.fase === "resultado") {
      const med = ["🥇", "🥈", "🥉"];
      h += p.fotos.length ? `<div class="rc-podio">${p.fotos.slice(0, 3).map((f, i) => `<div class="rc-item rc-p${i}" data-f="${f.id}"><img src="${f.url}" alt=""><div class="rc-lug"><b>${med[i]} ${esc(f.nome.split(" ")[0])}</b><small>${f.votos} voto(s)</small></div></div>`).join("")}</div>`
        + (p.fotos.length > 3 ? `<h2>Todas as fotos</h2><div class="rc-grade">${p.fotos.slice(3).map(f => `<div class="rc-item" data-f="${f.id}"><img src="${f.url}" loading="lazy" alt=""><span class="rc-sua">${f.votos} ❤️</span></div>`).join("")}</div>` : "")
        : `<div class="vazio">Nenhuma foto participou.</div>`;
    }
    $("#rc-c").innerHTML = h;
    if ($("#rc-part")) $("#rc-part").onclick = escolher;
    if ($("#rc-trocar")) $("#rc-trocar").onclick = escolher;
    const mi = $("#rc-c [data-minha]"); if (mi) mi.onclick = () => ver(Object.assign({ minha: true }, p.minha));
    $$("#rc-c [data-v]").forEach(b => b.onclick = ev => { ev.stopPropagation(); votar(+b.dataset.v); });
    $$("#rc-c [data-f]").forEach(d => d.onclick = () => ver(p.fotos.find(f => String(f.id) === d.dataset.f)));
  };
  const carregar = async () => { try { p = await fnMemorias({ acao: "concurso" }); desenhar(); } catch (e) { $("#rc-c").innerHTML = `<div class="vazio">${esc(e.message)}</div>`; } };
  carregar();
};

window.gConcurso = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  const FASES = [["fechado", "Fechado"], ["envio", "Envio"], ["votacao", "Votação"], ["resultado", "Resultado"]];
  let p = null;
  const desenhar = () => {
    const ativas = p.fotos.filter(f => !f.removida);
    el.innerHTML = `<div class="rd-topo rc-topo"><h3>📸 Reconeclicado</h3><p>Concurso da foto mais criativa. Você controla as fases; cada mudança avisa todo mundo no celular.</p></div>
      <div class="bloco"><h4>Fase do concurso</h4><div class="seg" id="gc-seg">${FASES.map(([k, t]) => `<button type="button" data-k="${k}" class="${k === p.fase ? "on" : ""}">${t}</button>`).join("")}</div>
        <p style="font-size:13px;margin-top:10px">${ativas.length} foto(s) inscrita(s) · ${p.votantes} pessoa(s) já votaram</p></div>
      <h2>${p.fase === "resultado" ? "Ranking" : "Fotos inscritas"} <small style="font-weight:600;text-transform:none;letter-spacing:0">(com nome e votos — só você vê)</small></h2>
      ${p.fotos.length ? `<div class="rc-grade">${p.fotos.map((f, i) => `<div class="rc-item ${f.removida ? "rc-fora" : ""}" data-f="${f.id}"><img src="${f.url}" loading="lazy" alt="">
          <span class="rc-sua">${f.removida ? "retirada" : `${!f.removida && i < 3 && f.votos ? ["🥇", "🥈", "🥉"][i] + " " : ""}${f.votos} ❤️`}</span><div class="rc-nome">${esc(f.nome)}</div></div>`).join("")}</div>`
        : `<div class="vazio">Nenhuma foto inscrita ainda.</div>`}`;
    $$("#gc-seg button").forEach(b => b.onclick = () => mudar(b.dataset.k));
    [...el.querySelectorAll(".rc-grade [data-f]")].forEach(d => d.onclick = () => ver(p.fotos.find(f => String(f.id) === d.dataset.f)));
  };
  const AVISO = { fechado: "O concurso fica fechado (ninguém envia nem vota).", envio: "Abre as inscrições e avisa todos no celular.", votacao: "Fecha as inscrições, abre a votação e avisa todos.", resultado: "Encerra a votação e mostra o resultado com os nomes para todos." };
  const mudar = k => { if (k === p.fase) return;
    abrirModal(`<h3>Mudar para “${FASES.find(f => f[0] === k)[1]}”?</h3><p>${AVISO[k]}</p><button class="btn amarelo" id="gc-ok">Confirmar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#gc-ok").onclick = async () => { try { await rpc("ger_concurso_fase", { p_token: sessao.token, p_fase: k }); fecharModal(); toast("Fase alterada"); carregar(); } catch (e) { toast(e.message); } }; };
  const ver = f => {
    abrirModal(`<img src="${f.url}" style="width:100%;border-radius:14px;display:block">
      <p style="margin-top:10px"><b>${esc(f.nome)}</b>${f.grupo ? " · " + esc(f.grupo) : ""} · ${f.votos} voto(s)${f.legenda ? `<br>“${esc(f.legenda)}”` : ""}</p>
      <a class="btn amarelo" href="${f.url}" download target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none">Baixar foto</a>
      <button class="btn claro" id="gc-rem">${f.removida ? "Devolver ao concurso" : "Retirar do concurso"}</button>
      <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
    $("#gc-rem").onclick = async () => { try { await rpc("ger_concurso_remover", { p_token: sessao.token, p_id: f.id, p_removida: !f.removida }); fecharModal(); carregar(); } catch (e) { toast(e.message); } };
  };
  const carregar = async () => { try { p = await fnMemorias({ acao: "ger_concurso" }); desenhar(); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; } };
  el.innerHTML = `<div class="vazio">Carregando…</div>`; carregar();
};

/* ================= JOGOS 1x1 E EM GRUPO: FORCA E MEMÓRIA ================= */
const q1 = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
const NOME_JOGO = { forca: "Forca", memoria: "Jogo da memória" };
const MAX_JOG = { forca: 6, memoria: 4 };
let _salaTimer = null;
const pararSala = () => { if (_salaTimer) { clearInterval(_salaTimer); _salaTimer = null; } };
function forcaSVG(erros){
  const p = [
    '<path d="M10 116h60"/>', '<path d="M24 116V8h46"/>', '<path d="M70 8v14"/>',
    '<circle cx="70" cy="32" r="10"/>', '<path d="M70 42v30"/>', '<path d="M70 50l-14 12M70 50l14 12"/>', '<path d="M70 72l-12 20M70 72l12 20"/>'];
  return `<svg viewBox="0 0 100 124" class="fc-svg" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    ${p.map((d, i) => `<g stroke="${i < erros ? (i >= 3 ? "#D9512F" : "currentColor") : "rgba(150,125,105,.28)"}">${d}</g>`).join("")}</svg>`;
}
const TXT_JOGO = { forca: ["🪢", "Adivinhem a palavra letra por letra, cada um na sua vez, antes de o boneco ficar completo."], memoria: ["🃏", "Ache os pares dos temas JA, de 2010 até hoje. Quem acerta joga de novo!"] };
window.jogosSala = async function(alvo, salaId, jogo = "forca"){
  const el = typeof alvo === "string" ? $(alvo) : alvo; if (!el) return;
  pararSala();
  if (salaId) return abrirSala(el, salaId);
  el.innerHTML = `<div class="vazio">Carregando…</div>`;
  let l; try { l = await rpc("jogos_lobby", { p_token: sessao.token, p_jogo: jogo }); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  const item = (s, minha) => `<button class="jg-sala" data-sala="${s.id}" data-cod="${s.codigo}" data-minha="${minha ? 1 : ""}">
      <span class="jg-ic">${s.jogo === "forca" ? "🪢" : "🃏"}</span><span class="jg-tx"><b>${NOME_JOGO[s.jogo]}${s.nivel ? " · " + window._nivUI.nivX1(s.nivel).nome.toLowerCase() : ""}</b><small>${minha ? (s.status === "jogando" ? "em andamento" : s.status === "fim" ? "terminou · revanche?" : "esperando jogadores") : "criada por " + esc((s.criador || "").split(" ")[0])} · ${s.n}/${MAX_JOG[s.jogo]} jogadores</small></span>
      <span class="jg-cod">${s.codigo}</span></button>`;
  el.innerHTML = `<div class="rd-topo jg-topo"><h3>${TXT_JOGO[jogo][0]} ${NOME_JOGO[jogo]}</h3><p>${TXT_JOGO[jogo][1]} ${l.pode_premio && l.premio ? `Quem vencer ganha prêmio do banco, conforme o nível (vale para ${l.limite} vitória${l.limite === 1 ? "" : "s"} por dia · hoje: ${Math.min(l.ganhos_hoje, l.limite)}/${l.limite}).` : "Vale a honra (e a resenha)! 😄"}</p></div>
    ${l.ligados ? `<div class="bloco gx-x1cfg jg-nv"><h4>Nível do jogo</h4><div id="jg-nvc"></div></div><button class="btn amarelo jg-criar1" data-jogo="${jogo}">Criar sala <small>2 a ${MAX_JOG[jogo]} jogadores</small></button>
    <div class="bloco"><label>Entrar com o código da sala</label><div class="linha2"><input id="jg-cod" inputmode="numeric" maxlength="4" placeholder="ex.: 4821"><button class="btn amarelo" id="jg-entrar" style="margin:0">Entrar</button></div></div>`
    : `<div class="bloco"><p>Este jogo está pausado pela organização agora. 🙏</p></div>`}
    ${(l.minhas = l.minhas.filter(s => s.jogo === jogo)).length ? `<h2>Minhas salas</h2>${l.minhas.map(s => item(s, true)).join("")}` : ""}
    <h2>Salas esperando jogadores</h2>${(l.abertas = l.abertas.filter(s => s.jogo === jogo)).length ? l.abertas.map(s => item(s, false)).join("") : `<div class="vazio">Nenhuma sala aberta. Crie uma e chame a galera!</div>`}`;
  const N = window._nivUI, TXN = { forca: ["palavras curtas, dica boa e 8 erros", "nomes maiores, dica curta e 7 erros", "palavras raras, dica vaga e só 6 erros"], memoria: ["16 cartas", "24 cartas", "34 cartas, com todos os temas"] }; window._jgNivel = window._jgNivel || "medio";
  const pinta = () => { const c = q1("#jg-nvc", el); if (!c) return; const k = window._jgNivel; c.innerHTML = N.pickNivel(k, l.pode_premio ? l.premio : 0) + `<p class="gx-miud nx-tx">${N.nivX1(k).nome}: ${TXN[jogo][N.nivX1(k).n - 1]}.</p>`; qa("[data-niv]", c).forEach(b => b.onclick = () => { window._jgNivel = b.dataset.niv; pinta(); }); }; pinta();
  qa(".jg-criar1", el).forEach(b => b.onclick = async () => { b.disabled = true; try { const s = await rpc("sala_criar", { p_token: sessao.token, p_jogo: b.dataset.jogo, p_nivel: window._jgNivel }); abrirSala(el, s.id, s); } catch (e) { b.disabled = false; toast(e.message); } });
  const entrar = async cod => { try { const s = await rpc("sala_entrar", { p_token: sessao.token, p_codigo: cod }); abrirSala(el, s.id, s); } catch (e) { toast(e.message); } };
  if (q1("#jg-entrar", el)) q1("#jg-entrar", el).onclick = () => entrar(q1("#jg-cod", el).value);
  qa(".jg-sala", el).forEach(b => b.onclick = () => b.dataset.minha ? abrirSala(el, Number(b.dataset.sala)) : entrar(b.dataset.cod));
};
async function abrirSala(el, id, inicial){
  pararSala();
  let s = inicial || null, ocupado = false, ultimoMsg = null;
  const atualizar = async () => {
    if (!document.body.contains(el) || !el.querySelector("[data-salaview]") && s) { pararSala(); return; }
    if (el.offsetParent === null) return;
    if (ocupado) return;
    try { s = await rpc("sala_estado", { p_token: sessao.token, p_sala: id }); desenhar(); } catch (e) { pararSala(); toast(e.message); window.jogosSala(el, null, s ? s.jogo : "forca"); }
  };
  const jogar = async v => { if (ocupado) return; ocupado = true;
    try { s = await rpc("sala_jogar", { p_token: sessao.token, p_sala: id, p_valor: String(v) }); desenhar(); } catch (e) { toast(e.message); }
    ocupado = false; };
  const desenhar = () => {
    const eu = s.jogadores.find(j => j.eu), max = MAX_JOG[s.jogo];
    const ativos = s.jogadores.filter(j => j.ativo);
    const jog = ativos.map(j => `<div class="jg-p ${j.vez ? "vez" : ""} ${j.venceu ? "venceu" : ""}"><b>${j.venceu ? "🏆 " : ""}${esc(j.nome.split(" ")[0])}${j.eu ? " (você)" : ""}</b><span>${s.status === "esperando" ? (j.vitorias ? j.vitorias + " vitória(s)" : "pronto") : j.pontos + " pt"}</span></div>`).join("");
    let corpo = "";
    if (s.status === "esperando") {
      corpo = `<div class="bloco jg-espera"><p>Passe o código para quem vai jogar com você:</p><div class="jg-codigo">${s.codigo}</div>
        <p style="font-size:13px;color:var(--cinza)">${ativos.length}/${max} jogadores na sala</p>
        ${s.sou_criador ? `<button class="btn amarelo" id="sl-comecar" ${ativos.length < 2 ? "disabled" : ""}>${ativos.length < 2 ? "Esperando mais alguém…" : "Começar o jogo!"}</button>` : `<p><b>Esperando ${esc((ativos[0] || {}).nome || "o criador")} começar…</b></p>`}</div>`;
    } else {
      const vezTxt = s.status === "fim" ? "" : s.minha_vez ? `<div class="jg-vez eu">Sua vez! <small>${s.vez_seg}s</small></div>` : `<div class="jg-vez">Vez de <b>${esc((s.vez || "").split(" ")[0])}</b> <small>${s.vez_seg}s</small></div>`;
      if (s.jogo === "memoria") {
        const cols = s.cartas.length > 24 ? 5 : 4;
        corpo = vezTxt + `<div class="mm-grade ${cols === 5 ? "mm-34" : ""}" style="grid-template-columns:repeat(${cols},1fr)">${s.cartas.map((c, i) => `<button class="mm-c ${c.s ? "aberta" : ""} ${c.dono ? (c.dono === s.eu ? "minha" : "achada") : ""}" data-i="${i}" aria-label="${c.s ? nomeTema(c.s) : "Carta " + (i + 1)}" ${!c.s && s.minha_vez && s.status === "jogando" ? "" : "disabled"}>${c.s ? cartaTema(c.s) : `<img src="img/setas.png" alt="">`}</button>`).join("")}</div>`;
      } else {
        const usadas = new Set(s.letras || []);
        corpo = vezTxt + `<div class="bloco fc-caixa">${forcaSVG(Math.min(7, Math.ceil(s.erros * 7 / s.max)))}<div class="fc-dir"><span class="etq am">${esc(s.dica || "")}</span>
            <div class="fc-pal">${[...(s.palavra || s.mascara)].map(ch => ch === " " ? `<i class="esp"></i>` : `<i>${ch === "_" ? "" : ch}</i>`).join("")}</div>
            <small>Erros: ${s.erros}/${s.max}</small></div></div>
          ${s.status === "jogando" ? `<div class="fc-teclas">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => `<button data-l="${l}" ${usadas.has(l) || !s.minha_vez ? "disabled" : ""} class="${usadas.has(l) ? "usada" : ""}">${l}</button>`).join("")}</div>
          ${s.minha_vez ? `<div class="linha2" style="margin-top:8px"><input id="fc-chute" placeholder="Já sabe? Chute a palavra"><button class="btn claro" id="fc-chutar" style="margin:0">Chutar</button></div><p style="font-size:12px;color:var(--cinza);margin-top:4px">Chute certo vale +3 e mais 1 por letra que faltava. Chute errado conta como erro.</p>` : ""}` : ""}`;
      }
      if (s.status === "fim") {
        const v = ativos.filter(j => j.venceu);
        corpo += `<div class="bloco jg-fim">${v.length ? `<b>🏆 ${v.map(j => esc(j.nome.split(" ")[0])).join(" e ")} ${v.length > 1 ? "empataram" : "venceu"}!</b>` : `<b>${s.jogo === "forca" ? "A forca venceu dessa vez! 😅" : "Fim de jogo!"}</b>`}
          ${s.palavra ? `<p>A palavra era <b>${esc(s.palavra)}</b>.</p>` : ""}
          <button class="btn amarelo" id="sl-revanche">Jogar de novo com a mesma galera</button></div>`;
      }
    }
    el.innerHTML = `<div data-salaview><div class="jg-cab"><button class="voltar" id="sl-voltar" style="margin:0"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span>Salas</span></button>
        <span class="jg-nome">${s.jogo === "forca" ? "🪢" : "🃏"} ${NOME_JOGO[s.jogo]}${s.nivel ? " " + window._nivUI.nivX1(s.nivel).nome.toLowerCase() : ""} · <b>${s.codigo}</b></span></div>
      <div class="jg-ps">${jog}</div>${s.msg && s.status !== "esperando" ? `<p class="jg-msg">${esc(s.msg)}</p>` : ""}${corpo}
      <button class="btn claro" id="sl-sair" style="margin-top:14px">Sair da sala</button></div>`;
    if (s.msg !== ultimoMsg && s.status === "jogando" && s.minha_vez && ultimoMsg !== null) { try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} }
    ultimoMsg = s.msg;
    q1("#sl-voltar", el).onclick = () => { pararSala(); window.jogosSala(el, null, s.jogo); };
    q1("#sl-sair", el).onclick = async () => { pararSala(); try { await rpc("sala_sair", { p_token: sessao.token, p_sala: id }); } catch (e) {} window.jogosSala(el, null, s.jogo); };
    if (q1("#sl-comecar", el)) q1("#sl-comecar", el).onclick = async () => { try { s = await rpc("sala_comecar", { p_token: sessao.token, p_sala: id }); desenhar(); } catch (e) { toast(e.message); } };
    if (q1("#sl-revanche", el)) q1("#sl-revanche", el).onclick = async () => { try { s = await rpc("sala_comecar", { p_token: sessao.token, p_sala: id }); desenhar(); } catch (e) { toast(e.message); } };
    qa(".mm-c:not([disabled])", el).forEach(b => b.onclick = () => jogar(b.dataset.i));
    qa(".fc-teclas button:not([disabled])", el).forEach(b => b.onclick = () => jogar(b.dataset.l));
    if (q1("#fc-chutar", el)) q1("#fc-chutar", el).onclick = () => { const v = q1("#fc-chute", el).value.trim(); if (v.length < 2) return toast("Digite a palavra inteira."); jogar(v); };
  };
  if (s) desenhar(); else el.innerHTML = `<div data-salaview><div class="vazio">Entrando na sala…</div></div>`;
  await atualizar();
  _salaTimer = setInterval(atualizar, 1500);
}
window.gJogos = async function(alvo, jogo = "forca"){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  let g; try { g = await rpc("ger_jogos", { p_token: sessao.token, p_jogo: jogo }); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  el.innerHTML = `<div class="bloco"><h4>Como funciona</h4><p style="font-size:13.5px">${jogo === "forca" ? "Cada um, na sua vez, escolhe uma letra ou chuta a palavra. De 2 a 6 jogadores." : "Cartas com os temas JA de 2010 até hoje. Quem acha o par joga de novo. De 2 a 4 jogadores."} Quem vence ganha um prêmio fixo do banco, e ninguém aposta nada.</p></div>
    <div class="bloco"><label style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" style="width:22px;height:22px;flex:none;margin:0" id="gj-lig" ${g.ligados ? "checked" : ""}> <span>${NOME_JOGO[jogo]} liberad${jogo === "forca" ? "a" : "o"}</span></label>
      <div class="linha2" style="margin-top:10px"><div><label>Prêmio por vitória no médio (α$)</label><input id="gj-premio" type="number" min="0" max="100" value="${g.premio}"></div>
      <div><label>Vitórias premiadas por dia</label><input id="gj-lim" type="number" min="0" max="20" value="${g.limite}"></div></div>
      <p class="gx-miud">O fácil paga metade e o difícil paga o dobro.</p><button class="btn amarelo" id="gj-salvar">Salvar</button></div>
    <div class="bloco"><p><b>${g.partidas}</b> partida(s) jogadas · <b>${g.agora}</b> rolando agora</p></div>
    <h2>Quem mais venceu</h2>${g.top.length ? `<div class="lista">${g.top.map((t, i) => `<div class="item"><div style="width:30px;font-weight:900;text-align:center">${i + 1}º</div><div class="meio"><div class="t1">${esc(t.nome)}</div><div class="t2">${esc(t.grupo || "")}</div></div><div class="val">${t.v} 🏆</div></div>`).join("")}</div>` : `<div class="vazio">Ninguém jogou ainda.</div>`}`;
  q1("#gj-salvar", el).onclick = async () => { try { await rpc("ger_jogos_salvar", { p_token: sessao.token, p_jogo: jogo, p_ligados: q1("#gj-lig", el).checked, p_premio: Number(q1("#gj-premio", el).value), p_limite: Number(q1("#gj-lim", el).value) }); toast("Salvo!"); } catch (e) { toast(e.message); } };
};

const css3 = document.createElement("style");
css3.textContent = `
.rd-acoes.rd-4{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rd-item.rd-proxima{border:2px solid var(--mostarda);box-shadow:0 0 0 4px rgba(245,194,63,.2)}
.rd-st.vai_tocar{background:#2C4B73;color:#fff}.rd-st.proxima{background:var(--mostarda);color:#2F1D14}
.me-grade{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.me-item{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#222;cursor:pointer}
.me-item img,.me-item video{width:100%;height:100%;object-fit:cover;display:block}
.me-item small{position:absolute;left:0;right:0;bottom:0;padding:14px 6px 4px;font-size:10.5px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.7));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.me-play{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:28px;text-shadow:0 2px 8px rgba(0,0,0,.6)}
.me-up{display:grid;grid-template-columns:1fr auto;gap:4px 8px;font-size:13px;margin-top:10px;padding:10px;border-radius:12px;background:rgba(0,0,0,.04)}
.me-up small{color:var(--cinza)}.me-up.ok small{color:#2E7D4F;font-weight:800}.me-up.erro small{color:#B23A1E;font-weight:800}
.me-barra{grid-column:1/-1;height:6px;border-radius:4px;background:rgba(0,0,0,.08);overflow:hidden}.me-barra i{display:block;height:100%;width:0;background:var(--mostarda);transition:width .2s}
.am-chat{max-height:320px;overflow:auto;display:flex;flex-direction:column;gap:8px;margin-top:12px;padding:4px}
.am-msg{max-width:82%;align-self:flex-start;background:#EFE4D3;border-radius:16px 16px 16px 4px;padding:10px 12px;font-size:14.5px;line-height:1.35;white-space:pre-wrap;word-break:break-word}
.am-msg.eu{align-self:flex-end;background:var(--mostarda);color:#2F1D14;border-radius:16px 16px 4px 16px}
.am-msg small{display:block;font-size:10.5px;opacity:.6;margin-top:4px}
html.noite .am-msg{background:#3D3028;color:#F3E9DC}html.noite .am-msg.eu{background:var(--mostarda);color:#2F1D14}
.am-envio{display:flex;gap:8px;align-items:flex-end;margin-top:10px}.am-envio textarea{flex:1;margin:0}.am-envio .btn{width:auto;margin:0;padding:12px 16px}
.am-roleta{font-size:84px;line-height:1;animation:ao-pula .3s ease-in-out infinite}
.vd-lista{display:grid;gap:10px}
.vd-item{display:flex;gap:12px;align-items:center;border:1px solid var(--linha);background:var(--creme);border-radius:16px;padding:8px;text-align:left;cursor:pointer;position:relative;color:inherit;font:inherit}
.vd-item img,.vd-sem{width:120px;aspect-ratio:16/9;object-fit:cover;border-radius:10px;flex:none;background:#2F1D14;display:grid;place-items:center;font-size:28px}
.vd-play{position:absolute;left:8px;width:120px;aspect-ratio:16/9;display:grid;place-items:center;color:#fff;font-size:26px;text-shadow:0 2px 8px rgba(0,0,0,.6)}
.rc-topo{background:radial-gradient(circle at 85% 15%,rgba(245,194,63,.4),transparent 45%),linear-gradient(135deg,#2F1D14,#7A3B1E)}
.rc-tela{border-radius:12px;overflow:hidden;background:#000}
.rc-tela canvas{width:100%;aspect-ratio:16/9;touch-action:none;display:block}
.rc-grade{display:grid;grid-template-columns:1fr;gap:10px}
.rc-item{position:relative;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#222;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.rc-item img{width:100%;height:100%;object-fit:cover;display:block}
.rc-item.votei{outline:3px solid var(--mostarda);outline-offset:-3px}
.rc-item.rc-fora{opacity:.4}
.rc-cor{position:absolute;right:8px;top:8px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.92);font-size:22px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}
.rc-sua{position:absolute;right:8px;top:8px;background:rgba(0,0,0,.65);color:#fff;font-size:11.5px;font-weight:800;padding:4px 8px;border-radius:20px}
.rc-nome{position:absolute;left:8px;top:8px;background:rgba(0,0,0,.65);color:#fff;font-size:12px;font-weight:700;padding:4px 8px;border-radius:20px}
.rc-votos{margin:14px 2px 8px;font-size:14px}
.rc-minha img{width:100%;display:block;border-radius:12px;aspect-ratio:16/9;object-fit:cover;cursor:pointer}
.rc-regras{margin:8px 0 0 18px;padding:0;font-size:14px;line-height:1.55}
.rc-podio{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.rc-podio .rc-p0{grid-column:1/-1;outline:4px solid var(--mostarda);outline-offset:-4px}
.rc-lug{position:absolute;left:8px;top:8px;padding:5px 10px;border-radius:12px;color:#fff;background:rgba(0,0,0,.7)}
.rc-lug b{display:block;font-size:14px}.rc-lug small{font-size:11.5px;opacity:.9}
.dr-passos{margin:8px 0 12px 18px;padding:0;font-size:13.5px;line-height:1.5}.dr-passos li{margin-bottom:6px}
.jg-topo{background:radial-gradient(circle at 85% 15%,rgba(245,194,63,.35),transparent 45%),linear-gradient(135deg,#2C4B73,#3D2028)}
.jg-novo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
.jg-criar{border:0;border-radius:16px;padding:16px 10px;background:var(--cafe);color:#fff;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;box-shadow:var(--sombra)}
.jg-criar span{font-size:30px}.jg-criar b{font-size:15px;color:var(--mostarda)}.jg-criar small{font-size:12px;color:#E9DCCF}
.jg-sala{width:100%;display:flex;align-items:center;gap:10px;background:var(--creme);border:1px solid var(--linha);border-radius:14px;padding:10px 12px;margin-bottom:8px;text-align:left;cursor:pointer;color:var(--cafe)}
.jg-ic{font-size:26px}.jg-tx{flex:1}.jg-tx b{display:block;font-size:14.5px}.jg-tx small{font-size:12px;color:var(--cinza)}
.jg-cod{font-weight:900;letter-spacing:2px;background:var(--cafe);color:var(--mostarda);border-radius:10px;padding:6px 9px;font-size:14px}
.jg-cab{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0 10px}.jg-nome{font-size:13.5px}
.jg-ps{display:flex;flex-wrap:wrap;gap:6px}
.jg-p{flex:1 1 30%;min-width:90px;background:var(--creme);border:1.5px solid var(--linha);border-radius:12px;padding:7px 9px;display:flex;flex-direction:column}
.jg-p b{font-size:13px}.jg-p span{font-size:12px;color:var(--cinza)}
.jg-p.vez,.jg-p.venceu{color:#2F1D14}.jg-p.vez span,.jg-p.venceu span{color:#5E4A3C}.jg-p.vez{border-color:var(--mostarda);background:#FFF6DF;box-shadow:0 0 0 3px rgba(245,194,63,.3)}.jg-p.venceu{border-color:#3E7C4F;background:#EAF5EC}
.jg-msg{text-align:center;font-weight:700;font-size:13.5px;margin:10px 4px 4px;color:var(--marrom)}
.jg-vez{text-align:center;margin:8px 0;padding:8px;border-radius:12px;background:#EFE6DA;font-size:14px}
.jg-vez.eu{background:var(--mostarda);color:#2F1D14;font-weight:900;animation:jgpulsa 1.2s infinite}
.jg-vez small{opacity:.7;margin-left:4px}
@keyframes jgpulsa{50%{transform:scale(1.03)}}
.jg-espera{text-align:center}.jg-codigo{font-size:46px;font-weight:900;letter-spacing:10px;color:var(--cafe);margin:6px 0}
.jg-fim{text-align:center;margin-top:12px}.jg-fim b{font-size:17px}
.mm-grade{display:grid;gap:7px;margin-top:6px}
.mm-c{aspect-ratio:3/4;border:0;border-radius:12px;background:linear-gradient(135deg,#4A3024,#2F1D14);display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.18);transition:transform .25s}
.mm-c img{width:52%;opacity:.9}.mm-c:not([disabled]):active{transform:scale(.94)}
.mm-c.aberta{background:#FFFDF8;border:2px solid var(--linha);transform:rotateY(0)}.mm-c span{font-size:30px}
.mm-c.minha{background:#FFF6DF;border-color:var(--mostarda)}.mm-c.achada{background:#EEE6DA;opacity:.75}
.mm-c[disabled]{cursor:default}
.mm-c{padding:0;overflow:hidden;min-width:0}.mm-c.aberta{border-width:3px}.mm-c.minha{border-color:var(--mostarda)}.mm-c.achada{opacity:.6}
.mm-c .tj{width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:3px;padding:7px 4px 5px;background:var(--c);color:#fff;text-align:center;font-size:inherit}.tj i{font-size:25px;line-height:1;font-style:normal}.tj b{flex:1;display:grid;place-items:center;font:900 13.5px/1.08 Marva,Montserrat,sans-serif;overflow-wrap:break-word;max-width:100%}.tj b.p{font-size:11.5px}.mm-c .tj .tt{font-size:inherit;display:block}.tj em{font:900 1.15em Arial,sans-serif}.tj small{font-size:12px;font-weight:800;background:rgba(0,0,0,.28);border-radius:8px;padding:2px 7px;white-space:nowrap}.mm-c .tj-logo{width:94%;flex:1;min-height:0;object-fit:contain;opacity:1}
.mm-grade.mm-34{gap:5px}.mm-34 .mm-c{aspect-ratio:5/6;border-radius:9px}.mm-34 .mm-c.aberta{border-width:2px}.mm-34 .mm-c .tj{padding:4px 1px 3px;gap:1px}.mm-34 .tj i{font-size:18px}.mm-34 .tj b{font-size:11.5px;line-height:1.02}.mm-34 .tj b.p{font-size:10px}.mm-34 .tj small{font-size:10.5px;padding:1px 5px}
.jg-nivel{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.jg-nivel button{border:2px solid var(--linha);background:var(--creme);color:var(--cafe);border-radius:14px;padding:10px 8px;min-height:56px;cursor:pointer;font:inherit}.jg-nivel b,.jg-nivel small{display:block}.jg-nivel small{font-size:12px;opacity:.8}.jg-nivel .on{border-color:var(--mostarda);background:#FFF1C9;color:#2F1D14}
.jg-criar1{margin:12px 0!important}.jg-criar1 small{font-weight:600;font-size:13px;opacity:.8;margin-left:6px}
.fc-caixa{display:flex;gap:12px;align-items:center}.fc-svg{width:96px;flex:none}
.fc-dir{flex:1;min-width:0}.fc-dir small{font-size:12px;color:var(--cinza)}
.fc-pal{display:flex;flex-wrap:wrap;gap:4px;margin:10px 0 6px}
.fc-pal i{font-style:normal;width:22px;height:30px;border-bottom:3px solid var(--cafe);font-weight:900;font-size:19px;text-align:center;line-height:30px;color:var(--cafe)}
.fc-pal i.esp{border:0;width:10px}
.fc-teclas{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:10px}
.fc-teclas button{border:0;border-radius:9px;padding:10px 0;font-weight:900;font-size:15px;background:var(--cafe);color:#fff;cursor:pointer}
.fc-teclas button[disabled]{background:#E7DDD0;color:#A99786;cursor:default}.fc-teclas button.usada{text-decoration:line-through}
.md-hero{background:linear-gradient(150deg,#2F1D14,#5E3E2E);color:#fff;border-radius:20px;padding:20px 18px;margin-top:6px;box-shadow:var(--sombra)}
.md-hero h3{font-size:24px;margin:10px 0 2px;color:#fff}.md-ref{font-weight:800;color:var(--mostarda);font-size:13.5px}
.md-vers{font-style:italic;color:#F3E9DC;margin:10px 0 4px;border-left:3px solid var(--mostarda);padding-left:12px;font-size:15px}
.md-prog{font-weight:700;color:var(--cinza);text-transform:none;letter-spacing:0;font-size:13px;margin-left:6px}
.md-barra{height:7px;border-radius:7px;background:#EAE0D4;overflow:hidden;margin:-4px 2px 10px}.md-barra i{display:block;height:100%;background:var(--mostarda);border-radius:7px}
.md-lista{display:flex;flex-direction:column;gap:8px}
.md-item{display:flex;align-items:center;gap:12px;background:var(--creme);border:1px solid var(--linha);border-radius:14px;padding:11px 12px;text-align:left;color:var(--cafe);cursor:pointer;width:100%}
.md-item .md-n{width:34px;height:34px;border-radius:50%;background:var(--cafe);color:var(--mostarda);display:grid;place-items:center;font-weight:900;flex:none}
.md-item.lida .md-n{background:#3E7C4F;color:#fff}.md-item.trancada{opacity:.6;cursor:default}.md-item.trancada .md-n{background:rgba(140,123,107,.35)}
.md-tx{flex:1;min-width:0}.md-tx b{display:block;font-size:14.5px}.md-tx small{font-size:12.5px;color:var(--cinza)}.md-seta{font-size:24px;color:var(--cinza)}
.md-ler h3{font-size:24px;margin:10px 0 0}.md-ler p{font-size:15.5px;line-height:1.6}
.md-ler blockquote{margin:12px 0;padding:12px 14px;background:rgba(245,194,63,.14);color:inherit;border-left:4px solid var(--mostarda);border-radius:10px;font-style:italic;font-size:16px}
.md-ler blockquote small{display:block;font-style:normal;font-size:12px;color:var(--cinza);margin-top:6px}
.md-box{background:var(--creme);border:1px solid var(--linha);border-radius:14px;padding:12px 14px;margin-top:10px}.md-box p{margin:4px 0 0}.md-box.ora{background:#2F1D14;color:#fff;border:0}.md-box.ora b{color:var(--mostarda)}
.vd-prat{margin-bottom:14px}.vd-tit b{display:block;font-size:15px}.vd-tit small{font-size:12.5px;color:var(--cinza)}
.vd-fila{display:flex;gap:10px;overflow-x:auto;padding:8px 2px 6px;scroll-snap-type:x mandatory}
.vd-card{flex:0 0 62%;max-width:240px;scroll-snap-align:start;border:0;background:none;padding:0;text-align:left;color:var(--cafe);cursor:pointer}
.vd-card b{display:block;font-size:13.5px;margin-top:6px}.vd-card small{font-size:12px;color:var(--cinza)}
.vd-capa{position:relative;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:linear-gradient(135deg,#4A3024,#2F1D14);box-shadow:0 2px 8px rgba(0,0,0,.15)}
.vd-capa img{width:100%;height:100%;object-fit:cover}.vd-capa .vd-sem{width:100%;height:100%;display:grid;place-items:center;font-size:34px}
.vd-capa .vd-play{position:absolute;inset:auto auto 8px 8px;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.92);display:grid;place-items:center;font-size:14px}
.vd-breve{cursor:default;opacity:.75}.vd-tag{position:absolute;right:8px;top:8px;background:var(--mostarda);color:var(--cafe);font-size:11px;font-weight:900;padding:3px 8px;border-radius:20px}
.cd-topo{background:linear-gradient(135deg,#7A3B1E,#2F1D14);color:#fff;border-radius:18px;padding:16px;margin-top:4px}.cd-topo b{display:block;font-size:18px}.cd-topo small{color:#E9DCCF}
.cd-dias{display:flex;gap:6px;overflow-x:auto;padding:10px 0}.cd-dias .chip{flex:none}
.cd-ref{display:flex;gap:12px;background:var(--creme);border:1px solid var(--linha);border-radius:16px;padding:12px 14px;margin-bottom:8px}
.cd-ic{width:44px;height:44px;border-radius:14px;background:rgba(245,194,63,.18);display:grid;place-items:center;font-size:22px;flex:none}
.cd-cab{display:flex;justify-content:space-between;gap:8px;align-items:center}.cd-cab b{font-size:15.5px}.cd-cab span{font-size:12.5px;font-weight:800;color:inherit;background:rgba(245,194,63,.25);border-radius:20px;padding:3px 9px}
.cd-ref ul{margin:6px 0 0 16px;padding:0;font-size:14px;line-height:1.5}
.rd-rec .rd-txt.grande{font-size:17px;line-height:1.5;font-weight:600}
.rd-lido{opacity:.6}.rd-seq{margin:4px 0 12px}
#est-leitura{position:fixed;inset:0;z-index:3000;background:#160C08;color:#fff;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 14px) 20px calc(env(safe-area-inset-bottom) + 18px)}
.lt-top{display:flex;justify-content:space-between;align-items:center;color:var(--mostarda);font-weight:800;font-size:14px}
.lt-top button{background:rgba(255,255,255,.1);border:0;color:#fff;width:40px;height:40px;border-radius:50%;font-size:18px}
.lt-corpo{flex:1;display:flex;flex-direction:column;justify-content:center;overflow:auto}
.lt-de{font-size:20px;color:#E9DCCF;margin-bottom:16px}.lt-de b{color:var(--mostarda)}
.lt-txt{font-size:clamp(26px,7.5vw,44px);line-height:1.35;font-weight:800;white-space:pre-wrap}
.lt-acoes{display:grid;grid-template-columns:2fr 1fr;gap:10px}.lt-acoes .btn{margin:0}
.rt-card{background:linear-gradient(150deg,#2F1D14,#5E3E2E);color:#fff;border-radius:18px;padding:16px}
.rt-fala{font-size:17px;line-height:1.5;margin:12px 0 0;color:#F3E9DC}.rt-fala b{color:var(--mostarda)}
.rt-fala img.rec{height:.8em}
.vd-tx b{display:block;font-size:15px}.vd-tx small{color:var(--cinza)}
`;
document.head.appendChild(css3);
}
