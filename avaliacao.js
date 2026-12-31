/* AgaBank · Que bom, Que pena, Que tal: a avaliação do retiro (vale Agapix)
   Cliente: seção na aba Retiro, com cronômetro até a hora de abrir, depois o formulário (uma vez por pessoa).
   Gerente: Retiro › Liberar para os clientes › Que bom, Que pena, Que tal (liberar antes da hora, encerrar e ler as respostas). */
(() => {
const IC = {
  bom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1z"/></svg>',
  pena: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15.5a4 4 0 0 1-.4-8A5.6 5.6 0 0 1 17.3 8.6 3.5 3.5 0 0 1 17.5 15.500z"/><path d="M8.5 18.500l-.8 2M12.5 18.500l-.8 2M16.5 18.500l-.8 2"/></svg>',
  tal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.500h6M10 21h4"/><path d="M8.8 14.500a6 6 0 1 1 6.4 0c-.6.5-.7 1.2-.7 3h-5c0-1.8-.1-2.5-.7-3z"/></svg>'
};
const Q = [
  ["bom", "Que bom!", "O que você gostou no retiro?", "Que bom que teve…", 10],
  ["pena", "Que pena…", "O que você não gostou muito?", "Que pena que…", 4],
  ["tal", "Que tal?", "O que você queria que o retiro tivesse?", "Que tal se tivesse…", 10]
];
const MAX = 600;
let av = null, dif = 0;
const cliente = () => typeof sessao !== "undefined" && sessao && sessao.papel === "cliente";
const FUSO = "America/Fortaleza";
const quando = d => { const x = new Date(d), h = x.toLocaleTimeString("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit" }).split(":");
  return `${x.toLocaleDateString("pt-BR", { timeZone: FUSO, weekday: "long", day: "numeric", month: "long" })}, às ${Number(h[0])}h${h[1] === "00" ? "" : h[1]}`; };
const curto = d => { const x = new Date(d); return `${x.toLocaleDateString("pt-BR", { timeZone: FUSO, weekday: "short" }).replace(".", "")} ${x.toLocaleDateString("pt-BR", { timeZone: FUSO, day: "2-digit", month: "2-digit" })}, ${Number(x.toLocaleTimeString("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit" }).split(":")[0])}h`; };
const d2 = n => String(n).padStart(2, "0");
const partes = () => { const s = Math.max(0, Math.ceil((new Date(av.abre_em) - (Date.now() + dif)) / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; };
const relogio = () => { const p = partes(); return `<div class="av-rel" role="timer" aria-label="Abre ${quando(av.abre_em)}">${[["dias", p[0]], ["horas", p[1]], ["min", p[2]], ["seg", p[3]]].map(([n, v]) => `<div><b data-av="${n}">${d2(v)}</b><small>${n}</small></div>`).join("<i>:</i>")}</div>`; };
function bater(){
  if (!av || av.aberta || !$(".av-rel")) return;
  const p = partes(); ["dias", "horas", "min", "seg"].forEach((n, i) => $$(`[data-av="${n}"]`).forEach(b => { const t = d2(p[i]); if (b.textContent !== t) b.textContent = t; }));
  if (!p.some(Boolean) && av.modo === "auto" && !bater.esp) { bater.esp = true; setTimeout(() => { bater.esp = false; if (cliente()) carregarAbaC(true); else if ($("#av-g")) gAvaliacao(); }, 1200); }
}
setInterval(bater, 500);
async function ler(){ const r = await rpc("avaliacao", { p_token: sessao.token }); dif = r.agora ? new Date(r.agora) - Date.now() : 0; av = r; return r; }
const nomes = `<span class="av-nomes"><em class="bom">Que bom</em><em class="pena">Que pena</em><em class="tal">Que tal</em></span>`;

/* ------------------------------------------------ cliente: seção dentro da aba Retiro */
const chave = () => "agabank_av_" + (sessao ? sessao.nome : "");
const rasc = () => { try { return JSON.parse(localStorage.getItem(chave())) || {}; } catch (e) { return {}; } };
// linha de situação no cartão do menu Retiro
window.avNoMenu = async function(){
  if (!cliente()) return; try { await ler(); } catch (e) { return; }
  const s = $('#aba-c-agenda .hub-i[data-k="avaliacao"] small'); if (!s) return;
  const p = av.aberta || av.enviada ? null : partes();
  const t = av.enviada ? "Enviada. Obrigado!" : av.aberta ? `Aberta agora, vale α$ ${fmt(av.premio)}` : av.modo === "fechada" ? "Encerrada" : p[0] ? `Abre em ${p[0]} dia${p[0] > 1 ? "s" : ""}, vale α$ ${fmt(av.premio)}` : `Abre hoje às ${quando(av.abre_em).split("às ")[1]}, vale α$ ${fmt(av.premio)}`;
  if (s.textContent !== t) s.textContent = t; s.closest(".hub-i").classList.toggle("av-viva", !!(av.aberta && !av.enviada));
};
window.avaliacaoAba = async function(silencioso){
  const c = $("#ag-c"); if (!c) return;
  try { await ler(); } catch (e) { if (!silencioso) c.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  if (!$("#ag-c") || !$('#hub-cab-agenda[data-k="avaliacao"]') || $("#av-ok")) return;
  const k = av.enviada ? "env" : av.aberta ? "ab" : av.modo + av.abre_em; if (c.dataset.av === k && c.firstChild) return; c.dataset.av = k;   // não apaga o que a pessoa está escrevendo
  if (av.enviada) { const r = av.resposta || {}; c.innerHTML = `<div class="av-card"><p><b>Você já avaliou o retiro. Obrigado!</b></p>${Q.map(q => `<div class="av-r ${q[0]}"><span>${IC[q[0]]}</span><div><b>${q[1]}</b><p>${esc(r[q[0]] || "")}</p></div></div>`).join("")}</div>`; return; }
  if (!av.aberta) { c.innerHTML = av.modo === "fechada" ? `<div class="av-card"><p>A avaliação do retiro já foi encerrada.</p></div>`
    : `<div class="av-card"><span class="av-vale">vale α$ ${fmt(av.premio)}</span><p>A avaliação do retiro abre em</p>${relogio()}<small class="av-dia">${quando(av.abre_em)}</small></div>
      ${Q.map(q => `<div class="av-r solta ${q[0]}"><span>${IC[q[0]]}</span><div><b>${q[1]}</b><p>${q[2]}</p></div></div>`).join("")}`; return; }
  const r = rasc();
  c.innerHTML = `<p class="av-sub">Responda as três e ganhe <b>α$ ${fmt(av.premio)}</b>. Só a direção do retiro lê, com o seu nome.</p>
    ${Q.map(q => `<div class="av-q ${q[0]}"><label for="av-${q[0]}"><span>${IC[q[0]]}</span><div><b>${q[1]}</b><small>${q[2]}</small></div></label>
      <textarea id="av-${q[0]}" rows="3" maxlength="${MAX}" placeholder="${q[3]}">${esc(r[q[0]] || "")}</textarea></div>`).join("")}
    <div id="av-erro" class="erro hidden"></div><button class="btn amarelo" id="av-env" type="button">Enviar e ganhar α$ ${fmt(av.premio)}</button>
    <p class="av-nota">Dá para enviar uma vez só. O que você escreve fica guardado neste celular até enviar.</p>`;
  const val = k => $("#av-" + k).value.trim(), erro = t => { const e = $("#av-erro"); e.textContent = t; e.classList.remove("hidden"); e.scrollIntoView({ block: "center" }); };
  Q.forEach(q => $("#av-" + q[0]).oninput = () => { $("#av-erro").classList.add("hidden"); try { localStorage.setItem(chave(), JSON.stringify({ bom: val("bom"), pena: val("pena"), tal: val("tal") })); } catch (e) {} });
  $("#av-env").onclick = async () => {
    const f = Q.find(q => val(q[0]).length < q[4]);
    if (f) { erro(val(f[0]) ? `Escreva um pouco mais em “${f[1]}”.` : `Falta responder “${f[1]}”.`); $("#av-" + f[0]).focus(); return; }
    const b = $("#av-env"); b.disabled = true; b.textContent = "Enviando…";
    try { const x = await rpc("avaliacao_enviar", { p_token: sessao.token, p_bom: val("bom"), p_pena: val("pena"), p_tal: val("tal") });
      try { localStorage.removeItem(chave()); } catch (e) {}
      c.innerHTML = `<div id="av-ok"><img src="img/reconectados.png" alt="Reconectados"><h2>Obrigado, ${esc(sessao.nome.split(" ")[0])}!</h2><div class="av-ganho">+ α$ ${fmt(x.premio)}</div>
        <p>O valor já está no seu saldo. O que você escreveu vai ajudar a direção a preparar o próximo retiro.</p><button class="btn amarelo" id="av-fim" type="button">Ver meu saldo</button></div>`;
      window.scrollTo(0, 0); if (window.confete) confete(); if (navigator.vibrate) navigator.vibrate([40, 60, 120]);
      $("#av-fim").onclick = () => { irRetiroC(null); trocarAbaC("banco"); };
      carregarCliente(); carregarNotificacoes();
    } catch (e) { b.disabled = false; b.textContent = `Enviar e ganhar α$ ${fmt(av.premio)}`; erro(e.message); }
  };
};

/* ------------------------------------------------ gerente: liberar, encerrar e ler */
let filtro = "bom";
window.gAvaliacao = async function(){
  const c = $("#r-c"); if (!c) return;
  let d; try { d = await rpc("ger_avaliacoes", { p_token: sessao.token }); await ler(); } catch (e) { c.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  if (!$("#r-c")) return;
  const l = d.respostas, sub = sessao.nivel === "sub", ja = new Date(av.abre_em) <= new Date(Date.now() + dif);
  c.innerHTML = `<div id="av-g"><div class="av-card ${av.aberta ? "aberta" : ""}"><div class="av-cab">${nomes}<span class="av-vale">vale α$ ${fmt(av.premio)}</span></div>
      ${av.aberta ? `<p><b>Aberta para todos os clientes.</b> Cada um responde uma vez e recebe α$ ${fmt(av.premio)} na hora.</p>`
        : av.modo === "fechada" ? `<p><b>Encerrada.</b> Quem ainda não respondeu não vê mais o quadro.</p>`
        : `<p>Os clientes veem este cronômetro. Abre sozinha em</p>${relogio()}<small class="av-dia">${quando(av.abre_em)}</small>`}
      ${sub ? "" : `<button class="btn ${av.aberta ? "claro" : "amarelo"}" id="av-lib" type="button">${av.aberta ? (ja ? "Encerrar avaliação" : "Fechar e voltar ao cronômetro") : ja ? "Reabrir para os clientes" : "Liberar agora"}</button>`}</div>
    <h2>Respostas · ${l.length} de ${d.total}</h2>
    ${l.length ? `<div class="av-fil">${[...Q.map(q => [q[0], q[1].replace(/[!…?]/g, "")]), ["pessoa", "Por pessoa"]].map(([k, t]) => `<button class="chip ${filtro === k ? "on" : ""}" type="button" data-f="${k}">${t}</button>`).join("")}</div><div id="av-l"></div>` : `<div class="vazio">Ninguém respondeu ainda.</div>`}</div>`;
  const lista = () => { const e = $("#av-l"); if (!e) return; $$("#av-g [data-f]").forEach(b => b.classList.toggle("on", b.dataset.f === filtro));
    e.innerHTML = l.map(r => filtro === "pessoa"
      ? `<div class="bloco"><h4>${esc(r.nome)}</h4><small class="av-gr">${esc(r.grupo || "")}</small>${Q.map(q => `<div class="av-r ${q[0]}"><span>${IC[q[0]]}</span><div><b>${q[1]}</b><p>${esc(r[q[0]])}</p></div></div>`).join("")}</div>`
      : `<div class="av-r solta ${filtro}"><span>${IC[filtro]}</span><div><p>${esc(r[filtro])}</p><small>${esc(r.nome)}${r.grupo ? " · " + esc(r.grupo) : ""}</small></div></div>`).join(""); };
  $$("#av-g [data-f]").forEach(b => b.onclick = () => { filtro = b.dataset.f; lista(); }); lista();
  if ($("#av-lib")) $("#av-lib").onclick = () => {
    const abrirAgora = !av.aberta;
    abrirModal(`<h3>${abrirAgora ? "Liberar a avaliação agora?" : ja ? "Encerrar a avaliação?" : "Fechar a avaliação?"}</h3>
      <p>${abrirAgora ? `Todos os clientes recebem um aviso e já podem responder. Cada resposta paga α$ ${fmt(av.premio)}.` : ja ? "Quem ainda não respondeu perde a chance. As respostas enviadas continuam aqui." : "Os clientes voltam a ver o cronômetro. As respostas enviadas continuam aqui."}</p>
      <div id="t-erro" class="erro hidden"></div><button class="btn ${abrirAgora ? "amarelo" : ""}" id="av-sim">Sim, ${abrirAgora ? "liberar" : ja ? "encerrar" : "fechar"}</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#av-sim").onclick = async () => { try { await rpc("ger_avaliacao_liberar", { p_token: sessao.token, p_valor: abrirAgora }); fecharModal(); toast(abrirAgora ? "Avaliação liberada para todos ✔" : "Avaliação fechada"); gAvaliacao(); } catch (e) { mostrarErro(e.message); } };
  };
};
// etiqueta do botão em Retiro › Liberar para os clientes
window.avEtiqueta = r => !r ? "" : r.aberta ? '<span class="etq ve">● LIGADO</span>' : r.modo === "fechada" ? '<span class="etq">○ ENCERRADO</span>' : `<span class="etq">abre ${curto(r.abre_em)}</span>`;

/* ------------------------------------------------ ligações com o app */
if (typeof ICONES_NOTIF !== "undefined") ICONES_NOTIF.avaliacao = IC.bom;
const _ir = window.irParaNotificacao;
window.irParaNotificacao = function(n){ if (n && n.tipo === "avaliacao" && cliente()) { fecharModal(); return irRetiroC("avaliacao"); } return _ir.apply(this, arguments); };
const _sair = sair; sair = function(){ av = null; return _sair.apply(this, arguments); };

const cs = document.createElement("style"); cs.textContent = `
.av-card{margin-top:14px;background:var(--creme);border:1px solid var(--linha);border-radius:18px;padding:14px 16px 16px;box-shadow:var(--sombra);text-align:center}
.av-card.aberta{border:2px solid var(--mostarda)}
.av-cab{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.av-nomes{display:flex;gap:10px;font-family:var(--fonte-apoio);font-size:16px;text-transform:uppercase;letter-spacing:.3px}
.av-nomes em{font-style:normal;color:var(--cafe);border-bottom:3px solid}.av-nomes .bom{border-color:#2E7D4F}.av-nomes .pena{border-color:#C8402E}.av-nomes .tal{border-color:var(--mostarda)}
.av-vale{background:var(--mostarda);color:#3A251B;font-weight:800;font-size:12.5px;border-radius:99px;padding:4px 10px;white-space:nowrap}
.av-card p{margin:12px 0 8px;font-size:14.5px;line-height:1.4;color:var(--marrom)}.av-card .btn{margin-top:12px}
.av-rel{display:flex;justify-content:center;align-items:flex-start;gap:6px}.av-rel>i{font:400 26px/46px var(--fonte-apoio);color:var(--marrom2)}
.av-rel>div{flex:1;max-width:68px}.av-rel b{display:block;background:#3A251B;color:#F5C23F;font:400 28px/46px var(--fonte-apoio);border-radius:10px;font-variant-numeric:tabular-nums}
.av-rel small{display:block;font-size:12px;color:var(--marrom);margin-top:4px;font-weight:600}
.av-dia{display:block;margin-top:8px;font-size:13px;color:var(--marrom);font-weight:600}
.av-sub,.av-nota{text-align:center;color:var(--marrom);font-size:14.5px;line-height:1.45;margin:4px 0 14px}.av-nota{font-size:13px;margin:14px 0 0}
.hub-i.av-viva{border-color:var(--mostarda)!important;box-shadow:0 0 0 2px var(--mostarda)}
.av-q{background:var(--creme);color:var(--cafe);border:1px solid var(--linha);border-radius:18px;padding:14px;margin-bottom:12px}.av-q label{display:flex;gap:12px;align-items:center;margin:0 0 10px;color:inherit}
.av-q label b{display:block;font:400 21px/1.15 var(--fonte-apoio);text-transform:uppercase}.av-q label small{display:block;font-size:13.5px;font-weight:600;color:var(--marrom);margin-top:2px}
.av-q span,.av-r>span{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff}.av-q span svg,.av-r>span svg{width:23px;height:23px}
.bom>span,.bom label span{background:#2E7D4F}.pena>span,.pena label span{background:#C8402E}.tal>span,.tal label span{background:#F5C23F;color:#3A251B!important}
.av-q textarea{width:100%;min-height:84px;resize:vertical;background:#fff!important;color:#4A3024!important;border:2px solid #E3D5C0!important;border-radius:12px;padding:11px 12px;font:inherit;font-size:16px;line-height:1.4;margin:0}.av-q textarea:focus{border-color:#F5C23F!important;outline:none}
html.noite .av-q textarea{background:#1E1612!important;color:#F3E9DC!important;border-color:#3D3028!important}
#av-ok{text-align:center;background:#4A3024;border-radius:22px;padding:28px 20px 22px}#av-ok img{width:82%;max-width:280px;height:auto}#av-ok h2{color:#fff;font-size:30px;margin:18px 0 0}.av-ganho{font:400 58px/1.2 var(--fonte-apoio);color:#F5C23F}#av-ok p{color:#E9DCCF;line-height:1.5;margin:6px 0 18px}
.av-r{display:flex;gap:12px;margin:12px 0;text-align:left}.av-r>span{width:34px;height:34px}.av-r>span svg{width:19px;height:19px}.av-r>div{flex:1;min-width:0}.av-r b{font-size:14px}.av-r p{margin:2px 0 0!important;line-height:1.45;font-size:15px;white-space:pre-line;overflow-wrap:anywhere}
.av-r.solta{background:var(--creme);border:1px solid var(--linha);border-radius:16px;padding:14px;margin:10px 0}.av-r.solta small,.av-gr{color:var(--marrom);font-size:13px;font-weight:600}.av-r.solta small{display:block;margin-top:6px}
.av-fil{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px}.av-fil .chip{width:auto;margin:0}
#tela-gerente .av-rel b{background:#050D20;color:#fff}#tela-gerente .categoria.aberta .cat-seta{color:#0B1A38}#tela-gerente .categoria.aberta .cat-seta svg{stroke:#0B1A38}
`; document.head.append(cs);
})();
