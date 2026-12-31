/* ================= QUEM É O MAIOR? — efeitos de som e cenário =================
   Os sons são montados aqui mesmo (sem arquivo): sopros, tambores, cartas e um coro. */
{
let X = null, saida = null, ruido = null, mudo = false; try { mudo = localStorage.getItem("aga_qm_mudo") === "1"; } catch (e) {}
function liga(ctx){ /* volume cheio, com um compressor para não estourar */
  const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.knee.value = 10; c.ratio.value = 5; c.attack.value = .002; c.release.value = .16; const g = ctx.createGain(); g.gain.value = 1.25; g.connect(c); c.connect(ctx.destination);
  const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return { ctx, g, b }; }
/* tom com corpo: f pode deslizar até f2 */
function tom(o, t, f, dur, v, tp = "triangle", f2, corte){ const c = o.ctx, s = c.createOscillator(), g = c.createGain(); s.type = tp; s.frequency.setValueAtTime(f, t); if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); let u = s; if (corte) { const q = c.createBiquadFilter(); q.type = "lowpass"; q.frequency.setValueAtTime(corte * 2.6, t); q.frequency.exponentialRampToValueAtTime(corte, t + dur * .7); s.connect(q); u = q; } u.connect(g); g.connect(o.g); s.start(t); s.stop(t + dur + .02); }
function ar(o, t, dur, v, f, f2, tp = "bandpass", q = 1, sobe){ const c = o.ctx, s = c.createBufferSource(), g = c.createGain(), k = c.createBiquadFilter(); s.buffer = o.b; s.loop = true; k.type = tp; k.Q.value = q; k.frequency.setValueAtTime(f, t); if (f2) k.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (sobe ? dur * .75 : .004)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(k); k.connect(g); g.connect(o.g); s.start(t, (f * 7 % 13) / 10); s.stop(t + dur + .02); }
const metal = (o, t, f, d, v) => { tom(o, t, f, d, v * .55, "sawtooth", null, 1500); tom(o, t, f * 1.004, d, v * .45, "sawtooth", null, 1200); tom(o, t, f / 2, d, v * .3, "square", null, 500); };
const bumbo = (o, t, v = 1) => { tom(o, t, 170, .42, v, "sine", 42); ar(o, t, .09, v * .5, 900, 200, "lowpass"); };
const sino = (o, t, f, v) => { tom(o, t, f, 1.5, v, "sine"); tom(o, t, f * 2.76, .8, v * .35, "sine"); tom(o, t, f * 5.4, .35, v * .18, "sine"); };
const papel = (o, t, v = .7) => { ar(o, t, .1, v, 1500, 4200, "bandpass", .8); ar(o, t + .055, .05, v * 1.1, 2600, 900, "bandpass", 1.2); tom(o, t + .06, 210, .07, v * .4, "sine", 90); };
const SONS = {
  toque(o, t){ tom(o, t, 260, .1, .6, "sine", 120); ar(o, t, .04, .5, 2500); tom(o, t + .05, 880, .12, .3); },
  vez(o, t){ metal(o, t, 392, .16, .5); metal(o, t + .17, 392, .1, .4); metal(o, t + .29, 587, .5, .6); bumbo(o, t + .29, .6); },
  tique(o, t){ tom(o, t, 1250, .05, .45, "square", null, 3000); tom(o, t, 620, .07, .4, "sine"); },
  a0(o, t){ bumbo(o, t, 1.1); bumbo(o, t + .2, 1.2); ar(o, t + .2, .8, .45, 320, 70, "lowpass"); metal(o, t + .2, 110, .7, .5); },
  a1(o, t){ [523, 659, 784, 988, 1319].forEach((f, i) => { tom(o, t + i * .085, f, .32, .45, "sine"); tom(o, t + i * .085, f * 4, .08, .14, "sine"); }); bumbo(o, t + .43, .5); },
  a2(o, t){ ar(o, t, .5, 1.1, 350, 5200, "bandpass", 1.4, true); tom(o, t, 180, .48, .35, "sawtooth", 1500, 1600); ar(o, t + .48, .22, .8, 5200, 700, "bandpass", 1); bumbo(o, t + .48, .6); },
  a3(o, t){ [262, 330, 392, 523].forEach((f, i) => { metal(o, t + i * .03, f, .75, .3); }); for (let i = 0; i < 14; i++) ar(o, t + .1 + (i * .137 % 1) * .7, .03, .55, 1300 + i * 90 % 700, null, "bandpass", 1.5); bumbo(o, t, .7); },
  a4(o, t){ for (let i = 0; i < 7; i++) { tom(o, t + i * .05, 1700 - i * 170, .05, .4, "sawtooth", 300, 3200); ar(o, t + i * .05, .035, .6, 4200, 1500, "highpass"); } tom(o, t + .36, 95, .55, .6, "sawtooth", 60, 700); bumbo(o, t + .36, .8); },
  cartas(o, t, n = 4){ for (let i = 0; i < n; i++) papel(o, t + i * .09, .75); },
  numero(o, t, k = 0){ tom(o, t, 330 * Math.pow(2, k * 2 / 12), .16, .5, "triangle"); tom(o, t, 165 * Math.pow(2, k * 2 / 12), .1, .5, "sine", 80); ar(o, t, .03, .45, 3000); },
  rufo(o, t, dur = 2){ const n = Math.floor(dur * 17); for (let i = 0; i < n; i++) { const p = i / n; ar(o, t + dur * p, .07, .12 + .38 * p * p, 1100 + 500 * p, 500, "bandpass", .7); tom(o, t + dur * p, 130, .06, .1 + .28 * p, "sine", 80); } },
  venci(o, t){ bumbo(o, t, 1.2); ar(o, t, 1, .4, 7000, 3000, "highpass"); [[0, 523], [.13, 523], [.26, 523], [.39, 698], [.62, 659], [.75, 698], [.88, 880]].forEach(([d, f], i) => { metal(o, t + d, f, i === 6 ? .85 : .17, .55); metal(o, t + d, f * .75, i === 6 ? .85 : .17, .3); }); bumbo(o, t + .39, .8); bumbo(o, t + .88, 1.2); },
  perdi(o, t){ bumbo(o, t, 1); [[0, 311], [.2, 294], [.4, 277]].forEach(([d, f]) => metal(o, t + d, f, .19, .45)); tom(o, t + .6, 262, .75, .45, "sawtooth", 175, 900); },
  outro(o, t){ bumbo(o, t, 1.1); metal(o, t, 392, .14, .45); metal(o, t + .15, 523, .4, .5); },
  empate(o, t){ [0, .24].forEach(d => { [1, 1.48, 2.09, 2.74, 3.93].forEach((k, i) => tom(o, t + d, 520 * k, .55 - i * .07, .23, "square", null, 5200)); ar(o, t + d, .12, .8, 4800, 2200, "highpass"); bumbo(o, t + d, .7); }); },
  jesus(o, t){ ar(o, t, 1, .6, 300, 6500, "bandpass", .9, true); bumbo(o, t + .95, 1.2);
    /* coro em três acordes que sobem */ [[.0, [262, 330, 392]], [.95, [349, 440, 523]], [1.9, [392, 494, 587, 784]]].forEach(([d, ac], k) => ac.forEach(f => [.994, 1, 1.007].forEach(z => { const c = o.ctx, s = c.createOscillator(), g = c.createGain(), q = c.createBiquadFilter(), u = t + d, L = k === 2 ? 2.1 : 1.15; s.type = "sawtooth"; s.frequency.value = f * z; q.type = "bandpass"; q.frequency.value = 900; q.Q.value = .7; g.gain.setValueAtTime(.0001, u); g.gain.linearRampToValueAtTime(.17, u + .22); g.gain.setValueAtTime(.17, u + L * .6); g.gain.exponentialRampToValueAtTime(.0001, u + L); s.connect(q); q.connect(g); g.connect(o.g); s.start(u); s.stop(u + L + .05); })));
    [1047, 1319, 1568, 2093, 2637].forEach((f, i) => sino(o, t + .95 + i * .14, f, .22)); bumbo(o, t + 1.9, 1); },
  junta(o, t, n = 4){ for (let i = 0; i < n + 2; i++) papel(o, t + i * .045, .55); ar(o, t, .4, .5, 500, 2600, "bandpass", 1, true); },
  fora(o, t){ tom(o, t, 440, .9, .5, "sawtooth", 70, 900); bumbo(o, t + .85, 1.1); },
  campeao(o, t){ SONS.venci(o, t); [1047, 1319, 1568, 2093].forEach((f, i) => sino(o, t + 1.05 + i * .11, f, .25)); [523, 659, 784].forEach(f => metal(o, t + 1.75, f, 1.2, .35)); bumbo(o, t + 1.75, 1.2); },
};
window._qmSom = (k, a, em = 0) => { if (mudo) return; try { if (!X) X = liga(new (window.AudioContext || window.webkitAudioContext)()); if (X.ctx.state !== "running") X.ctx.resume(); SONS[k](X, X.ctx.currentTime + .01 + em, a); } catch (e) {} };
window._qmSom.liga = liga; window._qmSom.lista = SONS; window._qmMudo = v => { if (v !== undefined) { mudo = !!v; try { localStorage.setItem("aga_qm_mudo", mudo ? "1" : "0"); } catch (e) {} } return mudo; };

