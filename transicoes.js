/* AgaBank · Transições: botão de ligar que estica, segurar para confirmar, botão ímã, abas que deslizam, esqueleto de carregamento,
   botão que vira progresso, menu que nasce do botão, busca que abre, valor que acompanha o dedo e coração de líquido */
(() => {
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, doc = document;

/* 3 · ímã: o botão é puxado pelo dedo (ou mouse) e volta com mola */
const IMA = ".btn.amarelo,.lg-op,.acoes-banco button,#agora .ag-ck,.icone-btn"; let ima = null;
const soltar = () => { if (!ima) return; ima.classList.remove("tz-ima"); ima.style.translate = ""; ima = null; };
const puxar = (b, e) => { if (b !== ima) { soltar(); ima = b; b.classList.add("tz-ima"); } const r = b.getBoundingClientRect(), [ax, ay] = (b.style.translate || "0 0").split(" ").map(parseFloat), l = v => Math.max(-8, Math.min(8, v)); b.style.translate = `${l((e.clientX - (r.left - (ax || 0)) - r.width / 2) * .13).toFixed(1)}px ${l((e.clientY - (r.top - (ay || 0)) - r.height / 2) * .28).toFixed(1)}px`; };
if (!calmo) { doc.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(IMA); if (b && !b.disabled && !b.classList.contains("tz-seg")) puxar(b, e); }, { passive: true });
  doc.addEventListener("pointermove", e => { if (e.pointerType === "mouse") { const b = e.target.closest && e.target.closest(IMA); b && !b.disabled && !b.classList.contains("tz-seg") ? puxar(b, e) : soltar(); } else if (ima) puxar(ima, e); }, { passive: true });
  ["pointerup", "pointercancel", "scroll"].forEach(t => doc.addEventListener(t, soltar, { passive: true, capture: true })); }

/* 4 · indicador que desliza e estica entre as abas */
const ultima = {};
function pilula(cx, on, chave, medir, liso){
  let p = cx.querySelector(":scope > .tz-pil"); const m = on && on.offsetParent && medir(on); if (!m) { if (p) p.style.opacity = 0; return; }
  if (!p) { p = doc.createElement("i"); p.className = "tz-pil"; p.setAttribute("aria-hidden", "true"); cx.prepend(p); }
  if (m.cor) p.style.background = m.cor; p.style.opacity = 1; const a = ultima[chave]; if (a && a.l === m.l && a.w === m.w && p.dataset.ok) return; ultima[chave] = { l: m.l, w: m.w }; p.dataset.ok = 1;
  Object.assign(p.style, { left: m.l + "px", width: m.w + "px", top: m.t + "px", height: m.h + "px" });
  if (a && !calmo && liso && (a.l !== m.l || a.w !== m.w)) p.animate([{ left: a.l + "px", width: a.w + "px" }, { left: m.l + "px", width: m.w + "px" }], { duration: 360, easing: "cubic-bezier(.3,.75,.25,1)" });
  else if (a && !calmo && (a.l !== m.l || a.w !== m.w)) { const l = Math.min(a.l, m.l), r = Math.max(a.l + a.w, m.l + m.w); p.animate([{ left: a.l + "px", width: a.w + "px", easing: "cubic-bezier(.4,0,.6,1)" }, { left: l + "px", width: r - l + "px", offset: .38, easing: "cubic-bezier(.2,1.2,.4,1)" }, { left: m.l + "px", width: m.w + "px" }], { duration: 430 }); } }
function abas(){
  doc.querySelectorAll(".abas .in").forEach(n => { const on = n.querySelector("button.ativa:not(.g-pagar):not(.g-oculta),button.mais-on"); n.classList.add("tz-nav"); pilula(n, on, n.parentNode.id, b => ({ l: b.offsetLeft, w: b.offsetWidth, t: 5, h: n.clientHeight - 10 }), true); });
  doc.querySelectorAll(".seg").forEach((s, i) => { const on = s.querySelector("button.on"); if (!on) return; s.classList.remove("tz-s"); const cor = getComputedStyle(on).backgroundColor; s.classList.add("tz-s"); pilula(s, on, "seg:" + (s.id || i), b => ({ l: b.offsetLeft, w: b.offsetWidth, t: b.offsetTop, h: b.offsetHeight, cor })); }); }

