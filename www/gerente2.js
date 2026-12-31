/* AgaBank · Painel do gerente (parte 2): Ao vivo, Pessoas, Histórico, Pagar e o lado do cliente (bloqueio e chuva) */
(() => {
const { G, souGerente, souSub, nome1, relTempo, AN, irPara } = window.__gHelpers;
const ATE = d => new Date(d).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/* ------------------------------------------------ deslizar para confirmar (genérico) */
function deslizar(onde, texto, aoConfirmar, classe = "g"){
  const box = document.createElement("div"); box.className = "cf-desliza " + classe;
  box.innerHTML = `<span class="cf-trilho">${texto}</span><div class="cf-bola"><i>α</i></div>`; onde.appendChild(box);
  const bola = box.querySelector(".cf-bola"), tr = box.querySelector(".cf-trilho"); let x0 = null, max = 0, pos = 0, feito = false;
  const volta = () => { feito = false; box.classList.remove("ok"); tr.textContent = texto; bola.style.transition = "transform .25s"; bola.style.transform = ""; box.style.setProperty("--p", 0); };
  const fim = ok => { if (feito) return; if (!ok) return volta(); feito = true; box.classList.add("ok"); bola.style.transform = `translateX(${max}px)`; tr.textContent = "Um instante…";
    if (navigator.vibrate) navigator.vibrate(40); Promise.resolve(aoConfirmar()).then(r => { if (r === false) volta(); }).catch(() => volta()); };
  bola.addEventListener("pointerdown", e => { if (feito) return; x0 = e.clientX; max = box.clientWidth - bola.offsetWidth - 8; bola.setPointerCapture(e.pointerId); bola.style.transition = "none"; });
  bola.addEventListener("pointermove", e => { if (x0 === null) return; pos = Math.max(0, Math.min(max, e.clientX - x0)); bola.style.transform = `translateX(${pos}px)`; box.style.setProperty("--p", pos / max); });
  const solta = () => { if (x0 === null) return; x0 = null; fim(pos >= max * .88); };
  bola.addEventListener("pointerup", solta); bola.addEventListener("pointercancel", solta);
  bola.addEventListener("dblclick", () => { max = box.clientWidth - bola.offsetWidth - 8; fim(true); });
  return { volta, el: box };
}
window.gDeslizar = deslizar;

/* ------------------------------------------------ AO VIVO */
let chuvaAtual = null, chuvaTimer = null;
async function desenharAoVivo(silencioso){
  const el = $("#aba-aovivo"); if (!el) return;
  let p = G.painel; if (!silencioso || !p) { try { p = await rpc("ger_painel", { p_token: sessao.token }); G.painel = p; } catch (e) {} }
  const bq = p && p.bloqueio && p.bloqueio.ativo ? p.bloqueio : null;
  if (p && p.chuva && (!chuvaAtual || chuvaAtual.id !== p.chuva.id)) chuvaAtual = p.chuva;
  if (silencioso && el.dataset.ok && !!el.dataset.bq === !!bq) return;
  el.dataset.ok = "1"; el.dataset.bq = bq ? "1" : "";
  el.innerHTML = `<div class="gi-topo"><div><small>Durante o retiro</small><h1>Ao vivo</h1></div><span class="gi-vivo"><i></i>${p && p.acesso ? p.acesso.agora : 0} no app</span></div>
    <div class="gv-bloco"><h3>📺 Telão</h3><p>Ranking das equipes, maiores saldos e últimos pagamentos, em paisagem para o data show. Atualiza sozinho.</p><button class="btn amarelo" id="gv-telao">Abrir o telão</button></div>
    <div class="gv-emerg"><div class="gv-em-t">🚨 Chamados de emergência</div><p>Sirene alta e tela vermelha em todos os celulares, mesmo bloqueados, até a pessoa tocar em "Estou indo".</p>
      <div class="gv-em-bts"><button class="gv-em" id="gv-oracao"><i>🙏</i><b>Momento de oração</b></button><button class="gv-em chama" id="gv-prog"><i>📣</i><b>Chamar para a programação</b></button></div></div>
    <div class="gv-bloco"><h3>✏️ Aviso personalizado</h3><p>Notificação comum (sem sirene) para todos ou para uma equipe.</p><button class="btn" id="gv-pers">Escrever um aviso</button></div>
    ${souSub() ? "" : `<div class="gv-bloco ${bq ? "gv-ativo" : ""}"><h3>🔒 Bloquear o app</h3>
      ${bq ? `<p><b>O app está bloqueado</b> desde ${ATE(bq.desde)}${bq.ate ? ` até ${ATE(bq.ate)}` : " até você liberar"}.<br>Motivo: “${esc(bq.motivo)}”</p><button class="btn amarelo" id="gv-liberar">Liberar o app agora</button>`
        : `<p>Trava o app de todos os acampantes por um tempo, com o motivo e a sua foto. Ex.: “Vá para o culto”.</p><button class="gv-bt bl" id="gv-bloq"><i>🔒</i><span>Bloquear temporariamente<small>Escolha o motivo, o tempo e a foto</small></span></button>`}</div>`}
    ${souSub() ? "" : `<div class="gv-bloco gv-chuva" id="gv-chuva"><h3>☔ Chuva de Agapix</h3><p>Quem estiver com o app aberto durante a chuva ganha o valor. Ótimo para animar um momento!</p><div id="gv-chuva-in"></div></div>`}`;
  $("#gv-telao").onclick = () => window.gSalaTelao ? gSalaTelao() : abrirTelao();
  $("#gv-oracao").onclick = () => window.chamadoOracao && chamadoOracao(); $("#gv-prog").onclick = chamadoProgramacao; $("#gv-pers").onclick = avisoPersonalizado;
  if ($("#gv-bloq")) $("#gv-bloq").onclick = abrirBloqueio;
  if ($("#gv-liberar")) $("#gv-liberar").onclick = async () => { try { await rpc("ger_bloqueio", { p_token: sessao.token, p_ativo: false, p_motivo: null, p_foto: null, p_minutos: 0 }); toast("App liberado ✅"); G.painel = null; desenharAoVivo(); } catch (e) { toast(e.message); } };
  if ($("#gv-chuva-in")) desenharChuva();
}
window.gDesenharAoVivo = desenharAoVivo;

function desenharChuva(){
  const box = $("#gv-chuva-in"); if (!box) return;
  if (chuvaAtual && new Date(chuvaAtual.fim) > Date.now()) {
    box.innerHTML = `<div style="text-align:center;padding:6px 0"><div style="font:400 46px var(--fonte-apoio)" id="gv-ch-t">--</div><p style="margin:0;color:#BFD7F2">chovendo α$ ${chuvaAtual.valor} para cada um</p>
      <div style="font:400 26px var(--fonte-apoio);margin-top:8px" id="gv-ch-n">0 pessoas pegaram</div></div>`;
    clearInterval(chuvaTimer); const tic = async () => { if (!$("#gv-ch-t")) return clearInterval(chuvaTimer);
      const s = Math.max(0, Math.ceil((new Date(chuvaAtual.fim) - Date.now()) / 1000)); $("#gv-ch-t").textContent = `0:${String(s).padStart(2, "0")}`.replace(/^0:(\d\d\d)/, "$1");
      try { const st = await rpc("ger_chuva_status", { p_token: sessao.token, p_id: chuvaAtual.id }); $("#gv-ch-n").textContent = `${st.pessoas} ${st.pessoas === 1 ? "pessoa pegou" : "pessoas pegaram"} · α$ ${fmt(st.total)}`; } catch (e) {}
      if (!s) { clearInterval(chuvaTimer); setTimeout(() => { chuvaAtual = null; desenharChuva(); }, 2500); } };
    chuvaTimer = setInterval(tic, 2000); tic(); return;
  }
  let v = 5, d = 60;
  box.innerHTML = `<label>Quanto cada pessoa ganha</label><div class="gv-ops" id="gv-v">${[2, 5, 10, 20].map(x => `<button class="chip ${x === v ? "on" : ""}" data-v="${x}">α$ ${x}</button>`).join("")}<button class="chip" data-v="outro">Outro valor</button></div>
    <div id="gv-outro" class="hidden"><input id="gv-ov" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Digite o valor em α$" aria-label="Valor da chuva para cada pessoa, em Agapix"><p id="gv-oi" class="gv-oi">De α$ 1 a α$ 1.000 para cada pessoa.</p></div>
    <label>Quanto tempo chove</label><div class="gv-ops" id="gv-d">${[[30, "30 s"], [60, "1 min"], [120, "2 min"]].map(([x, t]) => `<button class="chip ${x === d ? "on" : ""}" data-d="${x}">${t}</button>`).join("")}</div>
    <div id="gv-ch-sl"></div>`;
  const ov = $("#gv-ov"), lerOutro = () => { ov.value = ov.value.replace(/\D/g, ""); v = +ov.value || 0; const ok = v >= 1 && v <= 1000; $("#gv-oi").textContent = ok ? `Cada pessoa vai ganhar α$ ${fmt(v)}.` : "De α$ 1 a α$ 1.000 para cada pessoa."; $("#gv-oi").classList.toggle("ruim", v > 1000); };
  ov.oninput = lerOutro;
  $$("#gv-v .chip").forEach(b => b.onclick = () => { const outro = b.dataset.v === "outro"; $$("#gv-v .chip").forEach(x => x.classList.toggle("on", x === b)); $("#gv-outro").classList.toggle("hidden", !outro); if (outro) { lerOutro(); ov.focus(); } else v = +b.dataset.v; });
  $$("#gv-d .chip").forEach(b => b.onclick = () => { d = +b.dataset.d; $$("#gv-d .chip").forEach(x => x.classList.toggle("on", x === b)); });
  deslizar($("#gv-ch-sl"), "Deslize para fazer chover", async () => {
    if (!(v >= 1 && v <= 1000)) { toast("Digite um valor de α$ 1 a α$ 1.000."); ov.focus(); return false; }
    try { chuvaAtual = await rpc("ger_chuva", { p_token: sessao.token, p_valor: v, p_segundos: d }); toast("☔ Está chovendo Agapix!"); desenharChuva(); }
    catch (e) { toast(e.message); return false; } });
}

function avisoOracao(){
  abrirModal(`<h3>🙏 Momento de oração</h3><p>Toca um alerta em tela cheia no celular de todos, mesmo com o app fechado.</p>
    <label>Mensagem</label><textarea id="av-m" style="min-height:90px">Momento de oração: pare o que está fazendo e ore com a gente 🙏</textarea><div id="t-erro" class="erro hidden"></div><div id="av-sl"></div>
    <button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
  deslizar($("#av-sl"), "Deslize para chamar todos", async () => { try { await rpc("ger_chamado_oracao", { p_token: sessao.token, p_mensagem: $("#av-m").value.trim() }); fecharModal(); toast("Chamado de oração enviado 🙏"); } catch (e) { mostrarErro(e.message); return false; } });
}
function avisoProgramacao(){
  let quando = "em 5 minutos";
  abrirModal(`<h3>📣 A programação vai começar</h3><p>Todo mundo recebe o aviso para ir ao local.</p>
    <label>Quando</label><div class="gv-ops" id="ap-q">${["agora", "em 5 minutos", "em 10 minutos", "em 15 minutos"].map(q => `<button class="chip ${q === quando ? "on" : ""}" data-q="${q}">${q}</button>`).join("")}</div>
    <label>Onde</label><input id="ap-l" value="no auditório" placeholder="ex.: no auditório">
    <label>Programação (opcional)</label><input id="ap-p" placeholder="ex.: Culto da noite">
    <div id="t-erro" class="erro hidden"></div><div id="ap-sl"></div><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
  $$("#ap-q .chip").forEach(b => b.onclick = () => { quando = b.dataset.q; $$("#ap-q .chip").forEach(x => x.classList.toggle("on", x === b)); });
  deslizar($("#ap-sl"), "Deslize para avisar todos", async () => {
    const prog = $("#ap-p").value.trim(), corpo = `${prog ? prog + " começa" : "A programação começa"} ${quando} ${$("#ap-l").value.trim()}. Bora! 🏃`.replace(/\s+/g, " ").trim();
    try { await rpc("ger_avisar", { p_token: sessao.token, p_titulo: "📣 A programação vai começar", p_corpo: corpo, p_grupo: null }); fecharModal(); toast("Aviso enviado para todos 📣"); } catch (e) { mostrarErro(e.message); return false; } });
}
function chamadoProgramacao(){
  abrirModal(`<h3>📣 Chamar para a programação</h3>
    <p>Dispara o <b>alerta de emergência</b> em todos os celulares: sirene alta, tela piscando e vibração, até a pessoa tocar em "Estou indo".</p>
    <label>Mensagem</label><textarea id="cp-msg" maxlength="300" rows="3">A programação vai começar! Dirija-se agora ao auditório.</textarea>
    <div class="valores">${["Todos ao auditório agora!", "O culto começa em 5 minutos", "Reunir na quadra agora", "Café da manhã servido!"].map(t => `<button class="chip" type="button" data-m="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <div id="t-erro" class="erro hidden"></div><div id="cp-sl" style="margin-top:12px"></div><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
  $$("#modal-corpo [data-m]").forEach(b => b.onclick = () => $("#cp-msg").value = b.dataset.m);
  deslizar($("#cp-sl"), "Deslize para disparar o chamado", async () => {
    try { const r = await rpc("ger_chamado_programacao", { p_token: sessao.token, p_mensagem: $("#cp-msg").value.trim() }); fecharModal(); toast(`📣 Chamado enviado para ${r.pessoas} pessoa(s)`); }
    catch (e) { mostrarErro(e.message); return false; } }, "g ret");
}
function avisoPersonalizado(){
  const grupos = [...new Set(contas.filter(c => c.papel === "cliente" && c.ativo).map(c => c.grupo).filter(Boolean))].sort();
  abrirModal(`<h3>✏️ Aviso personalizado</h3><label>Título</label><input id="ap-t" maxlength="60" placeholder="ex.: Mudança de horário">
    <label>Mensagem</label><textarea id="ap-c" maxlength="400" style="min-height:100px" placeholder="Escreva o aviso…"></textarea>
    <label>Para quem</label><select id="ap-g"><option value="">Todos os acampantes</option>${grupos.map(g => `<option>${esc(g)}</option>`).join("")}</select>
    <div id="t-erro" class="erro hidden"></div><div id="ap-sl"></div><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
  deslizar($("#ap-sl"), "Deslize para enviar", async () => {
    const t = $("#ap-t").value.trim(), c = $("#ap-c").value.trim(); if (!t || !c) { mostrarErro("Escreva o título e a mensagem."); return false; }
    try { await rpc("ger_avisar", { p_token: sessao.token, p_titulo: t, p_corpo: c, p_grupo: $("#ap-g").value || null }); fecharModal(); toast("Aviso enviado 📣"); } catch (e) { mostrarErro(e.message); return false; } });
}

/* bloquear o app, com motivo, tempo e foto do gerente */
async function fotoPequena(arq, lado = 480){
  const img = await createImageBitmap(arq), k = Math.min(1, lado / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .74);
}
function abrirBloqueio(){
  let motivo = "Vá para a programação! 🏃", min = 30, foto = localStorage.getItem("agabank_foto_tchau") || null;
  const mot = ["Vá para a programação! 🏃", "Hora do culto 🙏", "Hora de dormir 😴", "Hora da refeição 🍽️", "Celular guardado, olho no olho 👀"];
  abrirModal(`<h3>🔒 Bloquear o app</h3><p>Todos os acampantes veem a tela abaixo até o tempo acabar ou você liberar.</p>
    <label>Motivo</label><div class="gv-ops" id="bq-m">${mot.map(m => `<button class="chip ${m === motivo ? "on" : ""}">${m}</button>`).join("")}</div>
    <input id="bq-t" maxlength="140" value="${esc(motivo)}">
    <label>Por quanto tempo</label><div class="gv-ops" id="bq-d">${[[15, "15 min"], [30, "30 min"], [60, "1 hora"], [120, "2 horas"], [0, "Até eu liberar"]].map(([x, t]) => `<button class="chip ${x === min ? "on" : ""}" data-d="${x}">${t}</button>`).join("")}</div>
    <label>Quem chama a galera</label>
    <div style="display:flex;align-items:center;gap:12px"><div id="bq-prev" style="width:76px;height:76px;border-radius:50%;flex:none;background:radial-gradient(circle at 50% 35%,#FFE3A1,#F2B544 55%,#C98A1E) center/cover;overflow:hidden"></div>
      <div style="flex:1;display:grid;gap:6px"><label class="btn claro" style="margin:0;text-align:center;padding:9px">Usar outra foto<input type="file" accept="image/*" id="bq-f" class="hidden"></label>
      <button class="btn claro" id="bq-ilu" type="button" style="margin:0;padding:9px">Usar a ilustração</button></div></div>
    <p style="font-size:12.5px;color:#8DA3C0;margin:8px 0 0">Assinado: <b>${esc(sessao.nome)}, o gerente</b></p>
    <div id="t-erro" class="erro hidden"></div><div id="bq-sl" style="margin-top:12px"></div><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
  const prev = () => { const p = $("#bq-prev"); if (!p) return; p.style.backgroundImage = foto ? `url(${foto})` : ""; p.innerHTML = foto ? "" : '<img src="img/gerente-chamando.svg" alt="" style="width:94%;margin:4% 0 0 1%;display:block">'; };
  prev();
  $$("#bq-m .chip").forEach(b => b.onclick = () => { motivo = b.textContent; $("#bq-t").value = motivo; $$("#bq-m .chip").forEach(x => x.classList.toggle("on", x === b)); });
  $$("#bq-d .chip").forEach(b => b.onclick = () => { min = +b.dataset.d; $$("#bq-d .chip").forEach(x => x.classList.toggle("on", x === b)); });
  $("#bq-ilu").onclick = () => { foto = null; try { localStorage.removeItem("agabank_foto_tchau"); } catch (er) {} prev(); };
  $("#bq-f").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { foto = await fotoPequena(f); try { localStorage.setItem("agabank_foto_tchau", foto); } catch (er) {} prev(); } catch (er) { toast("Não consegui abrir a foto."); } };
  deslizar($("#bq-sl"), "Deslize para bloquear o app", async () => {
    try { await rpc("ger_bloqueio", { p_token: sessao.token, p_ativo: true, p_motivo: $("#bq-t").value.trim() || motivo, p_foto: foto, p_minutos: min }); fecharModal(); toast("🔒 App bloqueado para os acampantes"); G.painel = null;
      const at = $("#abas-g button.ativa"); if (at && at.dataset.aba === "aovivo") desenharAoVivo(); else window.gCarregarPainel && gCarregarPainel(true); }
    catch (e) { mostrarErro(e.message); return false; } }, "g ret");
}
window.gAbrirBloqueio = abrirBloqueio; window.gChamarProgramacao = chamadoProgramacao; window.gAviso = avisoPersonalizado;

/* telão em paisagem para o data show */
let telaoTimer = null;
function abrirTelao(){
  const el = document.createElement("div"); el.id = "gtelao";
  el.innerHTML = `<button class="gt-x" aria-label="Fechar">✕</button><div class="gt-in" id="gt-in"><div class="vazio" style="grid-column:1/3">Carregando…</div></div>`;
  document.body.appendChild(el);
  const ajusta = () => el.classList.toggle("gira", innerHeight > innerWidth);
  ajusta(); addEventListener("resize", ajusta);
  try { (el.requestFullscreen ? el.requestFullscreen() : Promise.resolve()).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape").catch(() => {})).catch(() => {}); } catch (e) {}
  if (AN() && AN().telaAcesa) AN().telaAcesa({ ligar: true }).catch(() => {});
  const fecha = () => { clearInterval(telaoTimer); removeEventListener("resize", ajusta); try { if (document.fullscreenElement) document.exitFullscreen(); screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {}
    if (AN() && AN().telaAcesa) AN().telaAcesa({ ligar: false }).catch(() => {}); el.remove(); };
  el.querySelector(".gt-x").onclick = fecha;
  const pinta = async () => {
    let p; try { p = await rpc("ger_painel", { p_token: sessao.token }); G.painel = p; } catch (e) { p = G.painel; } if (!p || !document.body.contains(el)) return;
    const rodVelho = el.querySelector(".gt-rodape");
    const maxEq = Math.max(1, ...(p.equipes || []).map(e => e.saldo)), chuva = p.chuva && new Date(p.chuva.fim) > Date.now();
    const tk = (p.recentes || []).map(r => `${r.valor > 0 ? "<b>+α$ " + fmt(r.valor) + "</b>" : "−α$ " + fmt(-r.valor)} ${esc(nome1(r.nome))} · ${esc((r.descricao || "").slice(0, 40))}`).join("  •  ") || "Bem-vindos ao Reconectados 2027!";
    $("#gt-in").innerHTML = `<div class="gt-cab"><span class="wm"><b>Aga</b><i>Bank</i></span><span class="gt-sub" style="font-size:2.6vmin;letter-spacing:.4vmin">RECONECTADOS 2027 · AO VIVO</span><span class="gt-rel">${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span></div>
      <div class="gt-card"><h4>🏆 Ranking das equipes</h4>${(p.equipes || []).slice(0, 7).map((e, i) => `<div class="gt-eq"><span class="p">${i + 1}º</span><div class="n"><b>${esc(e.grupo)}</b><div class="b"><i style="width:${e.saldo / maxEq * 100}%"></i></div></div><span class="v">α$ ${fmt(e.saldo)}</span></div>`).join("")}</div>
      <div style="display:grid;grid-template-rows:auto 1fr;gap:2.2vh;min-height:0">
        <div class="gt-card"><h4>💰 Em circulação</h4><div class="gt-big"><i>α$</i>${fmt(p.circulacao)}</div><div class="gt-sub">${p.n_transf_hoje} transferências hoje · ${(p.acesso || {}).agora || 0} pessoas no app agora</div></div>
        <div class="gt-card"><h4>⭐ Maiores saldos</h4>${(p.top || []).map((t, i) => `<div class="gt-top"><span style="width:4vmin;color:${i ? "#8DA3C0" : "#F5C23F"};font-family:var(--fonte-apoio)">${i + 1}</span><b>${esc(t.nome)}</b><span>α$ ${fmt(t.saldo)}</span></div>`).join("")}</div></div>
      <div class="gt-rodape" data-k="${esc(tk)}"><div class="gt-ticker">${tk}</div></div>
      ${chuva ? `<div class="gt-chuva">☔ CHUVA DE AGAPIX! ABRA O APP!</div>` : ""}`;
    const rodNovo = el.querySelector(".gt-rodape"); if (rodVelho && rodNovo && rodVelho.dataset.k === rodNovo.dataset.k) rodNovo.replaceWith(rodVelho);   // o letreiro não recomeça
  };
  pinta(); telaoTimer = setInterval(pinta, 8000);
}
window.gAbrirTelao = abrirTelao;

/* ------------------------------------------------ PESSOAS */
const FILTROS = [["todos", "Todos"], ["agora", "🟢 No app agora"], ["hoje", "Abriram hoje"], ["naohoje", "Não abriram hoje"], ["nunca", "🚪 Nunca entraram"], ["perm", "🔕 Permissão faltando"], ["zerado", "Saldo zerado"], ["cong", "❄️ Congeladas"], ["mulheres", "Mulheres"], ["homens", "Homens"], ["semsx", "Homem ou mulher?"], ["inativas", "Encerradas"]];
const permFalta = p => p.permissoes && Object.entries(p.permissoes).filter(([k, v]) => v === false).map(([k]) => k);
const hojeIni = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
function botoesPessoas(){
  const nv = $("#g-novo"); if (!nv || $("#gp-bts") || souSub()) return;
  nv.insertAdjacentHTML("afterend", `<div class="gp-bts" id="gp-bts"><button class="btn" id="gp-lote" type="button">📋 Cadastrar vários</button><button class="btn" id="gp-cr" type="button">🪪 Crachás com QR</button></div>`);
  $("#gp-lote").onclick = () => window.abrirCadastroLote && abrirCadastroLote(); $("#gp-cr").onclick = () => window.cartoesImprimir && cartoesImprimir();
}
async function carregarPessoas(){
  botoesPessoas();
  try { G.pessoas = await rpc("ger_pessoas", { p_token: sessao.token }); } catch (e) { G.pessoas = []; }
  desenharClientes();
}
window.gCarregarPessoas = carregarPessoas;
const pessoaG = id => G.pessoas.find(p => p.id === id) || contas.find(c => c.id === id);
const passa = (c, f) => { const g = pessoaG(c.id) || c, ua = g.ultimo_acesso ? new Date(g.ultimo_acesso) : null;
  return f === "todos" ? c.ativo : f === "agora" ? c.ativo && ua && Date.now() - ua < 120e3 : f === "hoje" ? c.ativo && ua && ua >= hojeIni() : f === "naohoje" ? c.ativo && (!ua || ua < hojeIni())
    : f === "nunca" ? c.ativo && g.ja_entrou === false : f === "perm" ? c.ativo && (permFalta(g) || []).length > 0 : f === "zerado" ? c.ativo && c.saldo === 0 : f === "cong" ? c.ativo && g.congelada : f === "mulheres" ? c.ativo && sexoDe(c) === "F" : f === "homens" ? c.ativo && sexoDe(c) === "M" : f === "semsx" ? c.ativo && !sexoDe(c) : f === "inativas" ? !c.ativo : true; };
desenharClientes = function(){
  const cli = contas.filter(c => c.papel === "cliente" && c.ativo);
  if ($("#g-qtd")) $("#g-qtd").textContent = fmt(cli.length);
  if ($("#g-total")) $("#g-total").textContent = fmt(cli.reduce((s, c) => s + c.saldo, 0));
  let fb = $("#gp-filtros"); if (!fb) { fb = document.createElement("div"); fb.className = "gp-filtros"; fb.id = "gp-filtros"; $("#g-busca2").insertAdjacentElement("afterend", fb); }
  const base = contas.filter(c => c.papel === "cliente"), cont = f => base.filter(c => passa(c, f)).length;
  fb.innerHTML = FILTROS.filter(([f]) => f !== "semsx" || G.filtro === f || cont(f)).map(([f, t]) => `<button class="chip ${G.filtro === f ? "on" : ""}" data-f="${f}">${t} <b>${cont(f)}</b></button>`).join("");
  $$("#gp-filtros .chip").forEach(b => b.onclick = () => { G.filtro = b.dataset.f; desenharClientes(); });
  const q = $("#g-busca2").value, ger = G.filtro === "todos" ? contas.filter(c => (c.papel === "gerente" || c.papel === "radio") && bate(c, q)) : [];
  const lista = base.filter(c => passa(c, G.filtro) && bate(c, q)).sort((a, b) => b.saldo - a.saldo || a.nome.localeCompare(b.nome));
  const linha = (c, i) => { const g = pessoaG(c.id) || c, ua = g.ultimo_acesso ? new Date(g.ultimo_acesso) : null, on = ua && Date.now() - ua < 120e3, hj = ua && ua >= hojeIni(), pf = permFalta(g) || [];
    const tags = [c.grupo ? `<em>${esc(c.grupo)}</em>` : "", g.congelada ? '<em class="a">❄️ congelada</em>' : "", !c.ativo ? '<em class="r">encerrada</em>' : "", g.ja_entrou === false && c.papel === "cliente" ? '<em class="r">nunca entrou</em>' : "",
      pf.length ? `<em class="r">🔕 ${pf.length} permissão(ões)</em>` : "", c.papel === "radio" ? "<em>🎙️ equipe da rádio</em>" : "", c.papel === "gerente" ? `<em class="a">${c.nivel === "sub" ? "subgerente" : "gerente"}</em>` : ""].join("");
    return `<div class="gp-p ${on ? "on" : hj ? "hj" : ""}" data-id="${c.id}"><div class="ini">${esc(iniciais(c.nome))}</div><div class="gm"><b>${c.papel === "cliente" && c.ativo ? (i + 1) + ". " : ""}${esc(c.nome)}</b>
      <small>@${esc(c.usuario)} · nº ${String(c.numero).padStart(4, "0")} · ${c.papel === "cliente" ? (on ? "no app agora" : "visto " + relTempo(g.ultimo_acesso)) : ""}</small><div class="gp-tags">${tags}</div></div>
      <span class="gs">${c.papel === "cliente" ? "α$ " + fmt(c.saldo) : ""}</span></div>`; };
  $("#g-clientes").innerHTML = (lista.map(linha).join("") + ger.map(c => linha(c, -1)).join("")) || `<div class="vazio">Ninguém neste filtro.</div>`;
  $$("#g-clientes .gp-p").forEach(p => p.onclick = () => { const c = contas.find(x => x.id === p.dataset.id); c.papel === "cliente" ? fichaPessoa(c) : modalConta(c); });
};
async function fichaPessoa(c){
  abrirModal(`<div class="vazio">Abrindo a ficha de ${esc(nome1(c.nome))}…</div>`);
  let f; try { f = await rpc("ger_pessoa", { p_token: sessao.token, p_conta: c.id }); } catch (e) { return abrirModal(`<h3>${esc(c.nome)}</h3><p>${esc(e.message)}</p><button class="btn claro" onclick="fecharModal()">Fechar</button>`); }
  const PERM = { notificacoes: "🔔 Notificações", bateria: "🔋 Segundo plano", telaCheia: "🚨 Tela cheia", camera: "📷 Câmera" }, pm = f.permissoes || {};
  const aba = { resumo: () => `<div class="gf-kpis"><div><small>Saldo</small><b>α$ ${fmt(f.saldo)}</b></div><div><small>Recebeu</small><b style="color:#4ADE80">${fmt(f.recebido)}</b></div><div><small>Gastou</small><b style="color:#FF9A9A">${fmt(f.gasto)}</b></div>
      <div><small>Presenças</small><b>${f.presencas.length}</b></div><div><small>Games</small><b>${f.games ? f.games.partidas : 0}</b></div><div><small>Conquistas</small><b>${f.conquistas.length}</b></div></div>
      <small style="font-weight:800;color:#8DA3C0">APP</small><p style="margin:4px 0 8px;font-size:13.5px">Último acesso: <b>${f.ultimo_acesso ? relTempo(f.ultimo_acesso) + " (" + new Date(f.ultimo_acesso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) + ")" : "nunca abriu"}</b><br>Primeiro acesso: <b>${f.primeiro_acesso ? new Date(f.primeiro_acesso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—"}</b></p>
      <div class="gf-perm">${Object.entries(PERM).map(([k, t]) => `<span>${t}: ${pm[k] === true ? "✅" : pm[k] === false ? "❌" : "—"}</span>`).join("")}</div>`,
    extrato: () => `<div class="gf-lista">${f.extrato.map(t => `<div class="gh-it ${t.descricao && t.descricao.startsWith("Estorno") ? "est" : ""}"><i>${t.valor > 0 ? "＋" : "−"}</i><div class="gm"><b>${esc(t.descricao || "—")}</b><small>${dataHora(t.criado_em)}${t.gerente ? " · por " + esc(nome1(t.gerente)) : ""}</small></div><span class="gv ${t.valor > 0 ? "mais" : "menos"}">${t.valor > 0 ? "+" : "−"}${fmt(Math.abs(t.valor))}</span></div>`).join("") || '<div class="vazio">Sem movimentações.</div>'}</div>`,
    presencas: () => `<div class="gf-lista">${f.presencas.map(p => `<div class="gh-it"><i>${p.pontual ? "⏱️" : "✅"}</i><div class="gm"><b>${esc(p.titulo)}</b><small>${dataHora(p.em)}${p.pontual ? " · chegou na hora" : ""}</small></div></div>`).join("") || '<div class="vazio">Nenhum check-in ainda.</div>'}</div>` };
  abrirModal(`<div class="gf-top"><div class="ini">${esc(iniciais(f.nome))}</div><div><b>${esc(f.nome)}</b><small>@${esc(f.usuario)} · conta nº ${String(f.numero).padStart(4, "0")}${f.grupo ? " · " + esc(f.grupo) : ""}</small>
    ${f.congelada ? '<div class="gp-tags"><em class="a">❄️ conta congelada</em></div>' : ""}</div></div>
    <div class="gf-ab">${[["resumo", "Resumo"], ["extrato", "Extrato"], ["presencas", "Presenças"]].map(([k, t], i) => `<button data-ab="${k}" class="${i ? "" : "on"}">${t}</button>`).join("")}</div>
    <div id="gf-corpo">${aba.resumo()}</div>
    <div class="gf-acoes"><button class="btn amarelo" id="gf-pagar">💸 Pagar</button><button class="btn" id="gf-tirar">➖ Retirar</button>
      <button class="btn" id="gf-editar">✏️ Equipe e PIN</button>${souSub() ? "" : `<button class="btn" id="gf-cong">${f.congelada ? "🔥 Descongelar" : "❄️ Congelar"}</button>`}</div>
    <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
  $$(".gf-ab button").forEach(b => b.onclick = () => { $$(".gf-ab button").forEach(x => x.classList.toggle("on", x === b)); $("#gf-corpo").innerHTML = aba[b.dataset.ab](); });
  const pagar = ret => { fecharModal(); irPara("enviar"); const bm = $(`#g-modo [data-modo="${ret ? "retirar" : "enviar"}"]`); if (bm) bm.click(); selecionados.clear(); selecionados.add(c.id); desenharPessoas(); setTimeout(() => $("#g-valor").focus(), 200); };
  $("#gf-pagar").onclick = () => pagar(false); $("#gf-tirar").onclick = () => pagar(true);
  $("#gf-editar").onclick = () => modalConta(c);
  if ($("#gf-cong")) $("#gf-cong").onclick = () => {
    const v = !f.congelada;
    abrirModal(`<h3>${v ? "Congelar" : "Descongelar"} a conta de ${esc(nome1(f.nome))}?</h3><p>${v ? "A pessoa continua entrando no app e recebendo do gerente, mas não envia nem recebe transferências até você liberar. Ela recebe um aviso." : "A pessoa volta a transferir normalmente."}</p>
      <div id="t-erro" class="erro hidden"></div><button class="btn ${v ? "" : "amarelo"}" id="cg-ok">${v ? "❄️ Congelar" : "🔥 Descongelar"}</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#cg-ok").onclick = async () => { try { await rpc("ger_congelar", { p_token: sessao.token, p_conta: c.id, p_valor: v }); toast(v ? "Conta congelada ❄️" : "Conta liberada 🔥"); await carregarPessoas(); fichaPessoa(c); } catch (e) { mostrarErro(e.message); } };
  };
}
window.gFichaPessoa = fichaPessoa;

/* ------------------------------------------------ HISTÓRICO */
const TIPOS = [["tudo", "Tudo"], ["pag", "💸 Pagamentos"], ["ret", "➖ Retiradas"], ["transf", "🔁 Transferências"], ["auto", "🤖 Automáticos"], ["est", "↩️ Estornos"]];
const tipoDe = t => (t.descricao || "").startsWith("Estorno") ? "est" : (t.descricao || "").startsWith("Enviado para") ? "transf" : (t.descricao || "").startsWith("Recebido de") ? "transf_in" : t.gerente ? (t.valor > 0 ? "pag" : "ret") : "auto";
const ICO = { pag: "💸", ret: "➖", transf: "🔁", auto: "🤖", est: "↩️" };
let HIST = [];
carregarExtratoGeral = async function(){
  const el = $("#aba-extrato"); if (!el) return;
  if (!$("#gh-cab")) el.innerHTML = `<div class="gi-topo" id="gh-cab"><div><small>Tudo o que aconteceu com o Agapix</small><h1>Histórico</h1></div></div>
    <div class="gh-acoes">${souSub() ? "" : '<button class="btn" id="gh-exp">📥 Exportar planilha</button>'}<button class="btn" id="gh-res">🧾 Resumo do dia</button></div>
    <input id="gh-q" class="com-lupa" placeholder="Buscar por nome ou descrição"><div class="gp-filtros" id="gh-f" style="margin-top:10px"></div><div id="gh-lista"><div class="vazio">Carregando…</div></div>`;
  if ($("#gh-exp")) $("#gh-exp").onclick = () => window.baixarBackup && baixarBackup();
  $("#gh-res").onclick = () => window.gResumoDoDia && gResumoDoDia();
  $("#gh-q").oninput = () => { G.hist.q = $("#gh-q").value; desenharHist(); };
  try { HIST = await rpc("ger_transacoes", { p_token: sessao.token, p_limite: 600 }); } catch (e) { toast(e.message); }
  desenharHist();
};
function desenharHist(){
  const vis = HIST.filter(t => tipoDe(t) !== "transf_in"), q = (G.hist.q || "").toLowerCase().trim();
  $("#gh-f").innerHTML = TIPOS.map(([k, t]) => `<button class="chip ${G.hist.tipo === k ? "on" : ""}" data-t="${k}">${t}</button>`).join("");
  $$("#gh-f .chip").forEach(b => b.onclick = () => { G.hist.tipo = b.dataset.t; desenharHist(); });
  const l = vis.filter(t => (G.hist.tipo === "tudo" || tipoDe(t) === G.hist.tipo) && (!q || (t.nome + " " + (t.descricao || "")).toLowerCase().includes(q))).slice(0, 300);
  let dia = "", h = "";
  l.forEach(t => { const d = new Date(t.criado_em), dd = d.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" });
    if (dd !== dia) { dia = dd; h += `<div class="gh-dia">${dd}</div>`; }
    const tp = tipoDe(t), est = tp !== "est" && t.estornado, tit = tp === "transf" ? `${esc(nome1(t.nome))} → ${esc((t.descricao || "").replace(/^Enviado para /, "").split(" · ")[0])}` : esc(t.nome);
    const sub = tp === "transf" ? ((t.descricao || "").split(" · ")[1] || "transferência") : (t.descricao || "—");
    h += `<div class="gh-it ${est ? "est" : ""}" ${t.tem_foto ? `data-foto="${t.id}"` : ""}><i>${ICO[tp] || "•"}</i><div class="gm"><b>${tit}</b><small>${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} · ${esc(sub)}${t.gerente ? " · por " + esc(nome1(t.gerente)) : ""}${t.tem_foto ? " · 📷" : ""}${est ? " · desfeito" : ""}</small></div>
      <span class="gv ${tp === "transf" ? "" : t.valor > 0 ? "mais" : "menos"}">${tp === "transf" ? "" : t.valor > 0 ? "+" : "−"}α$ ${fmt(Math.abs(t.valor))}</span></div>`; });
  $("#gh-lista").innerHTML = h || `<div class="vazio">Nada por aqui.</div>`;
  $$("#gh-lista [data-foto]").forEach(el => el.onclick = () => verFoto(el.dataset.foto));
}

/* ------------------------------------------------ PAGAR */
const MOD_K = "agabank_modelos";
const modelos = () => { try { const m = JSON.parse(localStorage.getItem(MOD_K)); if (Array.isArray(m)) return m; } catch (e) {}
  return [{ n: "Pontualidade", m: "enviar", v: 10, d: "Pontualidade" }, { n: "Vitória na gincana", m: "enviar", v: 50, d: "Vitória na gincana" }, { n: "Participação", m: "enviar", v: 5, d: "Participação" }, { n: "Multa: atraso", m: "retirar", v: 5, d: "Multa: atraso" }]; };
function desenharModelos(){
  let box = $("#g-modelos"); if (!box) { box = document.createElement("div"); box.className = "gpg-modelos"; box.id = "g-modelos"; $("#aba-enviar .pg-tit").insertAdjacentElement("afterend", box); }
  box.innerHTML = modelos().map((m, i) => `<button class="chip" data-i="${i}">${m.m === "retirar" ? "➖" : "⭐"} ${esc(m.n)} · α$ ${m.v}</button>`).join("") + `<button class="chip" id="gm-novo">＋ Salvar atual</button>`;
  $$("#g-modelos [data-i]").forEach(b => { let t; b.onclick = () => { const m = modelos()[+b.dataset.i]; const bm = $(`#g-modo [data-modo="${m.m}"]`); if (bm) bm.click(); agSet($("#g-valor"), m.v); $("#g-desc").value = m.d; resumoPag(); toast(`Modelo “${m.n}” aplicado. Agora escolha as pessoas.`); };
    b.oncontextmenu = e => { e.preventDefault(); const l = modelos(); l.splice(+b.dataset.i, 1); localStorage.setItem(MOD_K, JSON.stringify(l)); desenharModelos(); toast("Modelo apagado"); }; });
  $("#gm-novo").onclick = () => { const v = agV($("#g-valor")), d = $("#g-desc").value.trim(); if (!v || !d) return toast("Preencha o valor e o motivo antes de salvar o modelo.");
    const l = modelos(); l.push({ n: d.slice(0, 24), m: modo, v, d }); localStorage.setItem(MOD_K, JSON.stringify(l)); desenharModelos(); toast("Modelo salvo ⭐ (segure um modelo para apagar)"); };
}
desenharModelos();
// escanear o QR do cartão da pessoa para escolher quem recebe
const _tratarQR = tratarQR;
tratarQR = function(cod){ if (window._qrGerente) { const f = window._qrGerente; window._qrGerente = null; return f(cod); } return _tratarQR(cod); };
/* lê qualquer QR do AgaBank: cartão, crachá, "receber" e cobrança (que já traz valor e motivo) */
function lerQRPessoa(cod){
  const t = String(cod || "").trim();
  if (/^AGAPIX-CHECKIN:/i.test(t)) return { erro: "Este é o QR de check-in de uma atividade", ajuda: "Peça para a pessoa abrir “Meu cartão” no app e tocar nele para virar." };
  if (/^AGAPIX-COBRAR:/i.test(t)) { const [, n, v, ...m] = t.split(":"); let mot = m.join(":"); try { mot = decodeURIComponent(mot); } catch (e) {} return { conta: n, valor: Math.max(0, parseInt(v, 10) || 0), motivo: mot.slice(0, 80) }; }
  const n = lerCodigo(t); return n ? { conta: n } : { erro: "Este QR Code não é do AgaBank", ajuda: "Use o QR do cartão, do crachá ou de uma cobrança feita no app." };
}
const acharConta = n => { const u = String(n).trim().toLowerCase().replace(/^@/, ""), num = u.replace(/\D/g, ""); return contas.find(x => x.usuario === u) || (num ? contas.find(x => +x.numero === +num) : null); };
function avisoQR(titulo, texto){
  abrirModal(`<div class="qrp"><i class="qrp-no">!</i><h3>${esc(titulo)}</h3><p>${esc(texto)}</p></div>
    <button class="btn amarelo" id="qrp-de-novo">📷 Escanear de novo</button><button class="btn claro" onclick="fecharModal()">Escolher pela lista</button>`);
  $("#qrp-de-novo").onclick = escanearPagar;
}
async function lidoQR(cod){
  window._qrGerente = null; pararCamera(); const q = lerQRPessoa(cod); if (q.erro) return avisoQR(q.erro, q.ajuda);
  let c = acharConta(q.conta);
  if (!c || !c.ativo || c.papel !== "cliente") { try { contas = await rpc("ger_contas", { p_token: sessao.token }); } catch (e) { if (!c) return avisoQR("Sem conexão", "Não consegui procurar essa conta agora. Confira a internet e tente de novo."); } c = acharConta(q.conta); }   // conta nova ou alterada: pergunta ao servidor
  if (!c) return avisoQR("Conta não encontrada", `Li a conta nº ${q.conta}, mas ela não existe mais. Peça para a pessoa abrir o app de novo.`);
  if (!c.ativo) return avisoQR(`A conta de ${c.nome} está encerrada`, "Reabra a conta em Pessoas para poder pagar.");
  if (c.papel !== "cliente") return avisoQR(`${c.nome} é da equipe`, c.papel === "gerente" ? "Contas de gerente e subgerente não recebem pagamentos por aqui." : "Contas da rádio não recebem Agapix.");
  const ja = selecionados.has(c.id), n0 = selecionados.size; if (!$("#aba-enviar") || $("#aba-enviar").classList.contains("hidden")) irPara("enviar");
  selecionados.add(c.id); grupoFiltro = null; $("#g-busca").value = ""; desenharGrupos(); desenharPessoas(); if (navigator.vibrate) navigator.vibrate(60);
  const enche = q.valor && !n0 && modo === "enviar"; if (enche) { agSet($("#g-valor"), q.valor); if (q.motivo) $("#g-desc").value = q.motivo; } resumoPag();
  const n = selecionados.size;
  abrirModal(`<div class="qrp"><i class="qrp-ok">${esc(iniciais(c.nome))}</i><h3>${esc(c.nome)}</h3><p>Conta nº ${String(c.numero).padStart(4, "0")}${c.grupo ? " · " + esc(c.grupo) : ""} · saldo α$ ${fmt(c.saldo)}</p>
      ${q.valor ? `<p class="qrp-cob">${!enche ? `Pediu <b>α$ ${fmt(q.valor)}</b>${q.motivo ? " · " + esc(q.motivo) : ""}. Escolha você o valor.` : `Pediu <b>α$ ${fmt(q.valor)}</b>${q.motivo ? " · " + esc(q.motivo) : ""}. Já deixei preenchido, você confere antes de pagar.`}</p>` : ""}
      <p class="qrp-n">${ja ? "Já estava na lista. " : ""}${n === 1 ? "1 pessoa escolhida" : n + " pessoas escolhidas"}</p></div>
    <button class="btn amarelo" id="qrp-ir">${enche ? "Conferir e pagar ›" : "Escolher o valor ›"}</button><button class="btn" id="qrp-mais">📷 Escanear outra pessoa</button><button class="btn claro" id="qrp-tira">Não é essa pessoa</button>`);
  $("#qrp-ir").onclick = () => { fecharModal(); const v = $("#g-valor"), ps = v.closest(".pg-passo") || v; setTimeout(() => ps.scrollIntoView({ behavior: "smooth", block: "center" }), 120); };
  $("#qrp-mais").onclick = escanearPagar;
  $("#qrp-tira").onclick = () => { selecionados.delete(c.id); if (enche) { $("#g-valor").value = ""; if (q.motivo) $("#g-desc").value = ""; } desenharPessoas(); resumoPag(); escanearPagar(); };
}
function escanearPagar(){
  abrirScanner("Quem vai receber?", "Aponte para o QR do cartão, do crachá ou da cobrança da pessoa.");
  window._qrGerente = lidoQR;
}
/* se fechar o leitor sem ler nada, a próxima leitura (check-in, por exemplo) volta ao normal */
{ const _f = fecharModal; fecharModal = function(){ window._qrGerente = null; return _f.apply(this, arguments); }; }
{ const _a = abrirScanner; abrirScanner = async function(t, x){ const f = t === "Quem vai receber?" ? lidoQR : null; const r = _a.apply(this, arguments); if (f) window._qrGerente = f; return r; }; }
window.gEscanearPagar = escanearPagar;
const qrBt = document.createElement("button"); qrBt.type = "button"; qrBt.className = "gpg-qr"; qrBt.innerHTML = "📷 <span><b>Escanear o QR da pessoa</b><small>Cartão, crachá ou cobrança</small></span>"; qrBt.onclick = escanearPagar;
$("#g-busca").insertAdjacentElement("beforebegin", qrBt);
// "Todos" e equipes inteiras com contagem
const _dg = desenharGrupos;
desenharGrupos = function(){
  _dg(); const box = $("#g-grupos"); if (!box) return; const cli = clientesAtivos();
  $$("#g-grupos .chip").forEach(b => { const n = cli.filter(c => c.grupo === b.dataset.g).length; if (!b.dataset.n) { b.dataset.n = n; b.innerHTML += ` <b>${n}</b>`; } });
  const t = document.createElement("button"); t.type = "button"; t.className = "chip"; t.innerHTML = `👥 Todos <b>${cli.length}</b>`;
  t.onclick = () => { grupoFiltro = null; desenharGrupos(); cli.forEach(c => selecionados.add(c.id)); desenharPessoas(); toast(`${cli.length} pessoas escolhidas`); };
  const eq = document.createElement("button"); eq.type = "button"; eq.className = "chip"; eq.textContent = "Marcar a equipe filtrada"; eq.style.display = grupoFiltro ? "" : "none";
  eq.onclick = () => { cli.filter(c => c.grupo === grupoFiltro).forEach(c => selecionados.add(c.id)); desenharPessoas(); toast(`Equipe ${grupoFiltro} inteira escolhida`); };
  /* mulheres e homens: marca (ou desmarca) todos de uma vez; com uma equipe filtrada, só os daquela equipe */
  const naEq = cli.filter(c => !grupoFiltro || c.grupo === grupoFiltro);
  [["M", "Homens"], ["F", "Mulheres"]].forEach(([k, r]) => { const l = naEq.filter(c => sexoDe(c) === k), todas = () => l.length > 0 && l.every(c => selecionados.has(c.id)), b = document.createElement("button");
    b.type = "button"; b.className = "chip" + (todas() ? " on" : ""); b.dataset.sexo = k; b.disabled = !l.length; b.innerHTML = `${SX[k]}${r} <b>${l.length}</b>`;
    b.onclick = () => { const tirar = todas(); l.forEach(c => tirar ? selecionados.delete(c.id) : selecionados.add(c.id)); desenharPessoas(); toast(`${l.length} ${k === "F" ? (l.length === 1 ? "mulher" : "mulheres") : (l.length === 1 ? "homem" : "homens")} ${tirar ? "fora da lista" : "na lista"}`); }; box.prepend(b); });
  const sem = cli.filter(c => !sexoDe(c)).length; let av = $("#g-semsx"); if (!av) { av = document.createElement("button"); av.type = "button"; av.id = "g-semsx"; av.className = "link"; box.after(av); av.onclick = () => { irPara("clientes"); G.filtro = "semsx"; desenharClientes(); }; }
  av.classList.toggle("hidden", !sem); av.textContent = sem === 1 ? "1 pessoa sem homem/mulher definido. Definir" : `${sem} pessoas sem homem/mulher definido. Definir`;
  box.prepend(t); box.appendChild(eq);
};
// motivos: multas com nome claro
const _mp = motivosPag;
motivosPag = function(){ _mp(); if (modo !== "retirar") return;
  $("#g-motivos").innerHTML = ""; ["Leilão", "Lojinha", "Multa: atraso", "Multa: celular na hora errada", "Multa: bagunça no quarto", "Correção de valor"].forEach(m => { const c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = m;
    c.onclick = () => { $("#g-desc").value = m; $$("#g-motivos .chip").forEach(x => x.classList.toggle("on", x === c)); }; $("#g-motivos").appendChild(c); }); };
$$("#g-modo button").forEach(b => b.addEventListener("click", () => setTimeout(motivosPag, 0)));
// confirmação final: deslizar em vez de tocar
$("#g-enviar").addEventListener("click", () => setTimeout(() => {
  const ok = $("#m-ok"); if (!ok || ok.dataset.sl) return; ok.dataset.sl = "1"; ok.style.display = "none";
  const ret = modo === "retirar", hold = document.createElement("div"); hold.style.margin = "8px 0"; ok.insertAdjacentElement("afterend", hold);
  const s = deslizar(hold, ret ? "Deslize para retirar" : "Deslize para pagar", () => new Promise(res => { ok.click();
    const t = setInterval(() => { if (!document.body.contains(ok)) { clearInterval(t); return res(true); } if (!ok.disabled) { clearInterval(t); res(false); } }, 250); }), ret ? "g ret" : "g");
}, 0));

/* ------------------------------------------------ LADO DO CLIENTE: presença, bloqueio e chuva */
let pingT = null, permCache = null, permEm = 0, chuvaVista = null;
async function permissoes(){
  if (Date.now() - permEm < 60e3) return permCache; permEm = Date.now();
  const a = AN() || window.__alertaDemo; if (!a || !a.status) return null;
  try { const s = await a.status(); permCache = { notificacoes: !!s.notificacoes, bateria: !!s.bateria, telaCheia: !!s.telaCheia, camera: !!s.camera }; } catch (e) {}
  return permCache;
}
async function ping(){
  if (typeof sessao === "undefined" || !sessao || document.hidden) return;
  try { const r = await rpc("app_ping", { p_token: sessao.token, p_perm: await permissoes(), p_bq: (document.querySelector("#app-bloq") || { dataset: {} }).dataset.desde || null }); if (!r) return;
    telaBloqueio(sessao.papel === "cliente" ? r.bloqueio : null);
    if (r.chuva && sessao.papel === "cliente" && chuvaVista !== r.chuva.id) { chuvaVista = r.chuva.id; chover(r.chuva); }
    const ban = $("#c-congelada"); if (r.congelada && !ban && $("#tela-cliente .wrap")) $("#tela-cliente .wrap").insertAdjacentHTML("afterbegin", `<div id="c-congelada" style="margin:0 0 12px;padding:12px 14px;border-radius:16px;background:#1E3A5F;color:#EAF2FA;font-weight:700">❄️ Sua conta está congelada pelo gerente: por enquanto você não envia nem recebe transferências.</div>`);
    if (!r.congelada && ban) ban.remove();
  } catch (e) {}
}
function ligarPing(){ clearInterval(pingT); pingT = setInterval(ping, 15000); setTimeout(ping, 1500); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) ping(); });
const _ini2 = iniciar; iniciar = function(...a){ const r = _ini2(...a); ligarPing(); return r; };

function telaBloqueio(b){
  let el = $("#app-bloq");
  if (!b) { if (el) { el.classList.add("sai"); setTimeout(() => el.remove(), 400); toast("O app foi liberado ✅"); } return; }
  if (b.mesma) return;
  const k = JSON.stringify([b.motivo, b.desde, b.ate, !!b.foto]); if (el && el.dataset.k === k) return;
  if (!el) { el = document.createElement("div"); el.id = "app-bloq"; document.body.appendChild(el); ["pointerdown", "click", "keydown", "touchstart"].forEach(ev => el.addEventListener(ev, e => e.stopPropagation())); }
  el.dataset.k = k; el.dataset.desde = b.desde || "";
  el.innerHTML = `<div class="ab2-luz"></div><div class="ab2-in"><div class="ab2-cad">🔒 APP PAUSADO</div>
    <div class="ab2-foto ${b.foto ? "" : "ilu"}" style="${b.foto ? `background-image:url(${b.foto})` : ""}">${b.foto ? "" : '<img src="img/gerente-chamando.svg" alt="">'}</div>${b.foto ? '<div class="ab2-mao">👋</div>' : ""}
    <h2>${esc(b.motivo || "Pausa no app")}</h2><p class="ab2-ass">Assinado, <b>${esc(b.assinatura || "o gerente")}</b>, o gerente 😉</p>
    ${b.ate ? `<div class="ab2-ate">O app volta às <b>${ATE(b.ate)}</b> · <span data-bq-ate="${b.ate}">--</span></div>` : `<div class="ab2-ate">O app volta quando o gerente liberar.</div>`}</div>`;
  clearInterval(el._t); el._t = setInterval(() => { const s = el.querySelector("[data-bq-ate]"); if (!s) return; const r = Math.max(0, Math.round((new Date(s.dataset.bqAte) - Date.now()) / 1000));
    s.textContent = `faltam ${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`; if (!r) { clearInterval(el._t); ping(); } }, 1000);
}
async function chover(ch){
  const el = document.createElement("div"); el.id = "chuva-ag"; let gotas = "";
  for (let i = 0; i < 46; i++) gotas += `<span style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 2.4).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.6).toFixed(2)}s;font-size:${18 + Math.random() * 22}px">α</span>`;
  el.innerHTML = `<div class="ch-gotas">${gotas}</div><div class="ch-card"><div class="ch-ic">☔</div><small>CHUVA DE AGAPIX</small><b id="ch-v">Pegando…</b></div>`;
  document.body.appendChild(el); if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 120]);
  try { const r = await rpc("pegar_chuva", { p_token: sessao.token, p_id: ch.id });
    $("#ch-v").innerHTML = r.ok ? `+ α$ ${r.valor},00` : r.ja ? "Você já pegou essa!" : "Essa chuva já passou 😅"; if (r.ok && window.carregarCliente) carregarCliente(); if (r.ok && window.confete) confete(); }
  catch (e) { $("#ch-v").textContent = "Não deu dessa vez"; }
  setTimeout(() => { el.classList.add("sai"); setTimeout(() => el.remove(), 500); }, 4200);
}
const cssC = document.createElement("style"); cssC.textContent = `
#app-bloq{position:fixed;inset:0;z-index:6000;display:flex;align-items:center;justify-content:center;padding:28px;text-align:center;color:#FBF3E4;background:radial-gradient(110% 80% at 50% 30%,#4A3024,#1A0F0A 75%);animation:bvEntra .4s}
#app-bloq.sai{animation:bvSai .4s forwards}
#app-bloq .ab2-luz{position:absolute;left:50%;top:34%;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:radial-gradient(circle,rgba(245,194,63,.25),transparent 60%)}
#app-bloq .ab2-in{position:relative;max-width:360px}
#app-bloq .ab2-cad{display:inline-block;font-size:12px;letter-spacing:2px;font-weight:900;color:#F5C23F;border:1px solid rgba(245,194,63,.5);border-radius:20px;padding:5px 12px;margin-bottom:22px}
#app-bloq .ab2-foto{width:190px;height:190px;margin:0 auto;border-radius:50%;background:#2F1D14 center/cover;box-shadow:0 0 0 6px rgba(245,194,63,.85),0 20px 50px rgba(0,0,0,.5);animation:ab2Balanca 2.4s ease-in-out infinite;transform-origin:50% 90%}
#app-bloq .ab2-foto.ilu{background:radial-gradient(circle at 50% 35%,#FFE3A1,#F2B544 55%,#C98A1E);overflow:hidden;animation:none}#app-bloq .ab2-foto.ilu img{width:94%;margin:4% 0 0 1%;display:block}
#app-bloq .ab2-mao{font-size:54px;margin:-56px 0 0 150px;display:inline-block;animation:ab2Tchau 1s ease-in-out infinite;transform-origin:70% 90%}
@keyframes ab2Balanca{50%{transform:rotate(-3deg)}}@keyframes ab2Tchau{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(24deg)}}
#app-bloq h2{font:400 34px/1.15 var(--fonte-apoio);margin:20px 0 8px}
#app-bloq .ab2-ass{font-style:italic;color:#E9DCCF;margin:0 0 18px}
#app-bloq .ab2-ate{font-size:14px;color:#E9DCCF;background:rgba(255,255,255,.07);border-radius:14px;padding:10px 14px}
#chuva-ag{position:fixed;inset:0;z-index:5900;pointer-events:none;overflow:hidden}
#chuva-ag.sai{animation:bvSai .5s forwards}
#chuva-ag .ch-gotas span{position:absolute;top:-60px;font-family:var(--fonte-apoio);color:#F5C23F;text-shadow:0 0 10px rgba(245,194,63,.7);animation:chCai linear infinite}
@keyframes chCai{to{transform:translateY(115vh) rotate(260deg)}}
#chuva-ag .ch-card{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:rgba(26,15,10,.88);border:2px solid #F5C23F;border-radius:26px;padding:18px 26px;text-align:center;color:#FBF3E4;animation:bvMoeda .8s cubic-bezier(.22,1,.36,1)}
#chuva-ag .ch-ic{font-size:44px}#chuva-ag small{display:block;letter-spacing:2px;font-weight:900;font-size:11px;color:#F5C23F}#chuva-ag b{display:block;font:400 34px var(--fonte-apoio);margin-top:4px;white-space:nowrap}
`; document.head.appendChild(cssC);
})();

/* os botões de homens e mulheres acendem conforme a seleção */
{ const _cs = contarSel; contarSel = function(){ _cs(); $$("#g-grupos [data-sexo]").forEach(b => { const l = clientesAtivos().filter(c => (!grupoFiltro || c.grupo === grupoFiltro) && sexoDe(c) === b.dataset.sexo); b.classList.toggle("on", l.length > 0 && l.every(c => selecionados.has(c.id))); }); }; }