/* ---------- cenário: uma cidade antiga no fim da tarde; cada atributo muda o céu e o que acontece nele ---------- */
const casa = (x, y, w, h, j = 1) => `<path d="M${x} ${y}h${w}v${h}h-${w}z"/>${j ? `<path class="luz" d="M${x + w * .38} ${y + h * .3}h${w * .22}v${Math.min(9, h * .25)}h-${w * .22}z"/>` : ""}`;
const palma = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0C-1-18 2-30 7-42l4 1C6-29 4-16 4 0z"/><path d="M9-42C-2-50-13-46-18-36-9-41 1-42 9-42zM9-42C2-55-6-58-15-55-5-52 3-48 9-42zM9-42C12-56 21-60 30-56 21-53 14-48 9-42zM9-42C20-49 31-45 35-34 27-40 18-42 9-42zM9-42C12-34 11-26 6-21 5-30 6-37 9-42z"/></g>`;
const gente = Array.from({ length: 15 }, (_, i) => { const x = i * 29 - 4, y = 60 + (i * 37 % 17), b = i % 3; return `<g style="--d:${-(i * .23 % 1)}s"><circle cx="${x}" cy="${y}" r="9"/><path d="M${x - 13} 130V${y + 21}q0-10 13-10t13 10V130z"/>${b ? `<path d="M${x - 11} ${y + 20}L${x - 17} ${y - 16}l6-2 7 34z"/>` : ""}${b !== 1 ? `<path d="M${x + 11} ${y + 20}L${x + 18} ${y - 18}l-6-2-8 36z"/>` : ""}</g>`; }).join("");
const raio = "M34 0L8 52h16L12 100 52 36H32L48 0z";
const pedra = [[8, 22, 30, 0], [84, 14, 22, 1], [16, 52, 18, 2], [90, 46, 34, .6], [4, 76, 24, 1.5], [82, 70, 20, 2.3]].map(([x, y, s, d]) => `<svg viewBox="0 0 40 34" style="left:${x}%;top:${y}%;width:${s}px;--d:${-d}s"><path d="M4 20L12 4l14-3 11 12-3 15-17 5z" fill="#3A0A08"/><path d="M12 4l14-3 11 12-14 2z" fill="#8E2A17"/></svg>`).join("");
const astros = Array.from({ length: 34 }, (_, i) => `<i style="left:${i * 61 % 100}%;top:${i * 37 % 74}%;--s:${2 + i % 4}px;--d:${-(i * .31 % 3)}s"></i>`).join("");
const riscos = Array.from({ length: 16 }, (_, i) => `<i style="top:${i * 6.2 + (i * 7 % 5)}%;--w:${90 + i * 53 % 170}px;--h:${2 + i % 4}px;--d:${-(i * .37 % 1.1)}s;--t:${.55 + i % 5 * .13}s"></i>`).join("");
window._qmFundo = () => `<div class="qm-bg" aria-hidden="true"><div class="ceu"></div>${["0", "1", "2", "3", "4", "js"].map(k => `<div class="ceu c-${k}"></div>`).join("")}
  <div class="sol"></div><div class="raios"></div><div class="fx f0">${pedra}</div><div class="fx f1">${astros}<svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M30 60L95 32l62 40 70-42 60 50 82-34M157 72l-20 66 84 30 66-88" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/></svg></div><div class="fx f2">${riscos}</div><div class="fx f4"><svg viewBox="0 0 60 100" style="left:4%;top:9%;--d:0s"><path d="${raio}"/></svg><svg viewBox="0 0 60 100" style="right:3%;top:20%;--d:-.7s"><path d="${raio}"/></svg><svg viewBox="0 0 60 100" style="left:12%;top:52%;--d:-1.2s"><path d="${raio}"/></svg></div>
  <svg class="terra" viewBox="0 0 400 230" preserveAspectRatio="xMidYMax slice"><g fill="#000" fill-opacity=".2"><path d="M0 120L46 70l30 24 52-60 48 50 34-28 54 54 44-40 40 34 52-42v170H0z"/></g>
    <g fill="#14060F" fill-opacity=".5"><path d="M0 142q90-34 190-12t210-20v120H0z"/>${casa(52, 100, 30, 40)}${casa(78, 88, 22, 50)}${casa(98, 106, 34, 36, 0)}${casa(126, 78, 18, 60)}${casa(142, 98, 36, 40)}${casa(176, 108, 26, 30)}${casa(250, 92, 26, 40)}${casa(274, 78, 34, 52)}${casa(306, 96, 28, 32)}${casa(332, 84, 18, 40)}<path d="M126 78v-5h4v5zM133 78v-5h4v5zM140 78v-5h4v5zM332 84v-5h4v5zM339 84v-5h4v5zM346 84v-5h4v5z"/></g>
    <g fill="#12050E" fill-opacity=".82"><path d="M0 176q70-28 160-8t240-12v74H0z"/>${palma(34, 176, 1.35)}${palma(366, 168, 1.6)}${palma(338, 170, .95)}</g></svg>
  <svg class="fx f3 povo" viewBox="0 0 400 130" preserveAspectRatio="xMidYMin slice"><g fill="#22031F">${gente}</g></svg><div class="pontos"></div></div>`;