/* 5 · esqueleto no lugar de "Carregando…" e conteúdo que se revela */
const LIN = '<div class="tz-l"><i class="b"></i><div><i></i><i class="c"></i></div></div>', CAR = '<div class="tz-c"><i class="g"></i><i></i><i class="c"></i></div>';
function esqueletos(){
  doc.querySelectorAll(".vazio:not(.tz-visto)").forEach(v => { v.classList.add("tz-visto"); if (!/^\s*Carregando/.test(v.textContent) || v.children.length) return; const pai = v.parentNode; v.classList.add("tz-esq"); v.setAttribute("aria-label", v.textContent.trim()); v.innerHTML = pai.classList.contains("lista") ? LIN.repeat(4) : CAR + LIN.repeat(2); pai._tz = 1; vistos.add(pai); }); 
  vistos.forEach(p => { if (!p.isConnected) return vistos.delete(p); if (p.querySelector(":scope > .tz-esq") || !p.firstElementChild) return; vistos.delete(p); if (calmo) return; p.classList.add("tz-rev"); setTimeout(() => p.classList.remove("tz-rev"), 750); }); }
const vistos = new Set();

/* 2 · segurar para confirmar o que não dá para desfazer */
const VERBO = [[/^Sim, encerrar/i, "Segure para encerrar"], [/DISPARAR/i, "Segure para disparar o alerta"]];
function segurar(){
  doc.querySelectorAll("#modal-corpo .btn.perigo:not(.tz-visto),#modal-corpo #cf-ok:not(.tz-visto)").forEach(b => { b.classList.add("tz-visto"); let r = null; const tx = b.textContent.trim();
    if (b.id === "cf-ok") { const h = (doc.querySelector("#modal-corpo h3") || {}).textContent || ""; r = /^Excluir/i.test(h) ? "Segure para excluir" : /^Encerrar/i.test(h) ? "Segure para encerrar" : null; } else r = (VERBO.find(v => v[0].test(tx)) || [])[1]; if (!r) return;
    b.classList.add("tz-seg", "perigo"); b.innerHTML = `<span>${r}</span>`; let t = null, pronto = false; const DUR = 900;
    const parar = () => { if (pronto) return; clearTimeout(t); t = null; b.classList.remove("indo"); };
    b.addEventListener("pointerdown", e => { if (b.disabled || pronto) return; try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("indo"); t = setTimeout(() => { pronto = true; if (navigator.vibrate) navigator.vibrate(40); b.classList.add("feito"); b.innerHTML = "<span>✓ Confirmado</span>"; setTimeout(() => { b.click(); setTimeout(() => { if (b.isConnected) { pronto = false; b.classList.remove("feito", "indo"); b.innerHTML = `<span>${r}</span>`; } }, 1200); }, calmo ? 0 : 320); }, DUR); });
    ["pointerup", "pointercancel"].forEach(k => b.addEventListener(k, parar)); b.addEventListener("contextmenu", e => e.preventDefault());
    /* toque rápido não vale; teclado e leitor de tela continuam funcionando */
    b.addEventListener("click", e => { if (pronto || e.detail === 0) return; e.preventDefault(); e.stopImmediatePropagation(); b.classList.remove("nao"); void b.offsetWidth; b.classList.add("nao"); }, true); }); }

/* 6 · botão que vira barra de progresso enquanto o banco responde */
const FINAL = new Set(["entrar", "sugestao_enviar", "avaliacao_enviar", "chamado_abrir", "radio_enviar", "pedir_oracao", "ger_criar_conta", "ger_criar_quitados", "ger_criar_lote", "trocar_pin", "desafio_responder", "amigo_enviar"]);
let bt = null, btEm = 0; const marcar = b => { if (b && b.matches(".btn:not(.claro):not(.tz-seg)")) { bt = b; btEm = performance.now(); } };
doc.addEventListener("click", e => marcar(e.target.closest && e.target.closest(".btn")), true); doc.addEventListener("submit", e => marcar(e.target.querySelector('[type="submit"]')), true);
const espera = ms => new Promise(r => setTimeout(r, ms));
const _rpc = rpc; rpc = async function(fn, args){
  const b = bt && performance.now() - btEm < 80 && bt.offsetParent ? bt : null; if (!b || b._tz || calmo) return _rpc(fn, args); bt = null; b._tz = 1; const fim = FINAL.has(fn), ini = performance.now(); let lig = false, tm;
  const ligar = () => { if (!b.isConnected) return; lig = true; soltar(); b.style.setProperty("--h", b.offsetHeight + "px"); b.classList.add("tz-bar"); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add("vai"))); };
  const limpar = () => { clearTimeout(tm); b._tz = 0; b.classList.remove("tz-bar", "vai", "cheia", "tz-pronto"); };
  if (fim) ligar(); else tm = setTimeout(ligar, 350);
  try { const r = await _rpc(fn, args); clearTimeout(tm); if (r && r.erro) { limpar(); return r; }
    if (lig && b.isConnected) { if (fim) await espera(Math.max(0, 520 - (performance.now() - ini))); b.classList.add("cheia"); await espera(170); if (fim) { b.classList.add("tz-pronto"); await espera(430); } }
    setTimeout(limpar, fim ? 60 : 0); return r; } catch (e) { limpar(); throw e; } };

