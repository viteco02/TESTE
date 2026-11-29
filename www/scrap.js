/* =====================================================================
   Banco Ágape — MEU SCRAPBOOK DO RETIRO (molduras papercraft) e RÁDIO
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
`;
document.head.appendChild(css);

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
function textura(x, w, h, alfa = 1){ x.save(); x.globalAlpha = alfa; x.fillStyle = x.createPattern(ruido(), "repeat"); x.fillRect(0, 0, w, h); x.restore(); }
function fundoPapel(x, cor, seed = 1, fibras = true){
  x.fillStyle = cor; x.fillRect(0, 0, W, H); textura(x, W, H);
  if (fibras) { const r = rnd(seed); x.save(); x.strokeStyle = "rgba(80,50,30,.08)"; x.lineWidth = 1.5;
    for (let i = 0; i < 90; i++) { const px = r() * W, py = r() * H, a = r() * 6.28, l = 10 + r() * 30; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * .5 + 6, py + Math.sin(a) * l * .5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    x.restore(); }
  const g = x.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.8); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(60,30,10,.28)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
}
function sombra(x, blur = 22, dy = 12, a = .35){ x.shadowColor = `rgba(30,12,5,${a})`; x.shadowBlur = blur; x.shadowOffsetY = dy; x.shadowOffsetX = 0; }
function semSombra(x){ x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetY = 0; }
/** caminho de papel rasgado (retângulo com bordas irregulares) */
function rasgado(x, cx, cy, w, h, rot, seed, lados = "tblr", amp = 7){
  const r = rnd(seed); x.save(); x.translate(cx, cy); x.rotate(rot * RAD);
  const p = new Path2D(), passo = 14, hw = w / 2, hh = h / 2;
  const j = (on) => on ? (r() - 0.5) * amp * 2 : 0;
  p.moveTo(-hw, -hh);
  for (let t = -hw; t <= hw; t += passo) p.lineTo(t, -hh + j(lados.includes("t")));
  for (let t = -hh; t <= hh; t += passo) p.lineTo(hw + j(lados.includes("r")), t);
  for (let t = hw; t >= -hw; t -= passo) p.lineTo(t, hh + j(lados.includes("b")));
  for (let t = hh; t >= -hh; t -= passo) p.lineTo(-hw + j(lados.includes("l")), t);
  p.closePath(); x.restore();
  return { path: p, cx, cy, rot };
}
function pintarForma(x, f, cor, sombraOn = true, borda = null){
  x.save(); x.translate(f.cx, f.cy); x.rotate(f.rot * RAD);
  if (sombraOn) sombra(x); x.fillStyle = cor; x.fill(f.path); semSombra(x);
  x.clip(f.path); x.translate(-f.cx, -f.cy); x.rotate(0); textura(x, W, H, .9);
  x.restore();
  if (borda) { x.save(); x.translate(f.cx, f.cy); x.rotate(f.rot * RAD); x.strokeStyle = borda; x.lineWidth = 2; x.stroke(f.path); x.restore(); }
}
/** fita adesiva (washi) */
function fita(x, cx, cy, w, rot, cor = "rgba(245,194,63,.78)", estampa = "listras", seed = 3){
  const h = 54, r = rnd(seed);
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
  else if (estampa === "setas") { x.globalAlpha = .45; x.lineWidth = 2.4; x.strokeStyle = "#fff"; for (let i = -w / 2; i < w / 2; i += 44) { x.save(); x.translate(i, -h / 2 + 6); x.scale(1.7, 1.7); x.stroke(SETAS); x.restore(); } }
  x.globalAlpha = .25; textura(x, w, h);
  x.restore();
}
function escrever(x, txt, cx, cy, { tam = 70, fonte = "Marker", cor = COR.cafe, rot = 0, alinhar = "center", contorno = null, largura = 0, sombraOn = false } = {}){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD); x.textAlign = alinhar; x.textBaseline = "middle";
  x.font = `${fonte === "Caveat" ? "700 " : ""}${tam}px ${fonte === "Mont" ? "Montserrat" : fonte}, sans-serif`;
  if (fonte === "Mont") x.font = `900 ${tam}px Montserrat, sans-serif`;
  const linhas = String(txt).split("\n");
  linhas.forEach((l, i) => {
    const y = (i - (linhas.length - 1) / 2) * tam * 1.08;
    if (sombraOn) sombra(x, 10, 5, .3);
    if (contorno) { x.lineJoin = "round"; x.strokeStyle = contorno; x.lineWidth = tam * 0.16; x.strokeText(l, 0, y); }
    semSombra(x); x.fillStyle = cor; x.fillText(l, 0, y, largura || undefined);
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
  x.translate(-s * 0.36, -s * 0.36); x.scale(s * 0.03, s * 0.03); x.strokeStyle = COR.most; x.lineWidth = 2.6; x.lineCap = "round"; x.lineJoin = "round"; x.stroke(SETAS);
  x.restore();
}
function moeda(x, cx, cy, r, rot = 0){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD);
  const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, "#FFE08A"); g.addColorStop(1, "#D9901E");
  sombra(x, 8, 4, .3); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); semSombra(x);
  x.strokeStyle = "#A8650C"; x.lineWidth = r * 0.08; x.beginPath(); x.arc(0, 0, r * 0.8, 0, 6.28); x.stroke();
  x.fillStyle = "#94570A"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 ${r}px AlfaGrega, serif`; x.fillText("α", -r * 0.18, -r * 0.02);
  x.font = `900 ${r * 0.8}px Montserrat, sans-serif`; x.fillText("$", r * 0.32, r * 0.04);
  x.restore();
}
function carimbo(x, cx, cy, r, linhas, cor = COR.ver, rot = -12){
  x.save(); x.translate(cx, cy); x.rotate(rot * RAD); x.globalAlpha = .85;
  x.strokeStyle = cor; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.stroke();
  x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r - 10, 0, 6.28); x.stroke();
  x.fillStyle = cor; x.textAlign = "center"; x.textBaseline = "middle";
  linhas.forEach((l, i) => { x.font = `900 ${i === 1 ? r * 0.42 : r * 0.2}px Montserrat, sans-serif`; x.fillText(l, 0, (i - 1) * r * 0.42); });
  // texto em volta
  x.font = `800 ${r * 0.13}px Montserrat, sans-serif`; const t = "★ RETIRO ESPIRITUAL ★ RECONECTADOS ";
  for (let i = 0; i < t.length; i++) { x.save(); x.rotate(i / t.length * 6.28); x.fillText(t[i], 0, -r + r * 0.2 + 2); x.restore(); }
  x.globalCompositeOperation = "destination-out"; const rr = rnd(5);
  for (let i = 0; i < 160; i++) { x.beginPath(); x.arc((rr() - .5) * r * 2, (rr() - .5) * r * 2, rr() * 3, 0, 6.28); x.fill(); }
  x.restore();
}
function rabisco(x, pts, cor = COR.lar, larg = 7){
  x.save(); x.strokeStyle = cor; x.lineWidth = larg; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
  pts.forEach((p, i) => i ? x.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], (p[0] + pts[i - 1][0]) / 2, (p[1] + pts[i - 1][1]) / 2) : x.moveTo(p[0], p[1]));
  x.stroke(); x.restore();
}
function setaRabisco(x, x0, y0, x1, y1, cor = COR.cafe){
  const mx = (x0 + x1) / 2 + (y1 - y0) * 0.25, my = (y0 + y1) / 2 - (x1 - x0) * 0.25;
  x.save(); x.strokeStyle = cor; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx, my, x1, y1); x.stroke();
  const a = Math.atan2(y1 - my, x1 - mx); x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 - Math.cos(a - .5) * 30, y1 - Math.sin(a - .5) * 30);
  x.moveTo(x1, y1); x.lineTo(x1 - Math.cos(a + .5) * 30, y1 - Math.sin(a + .5) * 30); x.stroke(); x.restore();
}
function bandeirolas(x, y, cores, seed = 4){
  x.save(); x.strokeStyle = "#5B4636"; x.lineWidth = 3; x.beginPath(); x.moveTo(-20, y); x.quadraticCurveTo(W / 2, y + 90, W + 20, y); x.stroke();
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, px = -20 + t * (W + 40), py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + 90) + t * t * y;
    x.save(); x.translate(px, py); x.rotate((t - 0.5) * 0.35); sombra(x, 5, 3, .2);
    x.fillStyle = cores[i % cores.length]; x.beginPath(); x.moveTo(-38, 0); x.lineTo(38, 0); x.lineTo(0, 78); x.closePath(); x.fill(); semSombra(x);
    x.globalAlpha = .3; textura(x, 80, 80); x.restore();
  }
  x.restore();
}
function assinatura(x, cx, cy, rot = 0, cor = COR.cafe, tam = 46){
  const nome = (window.sessao && sessao.nome) ? sessao.nome.split(" ")[0] : "";
  const eq = window.minhaConta && minhaConta.grupo ? " · " + minhaConta.grupo : "";
  escrever(x, `${nome ? "— " + nome : ""}${eq}`, cx, cy, { tam, fonte: "Caveat", cor, rot });
}

/* ---------------- fotos (slots) ---------------- */
// cada slot: {cx, cy, w, h, rot, forma:'ret'|'arco'|'circ'|'cor'}
function caminhoSlot(s){
  const p = new Path2D(), hw = s.w / 2, hh = s.h / 2;
  if (s.forma === "circ") p.ellipse(0, 0, hw, hh, 0, 0, 6.28);
  else if (s.forma === "arco") { p.moveTo(-hw, hh); p.lineTo(-hw, -hh + hw); p.arc(0, -hh + hw, hw, Math.PI, 0); p.lineTo(hw, hh); p.closePath(); }
  else if (s.forma === "cor") { const sx = hw / 17, sy = hh / 16.5; for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.2832;
      const px = 16 * Math.pow(Math.sin(a), 3), py = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) - 1.5;
      i ? p.lineTo(px * sx, py * sy) : p.moveTo(px * sx, py * sy); } p.closePath(); }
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
    x.drawImage(im, -dw / 2 + ox, -dh / 2 + oy, dw, dh);
    // leve tom quente de filme
    x.globalCompositeOperation = "soft-light"; x.fillStyle = "rgba(255,190,120,.18)"; x.fillRect(-s.w, -s.h, s.w * 2, s.h * 2);
  } else {
    const g = x.createLinearGradient(-s.w / 2, -s.h / 2, s.w / 2, s.h / 2); g.addColorStop(0, "#E9D9C2"); g.addColorStop(1, "#CDB596");
    x.fillStyle = g; x.fillRect(-s.w, -s.h, s.w * 2, s.h * 2);
    x.strokeStyle = "rgba(90,60,40,.45)"; x.lineWidth = 4; x.setLineDash([16, 12]); x.stroke(p); x.setLineDash([]);
    x.fillStyle = "rgba(70,45,30,.75)"; x.textAlign = "center"; x.textBaseline = "middle";
    const t = Math.max(28, Math.min(54, s.w * 0.09));
    x.font = `900 ${t * 1.5}px Montserrat, sans-serif`; x.fillText("+", 0, -t * 0.9);
    x.font = `700 ${t}px Caveat, sans-serif`; x.fillText(i !== undefined && s.rotulo ? s.rotulo : "toque pra pôr a foto", 0, t * 0.5);
  }
  x.restore();
}
function moldura(x, s, cor = "#fff", borda = 22, base = 0, seed = 1){
  // papel branco em volta do slot (polaroid quando base > 0)
  x.save(); x.translate(s.cx, s.cy); x.rotate((s.rot || 0) * RAD);
  sombra(x, 26, 14, .38); x.fillStyle = cor;
  if (s.forma === "circ") { x.beginPath(); x.ellipse(0, 0, s.w / 2 + borda, s.h / 2 + borda, 0, 0, 6.28); x.fill(); }
  else { x.fillRect(-s.w / 2 - borda, -s.h / 2 - borda, s.w + borda * 2, s.h + borda * 2 + base); }
  semSombra(x); x.restore();
}

/* ---------------- as molduras ---------------- */
const nomeEq = () => (window.minhaConta && minhaConta.grupo) || "minha equipe";
const MOLDURAS = [
  { id: "favorito", nome: "Meu momento favorito", slots: [{ cx: 540, cy: 610, w: 800, h: 800, rot: -3 }],
    desenhar(x, f){ fundoPapel(x, "#E8D3B5", 11);
      const s = this.slots[0]; moldura(x, s, "#FFFDF8", 34, 150); desenharFoto(x, s, f[0], 0);
      x.save(); x.translate(s.cx, s.cy); x.rotate(s.rot * RAD); escrever(x, "meu momento favorito", 0, s.h / 2 + 108, { tam: 66, fonte: "Marker", cor: COR.cafe, largura: 780 }); x.restore();
      fita(x, 540, 175, 300, 4, "rgba(245,194,63,.85)", "listras", 2);
      fita(x, 150, 1060, 220, -40, "rgba(238,122,44,.7)", "bolinhas", 7);
      estrela(x, 940, 190, 46, COR.most, 12); estrela(x, 1000, 290, 24, COR.lar, -8); brilho(x, 110, 260, 30, "#fff");
      adesivoSetas(x, 960, 1255, 120, 10); assinatura(x, 470, 1295, -2) } },
  { id: "gincana", nome: "Eu arrasando na gincana", slots: [{ cx: 560, cy: 720, w: 760, h: 760, rot: 2 }],
    desenhar(x, f){ fundoPapel(x, "#F3E3C7", 21);
      x.save(); x.fillStyle = "rgba(61,32,40,.07)"; for (let i = 0; i < 14; i++) x.fillRect(0, i * 100, W, 50); x.restore();
      const t = rasgado(x, 540, 170, 960, 220, -2, 31, "tb", 9); pintarForma(x, t, COR.vinho);
      escrever(x, "EU ARRASANDO", 540, 135, { tam: 84, fonte: "Mont", cor: COR.most, rot: -2 });
      escrever(x, "na gincana!", 600, 222, { tam: 74, fonte: "Caveat", cor: "#fff", rot: -2 });
      const s = this.slots[0]; moldura(x, s, "#fff", 26); desenharFoto(x, s, f[0], 0);
      x.save(); x.translate(s.cx, s.cy); x.rotate(s.rot * RAD); x.strokeStyle = COR.lar; x.lineWidth = 9; x.lineCap = "round";
      x.beginPath(); x.ellipse(-10, 10, s.w / 2 + 40, s.h / 2 + 30, -0.04, 0.3, 6.1); x.stroke(); x.restore();
      carimbo(x, 905, 1175, 135, ["", "+100", "PONTOS"], COR.ver, -14);
      fita(x, 210, 360, 200, -28, "rgba(63,122,85,.7)", "listras", 4);
      estrela(x, 120, 1180, 44, COR.most, -10); estrela(x, 200, 1250, 24, COR.lar, 20);
      assinatura(x, 440, 1260, -3) } },
  { id: "adorando", nome: "Eu adorando a Deus", slots: [{ cx: 540, cy: 690, w: 680, h: 820, rot: 0, forma: "arco" }],
    desenhar(x, f){ const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#F7C873"); g.addColorStop(.55, "#EE8A4A"); g.addColorStop(1, "#7A3A3A"); x.fillStyle = g; x.fillRect(0, 0, W, H); textura(x, W, H);
      x.save(); x.translate(540, 560); for (let i = 0; i < 24; i++) { x.rotate(6.28 / 24); x.fillStyle = i % 2 ? "rgba(255,240,200,.16)" : "rgba(255,255,255,.06)"; x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -1100); x.lineTo(90, -1100); x.fill(); } x.restore();
      const s = this.slots[0]; moldura(x, s, "#FFF7EA", 28); desenharFoto(x, s, f[0], 0);
      escrever(x, "eu adorando a Deus", 540, 1205, { tam: 88, fonte: "Caveat", cor: "#fff", sombraOn: true });
      escrever(x, "“Venham! Adoremos prostrados.” Sl 95:6", 540, 1275, { tam: 30, fonte: "Caveat", cor: "#FFE9C9" });
      coracao(x, 160, 230, 70, COR.ver, -16, "#fff"); brilho(x, 910, 190, 38); brilho(x, 960, 270, 18); brilho(x, 120, 1000, 22);
      adesivoSetas(x, 930, 1040, 120, -8) } },
  { id: "reconectado", nome: "Reconectado(a)", slots: [{ cx: 540, cy: 640, w: 700, h: 700, forma: "circ" }],
    desenhar(x, f){ fundoPapel(x, COR.cafe, 41, false); textura(x, W, H, .8);
      x.save(); x.globalAlpha = .07; for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { x.save(); x.translate(i * 170, j * 170); x.scale(5, 5); x.strokeStyle = COR.most; x.lineWidth = 2.6; x.lineCap = "round"; x.stroke(SETAS); x.restore(); } x.restore();
      const s = this.slots[0];
      x.save(); x.translate(540, 640); x.strokeStyle = COR.most; x.lineWidth = 26; x.lineCap = "round";
      x.beginPath(); x.arc(0, 0, 410, -2.6, -0.3); x.stroke(); x.beginPath(); x.arc(0, 0, 410, 0.55, 2.85); x.stroke();
      const ponta = (a, dir) => { x.save(); x.rotate(a); x.translate(410, 0); x.rotate(dir); x.beginPath(); x.moveTo(-44, -30); x.lineTo(0, 22); x.lineTo(44, -30); x.stroke(); x.restore(); };
      ponta(-0.3, 0); ponta(2.85, 0); x.restore();
      moldura(x, s, COR.creme, 18); desenharFoto(x, s, f[0], 0);
      escrever(x, "RECONECTADO", 540, 1150, { tam: 96, fonte: "Mont", cor: COR.most });
      escrever(x, "com Deus, com a galera, comigo", 540, 1240, { tam: 52, fonte: "Caveat", cor: COR.creme });
      escrever(x, "2027", 120, 110, { tam: 50, fonte: "Mont", cor: COR.most, rot: -8 }) } },
  { id: "equipe", nome: "Minha equipe é a melhor", slots: [{ cx: 540, cy: 760, w: 900, h: 640, rot: -1.5 }],
    desenhar(x, f){ fundoPapel(x, "#EFE2CB", 51);
      bandeirolas(x, 60, [COR.most, COR.ver, COR.azul, COR.lar, COR.verde]);
      escrever(x, "minha equipe é a melhor", 540, 300, { tam: 76, fonte: "Marker", cor: COR.vinho, rot: -2 });
      const s = this.slots[0]; moldura(x, s, "#fff", 26); desenharFoto(x, s, f[0], 0);
      const t = rasgado(x, 560, 1170, 640, 120, 3, 53, "tblr", 6); pintarForma(x, t, COR.most);
      escrever(x, nomeEq().toUpperCase(), 560, 1172, { tam: 58, fonte: "Mont", cor: COR.cafe, rot: 3, largura: 580 });
      fita(x, 140, 470, 180, -38, "rgba(44,75,115,.65)", "bolinhas", 8); fita(x, 950, 1060, 180, -30, "rgba(200,64,46,.65)", "listras", 9);
      estrela(x, 930, 1260, 34, COR.lar, 8); assinatura(x, 300, 1280, -2) } },
  { id: "amigos", nome: "Amigos pra eternidade", slots: [{ cx: 380, cy: 560, w: 520, h: 560, rot: -7 }, { cx: 720, cy: 860, w: 520, h: 560, rot: 6, rotulo: "foto 2" }],
    desenhar(x, f){ fundoPapel(x, "#F4D9CF", 61);
      x.save(); x.strokeStyle = "rgba(200,64,46,.14)"; x.lineWidth = 3; for (let i = 0; i < W + H; i += 46) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H, H); x.stroke(); } x.restore();
      this.slots.forEach((s, i) => { moldura(x, s, "#FFFDF8", 26, 110); desenharFoto(x, s, f[i], i); });
      fita(x, 360, 255, 230, -12, "rgba(245,194,63,.85)", "bolinhas", 1); fita(x, 780, 560, 200, 18, "rgba(238,122,44,.7)", "listras", 2);
      escrever(x, "amigos", 210, 1150, { tam: 84, fonte: "Marker", cor: COR.vinho, rot: -8 });
      escrever(x, "pra eternidade ♥", 270, 1240, { tam: 66, fonte: "Caveat", cor: COR.ver, rot: -6 });
      coracao(x, 900, 210, 80, COR.ver, 14, "#fff"); coracao(x, 990, 320, 40, COR.lar, -10); coracao(x, 140, 880, 44, COR.ver, -20);
      brilho(x, 600, 300, 26) } },
  { id: "agapix", nome: "Fiquei rico(a) de Agapix", slots: [{ cx: 540, cy: 640, w: 560, h: 560, forma: "circ" }],
    desenhar(x, f){ fundoPapel(x, "#E7EFE4", 71);
      // cédula
      x.save(); x.translate(540, 650); x.rotate(-3 * RAD); sombra(x, 26, 14, .35);
      x.fillStyle = "#F7F1DD"; x.fillRect(-500, -380, 1000, 760); semSombra(x);
      x.strokeStyle = "#5E8C64"; x.lineWidth = 10; x.strokeRect(-470, -350, 940, 700); x.lineWidth = 3; x.strokeRect(-450, -330, 900, 660);
      x.globalAlpha = .22; x.strokeStyle = "#5E8C64"; x.lineWidth = 1.5; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(0, 0, 140 + i * 9, 90 + i * 6, i * 0.08, 0, 6.28); x.stroke(); } x.globalAlpha = 1;
      x.fillStyle = "#2F5E3A"; x.font = "900 64px Montserrat, sans-serif"; x.textAlign = "left"; x.fillText("100", -430, -260); x.textAlign = "right"; x.fillText("100", 430, 300);
      x.textAlign = "center"; x.font = "800 30px Montserrat, sans-serif"; x.fillText("BANCO ÁGAPE · RECONECTADOS 2027", 0, -290); x.restore();
      const s = this.slots[0]; moldura(x, s, "#5E8C64", 12); desenharFoto(x, s, f[0], 0);
      escrever(x, "fiquei rico(a) de", 520, 1135, { tam: 64, fonte: "Caveat", cor: COR.cafe, rot: -3 });
      x.save(); x.translate(540, 1235); x.rotate(-3 * RAD); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = COR.verde;
      x.font = "900 96px Montserrat, sans-serif"; x.fillText("AGAPIX", 40, 0); x.font = "800 104px AlfaGrega, serif"; x.fillText("α", -205, -4); x.restore();
      moeda(x, 140, 180, 70, -12); moeda(x, 230, 120, 44, 20); moeda(x, 950, 1060, 80, 8); moeda(x, 1000, 960, 46, -14); moeda(x, 110, 1250, 54, 10) } },
  { id: "chorei", nome: "Chorei (de alegria)", slots: [{ cx: 540, cy: 620, w: 760, h: 760, rot: 3 }],
    desenhar(x, f){ fundoPapel(x, "#DCE7F0", 81);
      x.save(); x.strokeStyle = "rgba(44,75,115,.15)"; x.lineWidth = 2; for (let y = 120; y < H; y += 52) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.strokeStyle = "rgba(200,64,46,.3)"; x.beginPath(); x.moveTo(110, 0); x.lineTo(110, H); x.stroke(); x.restore();
      const s = this.slots[0]; moldura(x, s, "#fff", 28, 0); desenharFoto(x, s, f[0], 0);
      fita(x, 300, 215, 220, -20, "rgba(44,75,115,.6)", "bolinhas", 3); fita(x, 820, 1015, 220, -20, "rgba(44,75,115,.6)", "bolinhas", 5);
      escrever(x, "aqui eu chorei", 540, 1130, { tam: 84, fonte: "Marker", cor: COR.azul, rot: -2 });
      escrever(x, "(de alegria) e tá tudo bem", 560, 1225, { tam: 58, fonte: "Caveat", cor: COR.cafe, rot: -2 });
      const gota = (cx, cy, s2) => { x.save(); x.translate(cx, cy); x.scale(s2, s2); sombra(x, 6, 3, .2); x.fillStyle = "#7FB3E0"; x.beginPath(); x.moveTo(0, -30); x.bezierCurveTo(16, -6, 22, 8, 0, 22); x.bezierCurveTo(-22, 8, -16, -6, 0, -30); x.fill(); semSombra(x); x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.ellipse(-6, 4, 4, 7, 0.4, 0, 6.28); x.fill(); x.restore(); };
      gota(940, 230, 2.2); gota(1010, 330, 1.3); gota(150, 1000, 1.6); coracao(x, 940, 1240, 56, COR.ver, 12) } },
  { id: "oracao", nome: "Hora da oração", slots: [{ cx: 540, cy: 660, w: 720, h: 760, rot: -2 }],
    desenhar(x, f){ const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1B2340"); g.addColorStop(1, "#3D2028"); x.fillStyle = g; x.fillRect(0, 0, W, H); textura(x, W, H);
      const r = rnd(91); for (let i = 0; i < 90; i++) { const s2 = r() * 3 + 1; x.fillStyle = `rgba(255,240,200,${.3 + r() * .6})`; x.beginPath(); x.arc(r() * W, r() * H, s2, 0, 6.28); x.fill(); }
      x.save(); x.fillStyle = "#FFE7A8"; x.beginPath(); x.arc(900, 170, 80, 0, 6.28); x.fill(); x.fillStyle = "#1E2542"; x.beginPath(); x.arc(935, 145, 74, 0, 6.28); x.fill(); x.restore();
      const s = this.slots[0]; moldura(x, s, "#F6EBDA", 26, 0); desenharFoto(x, s, f[0], 0);
      escrever(x, "hora da oração", 540, 1165, { tam: 92, fonte: "Caveat", cor: "#FFE7A8" });
      escrever(x, "“Não andem ansiosos por coisa alguma…” Fp 4:6", 540, 1245, { tam: 30, fonte: "Caveat", cor: "#E6DCCF" });
      brilho(x, 140, 210, 34, "#FFE7A8"); brilho(x, 200, 290, 16, "#FFE7A8"); brilho(x, 960, 1050, 26, "#FFE7A8");
      adesivoSetas(x, 150, 1090, 110, -10, "#1B2340") } },
  { id: "dia", nome: "Mais um dia no retiro", slots: [{ cx: 600, cy: 760, w: 780, h: 760, rot: 2 }],
    desenhar(x, f){ fundoPapel(x, "#EADBC3", 101);
      const cal = rasgado(x, 230, 250, 330, 360, -6, 103, "b", 10); pintarForma(x, cal, "#fff");
      x.save(); x.translate(230, 250); x.rotate(-6 * RAD); x.fillStyle = COR.ver; x.fillRect(-165, -180, 330, 96);
      x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "900 54px Montserrat, sans-serif"; x.fillText("FEV", 0, -112);
      x.fillStyle = COR.cafe; x.font = "900 150px Montserrat, sans-serif"; x.fillText(String(diaRetiro()).padStart(2, "0"), 0, 66);
      x.font = "700 34px Caveat, sans-serif"; x.fillText("2027", 0, 132); x.restore();
      escrever(x, "mais um dia\nno retiro", 720, 240, { tam: 74, fonte: "Marker", cor: COR.vinho, rot: 3 });
      const s = this.slots[0]; moldura(x, s, "#fff", 24); desenharFoto(x, s, f[0], 0);
      fita(x, 560, 380, 240, 6, "rgba(245,194,63,.85)", "setas", 1);
      setaRabisco(x, 120, 1230, 250, 1150, COR.cafe); escrever(x, "eu!", 90, 1270, { tam: 60, fonte: "Caveat", cor: COR.cafe });
      assinatura(x, 680, 1270, -2) } },
  { id: "melhores", nome: "Melhores momentos (3 fotos)", slots: [{ cx: 540, cy: 300, w: 760, h: 330, rot: -2 }, { cx: 330, cy: 760, w: 470, h: 470, rot: 3, rotulo: "foto 2" }, { cx: 760, cy: 1090, w: 460, h: 400, rot: -4, rotulo: "foto 3" }],
    desenhar(x, f){ fundoPapel(x, "#2F1D14", 111, false); textura(x, W, H, .9);
      x.save(); x.fillStyle = "rgba(245,194,63,.12)"; for (let i = 0; i < 12; i++) x.fillRect(i * 100, 0, 46, H); x.restore();
      this.slots.forEach((s, i) => { moldura(x, s, "#FFFDF8", 20, i === 1 ? 90 : 0); desenharFoto(x, s, f[i], i); });
      escrever(x, "melhores", 790, 640, { tam: 84, fonte: "Marker", cor: COR.most, rot: -6 });
      escrever(x, "momentos", 800, 730, { tam: 84, fonte: "Marker", cor: "#fff", rot: -6 });
      fita(x, 200, 145, 190, -30, "rgba(238,122,44,.8)", "listras", 1); fita(x, 930, 890, 170, 26, "rgba(245,194,63,.85)", "bolinhas", 2);
      escrever(x, "Reconectados 2027", 280, 1270, { tam: 50, fonte: "Caveat", cor: COR.most, rot: -3 }); estrela(x, 120, 1180, 30, COR.most) } },
  { id: "antes", nome: "Primeiro dia × último dia", slots: [{ cx: 290, cy: 640, w: 460, h: 600, rot: -3, rotulo: "primeiro dia" }, { cx: 790, cy: 660, w: 460, h: 600, rot: 3, rotulo: "último dia" }],
    desenhar(x, f){ fundoPapel(x, "#F1E6D2", 121);
      escrever(x, "como eu cheguei", 280, 230, { tam: 54, fonte: "Caveat", cor: COR.cafe, rot: -4 });
      escrever(x, "como eu saí", 800, 230, { tam: 54, fonte: "Caveat", cor: COR.cafe, rot: 4 });
      this.slots.forEach((s, i) => { moldura(x, s, "#fff", 22, 90); desenharFoto(x, s, f[i], i);
        x.save(); x.translate(s.cx, s.cy); x.rotate(s.rot * RAD); escrever(x, i ? "último dia" : "dia 1", 0, s.h / 2 + 64, { tam: 56, fonte: "Marker", cor: i ? COR.ver : COR.azul }); x.restore(); });
      adesivoSetas(x, 540, 650, 130, 0);
      const t = rasgado(x, 540, 1250, 880, 120, -1, 123, "tblr", 7); pintarForma(x, t, COR.vinho);
      escrever(x, "RECONECTADO(A) DE VERDADE", 540, 1252, { tam: 52, fonte: "Mont", cor: COR.most, rot: -1, largura: 820 });
      estrela(x, 980, 140, 40, COR.most, 10) } },
  { id: "lugar", nome: "O lugar mais especial", slots: [{ cx: 480, cy: 640, w: 760, h: 560, rot: -2 }],
    desenhar(x, f){ fundoPapel(x, "#E9DCC1", 131);
      x.save(); x.strokeStyle = "rgba(91,70,54,.18)"; x.lineWidth = 3; const r = rnd(133);
      for (let i = 0; i < 9; i++) { x.beginPath(); let y = r() * H; x.moveTo(0, y); for (let xx = 0; xx <= W; xx += 120) x.lineTo(xx, y += (r() - .5) * 80); x.stroke(); } x.restore();
      // cartão-postal
      x.save(); x.translate(500, 700); x.rotate(-2 * RAD); sombra(x, 28, 14, .35); x.fillStyle = "#FFFBF2"; x.fillRect(-470, -420, 940, 860); semSombra(x);
      x.strokeStyle = COR.ver; x.lineWidth = 10; x.setLineDash([36, 22]); x.strokeRect(-450, -400, 900, 820); x.setLineDash([]);
      x.strokeStyle = COR.azul; x.lineDashOffset = 29; x.setLineDash([36, 22]); x.strokeRect(-450, -400, 900, 820); x.setLineDash([]); x.restore();
      const s = this.slots[0]; desenharFoto(x, s, f[0], 0);
      escrever(x, "o lugar mais especial", 480, 1050, { tam: 66, fonte: "Marker", cor: COR.cafe, rot: -2 });
      // selo postal
      x.save(); x.translate(900, 300); x.rotate(8 * RAD); sombra(x, 10, 5, .3); x.fillStyle = "#fff"; x.fillRect(-100, -120, 200, 240); semSombra(x);
      x.fillStyle = COR.vinho; x.fillRect(-82, -102, 164, 204); x.translate(-46, -62); x.scale(4, 4); x.strokeStyle = COR.most; x.lineWidth = 2.6; x.lineCap = "round"; x.stroke(SETAS); x.restore();
      escrever(x, "5–10 FEV", 900, 395, { tam: 30, fonte: "Mont", cor: COR.cafe, rot: 8 });
      carimbo(x, 820, 1180, 110, ["", "2027", "RETIRO"], COR.azul, 12);
      const pin = (cx, cy) => { x.save(); x.translate(cx, cy); sombra(x, 8, 4, .3); x.fillStyle = COR.ver; x.beginPath(); x.arc(0, -40, 34, Math.PI, 0); x.lineTo(0, 20); x.closePath(); x.fill(); semSombra(x); x.fillStyle = "#fff"; x.beginPath(); x.arc(0, -40, 13, 0, 6.28); x.fill(); x.restore(); };
      pin(150, 1210); assinatura(x, 360, 1290, -2) } },
  { id: "ingresso", nome: "Lembrança do Reconectados", slots: [{ cx: 540, cy: 560, w: 820, h: 640, rot: 0 }],
    desenhar(x, f){ fundoPapel(x, COR.vinho, 141, false); textura(x, W, H, .9);
      x.save(); x.translate(540, 700); sombra(x, 30, 16, .45); const tk = new Path2D(); tk.rect(-470, -560, 940, 1120);
      x.fillStyle = COR.creme; x.fill(tk); semSombra(x);
      x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(-470, 450, 46, 0, 6.28); x.fill(); x.beginPath(); x.arc(470, 450, 46, 0, 6.28); x.fill(); x.globalCompositeOperation = "source-over";
      x.strokeStyle = "rgba(61,32,40,.4)"; x.lineWidth = 4; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(-420, 450); x.lineTo(420, 450); x.stroke(); x.setLineDash([]); x.restore();
      const s = this.slots[0]; desenharFoto(x, s, f[0], 0);
      escrever(x, "LEMBRANÇA DO", 540, 930, { tam: 44, fonte: "Mont", cor: COR.vinho });
      escrever(x, "Reconectados", 540, 1010, { tam: 96, fonte: "Marker", cor: COR.lar });
      x.save(); x.fillStyle = COR.cafe; x.textAlign = "center"; x.font = "800 30px Montserrat, sans-serif";
      x.fillText("RETIRO ESPIRITUAL · 5 A 10 DE FEVEREIRO DE 2027", 540, 1090); x.restore();
      x.save(); x.fillStyle = COR.cafe; for (let i = 0; i < 46; i++) { const w2 = (i * 7 % 5) + 3; x.fillRect(250 + i * 10.5, 1185, w2, 64); } x.restore();
      escrever(x, "ENTRADA ♥ 2027", 860, 1217, { tam: 26, fonte: "Mont", cor: COR.vinho });
      adesivoSetas(x, 150, 160, 120, -10); fita(x, 900, 150, 240, 30, "rgba(245,194,63,.85)", "listras", 3) } },
  { id: "agape", nome: "Ágape: amor que reconecta", slots: [{ cx: 540, cy: 640, w: 760, h: 700, forma: "cor" }],
    desenhar(x, f){ fundoPapel(x, "#F6DCD3", 151);
      const r = rnd(153); for (let i = 0; i < 26; i++) coracao(x, r() * W, r() * H, 14 + r() * 26, `rgba(200,64,46,${.12 + r() * .15})`, (r() - .5) * 60);
      const s = this.slots[0];
      x.save(); x.translate(s.cx, s.cy + 14); sombra(x, 30, 16, .35); x.fillStyle = "#fff"; x.scale(1.07, 1.07); x.fill(caminhoSlot(s)); semSombra(x); x.restore();
      x.save(); x.translate(s.cx, s.cy); x.strokeStyle = COR.ver; x.lineWidth = 5; x.setLineDash([3, 12]); x.lineCap = "round"; x.scale(1.035, 1.035); x.stroke(caminhoSlot(s)); x.restore();
      desenharFoto(x, s, f[0], 0);
      escrever(x, "ÁGAPE", 540, 1135, { tam: 120, fonte: "Mont", cor: COR.ver });
      escrever(x, "o amor que reconecta", 540, 1235, { tam: 64, fonte: "Caveat", cor: COR.cafe });
      fita(x, 230, 300, 200, -35, "rgba(200,64,46,.55)", "bolinhas", 2); fita(x, 860, 300, 200, 35, "rgba(200,64,46,.55)", "bolinhas", 4);
      brilho(x, 960, 1000, 30, "#fff"); brilho(x, 120, 980, 22, "#fff") } },
];
function diaRetiro(){ const d = new Date(); return d.getMonth() === 1 && d.getDate() >= 5 && d.getDate() <= 10 ? d.getDate() : 5; }

/* ---------------- editor ---------------- */
let atual = 0, fotos = [], slotSel = 0;
async function fontesProntas(){ try { await Promise.all(["400 40px Marker", "700 40px Caveat", "900 40px Montserrat", "800 40px AlfaGrega"].map(f => document.fonts.load(f, "Aáα$"))); } catch (e) {} }
function desenhar(c, i, comFotos = true){
  const x = c.getContext("2d"); x.save(); x.scale(c.width / W, c.height / H);
  MOLDURAS[i].desenhar.call(MOLDURAS[i], x, comFotos ? fotos : []); x.restore();
}
window.scrapbook = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  el.innerHTML = `<div class="sb-topo"><h3>Meu scrapbook do retiro</h3><p>Escolha uma moldura, coloque sua foto e poste! 📸✨ ${MOLDURAS.length} molduras exclusivas do Reconectados.</p></div>
    <div class="sb-palco" id="sb-palco"><canvas id="sb-cv" width="1080" height="1350"></canvas></div>
    <p class="sb-dica" id="sb-dica">Toque na moldura para escolher a foto · arraste para ajustar</p>
    <div class="sb-fotos" id="sb-fotos"></div>
    <div class="sb-zoom"><span style="font-size:13px">−</span><input type="range" id="sb-zoom" min="1" max="3" step="0.01" value="1"><span style="font-size:13px">+</span></div>
    <div class="sb-acoes"><button class="btn claro" id="sb-foto">📷 Escolher foto</button><button class="btn amarelo" id="sb-salvar">Salvar e postar</button></div>
    <h2>Molduras</h2><div class="sb-grade" id="sb-grade">${MOLDURAS.map((m, i) => `<button class="sb-mini ${i === atual ? "on" : ""}" data-m="${i}" aria-label="${esc(m.nome)}"><canvas width="216" height="270"></canvas></button>`).join("")}</div>
    <input type="file" id="sb-arq" accept="image/*" hidden>`;
  await fontesProntas();
  $$("#sb-grade .sb-mini").forEach((b, i) => { desenhar(b.querySelector("canvas"), i, false); b.onclick = () => { atual = i; slotSel = 0; $$("#sb-grade .sb-mini").forEach(x => x.classList.toggle("on", x === b)); montarFotos(); redesenhar(); $("#sb-palco").scrollIntoView({ behavior: "smooth", block: "start" }); }; });
  const cv = $("#sb-cv"), arq = $("#sb-arq");
  const redesenhar = () => { const x = cv.getContext("2d"); x.clearRect(0, 0, W, H); MOLDURAS[atual].desenhar.call(MOLDURAS[atual], x, fotos); const f = fotos[slotSel]; $("#sb-zoom").value = f && f.zoom || 1; };
  function montarFotos(){
    const sl = MOLDURAS[atual].slots;
    $("#sb-fotos").innerHTML = sl.length > 1 ? sl.map((s, i) => `<button class="btn claro ${i === slotSel ? "on" : ""}" data-s="${i}">${fotos[i] && fotos[i].img ? "✓ " : ""}Foto ${i + 1}</button>`).join("") : "";
    $$("#sb-fotos [data-s]").forEach(b => b.onclick = () => { slotSel = Number(b.dataset.s); montarFotos(); redesenhar(); });
  }
  montarFotos(); redesenhar();
  const escolher = () => arq.click();
  $("#sb-foto").onclick = escolher;
  arq.onchange = () => { const file = arq.files[0]; if (!file) return; const url = URL.createObjectURL(file); const im = new Image();
    im.onload = () => { fotos[slotSel] = { img: im, zoom: 1, dx: 0, dy: 0 }; arq.value = "";
      const sl = MOLDURAS[atual].slots; if (slotSel < sl.length - 1 && !(fotos[slotSel + 1] && fotos[slotSel + 1].img)) slotSel++;
      montarFotos(); redesenhar(); };
    im.src = url; };
  $("#sb-zoom").oninput = e => { const f = fotos[slotSel]; if (!f) return; f.zoom = Number(e.target.value); redesenhar(); };
  // arrastar / tocar / pinça
  const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height]; };
  const qualSlot = (px, py) => { const sl = MOLDURAS[atual].slots; for (let i = sl.length - 1; i >= 0; i--) { const s = sl[i], a = -(s.rot || 0) * RAD, dx = px - s.cx, dy = py - s.cy;
      const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(lx) < s.w / 2 && Math.abs(ly) < s.h / 2) return i; } return -1; };
  const toques = new Map(); let arrasto = null, pinca = null, moveu = false;
  cv.onpointerdown = ev => { cv.setPointerCapture(ev.pointerId); toques.set(ev.pointerId, pos(ev)); moveu = false;
    if (toques.size === 1) { const [px, py] = pos(ev); const i = qualSlot(px, py); if (i >= 0) { if (i !== slotSel) { slotSel = i; montarFotos(); } arrasto = { px, py, f: fotos[i] }; } }
    if (toques.size === 2) { const [a, b] = [...toques.values()]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: fotos[slotSel] && fotos[slotSel].zoom || 1 }; arrasto = null; } };
  cv.onpointermove = ev => { if (!toques.has(ev.pointerId)) return; toques.set(ev.pointerId, pos(ev));
    if (pinca && toques.size === 2 && fotos[slotSel]) { const [a, b] = [...toques.values()]; fotos[slotSel].zoom = Math.max(1, Math.min(3, pinca.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinca.d)); moveu = true; redesenhar(); return; }
    if (arrasto && arrasto.f) { const [px, py] = pos(ev), s = MOLDURAS[atual].slots[slotSel], a = -(s.rot || 0) * RAD;
      const ddx = px - arrasto.px, ddy = py - arrasto.py; if (Math.hypot(ddx, ddy) > 6) moveu = true;
      arrasto.f.dx += ddx * Math.cos(a) - ddy * Math.sin(a); arrasto.f.dy += ddx * Math.sin(a) + ddy * Math.cos(a); arrasto.px = px; arrasto.py = py; redesenhar(); } };
  cv.onpointerup = cv.onpointercancel = ev => { toques.delete(ev.pointerId); if (toques.size < 2) pinca = null;
    if (!moveu && arrasto && toques.size === 0) { if (!(fotos[slotSel] && fotos[slotSel].img)) escolher(); }
    if (toques.size === 0) arrasto = null; };
  $("#sb-salvar").onclick = async () => {
    const sl = MOLDURAS[atual].slots; if (sl.some((s, i) => !(fotos[i] && fotos[i].img))) return toast(sl.length > 1 ? "Coloque todas as fotos da moldura." : "Escolha sua foto primeiro 📷");
    const b = $("#sb-salvar"); b.disabled = true; b.textContent = "Gerando…";
    try { const url = cv.toDataURL("image/jpeg", 0.93); await compartilharImagem(url, `reconectados-${MOLDURAS[atual].id}-${Date.now()}.jpg`); }
    finally { b.disabled = false; b.textContent = "Salvar e postar"; }
  };
};
window.MOLDURAS_SCRAP = MOLDURAS;

/* ================= RÁDIO ================= */
const STATUS_TXT = { novo: "Na fila", no_ar: "No ar ✓", descartado: "Não vai ao ar" };
function linkInfo(u){
  if (!u) return null;
  let m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/i);
  if (m) return { tipo: "YouTube", id: m[1], embed: `https://www.youtube.com/embed/${m[1]}?autoplay=1&playsinline=1` };
  m = u.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/(\w+)/i);
  if (m) return { tipo: "Spotify", embed: `https://open.spotify.com/embed/${m[1]}/${m[2]}` };
  if (/deezer\./i.test(u)) return { tipo: "Deezer" };
  if (/music\.apple\./i.test(u)) return { tipo: "Apple Music" };
  if (/soundcloud\./i.test(u)) return { tipo: "SoundCloud" };
  return { tipo: "Link" };
}
function abrirLink(u){ try { window.open(u, "_blank"); } catch (e) { location.href = u; } }
window.radioCliente = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  let modo = window._rdModo || "recado";
  el.innerHTML = `<div class="rd-topo"><h3><span class="rd-onda"><i></i><i></i><i></i><i></i></span>Rádio Reconectados</h3><p>Mande um recado pra ser lido no ar ou peça sua música. Vai direto pro estúdio! 🎙️</p></div>
    ${seg("rd-seg", [["recado", "📻 Recado"], ["musica", "🎵 Pedir música"]], modo)}
    <div class="bloco" id="rd-form"></div>
    <h2>Meus envios</h2><div id="rd-meus"><div class="vazio">Carregando…</div></div>`;
  const form = () => {
    $("#rd-form").innerHTML = modo === "recado" ? `
      <label>Para quem? (opcional)</label><input id="rd-para" maxlength="60" placeholder="ex.: Equipe Azul, minha mãe, todo mundo">
      <label>Seu recado</label><textarea id="rd-txt" rows="4" maxlength="400" placeholder="Escreve aqui o recado que vai ser lido na rádio…"></textarea>
      <label class="lembrar"><input type="checkbox" id="rd-anon"><span class="chave"></span>Enviar sem me identificar</label>
      <div id="t-erro" class="erro hidden"></div><button class="btn amarelo" id="rd-env">Mandar pra rádio</button>` : `
      <label>Qual música?</label><input id="rd-mus" maxlength="120" placeholder="nome da música – artista">
      <label>Link da música (YouTube, Spotify…)</label><input id="rd-link" inputmode="url" maxlength="500" placeholder="cole o link aqui: https://…">
      <p style="font-size:12.5px;margin:6px 2px 0">Cole o link da versão que você quer ouvir. O radialista só toca no link e ela aparece.</p>
      <label>Dedicatória (opcional)</label><input id="rd-txt" maxlength="200" placeholder="ex.: pra galera do quarto 3!">
      <label>Para quem? (opcional)</label><input id="rd-para" maxlength="60" placeholder="ex.: Equipe Verde">
      <label class="lembrar"><input type="checkbox" id="rd-anon"><span class="chave"></span>Pedir sem me identificar</label>
      <div id="t-erro" class="erro hidden"></div><button class="btn amarelo" id="rd-env">Pedir música</button>`;
    $("#rd-env").onclick = async () => {
      const b = $("#rd-env"), e = $("#t-erro"); e.classList.add("hidden"); b.disabled = true;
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
      $("#rd-meus").innerHTML = l.length ? l.map(r => `<div class="rd-item"><div class="rd-cab"><span>${r.tipo === "musica" ? "🎵 Música" : "📻 Recado"}${r.anonimo ? " · anônimo" : ""} · ${hora(r.criado_em)}</span><span class="rd-st ${r.status}">${STATUS_TXT[r.status]}</span></div>
        ${r.musica ? `<div class="rd-txt"><b>${esc(r.musica)}</b></div>` : ""}${r.texto ? `<div class="rd-txt">${esc(r.texto)}</div>` : ""}${r.para ? `<div class="rd-linha">para: <b>${esc(r.para)}</b></div>` : ""}</div>`).join("")
        : `<div class="vazio">Você ainda não mandou nada pra rádio.</div>`;
    } catch (e) { $("#rd-meus").innerHTML = `<div class="vazio">${esc(e.message)}</div>`; }
  };
  ligarSeg("rd-seg", k => { modo = window._rdModo = k; form(); });
  form(); meus();
};

