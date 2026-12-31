/* ================= TELA DEITADA =================
   O iPhone não deixa um site travar a tela na horizontal, então quem gira é a página inteira.
   Com a página girada, toques, medidas e tamanho da janela passam a responder no sentido deitado: o jogo não precisa saber de nada. */
{
const R = document.documentElement; let quer = false, gir = false, digitando = false, rolagem = 0;
const dW = Object.getOwnPropertyDescriptor(window, "innerWidth"), dH = Object.getOwnPropertyDescriptor(window, "innerHeight");
const W = () => dW.get ? dW.get.call(window) : R.clientWidth, H = () => dH.get ? dH.get.call(window) : R.clientHeight;
let LW = 0; // largura real enquanto está girada
if (dW.get && dW.configurable) { Object.defineProperty(window, "innerWidth", { configurable: true, get: () => gir ? H() : W(), set: dW.set }); Object.defineProperty(window, "innerHeight", { configurable: true, get: () => gir ? W() : H(), set: dH.set }); }
/* girada 90° no sentido do relógio: x deitado = y da tela; y deitado = largura − x da tela */
for (const P of [window.MouseEvent, window.Touch]) if (P) for (const [a, b] of [["clientX", "clientY"], ["pageX", "pageY"], ["x", "y"]]) {
  const da = Object.getOwnPropertyDescriptor(P.prototype, a), db = Object.getOwnPropertyDescriptor(P.prototype, b); if (!da || !db || !da.get || !da.configurable) continue;
  Object.defineProperty(P.prototype, a, { configurable: true, enumerable: true, get() { return gir ? db.get.call(this) : da.get.call(this); } });
  Object.defineProperty(P.prototype, b, { configurable: true, enumerable: true, get() { return gir ? LW - da.get.call(this) : db.get.call(this); } });
}
const caixa = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function(){ const r = caixa.call(this); return gir ? new DOMRect(r.top, LW - r.right, r.height, r.width) : r; };
const ponto = Document.prototype.elementFromPoint; Document.prototype.elementFromPoint = function(x, y){ return gir ? ponto.call(this, LW - y, x) : ponto.call(this, x, y); };

function aplicar(){
  const w = W(), h = H(), vai = quer && !digitando && h > w, antes = gir; LW = w; const b = document.body;
  if (vai && !gir) rolagem = window.scrollY;
  gir = vai; R.classList.toggle("girada", vai);
  if (vai) { b.style.setProperty("--gw", h + "px"); b.style.setProperty("--gh", w + "px"); } else if (antes) { b.style.removeProperty("--gw"); b.style.removeProperty("--gh"); window.scrollTo(0, rolagem); }
  const vw = vai ? h : w, vh = vai ? w : h; R.classList.toggle("deitada", vw > vh && vh < 560); R.style.setProperty("--vh", vh / 100 + "px"); R.style.setProperty("--vw", vw / 100 + "px");
  return antes !== vai;
}
const avisa = () => window.dispatchEvent(new Event("resize"));
let meu = false; window.addEventListener("resize", () => { if (meu) return; if (aplicar()) { meu = true; avisa(); meu = false; } }, true);
/* o teclado do celular não gira junto: enquanto a pessoa escreve, a tela fica em pé */
const texto = e => e && e.matches && e.matches("textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button])"); let tm = 0;
document.addEventListener("focusin", e => { if (quer && texto(e.target)) { clearTimeout(tm); if (!digitando) { digitando = true; if (aplicar()) avisa(); } } });
document.addEventListener("focusout", e => { if (digitando && texto(e.target)) { clearTimeout(tm); tm = setTimeout(() => { digitando = false; if (aplicar()) avisa(); }, 350); } });

window.girarTela = on => { on = !!on; if (on === quer) return; quer = on; if (!on) { clearTimeout(tm); digitando = false; } if (aplicar()) { avisa(); setTimeout(avisa, 60); } };
let mem = null; const CH = "aga_tela_deitada";
window.querDeitada = v => { if (v !== undefined) { mem = !!v; try { localStorage.setItem(CH, v ? "1" : "0"); } catch (e) {} } if (mem === null) { try { mem = localStorage.getItem(CH) === "1"; } catch (e) { mem = false; } } return mem; };
const css = document.createElement("style"); css.textContent = `:root{--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px);--sl:env(safe-area-inset-left,0px);--sr:env(safe-area-inset-right,0px)}
html.girada{--st:env(safe-area-inset-right,0px);--sb:env(safe-area-inset-left,0px);--sl:env(safe-area-inset-top,0px);--sr:env(safe-area-inset-bottom,0px);overflow:hidden;background:#17100C}
html.girada>body{position:fixed!important;left:100%!important;top:0!important;right:auto!important;bottom:auto!important;margin:0!important;width:var(--gw)!important;height:var(--gh)!important;min-height:0!important;max-width:none!important;overflow:hidden!important;transform-origin:0 0;transform:rotate(90deg)!important}`;
document.head.appendChild(css); aplicar();
}
