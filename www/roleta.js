/* ============ ROLETA ÁGAPE — giro grátis a cada N horas (padrão 8 h) ============
   O sorteio é feito no servidor; o celular só anima a roleta até a fatia sorteada. */
{
const $ = s => document.querySelector(s);
const TIPOS = { agapix: "Agapix para mim", presente: "Presente Ágape (eu escolho quem ganha)", surpresa: "Surpresa (vai para alguém sorteado)", giro: "Giro extra", versiculo: "Palavra de vida (versículo)" };
const CORES = ["#F5C23F", "#5E3E2E", "#E36B4A", "#3E8E7E", "#7A5641", "#FFD05C", "#2F5D8A", "#B04A6B"];
let estado = null, girando = false, rotAtual = 0, timerChip = null;

const claro = hex => { const n = parseInt(String(hex).replace("#", ""), 16); const r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6; };
const icone = t => ({ agapix: "", presente: "💛", surpresa: "🎁", giro: "🔄", versiculo: "📖" })[t] || "";
function faltam(iso){
  const ms = new Date(iso) - Date.now(); if (ms <= 0) return "agora";
  const h = Math.floor(ms / 3600e3), m = Math.ceil((ms % 3600e3) / 60e3);
  return h ? `${h}h ${String(m === 60 ? 59 : m).padStart(2, "0")}min` : `${m} min`;
}

/* ---------- desenho da roleta (SVG) ---------- */
function rodaSvg(segs, tam = 300){
  const n = segs.length, a = 360 / n, R = 140, cx = 150, cy = 150;
  const pt = (ang, r) => { const t = (ang - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
  const fatias = segs.map((s, i) => {
    const [x1, y1] = pt(i * a, R), [x2, y2] = pt((i + 1) * a, R), meio = (i + 0.5) * a;
    const corTxt = claro(s.cor) ? "#3A251B" : "#FFFFFF";
    const rot = s.rotulo;
    const fs = Math.min(17, Math.max(9, 100 / (rot.length * 0.62)));
    return `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 ${a > 180 ? 1 : 0} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z" fill="${s.cor}" stroke="#3A251B" stroke-width="2"/>
      <g transform="rotate(${meio} ${cx} ${cy})"><text x="${cx}" y="${cy - R + 18}" fill="${corTxt}" font-family="'Museo Sans', Montserrat, sans-serif" font-weight="900" font-size="${fs}"
        text-anchor="start" dominant-baseline="middle" transform="rotate(90 ${cx} ${cy - R + 18})">${esc(rot)}</text></g>`;
  }).join("");
  const pinos = segs.map((_, i) => { const [x, y] = pt(i * a, R + 6); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#FFE7A3"/>`; }).join("");
  return `<svg viewBox="-6 -6 312 312" width="${tam}" height="${tam}" class="rl-svg">
    <circle cx="150" cy="150" r="153" fill="#3A251B"/><circle cx="150" cy="150" r="147" fill="#4A3024"/>
    <g class="rl-giro" style="transform-origin:150px 150px;transform:rotate(${rotAtual}deg)">${fatias}${pinos}</g>
    <circle cx="150" cy="150" r="30" fill="#3A251B" stroke="#F5C23F" stroke-width="4"/>
    <image href="img/setas.png" x="128" y="128" width="44" height="44"/>
  </svg>`;
}

/* ---------- tela da roleta ---------- */
function fechar(){ const o = $("#roleta"); if (o) o.remove(); document.body.classList.remove("rl-aberta"); girando = false; atualizarChip(); }
function abrir(){
  if (!estado || !estado.segmentos.length) return;
  fechar(); document.body.classList.add("rl-aberta");
  const o = document.createElement("div"); o.id = "roleta"; o.className = "rl-fundo";
  o.innerHTML = `<div class="rl-caixa">
    <button class="rl-x" type="button" aria-label="Fechar">✕</button>
    <div class="rl-topo"><img src="img/setas.png" alt=""><div><b>Roleta Ágape</b><small>Giro grátis a cada ${estado.horas} horas</small></div></div>
    <div class="rl-roda"><div class="rl-ponteiro"></div>${rodaSvg(estado.segmentos)}</div>
    <div id="rl-baixo"></div></div>`;
  document.body.appendChild(o);
  o.querySelector(".rl-x").onclick = fechar;
  o.addEventListener("click", e => { if (e.target === o && !girando) fechar(); });
  if (estado.pendente) return escolherPresente(estado.pendente.id, estado.pendente.valor);
  baixo();
}
function baixo(){
  const b = $("#rl-baixo"); if (!b) return;
  if (estado.disponivel) {
    b.innerHTML = `<p class="rl-txt">Seu giro está liberado! Pode sair Agapix, um presente para alguém ou até um giro extra.</p>
      <button class="btn amarelo rl-btn" id="rl-girar" type="button">GIRAR!</button>`;
    $("#rl-girar").onclick = girar;
  } else {
    b.innerHTML = `<p class="rl-txt">Próximo giro em <b>${faltam(estado.livre_em)}</b>.<br>Volte mais tarde — são ${Math.floor(24 / estado.horas)} giros por dia!</p>
      <button class="btn claro rl-btn" type="button" id="rl-ok">Fechar</button>`;
    $("#rl-ok").onclick = fechar;
  }
}
async function girar(){
  if (girando) return; girando = true;
  const btn = $("#rl-girar"); btn.disabled = true; btn.textContent = "Girando…";
  let r;
  try { r = await rpc("roleta_girar", { p_token: sessao.token }); }
  catch (e) { girando = false; btn.disabled = false; btn.textContent = "GIRAR!"; return toast(e.message); }
  const segs = estado.segmentos, n = segs.length, a = 360 / n;
  let i = segs.findIndex(s => s.id === r.premio_id); if (i < 0) i = segs.findIndex(s => s.tipo === r.tipo && s.valor === r.valor); if (i < 0) i = 0;
  const jitter = (Math.random() - 0.5) * a * 0.6, alvo = 360 - ((i + 0.5) * a + jitter);
  const base = rotAtual - (rotAtual % 360);
  rotAtual = base + 360 * 6 + ((alvo % 360) + 360) % 360;
  const g = document.querySelector("#roleta .rl-giro");
  g.style.transition = "transform 5.2s cubic-bezier(.12,.66,.1,1)";
  requestAnimationFrame(() => g.style.transform = `rotate(${rotAtual}deg)`);
  // "tique" de vibração enquanto gira
  if (navigator.vibrate) { let k = 0; const t = setInterval(() => { if (++k > 14) return clearInterval(t); navigator.vibrate(8); }, 120 + k * 25); }
  setTimeout(() => resultado(r), 5400);
}
function resultado(r){
  girando = false;
  estado.disponivel = r.tipo === "giro"; estado.livre_em = r.livre_em;
  if (typeof r.saldo === "number" && typeof mostrarSaldo === "function") { meuSaldo = r.saldo; mostrarSaldo(r.saldo); }
  if (r.tipo !== "versiculo" && window.plim) plim();
  if (navigator.vibrate) navigator.vibrate([40, 60, 120]);
  const b = $("#rl-baixo"); if (!b) return;
  const caixa = (ic, tit, txt) => `<div class="rl-premio"><div class="rl-ic">${ic}</div><b>${tit}</b><p>${txt}</p></div>`;
  if (r.tipo === "agapix") {
    b.innerHTML = caixa("🎉", `Você ganhou α$ ${r.valor}!`, "Já caiu no seu saldo.") + `<button class="btn amarelo rl-btn" id="rl-ok" type="button">Amém! Fechar</button>`;
    confete();
  } else if (r.tipo === "giro") {
    b.innerHTML = caixa("🔄", "Giro extra!", "A roleta te deu mais uma chance. Gire de novo!") + `<button class="btn amarelo rl-btn" id="rl-girar" type="button">GIRAR DE NOVO!</button>`;
    $("#rl-girar").onclick = girar; return;
  } else if (r.tipo === "surpresa") {
    b.innerHTML = caixa("🎁", "Presente surpresa!", r.para ? `<b>${esc(r.para)}</b> ganhou α$ ${r.valor} em seu nome — e já foi avisado(a) que veio de você. Ágape é isso!` : "Não havia outra pessoa para receber agora.") + `<button class="btn amarelo rl-btn" id="rl-ok" type="button">Que bênção! Fechar</button>`;
    confete();
  } else if (r.tipo === "versiculo") {
    b.innerHTML = caixa("📖", "Palavra de vida", `<span class="rl-vers">“${esc(String(r.versiculo || "").replace(/ — .*/, ""))}”<small>${esc((String(r.versiculo || "").match(/ — (.*)$/) || [, ""])[1])}</small></span>`) + `<button class="btn amarelo rl-btn" id="rl-ok" type="button">Guardar no coração</button>`;
  } else if (r.tipo === "presente") {
    return escolherPresente(r.giro_id, r.valor);
  }
  const ok = $("#rl-ok"); if (ok) ok.onclick = fechar;
  if (typeof carregarCliente === "function") carregarCliente();
}
function escolherPresente(giro, valor){
  const b = $("#rl-baixo"); if (!b) return;
  b.innerHTML = `<div class="rl-premio"><div class="rl-ic">💛</div><b>Presente Ágape: α$ ${valor}</b>
      <p>O banco vai dar α$ ${valor} para <b>quem você escolher</b>. Pense em alguém que precisa de um carinho hoje!</p></div>
    <input id="rl-dest" placeholder="nº da conta ou usuário (ex.: joao.lima)" autocomplete="off">
    <div id="rl-erro" class="erro hidden"></div>
    <button class="btn amarelo rl-btn" id="rl-enviar" type="button">Presentear</button>`;
  const err = m => { const e = $("#rl-erro"); e.textContent = m; e.classList.remove("hidden"); };
  $("#rl-enviar").onclick = async () => {
    const termo = $("#rl-dest").value.trim(); if (!termo) return err("Digite o número da conta ou o usuário.");
    const bt = $("#rl-enviar"); bt.disabled = true; bt.textContent = "Procurando…";
    try {
      const d = await rpc("buscar_destino", { p_token: sessao.token, p_termo: termo });
      if (d.erro) { bt.disabled = false; bt.textContent = "Presentear"; return err(d.erro); }
      const r = await rpc("roleta_presentear", { p_token: sessao.token, p_giro: giro, p_destino: d.id });
      if (estado) estado.pendente = null;
      b.innerHTML = `<div class="rl-premio"><div class="rl-ic">🎉</div><b>Presente entregue!</b><p><b>${esc(r.nome)}</b> recebeu α$ ${r.valor} e sabe que foi você. Obrigado por espalhar ágape!</p></div>
        <button class="btn amarelo rl-btn" id="rl-ok" type="button">Fechar</button>`;
      $("#rl-ok").onclick = fechar; confete();
    } catch (e) { bt.disabled = false; bt.textContent = "Presentear"; err(e.message); }
  };
}
function confete(){
  const o = $("#roleta"); if (!o) return;
  const cores = ["#F5C23F", "#E36B4A", "#3E8E7E", "#FFFFFF", "#FFD05C"];
  for (let i = 0; i < 46; i++) {
    const c = document.createElement("i"); c.className = "rl-conf";
    c.style.cssText = `left:${Math.random() * 100}%;background:${cores[i % cores.length]};animation-delay:${Math.random() * .5}s;animation-duration:${1.6 + Math.random() * 1.4}s;transform:rotate(${Math.random() * 360}deg)`;
    o.appendChild(c); setTimeout(() => c.remove(), 3600);
  }
}

/* ---------- atalho na tela inicial + abrir sozinho ao entrar no app ---------- */
function atualizarChip(){
  let ch = $("#c-roleta");
  if (!ch) { const ab = $("#aba-c-banco .acoes-banco"); if (!ab) return; ch = document.createElement("button"); ch.id = "c-roleta"; ch.type = "button"; ch.className = "rl-chip"; ab.after(ch); ch.onclick = () => verificar(true); }
  if (!estado || !estado.ligada || !sessao || sessao.papel !== "cliente") return ch.classList.add("hidden");
  ch.classList.remove("hidden");
  const livre = estado.disponivel || estado.pendente;
  ch.classList.toggle("pronta", !!livre);
  ch.innerHTML = `<span class="rl-mini">${rodaMini()}</span><span><b>${estado.pendente ? "Você tem um Presente Ágape para dar!" : livre ? "Giro liberado na Roleta Ágape!" : "Roleta Ágape"}</b>
    <small>${livre ? "Toque para girar" : `Próximo giro em ${faltam(estado.livre_em)}`}</small></span>`;
}
function rodaMini(){
  const s = (estado && estado.segmentos) || [], n = s.length || 1, a = 360 / n;
  return `<svg viewBox="0 0 40 40" width="38" height="38">${s.map((x, i) => { const p = g => [20 + 18 * Math.cos((g - 90) * Math.PI / 180), 20 + 18 * Math.sin((g - 90) * Math.PI / 180)];
    const [x1, y1] = p(i * a), [x2, y2] = p((i + 1) * a); return `<path d="M20,20 L${x1.toFixed(1)},${y1.toFixed(1)} A18,18 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}Z" fill="${x.cor}"/>`; }).join("")}
    <circle cx="20" cy="20" r="5" fill="#3A251B"/></svg>`;
}
async function verificar(abrirSempre){
  if (!sessao || sessao.papel !== "cliente" || girando) return;
  try { estado = await rpc("roleta_estado", { p_token: sessao.token }); } catch (e) { return; }
  atualizarChip();
  if (!estado.ligada) return;
  if (abrirSempre) return abrir();
  // abre sozinha ao entrar/voltar ao app, se o giro estiver liberado e nada mais estiver na tela
  const livre = estado.disponivel || estado.pendente;
  const tutorialPendente = typeof lerPref === "function" && lerPref("tutorial") !== "visto";
  if (livre && !$("#roleta") && $("#modal").classList.contains("hidden") && !tutorialPendente) abrir();
}
window.verificarRoleta = verificar;
let ultimoAuto = 0;
const auto = () => { if (Date.now() - ultimoAuto < 4000) return; ultimoAuto = Date.now(); setTimeout(() => verificar(false), 1500); };
document.addEventListener("visibilitychange", () => { if (!document.hidden) auto(); });
setInterval(() => { if (!document.hidden && sessao && sessao.papel === "cliente") { if (estado && !estado.disponivel && new Date(estado.livre_em) <= Date.now()) verificar(false); else atualizarChip(); } }, 30000);
// quando o cliente entra (login ou app aberto)
const obs = new MutationObserver(() => { const t = $("#tela-cliente"); if (t && !t.classList.contains("hidden") && sessao && sessao.papel === "cliente") { if (obs._vis !== sessao.token) { obs._vis = sessao.token; estado = null; auto(); } } else obs._vis = null; });
obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });

/* ---------- GERENTE: configurar a roleta ---------- */
window.gRoleta = async function(alvo){
  const C = typeof alvo === "string" ? $(alvo) : alvo;
  let d; try { d = await rpc("ger_roleta", { p_token: sessao.token }); } catch (e) { C.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  let fatias = d.premios.map(p => ({ id: p.id, rotulo: p.rotulo, tipo: p.tipo, valor: p.valor, peso: p.peso, cor: p.cor }));
  const desenhar = () => {
    const tot = fatias.reduce((s, f) => s + (Number(f.peso) || 0), 0) || 1;
    const media = fatias.reduce((s, f) => s + (["agapix","presente","surpresa"].includes(f.tipo) ? (Number(f.valor) || 0) * (Number(f.peso) || 0) : 0), 0) / tot;
    const porDia = Math.floor(24 / (Number($("#rg-horas") && $("#rg-horas").value) || d.horas));
    C.innerHTML = `
      <div class="bloco rl-stats"><div><b>${d.giros_hoje}</b><small>giros hoje</small></div><div><b>${d.pessoas_hoje}</b><small>pessoas hoje</small></div>
        <div><b>α$ ${fmt(d.agapix_hoje)}</b><small>distribuído hoje</small></div><div><b>α$ ${fmt(d.agapix_total)}</b><small>total da roleta</small></div></div>
      <div class="bloco">
        <label class="rl-lig"><input type="checkbox" id="rg-lig" ${d.ligada ? "checked" : ""}> Roleta ligada para os acampantes</label>
        <label>Um giro grátis a cada (horas)</label><input id="rg-horas" type="number" min="1" max="48" value="${d.horas}">
        <p style="font-size:13px;color:var(--cinza);margin:6px 0 0">Com ${d.horas} h, cada pessoa gira até <b>${porDia}×</b> por dia. Média por giro: <b>α$ ${media.toFixed(1)}</b> (≈ α$ ${(media * porDia).toFixed(0)} por pessoa/dia).</p>
      </div>
      <div class="rl-prev">${rodaSvg(fatias.map(f => ({ ...f })), 220)}</div>
      <h3 style="margin:14px 2px 6px">Fatias da roleta</h3>
      ${fatias.map((f, i) => `<div class="bloco rl-fatia" data-i="${i}">
        <div class="rl-f1"><input type="color" value="${f.cor}" data-k="cor"><input value="${esc(f.rotulo)}" maxlength="22" data-k="rotulo" placeholder="Nome na roleta"><button class="link" data-del="${i}" type="button">Remover</button></div>
        <select data-k="tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${k === f.tipo ? "selected" : ""}>${t}</option>`).join("")}</select>
        <div class="rl-f2">${["giro","versiculo"].includes(f.tipo) ? "" : `<label>Valor α$<input type="number" min="1" max="500" value="${f.valor}" data-k="valor"></label>`}
          <label>Chance (peso)<input type="number" min="1" max="1000" value="${f.peso}" data-k="peso"></label>
          <span class="rl-pct">${((Number(f.peso) || 0) * 100 / tot).toFixed(1)}%</span></div></div>`).join("")}
      ${fatias.length < 12 ? `<button class="btn claro" id="rg-add" type="button">+ Adicionar fatia</button>` : ""}
      <div id="rg-erro" class="erro hidden"></div>
      <button class="btn amarelo" id="rg-salvar" type="button">Salvar roleta</button>
      <p style="font-size:12.5px;color:var(--cinza)">O sorteio acontece no servidor, ninguém consegue escolher a fatia. A <b>chance</b> é o peso de cada fatia: quanto maior, mais vezes ela sai. "Presente Ágape" faz a pessoa escolher quem ganha; "Surpresa" manda para alguém sorteado em nome dela.</p>`;
    C.querySelectorAll(".rl-fatia [data-k]").forEach(inp => inp.onchange = () => {
      const f = fatias[Number(inp.closest(".rl-fatia").dataset.i)], k = inp.dataset.k;
      f[k] = ["valor","peso"].includes(k) ? Number(inp.value) : inp.value;
      if (k === "tipo" && ["agapix","presente","surpresa"].includes(f.tipo) && !f.valor) f.valor = 5;
      d.horas = Number($("#rg-horas").value) || d.horas; d.ligada = $("#rg-lig").checked; desenhar();
    });
    $("#rg-horas").onchange = () => { d.horas = Number($("#rg-horas").value) || 8; d.ligada = $("#rg-lig").checked; desenhar(); };
    C.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { if (fatias.length <= 2) return toast("A roleta precisa de pelo menos 2 fatias.");
      fatias.splice(Number(b.dataset.del), 1); desenhar(); });
    const add = $("#rg-add"); if (add) add.onclick = () => { fatias.push({ rotulo: "α$ 15", tipo: "agapix", valor: 15, peso: 10, cor: CORES[fatias.length % CORES.length] }); desenhar(); };
    $("#rg-salvar").onclick = async () => {
      const bt = $("#rg-salvar"); bt.disabled = true; bt.textContent = "Salvando…";
      try {
        await rpc("ger_roleta_salvar", { p_token: sessao.token, p_ligada: $("#rg-lig").checked, p_horas: Number($("#rg-horas").value), p_premios: fatias });
        toast("Roleta salva!"); window.gRoleta(C);
      } catch (e) { bt.disabled = false; bt.textContent = "Salvar roleta"; const er = $("#rg-erro"); er.textContent = e.message; er.classList.remove("hidden"); }
    };
  };
  desenhar();
};

/* ---------- estilos ---------- */
const css = document.createElement("style");
css.textContent = `
.rl-fundo{position:fixed;inset:0;z-index:300;background:radial-gradient(circle at 50% 35%,rgba(94,62,46,.97),rgba(30,18,12,.98));display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden;animation:rlEntra .35s ease}
@keyframes rlEntra{from{opacity:0}to{opacity:1}}
body.rl-aberta{overflow:hidden}
.rl-caixa{width:100%;max-width:380px;text-align:center;color:#fff;position:relative;max-height:100%;overflow:auto;padding-bottom:6px}
.rl-x{position:absolute;right:0;top:0;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:18px;cursor:pointer}
.rl-topo{display:flex;align-items:center;justify-content:center;gap:10px;margin:4px 0 14px}
.rl-topo img{width:40px}.rl-topo b{display:block;font-size:22px;font-weight:900;color:var(--mostarda);text-align:left;letter-spacing:.3px}
.rl-topo small{display:block;font-size:12.5px;color:#E9DCCF;text-align:left}
.rl-roda{position:relative;width:300px;height:300px;margin:0 auto;filter:drop-shadow(0 14px 22px rgba(0,0,0,.45))}
.rl-roda svg{display:block}
.rl-ponteiro{position:absolute;left:50%;top:-12px;transform:translateX(-50%);width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:30px solid #FFF;z-index:2;filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))}
.rl-ponteiro:after{content:"";position:absolute;left:-7px;top:-27px;width:14px;height:14px;border-radius:50%;background:var(--mostarda)}
.rl-txt{color:#F4EBDD;font-size:15px;line-height:1.45;margin:16px 6px 4px}
.rl-btn{margin-top:12px;font-size:19px;font-weight:900;letter-spacing:1px;padding:15px}
.rl-premio{background:#FBF6EE;color:#3A251B;border-radius:20px;padding:16px 16px 12px;margin-top:16px;animation:rlPop .45s cubic-bezier(.2,1.6,.4,1)}
@keyframes rlPop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
.rl-premio b,.rl-premio p{color:#3A251B}.rl-premio>b{display:block;font-size:22px;font-weight:900}.rl-premio p{margin:6px 0 0;font-size:14.5px;line-height:1.45}
.rl-ic{font-size:40px;line-height:1;margin-bottom:6px}
.rl-vers{display:block;font-size:16px;font-style:italic;font-weight:600}.rl-vers small{display:block;font-style:normal;font-weight:800;margin-top:6px;color:#7A5641}
.rl-fundo input{margin-top:12px;background:#fff;color:#3A251B;width:100%;box-sizing:border-box;font-size:16px;padding:13px;border-radius:14px;border:0}
.rl-fundo .erro{margin-top:8px}
.rl-conf{position:absolute;top:-12px;width:9px;height:14px;border-radius:2px;animation:rlCai linear forwards;pointer-events:none}
@keyframes rlCai{to{top:105%;transform:rotate(720deg) translateX(30px)}}
.rl-chip{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0 4px;padding:10px 14px;border-radius:18px;border:2px solid var(--linha);background:var(--creme);color:var(--cafe);text-align:left;cursor:pointer;box-shadow:var(--sombra);font:inherit}
.rl-chip b{display:block;font-size:15px;font-weight:800}.rl-chip small{display:block;font-size:12.5px;color:var(--cinza);margin-top:1px}
.rl-chip.pronta{background:linear-gradient(100deg,#F5C23F,#FFD05C);border-color:#E0A92A;animation:rlPulsa 1.8s ease-in-out infinite}
.rl-chip.pronta small{color:var(--marrom)}
.rl-chip.pronta .rl-mini svg{animation:rlRoda 4s linear infinite}
@keyframes rlPulsa{50%{transform:scale(1.02)}}@keyframes rlRoda{to{transform:rotate(360deg)}}
.rl-mini{flex:none;display:flex}
.noite .rl-chip:not(.pronta){background:rgba(255,255,255,.06);color:inherit;border-color:rgba(255,255,255,.12)}
.rl-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center}.rl-stats b{display:block;font-size:19px;font-weight:900}.rl-stats small{color:var(--cinza);font-size:12px}
.rl-lig{display:flex;gap:10px;align-items:center;font-weight:800;margin:0 0 6px}.rl-lig input{width:22px;height:22px;margin:0}
.rl-prev{display:flex;justify-content:center;margin:12px 0 0}
.rl-fatia{padding:12px}.rl-f1{display:flex;gap:8px;align-items:center}.rl-f1 input[type=color]{width:42px;height:42px;padding:2px;border-radius:10px;flex:none}
.rl-f1 input:not([type=color]){flex:1;min-width:0}.rl-fatia select{width:100%;margin-top:8px}
.rl-f2{display:flex;gap:10px;align-items:flex-end;margin-top:8px}.rl-f2 label{flex:1;font-size:12.5px;margin:0}.rl-f2 input{width:100%;box-sizing:border-box}
.rl-pct{flex:none;font-weight:900;font-size:16px;min-width:56px;text-align:right;padding-bottom:12px}`;
document.head.appendChild(css);
}