/* Estúdio: radialista (login Rádio) e gerente */
let filtroEst = "novo", _estTimer = null;
window.estudioRadio = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo;
  const desenhar = async (silencioso) => {
    let r; try { r = await rpc("radio_fila", { p_token: sessao.token, p_status: filtroEst }); } catch (e) { if (!silencioso) el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
    if (!document.body.contains(el)) return clearInterval(_estTimer);
    const ct = r.contagem || {};
    const ativo = document.activeElement && el.contains(document.activeElement);
    if (silencioso && ativo) return;
    el.innerHTML = `<div class="rd-topo"><h3><span class="rd-onda"><i></i><i></i><i></i><i></i></span>Estúdio da Rádio</h3><p>${ct.novo || 0} na fila · ${ct.no_ar || 0} já foram ao ar</p></div>
      ${seg("est-seg", [["novo", `Na fila (${ct.novo || 0})`], ["no_ar", "No ar"], ["todos", "Todos"]], filtroEst)}
      <div id="est-lista">${r.itens.length ? r.itens.map(p => {
        const li = linkInfo(p.link);
        return `<div class="rd-item" data-id="${p.id}"><div class="rd-cab"><span>${p.tipo === "musica" ? "🎵 Música" : "📻 Recado"} · ${hora(p.criado_em)}</span><span class="rd-st ${p.status}">${STATUS_TXT[p.status]}</span></div>
          <div class="rd-quem">${p.nome ? esc(p.nome) + (p.grupo ? ` <span>· ${esc(p.grupo)}</span>` : "") + (p.anonimo ? ` <span class="etq">anônimo pra rádio</span>` : "") : "🙈 Anônimo"}</div>
          ${p.para ? `<div class="rd-linha">para: <b>${esc(p.para)}</b></div>` : ""}
          ${p.texto ? `<div class="rd-txt">${esc(p.texto)}</div>` : ""}
          ${p.tipo === "musica" ? `<div class="rd-mus">${p.link ? `<button class="rd-play" data-play="${p.id}" aria-label="Tocar">▶</button>` : `<span style="font-size:26px">🎵</span>`}
            <div style="min-width:0"><b>${esc(p.musica || "Música pelo link")}</b><small style="color:var(--cinza)">${li ? li.tipo : "sem link — procure pelo nome"}</small></div></div>` : ""}
          ${p.status === "novo" ? `<div class="rd-acoes"><button class="btn amarelo" data-ar="${p.id}">${p.tipo === "musica" ? "✓ Tocou" : "✓ Lido no ar"}</button><button class="btn claro" data-desc="${p.id}">Descartar</button></div>`
            : `<div class="rd-acoes"><button class="btn claro" data-volta="${p.id}">Voltar pra fila</button></div>`}
          ${p.atendido_por ? `<div class="rd-linha">por ${esc(p.atendido_por)} · ${hora(p.atendido_em)}</div>` : ""}</div>`; }).join("")
        : `<div class="vazio">${filtroEst === "novo" ? "Nenhum pedido na fila. Quando chegar, aparece aqui na hora. 🎧" : "Nada por aqui ainda."}</div>`}</div>`;
    ligarSeg("est-seg", k => { filtroEst = k; desenhar(); });
    const marcar = async (id, st) => { try { await rpc("radio_marcar", { p_token: sessao.token, p_id: Number(id), p_status: st }); toast(st === "no_ar" ? "Marcado como no ar ✔" : st === "descartado" ? "Descartado" : "De volta pra fila"); desenhar(); } catch (e) { toast(e.message); } };
    $$("#est-lista [data-ar]").forEach(b => b.onclick = () => marcar(b.dataset.ar, "no_ar"));
    $$("#est-lista [data-desc]").forEach(b => b.onclick = () => marcar(b.dataset.desc, "descartado"));
    $$("#est-lista [data-volta]").forEach(b => b.onclick = () => marcar(b.dataset.volta, "novo"));
    $$("#est-lista [data-play]").forEach(b => b.onclick = () => { const p = r.itens.find(i => String(i.id) === b.dataset.play); tocar(p); });
  };
  const tocar = p => {
    const li = linkInfo(p.link);
    abrirModal(`<h3>🎵 ${esc(p.musica || "Pedido de música")}</h3>
      ${p.nome ? `<p>Pedido de <b>${esc(p.nome)}</b>${p.para ? ` para <b>${esc(p.para)}</b>` : ""}</p>` : `<p>Pedido anônimo${p.para ? ` para <b>${esc(p.para)}</b>` : ""}</p>`}
      ${p.texto ? `<p style="font-style:italic">“${esc(p.texto)}”</p>` : ""}
      ${li && li.embed ? `<div class="rd-player"><iframe src="${li.embed}" allow="autoplay; encrypted-media; clipboard-write" allowfullscreen></iframe></div>` : ""}
      <button class="btn amarelo" id="rd-abrir">Abrir no ${li ? li.tipo : "navegador"}</button>
      <button class="btn claro" id="rd-tocou">✓ Tocou — marcar no ar</button>
      <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
    $("#rd-abrir").onclick = () => abrirLink(p.link);
    $("#rd-tocou").onclick = async () => { try { await rpc("radio_marcar", { p_token: sessao.token, p_id: p.id, p_status: "no_ar" }); fecharModal(); toast("Marcado como no ar ✔"); desenhar(); } catch (e) { toast(e.message); } };
  };
  await desenhar();
  clearInterval(_estTimer); _estTimer = setInterval(() => { if (!document.hidden && $("#modal").classList.contains("hidden")) desenhar(true); }, 8000);
};
}
