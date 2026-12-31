/* AgaBank · Início do cliente: "Agora no retiro". Mostra o que está rolando, onde é, quanto falta e o check-in; antes do retiro, a contagem regressiva */
(() => {
const banco = $("#aba-c-banco"), acoes = banco && banco.querySelector(".acoes-banco"); if (!acoes) return;
const INICIO = new Date(2027, 1, 5).getTime(), FIM = new Date(2027, 1, 11).getTime(), H = 3600e3;
const IC = { culto: "hands-praying", palestra: "microphone", refeicao: "fork-knife", atividade: "flag-checkered", livre: "smiley" };
const hora = d => { const x = new Date(d); return x.getHours() + "h" + (x.getMinutes() ? String(x.getMinutes()).padStart(2, "0") : ""); };
const dia0 = d => { const x = new Date(d); return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
const quandoE = d => { const n = Math.round((dia0(d) - dia0(Date.now())) / 864e5); return (n === 0 ? "Hoje" : n === 1 ? "Amanhã" : ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][new Date(d).getDay()]) + ", " + hora(d); };
const falta = ms => { const m = Math.max(1, Math.ceil(ms / 60e3)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`; };
const fimDe = (a, l) => { if (a.fim) return +new Date(a.fim); const i = +new Date(a.inicio), p = l.find(b => +new Date(b.inicio) > i); return Math.min(i + H, p ? +new Date(p.inicio) : Infinity); };
const el = document.createElement("div"); el.id = "agora"; el.className = "hidden"; $("#c-extrato").after(el);
let lista = null, em = 0, antes = "", pedindo = false;

function desenhar(){
  if (!lista) return; const t = Date.now(), l = lista.slice().sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
  const at = l.filter(a => +new Date(a.inicio) <= t && t < fimDe(a, l)).pop(), px = l.find(a => +new Date(a.inicio) > t), alvo = l.length ? +new Date(l[0].inicio) : INICIO;
  let h = "", cls = "";
  const lugar = a => a.local ? `<span class="ag-lu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.5s7-6.2 7-11.7a7 7 0 1 0-14 0c0 5.5 7 11.7 7 11.7z"/><circle cx="12" cy="9.7" r="2.6"/></svg>${esc(a.local)}</span>` : "";
  const ck = a => { const i = +new Date(a.inicio), aberto = t >= i - 15 * 60e3 && t <= (a.fim ? +new Date(a.fim) : i + 2 * H);
    return a.fiz_checkin ? `<div class="ag-ok">${icone("check-circle")} Sua presença está garantida!</div>` : a.checkin_valor > 0 && aberto ? `<button type="button" class="btn ag-ck">Fazer check-in e ganhar ${agTxt(a.checkin_valor)}</button>` : ""; };
  if (at) { const i = +new Date(at.inicio), f = fimDe(at, l), p = Math.round(Math.min(1, (t - i) / (f - i)) * 100); cls = "vivo";
    h = `<div class="ag-r"><i class="ag-pt"></i>Acontecendo agora</div><b class="ag-t">${esc(at.titulo)}</b><div class="ag-m">${lugar(at)}<span>até ${hora(f)}</span></div>
      <div class="ag-b" role="img" aria-label="${p}% da atividade já passou"><i style="width:${p}%"></i></div>${ck(at)}<div class="ag-fig">${icone(IC[at.tipo] || "confetti")}</div>`;
    if (px) h += `<button type="button" class="ag-px"><span>Depois</span><b>${esc(px.titulo)}</b><em>${dia0(px.inicio) === dia0(t) ? hora(px.inicio) : quandoE(px.inicio)}</em></button>`;
  } else if (px && (t >= alvo || alvo - t < 12 * H)) { const f = +new Date(px.inicio) - t; cls = "vem";
    h = `<div class="ag-r">${f < H ? "Já vai começar" : "A seguir no retiro"}</div><b class="ag-t">${esc(px.titulo)}</b><div class="ag-m">${lugar(px)}<span>${f < 3 * H ? "começa em <strong>" + falta(f) + "</strong>" : quandoE(px.inicio)}</span></div>${ck(px)}<div class="ag-fig">${icone(IC[px.tipo] || "confetti")}</div>`;
  } else if (t < alvo) { const f = alvo - t, comHora = l.length > 0, d = comHora ? Math.floor(f / 864e5) : Math.round((dia0(alvo) - dia0(t)) / 864e5); cls = "conta";
    const c = (n, r) => `<div><b>${n}</b><small>${r}</small></div>`;
    h = `<div class="ag-r">Contagem regressiva</div><div class="ag-c">${c(d, d === 1 ? "dia" : "dias")}${comHora ? c(Math.floor(f % 864e5 / H), Math.floor(f % 864e5 / H) === 1 ? "hora" : "horas") + c(Math.floor(f % H / 60e3), "min") : ""}</div><div class="ag-m"><span>${d > 7 ? "para a gente se ver no retiro. Já convidou alguém?" : "Prepare a mala, o retiro está chegando!"}</span></div><div class="ag-fig">${icone("tent")}</div>`;
  }
  el.classList.toggle("hidden", !h); if (h === antes) return; antes = h; el.className = cls + (h ? "" : " hidden"); el.innerHTML = h;
  const b = el.querySelector(".ag-ck"); if (b) b.onclick = ev => { ev.stopPropagation(); abrirScanner("Check-in", "Aponte a câmera para o QR Code da atividade."); };
}
el.onclick = () => { if (!el.classList.contains("conta")) irRetiroC("programacao"); };
async function buscar(){
  if (pedindo || !window.sessao && typeof sessao === "undefined" || !sessao || sessao.papel !== "cliente") return; pedindo = true;
  try { const r = await rpc("programacao", { p_token: sessao.token }); lista = Array.isArray(r) ? r : []; em = Date.now(); } catch (e) { if (!lista && Date.now() < INICIO) lista = []; }
  pedindo = false; desenhar(); }
const visivel = () => !document.hidden && banco.offsetParent !== null;
setInterval(() => { if (!visivel()) return; if (Date.now() - em > 180e3) buscar(); else desenhar(); }, 15e3);
new MutationObserver(() => { if (visivel() && Date.now() - em > 4e3) buscar(); }).observe(banco, { attributes: true, attributeFilter: ["class"] });
document.addEventListener("visibilitychange", () => { if (visivel() && Date.now() - em > 20e3) buscar(); });
const _c = carregarCliente; carregarCliente = function(){ const r = _c.apply(this, arguments); if (Date.now() - em > 4e3) buscar(); return r; };
window.agoraTeste = l => { lista = l; em = Date.now(); antes = ""; desenhar(); };
const cs = document.createElement("style"); cs.textContent = `
#agora{position:relative;overflow:hidden;margin:18px 0 4px;padding:16px 18px 18px;border-radius:22px;background:var(--mostarda);color:#3A2414;box-shadow:0 3px 0 #C9951C;cursor:pointer;isolation:isolate}
#agora.conta{cursor:default}#agora.conta .ag-c{margin-top:8px}
.ag-r{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700}
.ag-pt{width:10px;height:10px;border-radius:50%;background:#C8322B;animation:agPt 1.6s ease-out infinite}@keyframes agPt{0%{box-shadow:0 0 0 0 rgba(200,50,43,.55)}100%{box-shadow:0 0 0 10px rgba(200,50,43,0)}}
.ag-t{display:block;font-size:24px;line-height:1.12;margin:6px 84px 0 0;overflow-wrap:anywhere}
.ag-m{display:flex;flex-wrap:wrap;gap:4px 14px;margin:7px 84px 0 0;font-size:15px;line-height:1.3}.ag-lu{display:inline-flex;align-items:center;gap:5px}.ag-lu svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.200;flex:none}
.ag-b{height:7px;border-radius:9px;background:rgba(58,36,20,.18);margin-top:14px;overflow:hidden}.ag-b i{display:block;height:100%;border-radius:9px;background:#3A2414;transition:width .6s}
.ag-fig{position:absolute;right:12px;top:12px;z-index:-1;font-size:76px;line-height:1;color:#3A2414;transform-origin:50% 90%;animation:agFig 3.400s ease-in-out infinite}.ag-fig .ic-a{width:76px;height:76px;margin:0}@keyframes agFig{0%,60%,100%{transform:none}68%{transform:rotate(-9deg)}78%{transform:rotate(8deg)}88%{transform:rotate(-4deg)}}
#agora .ag-ck{margin:14px 0 0;background:#3A2414;color:#FFF6E3;box-shadow:none}.ag-ok{display:flex;align-items:center;gap:7px;margin-top:12px;font-weight:700;font-size:15px}
.ag-px{display:flex;align-items:baseline;gap:8px;width:calc(100% + 36px);margin:16px -18px -18px;padding:12px 18px 13px;border:0;background:rgba(255,250,235,.55);color:inherit;font:inherit;font-size:15px;text-align:left;cursor:pointer}.ag-px b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ag-px em{font-style:normal;white-space:nowrap}
.ag-c{display:flex;gap:20px;margin-top:4px}.ag-c b{display:block;font:400 46px/1 var(--fonte-apoio)}.ag-c small{font-size:15px}
#agora img{filter:brightness(0);opacity:.86}
.ag-c>div:only-child{display:flex;align-items:baseline;gap:8px}
#c-extrato:has(+ #agora:not(.hidden))>:nth-child(n+4){display:none}
@media (prefers-reduced-motion:reduce){.ag-pt,.ag-fig{animation:none}}`; document.head.append(cs);
if (typeof sessao !== "undefined" && sessao) buscar();
})();