/* 7 · menu que nasce do botão de perfil */
const cm = doc.querySelector("#c-menu"), md = doc.querySelector("#modal");
if (cm) cm.addEventListener("click", () => { const r = cm.getBoundingClientRect(); md.style.setProperty("--mx", Math.max(10, innerWidth - r.right) + "px"); md.style.setProperty("--my", r.bottom + 8 + "px"); md.classList.add("tz-menu"); });
const _am = abrirModal; abrirModal = function(h){ md.classList.remove("tz-menu"); return _am.apply(this, arguments); };

/* 8 · busca que abre a partir da lupa */
function buscas(){ doc.querySelectorAll("#g-busca2:not(.tz-busca),#gh-q:not(.tz-busca)").forEach(i => { i.classList.add("tz-busca", "com-lupa"); if (!i.getAttribute("aria-label")) i.setAttribute("aria-label", i.placeholder); const v = () => i.classList.toggle("aberta", doc.activeElement === i || !!i.value); i.addEventListener("focus", v); i.addEventListener("blur", v); i.addEventListener("input", v); v(); }); }

/* 9 · o valor acompanha o dedo no controle de zoom */
function regua(){ doc.querySelectorAll("#sb-zoom:not(.tz-r),#rc-zoom:not(.tz-r)").forEach(i => { i.classList.add("tz-r"); const w = doc.createElement("span"); w.className = "tz-rw"; i.before(w); const o = doc.createElement("output"); o.className = "tz-b"; w.append(i, o); let ant = 0, tm;
  const pos = () => { const p = (i.value - i.min) / (i.max - i.min); i.style.setProperty("--v", p * 100 + "%"); o.style.left = `calc(${p * 100}% + ${(.5 - p) * 26}px)`; o.textContent = Number(i.value).toFixed(1).replace(".", ",") + "x"; return p; };
  i.addEventListener("input", () => { const p = pos(), v = (p - ant) * 260; ant = p; o.style.setProperty("--g", Math.max(-22, Math.min(22, v)) + "deg"); clearTimeout(tm); tm = setTimeout(() => o.style.setProperty("--g", "0deg"), 60); }); i.addEventListener("pointerdown", () => { ant = pos(); w.classList.add("on"); }); ["pointerup", "pointercancel", "blur"].forEach(k => i.addEventListener(k, () => w.classList.remove("on"))); pos(); setInterval(() => i.isConnected && !w.classList.contains("on") && pos(), 700); }); }

/* 10 · coração de líquido no mural de oração */
let nco = 0; window.coracaoLiquido = on => { const k = "tzc" + (++nco), H = "M12 20.6S3.200 15.400 3.200 9.200C3.200 6.300 5.400 4.300 8 4.300c1.700 0 3.200.9 4 2.300.8-1.400 2.300-2.300 4-2.300 2.600 0 4.800 2 4.800 4.900 0 6.200-8.800 11.400-8.800 11.400z".replace(/(\.\d)00/g, "$1"); return `<svg class="tz-co" viewBox="0 0 24 24" aria-hidden="true"><clipPath id="${k}"><path d="${H}"/></clipPath><g clip-path="url(#${k})"><g class="tz-nv"><path class="tz-on" d="M-24 3Q-18 0 -12 3T0 3T12 3T24 3T36 3T48 3V34H-24Z"/></g></g><path class="tz-ct" d="${H}"/></svg>`; };

window.tzPil = () => { delete ultima["abas-c"]; delete ultima["abas-g"]; delete ultima["abas-r"]; abas(); };
let ag = false; const tudo = () => { ag = false; esqueletos(); segurar(); buscas(); regua(); abas(); }; const agendar = () => { if (!ag) { ag = true; requestAnimationFrame(tudo); } };
new MutationObserver(ms => { if (ms.some(m => m.type === "childList" ? !(m.target.classList && m.target.classList.contains("tz-esq")) : /button/i.test(m.target.tagName) || m.target.classList.contains("hidden") !== (m.oldValue || "").includes("hidden"))) agendar(); }).observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
addEventListener("resize", () => { for (const k in ultima) delete ultima[k]; agendar(); }); tudo();