const st = document.createElement("style"); st.textContent = `
.qm-bg{position:absolute!important;inset:0;z-index:-1;overflow:hidden;max-width:none!important;width:100%;pointer-events:none;background:#5B1B3B}.qm-bg>*{position:absolute}
.qm-bg .ceu{inset:0;background:linear-gradient(#3A1757 0,#A62E5F 34%,#F0693A 62%,#FFC04D 82%)}.qm-bg .ceu[class*=c-]{opacity:0;transition:opacity .45s}
.qm-bg .c-0{background:linear-gradient(#4D0710,#C5221B 45%,#FF7A29 85%)}.qm-bg .c-1{background:linear-gradient(#120B3D,#3B2AA0 55%,#8C6BEA)}.qm-bg .c-2{background:linear-gradient(#04386B,#0A86C2 50%,#6FE3F0)}.qm-bg .c-3{background:linear-gradient(#3F0B52,#B3258A 52%,#FF7FB0)}.qm-bg .c-4{background:linear-gradient(#03302C,#0C8A57 52%,#A6E84B)}.qm-bg .c-js{background:radial-gradient(circle at 50% 38%,#FFF7D0,#FFCB45 42%,#C77A06)}
${["0", "1", "2", "3", "4", "js"].map(k => `.qm[data-tema="${k}"] .c-${k}`).join()}{opacity:1!important}
.qm-bg .sol{left:50%;top:44%;width:190px;height:190px;margin-left:-95px;border-radius:50%;background:radial-gradient(#FFF3BE,#FFD257 58%,rgba(255,190,60,0) 71%);opacity:.8}
.qm-bg .raios{left:50%;top:50%;width:230vmax;height:230vmax;margin:-115vmax;background:repeating-conic-gradient(rgba(255,240,190,.17) 0 7deg,transparent 7deg 18deg);animation:qbG 60s linear infinite}.qm[data-tema] .raios{animation-duration:26s}@keyframes qbG{to{transform:rotate(360deg)}}
.qm-bg .pontos{inset:0;background:radial-gradient(circle,rgba(20,4,20,.5) 1.5px,transparent 1.9px) 0 0/9px 9px;-webkit-mask-image:linear-gradient(#000,transparent 36%,transparent 66%,#000);mask-image:linear-gradient(#000,transparent 36%,transparent 66%,#000)}
.qm-bg .terra{left:0;right:0;bottom:0;width:100%;height:46%}.qm-bg .luz{fill:#FFD46A;fill-opacity:.95}
.qm-bg .fx{inset:0;opacity:0;transition:opacity .3s}.qm-bg .fx *{animation-play-state:paused}${[0, 1, 2, 3, 4].map(k => `.qm[data-tema="${k}"] .f${k}`).join()}{opacity:1}${[0, 1, 2, 3, 4].map(k => `.qm[data-tema="${k}"] .f${k} *`).join()}{animation-play-state:running!important}
.qm-bg .f0 svg{position:absolute;animation:qbP 2.6s var(--d) ease-in-out infinite alternate}@keyframes qbP{to{transform:translateY(-34px) rotate(38deg)}}
.qm-bg .f1 svg{position:absolute;inset:0;width:100%;height:66%}.qm-bg .f1 i{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:#fff;animation:qbS 1.5s var(--d) infinite alternate}@keyframes qbS{from{opacity:.25}to{transform:scale(1.7)}}
.qm-bg .f2 i{position:absolute;left:100%;width:var(--w);height:var(--h);border-radius:9px;background:linear-gradient(90deg,#fff,transparent);opacity:.75;animation:qbV var(--t) var(--d) linear infinite}@keyframes qbV{to{transform:translateX(calc(-100vw - 100% - 60px))}}
.qm-bg .povo{top:auto;bottom:0;width:100%;height:24%}.qm-bg .povo g g{animation:qbB .42s var(--d) ease-in-out infinite alternate}@keyframes qbB{to{transform:translateY(-13px)}}
.qm-bg .f4 svg{position:absolute;width:74px;fill:#F4FF8A;animation:qbR 1.9s var(--d) infinite}@keyframes qbR{0%,100%{opacity:0}4%,12%,20%{opacity:1}8%,16%{opacity:.2}34%{opacity:0}}
@media (min-width:700px){.qm-bg .terra{height:auto;aspect-ratio:400/230;bottom:-12vw}}
`; document.head.append(st);
}