const cs = doc.createElement("style"); cs.textContent = `
.tz-ima{transition:translate .08s linear!important}${IMA.split(",").map(s => s + ":not(.tz-ima)").join(",")}{transition:translate .5s cubic-bezier(.3,1.9,.5,1),background-color .2s,transform .15s}
.lembrar .chave:after{transition:transform .38s cubic-bezier(.35,1.55,.5,1),width .18s ease,background-color .2s}.lembrar:active .chave:after{width:28px}.lembrar:active input:checked+.chave:after{transform:translateX(10px)}
.tz-nav,.seg.tz-s{position:relative;isolation:isolate}.tz-pil{position:absolute;z-index:-1;border-radius:99px;pointer-events:none}.tz-nav .tz-pil{background:rgba(245,194,63,.3)}#abas-g .tz-pil{background:rgba(124,196,255,.17)}.seg .tz-pil{border-radius:11px}.seg.tz-s button.on{background:none!important}.seg.tz-s button{transition:color .25s}
.vazio.tz-esq{padding:0;text-align:left;border:0;background:none;box-shadow:none;display:block;width:100%}.tz-esq i{display:block;height:13px;border-radius:7px;width:72%;background:linear-gradient(100deg,var(--tz1) 35%,var(--tz2) 50%,var(--tz1) 65%) 0 0/220% 100% fixed;animation:tzBr 1.250s linear infinite}.tz-esq i.c{width:44%;height:10px}.tz-esq i.b{width:42px;height:42px;border-radius:50%;flex:none}.tz-esq i.g{width:100%;height:118px;border-radius:14px}
:root{--tz1:#EBDFCC;--tz2:#F8F0E2}html.noite{--tz1:#33271F;--tz2:#46372C}html.gtema{--tz1:#262A35;--tz2:#3B4150}@keyframes tzBr{from{background-position:110vw 0}to{background-position:-110vw 0}}
.tz-l{display:flex;align-items:center;gap:12px;padding:14px 16px}.tz-l>div{flex:1;display:grid;gap:8px}.tz-l+.tz-l{border-top:1px solid var(--linha)}.tz-c{display:grid;gap:10px;margin:12px 0;padding:14px;border-radius:18px;border:1px solid var(--linha);background:var(--creme)}
.tz-rev{-webkit-mask:linear-gradient(100deg,#000 42%,transparent 58%) 0 0/250% 100% no-repeat;mask:linear-gradient(100deg,#000 42%,transparent 58%) 0 0/250% 100% no-repeat;animation:tzRv .7s cubic-bezier(.3,.6,.3,1) both}@keyframes tzRv{from{-webkit-mask-position:100% 0;mask-position:100% 0}to{-webkit-mask-position:0 0;mask-position:0 0}}
.btn.tz-seg{position:relative;overflow:hidden;background:#F0C9C0!important;color:#fff!important;border-color:transparent!important;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;isolation:isolate}.btn.tz-seg:before{content:"";position:absolute;inset:0;z-index:-1;background:#B23A1E;transform:scaleX(0);transform-origin:left;transition:transform .25s ease}.btn.tz-seg span{color:#8C2414;transition:color .3s}.btn.tz-seg.indo:before{transform:scaleX(1);transition:transform .9s linear}.btn.tz-seg.indo span,.btn.tz-seg.feito span{color:#fff}.btn.tz-seg.feito:before{transform:none;transition:none}.btn.tz-seg.feito{animation:tzPop .32s}.btn.tz-seg.nao{animation:tzNao .35s}@keyframes tzPop{40%{transform:scale(.95)}}@keyframes tzNao{25%{transform:translateX(-5px)}50%{transform:translateX(5px)}75%{transform:translateX(-3px)}}
.btn.tz-bar{position:relative;overflow:hidden;height:var(--h);min-height:0!important;padding-top:0!important;padding-bottom:0!important;color:transparent!important;opacity:1!important;box-shadow:none!important;transition:height .24s cubic-bezier(.4,0,.2,1),margin .24s cubic-bezier(.4,0,.2,1),background-color .2s!important}.btn.tz-bar *{opacity:0}
.btn.tz-bar.vai:not(.tz-pronto){height:10px;margin-top:calc((var(--h) - 10px)/2 + 12px);margin-bottom:calc((var(--h) - 10px)/2);border-radius:99px;border-width:0;background:var(--tz1)!important}#tela-login .btn.tz-bar.vai:not(.tz-pronto){background:rgba(255,246,232,.2)!important}
.btn.tz-bar:after{content:"";position:absolute;inset:0;border-radius:inherit;background:#F5C23F;transform:scaleX(0);transform-origin:left;opacity:0}html.gtema .btn.tz-bar:after{background:#C98F0B}.btn.tz-bar.vai:after{opacity:1;transform:scaleX(.82);transition:transform 1.600s cubic-bezier(.1,.7,.3,1) .12s}.btn.tz-bar.cheia:after{transform:none;transition:transform .16s linear}
.btn.tz-bar.tz-pronto{height:var(--h);background:#2E9E5B!important;border-color:#2E9E5B!important}.btn.tz-pronto:after{display:none}.btn.tz-pronto:before{content:"Pronto ✓";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:17px;font-weight:700;animation:tzTx .3s}@keyframes tzTx{from{opacity:0;transform:scale(.8)}}
#modal.tz-menu{align-items:flex-start;justify-content:flex-end;background:rgba(59,36,24,.28)}#modal.tz-menu .folha{width:min(310px,calc(100vw - 24px));margin:var(--my) var(--mx) 0 0;border-radius:22px;padding:18px 16px;max-height:calc(100dvh - var(--my) - 16px);overflow:auto;box-shadow:0 18px 50px rgba(0,0,0,.35);transform-origin:calc(100% - 20px) -14px;animation:tzMn .42s cubic-bezier(.25,1.35,.45,1)}@keyframes tzMn{from{opacity:0;transform:scale(.12)}45%{opacity:1}}#modal.tz-menu .folha>*{animation:tzIt .3s .08s both}@keyframes tzIt{from{opacity:0;transform:translateY(-8px)}}
input.tz-busca{display:block;width:48px;height:48px;border-radius:24px;cursor:pointer;transition:width .42s cubic-bezier(.25,1.1,.4,1);margin-left:0}input.tz-busca::placeholder{color:transparent;transition:color .25s .15s}input.tz-busca.aberta{width:100%;cursor:text}input.tz-busca.aberta::placeholder{color:var(--cinza)}
.tz-rw{position:relative;display:block;flex:1;min-width:0}.tz-r{-webkit-appearance:none;appearance:none;display:block;width:100%!important;height:26px;margin:0;background:linear-gradient(90deg,var(--mostarda) var(--v),var(--linha) var(--v)) center/100% 6px no-repeat!important;border:0!important;padding:0!important}.tz-r::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:50%;background:#fff;border:0;box-shadow:0 2px 7px rgba(0,0,0,.35);transition:scale .2s}.tz-rw.on .tz-r::-webkit-slider-thumb{scale:1.15}
.tz-b{position:absolute;bottom:34px;padding:5px 10px 6px;border-radius:10px;background:#3A2414;color:#FFF6E8;font-size:14px;font-weight:700;white-space:nowrap;pointer-events:none;translate:-50% 0;rotate:var(--g,0deg);transform-origin:50% 130%;opacity:0;scale:.5;transition:opacity .18s,scale .3s cubic-bezier(.3,1.7,.5,1),rotate .35s cubic-bezier(.3,2,.5,1)}.tz-b:after{content:"";position:absolute;left:50%;bottom:-4px;width:10px;height:10px;margin-left:-5px;background:inherit;rotate:45deg;border-radius:2px}.tz-rw.on .tz-b{opacity:1;scale:1}
.co-bt{display:inline-flex;align-items:center;gap:8px;border:0;background:none;color:var(--cafe);font:inherit;font-size:15px;font-weight:700;padding:6px 2px;cursor:pointer}.tz-co{width:34px;height:34px;overflow:visible}.tz-ct{fill:none;stroke:#D8432F;stroke-width:1.700}.tz-on{fill:#D8432F}.tz-nv{transform:translateY(23px);transition:transform .95s cubic-bezier(.35,.1,.3,1)}.on .tz-nv{transform:translateY(-4px)}.co-bt.mexe .tz-on{animation:tzOn .7s linear infinite}@keyframes tzOn{to{transform:translateX(-24px)}}.co-bt.mexe .tz-co{animation:tzBt .5s .8s cubic-bezier(.3,1.8,.5,1)}@keyframes tzBt{40%{transform:scale(1.22)}}
@media (prefers-reduced-motion:reduce){.tz-esq i,#modal.tz-menu .folha,#modal.tz-menu .folha>*{animation:none}.tz-nv,input.tz-busca{transition:none}}`; doc.head.append(cs);
})();
