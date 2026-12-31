/* AgaBank · Chamados
   Cliente: pede Agapix (foi pontual, foi a uma programação…), faz reclamação ou tira dúvida, com fotos e vídeos como prova.
   Gerente: caixa de chamados; conversa, aprova (paga na hora), recusa ou marca como resolvido. */
(() => {
const ehGerente = () => sessao && sessao.papel === "gerente";
const quando = d => { const t = new Date(d), s = (Date.now() - t) / 1000;
  if (s < 60) return "agora"; if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  const hj = new Date(); hj.setHours(0, 0, 0, 0); const hora = t.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (t >= hj) return "hoje, " + hora; if (t >= hj - 864e5) return "ontem, " + hora;
  return t.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + ", " + hora; };
const ST = { aberto: ["Enviado", "st-ab"], analise: ["Em análise", "st-an"], aprovado: ["Aprovado", "st-ok"], recusado: ["Recusado", "st-no"], resolvido: ["Resolvido", "st-ok"] };
const TIPO = { pagamento: ["💰", "Pedido de Agapix"], reclamacao: ["⚠️", "Reclamação"], outro: ["💬", "Dúvida ou outro"] };
const fmtTam = b => b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
const aberto = h => h.status === "aberto" || h.status === "analise";
const MOTIVOS_PAG = ["Fui pontual", "Participei de uma programação", "Ganhei uma gincana ou atividade", "Ajudei em algum serviço", "Um pagamento não caiu", "Outro motivo"];
const MOTIVOS_REC = ["Pagamento errado", "Transferência com problema", "Comportamento de alguém", "Estrutura, quarto ou comida", "O app deu problema", "Outro assunto"];
const PROGS = ["Culto da manhã", "Culto da noite", "Pequeno grupo", "Gincana", "Refeição", "Atividade livre"];

/* ---------------- servidor (edge function memorias, que assina os links das provas) ---------------- */
const URL_FN = (typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : "") + "/functions/v1/memorias";
async function fn(corpo){
  if (window.__chamadosDemo) return window.__chamadosDemo(Object.assign({ token: sessao.token }, corpo));
  const r = await fetch(URL_FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }, body: JSON.stringify(Object.assign({ token: sessao.token }, corpo)) });
  const j = await r.json().catch(() => ({ erro: "Sem resposta do servidor." }));
  if (!r.ok || (j && j.erro)) throw new Error(j.erro || "Falha na conexão.");
  return j;
}
function subir(url, arq, prog){
  if (window.__chamadosDemo) return new Promise(res => { let p = 0; const t = setInterval(() => { p += .25; prog(Math.min(1, p)); if (p >= 1) { clearInterval(t); res(); } }, 120); });
  return new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open("PUT", url); x.setRequestHeader("Content-Type", arq.type || "application/octet-stream"); x.setRequestHeader("x-upsert", "false");
    x.upload.onprogress = e => e.lengthComputable && prog(e.loaded / e.total);
    x.onload = () => x.status < 300 ? res() : rej(new Error("O envio falhou (" + x.status + ")."));
    x.onerror = () => rej(new Error("Sem internet. Tente de novo.")); x.send(arq); });
}
// foto grande vira JPEG de até 1600 px (mais rápido de enviar no 4G do retiro)
async function reduzir(f){
  if (!/^image\/(jpeg|png|webp|heic|heif)/i.test(f.type) || f.size < 450000) return f;
  try { const bmp = await createImageBitmap(f); const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, "image/jpeg", .85)); return b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f; } catch (e) { return f; }
}
async function enviarProvas(id, arqs, aoProgresso){
  let feitos = 0;
  for (const [i, f0] of arqs.entries()) {
    const f = await reduzir(f0), ext = (f.name.split(".").pop() || "").toLowerCase();
    const r = await fn({ acao: "chamado_anexo", chamado: id, mime: f.type || (/mp4|mov|3gp|webm/.test(ext) ? "video/mp4" : "image/jpeg"), tamanho: f.size, ext });
    await subir(r.url, f, p => aoProgresso((i + p) / arqs.length, i));
    await fn({ acao: "chamado_anexo_ok", id: r.id, demoArq: window.__chamadosDemo ? f : undefined }); feitos++;
  }
  return feitos;
}

/* ---------------- ver foto/vídeo em tela cheia ---------------- */
function verAnexo(a){
  const el = document.createElement("div"); el.id = "ch-lb";
  el.innerHTML = `<button class="ch-lb-x" aria-label="Fechar">✕</button>${/^video/.test(a.mime) ? `<video src="${a.url}" controls autoplay playsinline></video>` : `<img src="${a.url}" alt="">`}`;
  el.onclick = e => { if (e.target === el || e.target.closest(".ch-lb-x")) el.remove(); };
  document.body.appendChild(el);
}
const miniAnexos = (l, grande) => !l.length ? "" : `<div class="ch-anx ${grande ? "g" : ""}">${l.map((a, i) => `<button data-anx="${i}" class="${/^video/.test(a.mime) ? "vid" : ""}">${a.url ? (/^video/.test(a.mime) ? `<video src="${a.url}#t=0.5" muted preload="metadata"></video>` : `<img src="${a.url}" alt="" loading="lazy">`) : "📎"}</button>`).join("")}</div>`;
const ligarAnexos = (raiz, l) => raiz.querySelectorAll("[data-anx]").forEach(b => b.onclick = () => { const a = l[+b.dataset.anx]; if (a && a.url) verAnexo(a); });
const conversa = (h, euGerente) => (h.msgs || []).map(m => `<div class="ch-msg ${m.de_gerente === euGerente ? "eu" : ""} ${m.de_gerente ? "ger" : ""}"><small>${m.de_gerente ? "🏦 " + esc(m.autor || "Gerente") : esc(m.autor || h.nome)} · ${quando(m.criado_em)}</small>${esc(m.texto).replace(/\n/g, "<br>")}</div>`).join("");

/* =============================================================== CLIENTE */
const C = { lista: [], tela: null };
function abrirTela(){
  let el = $("#ch-tela");
  if (!el) { el = document.createElement("section"); el.id = "ch-tela"; document.body.appendChild(el); }
  el.classList.remove("hidden"); document.body.classList.add("ch-aberto"); return el;
}
function fecharTela(){ const el = $("#ch-tela"); if (el) el.classList.add("hidden"); document.body.classList.remove("ch-aberto"); atualizarEntrada(); }
const topo = (titulo, voltar) => `<header class="ch-topo"><button class="ch-volta" data-volta="${voltar}" aria-label="Voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${titulo}</h2></header>`;
function ligarVolta(el){ el.querySelectorAll("[data-volta]").forEach(b => b.onclick = () => b.dataset.volta === "sair" ? fecharTela() : listaCliente()); }

async function listaCliente(){
  const el = abrirTela();
  el.innerHTML = `${topo("Meus chamados", "sair")}<div class="ch-corpo"><button class="ch-novo" id="ch-novo"><i>＋</i><div><b>Abrir um chamado</b><small>Pedir Agapix, fazer uma reclamação ou tirar uma dúvida</small></div></button><div id="ch-l"><div class="vazio">Carregando…</div></div></div>`;
  ligarVolta(el); $("#ch-novo").onclick = () => novoTipo();
  try { C.lista = (await fn({ acao: "chamados" })).lista || []; } catch (e) { $("#ch-l").innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  $("#ch-l").innerHTML = C.lista.length ? `<h3 class="ch-sec">Seus chamados</h3>` + C.lista.map(h => `<button class="ch-card" data-id="${h.id}">
      <span class="ch-ic">${TIPO[h.tipo][0]}</span><div class="ch-m"><b>${esc(h.assunto)}</b><small>#${h.id} · ${quando(h.atualizado_em)}${h.anexos.length ? ` · 📎 ${h.anexos.length}` : ""}${h.tipo === "pagamento" ? ` · pediu α$ ${h.valor_pedido}` : ""}</small></div>
      <span class="ch-st ${ST[h.status][1]}">${h.status === "aprovado" && h.valor_pago ? "+α$ " + h.valor_pago : ST[h.status][0]}</span>${h.novo_cliente ? '<em class="ch-ponto"></em>' : ""}</button>`).join("")
    : `<div class="ch-vazio"><div>🎫</div><b>Nenhum chamado ainda</b><p>Foi pontual e não recebeu? Foi a uma programação que dava Agapix? Aconteceu algo errado? Abra um chamado e mande uma foto ou vídeo como prova.</p></div>`;
  $$("#ch-l [data-id]").forEach(b => b.onclick = () => detalheCliente(C.lista.find(h => String(h.id) === b.dataset.id)));
}

function novoTipo(){
  const el = abrirTela();
  el.innerHTML = `${topo("Abrir chamado", "lista")}<div class="ch-corpo"><p class="ch-intro">O que você precisa?</p>
    <button class="ch-tipo pag" data-t="pagamento"><i>💰</i><div><b>Pedir Agapix</b><small>Fui pontual, fui a uma programação, ganhei uma atividade ou um pagamento não caiu</small></div></button>
    <button class="ch-tipo rec" data-t="reclamacao"><i>⚠️</i><div><b>Fazer uma reclamação</b><small>Algo deu errado: pagamento, transferência, app ou qualquer outra coisa</small></div></button>
    <button class="ch-tipo out" data-t="outro"><i>💬</i><div><b>Dúvida ou outro assunto</b><small>Fale direto com o gerente do banco</small></div></button></div>`;
  ligarVolta(el); el.querySelectorAll("[data-t]").forEach(b => b.onclick = () => novoForm(b.dataset.t));
}

function novoForm(tipo){
  const el = abrirTela(), pag = tipo === "pagamento", mot = pag ? MOTIVOS_PAG : tipo === "reclamacao" ? MOTIVOS_REC : null;
  const F = { motivo: null, valor: pag ? 10 : null, arqs: [] };
  el.innerHTML = `${topo(TIPO[tipo][0] + " " + TIPO[tipo][1], "lista")}<div class="ch-corpo ch-form">
    ${mot ? `<label>${pag ? "Por que você deve receber?" : "Sobre o quê?"}</label><div class="ch-chips" id="cf-mot">${mot.map(m => `<button class="chip" data-m="${esc(m)}">${esc(m)}</button>`).join("")}</div>` : ""}
    ${pag ? `<label>Qual programação ou atividade?</label><input id="cf-prog" maxlength="90" placeholder="ex.: Culto da manhã de sábado">
      <div class="ch-chips ch-mini" id="cf-progs">${PROGS.map(p => `<button class="chip" data-p="${p}">${p}</button>`).join("")}</div>
      <label>Quanto você está pedindo?</label><div class="ch-chips" id="cf-val">${[5, 10, 20, 30, 50].map(v => `<button class="chip ${v === 10 ? "on" : ""}" data-v="${v}">α$ ${v}</button>`).join("")}<input id="cf-outro" inputmode="numeric" placeholder="Outro" maxlength="3"></div>` : ""}
    <label>Título</label><input id="cf-ass" maxlength="90" placeholder="${pag ? "ex.: Cheguei no horário no culto da manhã" : tipo === "reclamacao" ? "ex.: Minha transferência não chegou" : "Resumo em poucas palavras"}">
    <label>Conte o que aconteceu</label><textarea id="cf-txt" maxlength="1500" placeholder="${pag ? "Horário, local, quem estava junto… quanto mais detalhe, mais rápido o gerente aprova." : "Explique com detalhes: quando, onde, quem estava envolvido…"}"></textarea>
    <label>Provas <span class="ch-opc">fotos ou vídeos (até 6)</span></label>
    <div class="ch-provas" id="cf-provas"></div>
    <div class="ch-add"><button data-in="cf-cam">📷<span>Tirar foto</span></button><button data-in="cf-vid">🎥<span>Gravar vídeo</span></button><button data-in="cf-gal">🖼️<span>Da galeria</span></button></div>
    <input type="file" id="cf-cam" accept="image/*" capture="environment" hidden><input type="file" id="cf-vid" accept="video/*" capture="environment" hidden><input type="file" id="cf-gal" accept="image/*,video/*" multiple hidden>
    <p class="ch-dica">Vídeos de até 50 MB (mais ou menos 1 minuto). Prefira o Wi-Fi do retiro para vídeos.</p>
    <div id="cf-env"></div></div>`;
  ligarVolta(el);
  const marcar = (sel, b) => el.querySelectorAll(sel + " .chip").forEach(x => x.classList.toggle("on", x === b));
  el.querySelectorAll("#cf-mot .chip").forEach(b => b.onclick = () => { F.motivo = b.dataset.m; marcar("#cf-mot", b); const a = $("#cf-ass"); if (!a.value || a.dataset.auto) { a.value = F.motivo === "Outro motivo" || F.motivo === "Outro assunto" ? "" : F.motivo; a.dataset.auto = 1; } });
  el.querySelectorAll("#cf-progs .chip").forEach(b => b.onclick = () => { $("#cf-prog").value = b.dataset.p; marcar("#cf-progs", b); });
  el.querySelectorAll("#cf-val .chip").forEach(b => b.onclick = () => { F.valor = +b.dataset.v; marcar("#cf-val", b); $("#cf-outro").value = ""; });
  if ($("#cf-outro")) $("#cf-outro").oninput = e => { e.target.value = e.target.value.replace(/\D/g, ""); F.valor = +e.target.value || null; marcar("#cf-val", null); };
  $("#cf-ass").oninput = e => delete e.target.dataset.auto;
  const desenharProvas = () => { $("#cf-provas").innerHTML = F.arqs.map((f, i) => `<div class="ch-prova">${/^video/.test(f.type) ? `<video src="${f._u}#t=0.3" muted preload="metadata"></video><i>▶</i>` : `<img src="${f._u}" alt="">`}<button data-x="${i}" aria-label="Tirar">✕</button><small>${fmtTam(f.size)}</small></div>`).join("");
    el.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { F.arqs.splice(+b.dataset.x, 1); desenharProvas(); });
    el.querySelector(".ch-add").classList.toggle("cheio", F.arqs.length >= 6); };
  el.querySelectorAll("[data-in]").forEach(b => b.onclick = () => { if (F.arqs.length >= 6) return toast("Até 6 provas por chamado."); $("#" + b.dataset.in).click(); });
  ["cf-cam", "cf-vid", "cf-gal"].forEach(id => $("#" + id).onchange = e => { for (const f of e.target.files) {
      if (F.arqs.length >= 6) { toast("Até 6 provas por chamado."); break; }
      if (!/^(image|video)\//.test(f.type)) { toast("Só fotos ou vídeos."); continue; }
      if (f.size > 50 * 1048576) { toast(`"${f.name}" passa de 50 MB. Grave um vídeo mais curto.`); continue; }
      f._u = URL.createObjectURL(f); F.arqs.push(f); }
    e.target.value = ""; desenharProvas(); });
  const enviar = async () => {
    const ass = $("#cf-ass").value.trim(), txt = $("#cf-txt").value.trim(), prog = pag ? $("#cf-prog").value.trim() : null;
    if (mot && !F.motivo) { toast(pag ? "Escolha o motivo." : "Escolha o assunto."); return false; }
    if (pag && !prog) { toast("Diga qual programação ou atividade."); $("#cf-prog").focus(); return false; }
    if (pag && !(F.valor >= 1 && F.valor <= 200)) { toast("Escolha um valor de α$ 1 a α$ 200."); return false; }
    if (ass.length < 3) { toast("Escreva um título."); $("#cf-ass").focus(); return false; }
    if (!txt) { toast("Conte o que aconteceu."); $("#cf-txt").focus(); return false; }
    const env = $("#cf-env"); env.innerHTML = `<div class="ch-envio"><b id="cf-et">Abrindo o chamado…</b><div class="ch-barra"><i id="cf-bar"></i></div></div>`;
    let id;
    try { id = (await rpc("chamado_abrir", { p_token: sessao.token, p_tipo: tipo, p_motivo: F.motivo, p_assunto: ass, p_texto: txt, p_programacao: prog, p_valor: pag ? F.valor : null })).id; }
    catch (e) { env.innerHTML = ""; botao(); toast(e.message); return false; }
    let falhou = null;
    if (F.arqs.length) try { await enviarProvas(id, F.arqs, (p, i) => { $("#cf-et").textContent = `Enviando prova ${i + 1} de ${F.arqs.length}…`; $("#cf-bar").style.width = Math.round(p * 100) + "%"; }); } catch (e) { falhou = e.message; }
    if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
    el.querySelector(".ch-corpo").innerHTML = `<div class="ch-feito"><div class="ch-selo">✓</div><h3>Chamado #${id} enviado!</h3>
      <p>${pag ? `O gerente vai conferir e, se estiver tudo certo, os <b>α$ ${F.valor}</b> caem direto na sua conta.` : "O gerente vai ler e te responder por aqui."} Você recebe uma notificação quando ele responder.</p>
      ${falhou ? `<p class="ch-aviso">⚠️ O chamado foi aberto, mas alguma prova não subiu (${esc(falhou)}). Abra o chamado e toque em “Anexar mais provas”.</p>` : ""}
      <button class="btn amarelo" id="cf-ver">Ver meu chamado</button><button class="btn claro" id="cf-ok">Voltar ao início</button></div>`;
    $("#cf-ok").onclick = fecharTela;
    $("#cf-ver").onclick = async () => { await listaCliente(); const h = C.lista.find(x => x.id === id); if (h) detalheCliente(h); };
  };
  const botao = () => { const b = $("#cf-env"); b.innerHTML = `<button class="btn amarelo" id="cf-ok2">Enviar chamado</button>`; $("#cf-ok2").onclick = () => enviar(); };
  botao(); desenharProvas();
}

function detalheCliente(h){
  if (!h) return; const el = abrirTela(), st = ST[h.status], ab = aberto(h);
  if (h.novo_cliente) rpc("chamado_visto", { p_token: sessao.token, p_id: h.id }).catch(() => {});
  const passo = (n, t, on) => `<div class="ch-passo ${on ? "on" : ""}"><i>${on ? "✓" : n}</i><span>${t}</span></div>`;
  el.innerHTML = `${topo("Chamado #" + h.id, "lista")}<div class="ch-corpo">
    <div class="ch-det"><div class="ch-det-t"><span class="ch-ic g">${TIPO[h.tipo][0]}</span><div><small>${TIPO[h.tipo][1]}${h.motivo ? " · " + esc(h.motivo) : ""}</small><h3>${esc(h.assunto)}</h3></div></div>
      <div class="ch-linha">${passo(1, "Enviado", true)}${passo(2, "Em análise", h.status !== "aberto")}${passo(3, h.status === "recusado" ? "Recusado" : h.status === "aprovado" ? "Aprovado" : "Resolvido", !ab)}</div>
      ${h.status === "aprovado" ? `<div class="ch-pago">✅ <b>+α$ ${h.valor_pago}</b> caíram na sua conta${h.atendido_por ? " · aprovado por " + esc(h.atendido_por.split(" ")[0]) : ""}</div>` : ""}
      ${h.status === "recusado" ? `<div class="ch-recusa">Este pedido foi recusado. Veja a resposta do gerente abaixo.</div>` : ""}
      <dl>${h.programacao ? `<dt>Programação</dt><dd>${esc(h.programacao)}</dd>` : ""}${h.tipo === "pagamento" ? `<dt>Pedido</dt><dd>α$ ${h.valor_pedido}</dd>` : ""}<dt>Aberto</dt><dd>${quando(h.criado_em)}</dd></dl>
      ${h.texto ? `<p class="ch-txt">${esc(h.texto).replace(/\n/g, "<br>")}</p>` : ""}
      ${miniAnexos(h.anexos, true)}</div>
    ${(h.msgs || []).length ? `<h3 class="ch-sec">Conversa</h3><div class="ch-conv">${conversa(h, false)}</div>` : ""}
    ${ab ? `<div class="ch-resp"><textarea id="cd-txt" maxlength="1000" placeholder="Escreva para o gerente…"></textarea><button class="btn amarelo" id="cd-env">Enviar mensagem</button>
      <button class="btn claro" id="cd-mais">📎 Anexar mais provas</button><input type="file" id="cd-arq" accept="image/*,video/*" multiple hidden></div>`
      : `<p class="ch-fim">Chamado encerrado${h.atendido_em ? " " + quando(h.atendido_em) : ""}. Precisa de mais alguma coisa? <button class="link" id="cd-novo">Abra outro chamado</button>.</p>`}</div>`;
  ligarVolta(el); ligarAnexos(el, h.anexos);
  if ($("#cd-novo")) $("#cd-novo").onclick = novoTipo;
  if ($("#cd-env")) $("#cd-env").onclick = async () => { const t = $("#cd-txt").value.trim(); if (!t) return toast("Escreva a mensagem.");
    try { detalheCliente(Object.assign(await rpc("chamado_msg", { p_token: sessao.token, p_id: h.id, p_texto: t }), { anexos: h.anexos })); toast("Mensagem enviada ✓"); } catch (e) { toast(e.message); } };
  if ($("#cd-mais")) { $("#cd-mais").onclick = () => $("#cd-arq").click();
    $("#cd-arq").onchange = async e => { const l = [...e.target.files].filter(f => /^(image|video)\//.test(f.type) && f.size <= 50 * 1048576).slice(0, 6 - h.anexos.length); e.target.value = "";
      if (!l.length) return toast("Escolha fotos ou vídeos de até 50 MB.");
      const b = $("#cd-mais"); b.disabled = true;
      try { await enviarProvas(h.id, l, p => b.textContent = `Enviando… ${Math.round(p * 100)}%`); toast("Provas enviadas ✓"); await listaCliente(); detalheCliente(C.lista.find(x => x.id === h.id)); }
      catch (er) { b.disabled = false; b.textContent = "📎 Anexar mais provas"; toast(er.message); } }; }
}

// entrada no Início e no menu do cliente
function montarEntrada(){
  if (!sessao || sessao.papel !== "cliente" || $("#ch-entrada")) return;
  const ab = $("#aba-c-banco"); if (!ab) return;
  // discreto, no rodapé do Início: é algo que se abre raramente
  ab.insertAdjacentHTML("beforeend", `<div class="ch-rodape"><button id="ch-entrada" type="button">Precisa de ajuda? <b>Abrir chamado</b><em id="ch-badge" class="hidden"></em></button></div>`);
  $("#ch-entrada").onclick = listaCliente;
}
async function atualizarEntrada(){
  const b = $("#ch-badge"); if (!b || !sessao || sessao.papel !== "cliente") return;
  try { const l = await rpc("chamado_meus", { p_token: sessao.token }), n = l.filter(h => h.novo_cliente).length, ab = l.filter(aberto).length;
    b.textContent = n ? `${n} resposta${n > 1 ? "s" : ""}` : ""; b.classList.toggle("hidden", !n); } catch (e) {}
}
window.abrirChamados = listaCliente;
const _sair = sair; sair = function(){ const el = $("#ch-tela"); if (el) el.remove(); document.body.classList.remove("ch-aberto"); $$(".ch-rodape, #gc-ini").forEach(x => x.remove()); return _sair.apply(this, arguments); };
const _ini = iniciar;
iniciar = function(){ const r = _ini.apply(this, arguments); setTimeout(() => { montarEntrada(); atualizarEntrada(); }, 300); return r; };
$("#c-menu") && $("#c-menu").addEventListener("click", () => setTimeout(() => {
  const corpo = $("#modal-corpo"); if (!corpo || $("#mn-ch") || !sessao || sessao.papel !== "cliente") return;
  const pin = [...corpo.querySelectorAll("button")].find(b => /PIN/.test(b.textContent)); if (!pin) return;
  pin.insertAdjacentHTML("beforebegin", `<button class="btn claro" id="mn-ch">🎫 Meus chamados</button>`); $("#mn-ch").onclick = () => { fecharModal(); listaCliente(); };
}, 10));
// a notificação de resposta abre o chamado
document.addEventListener("click", e => { const n = e.target.closest && e.target.closest(".notif, .nt-item"); if (!n || !sessao || sessao.papel !== "cliente") return;
  if (/chamado/i.test(n.textContent)) setTimeout(() => { fecharModal(); listaCliente(); }, 50); }, true);
setInterval(() => { if (!document.hidden && $("#ch-badge")) atualizarEntrada(); }, 30000);

/* =============================================================== GERENTE */
const GC = { filtro: "abertos", tipo: "", dados: null };
async function desenharGerente(silencioso){
  const el = $("#aba-chamados"); if (!el) return;
  if (!silencioso) el.innerHTML = `<div class="gi-topo"><div><small>Pedidos dos acampantes</small><h1>Chamados</h1></div></div><div class="vazio">Carregando…</div>`;
  try { GC.dados = await fn({ acao: "ger_chamados", filtro: GC.filtro }); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  const k = GC.dados.contagem || {}, l = (GC.dados.lista || []).filter(h => !GC.tipo || h.tipo === GC.tipo);
  el.innerHTML = `<div class="gi-topo"><div><small>Pedidos dos acampantes</small><h1>Chamados</h1></div>${k.novos ? `<span class="gi-vivo"><i></i>${k.novos} novo${k.novos > 1 ? "s" : ""}</span>` : ""}</div>
    <div class="gc-res"><div><b>${k.abertos || 0}</b><small>esperando</small></div><div><b>${k.pagamento || 0}</b><small>pedidos de α$</small></div><div><b>${k.reclamacao || 0}</b><small>reclamações</small></div></div>
    <div class="gv-ops gc-f">${[["abertos", "Esperando"], ["encerrados", "Encerrados"], ["todos", "Todos"]].map(([v, t]) => `<button class="chip ${GC.filtro === v ? "on" : ""}" data-f="${v}">${t}</button>`).join("")}
      <span class="gc-sep"></span>${[["", "Tudo"], ["pagamento", "💰 α$"], ["reclamacao", "⚠️ Queixa"], ["outro", "💬 Dúvida"]].map(([v, t]) => `<button class="chip ${GC.tipo === v ? "on" : ""}" data-t="${v}">${t}</button>`).join("")}</div>
    <div class="gc-lista">${l.map(h => `<button class="gc-card ${h.novo_gerente && aberto(h) ? "novo" : ""}" data-id="${h.id}">
        <span class="gc-ic t-${h.tipo}">${TIPO[h.tipo][0]}</span>
        <div class="gc-m"><b>${esc(h.assunto)}</b><small>${esc(h.nome)}${h.grupo ? " · " + esc(h.grupo) : ""} · #${h.id} · ${quando(h.atualizado_em)}</small>
          <div class="gc-tags">${h.tipo === "pagamento" ? `<span class="gc-val">pede α$ ${h.valor_pedido}</span>` : ""}${h.anexos.length ? `<span>📎 ${h.anexos.length}</span>` : ""}${h.msgs.length ? `<span>💬 ${h.msgs.length}</span>` : ""}<span class="ch-st ${ST[h.status][1]}">${h.status === "aprovado" ? "Pago α$ " + h.valor_pago : ST[h.status][0]}</span></div></div>
        ${h.anexos[0] && h.anexos[0].url ? `<span class="gc-th">${/^video/.test(h.anexos[0].mime) ? "🎥" : `<img src="${h.anexos[0].url}" alt="" loading="lazy">`}</span>` : ""}</button>`).join("")
      || `<div class="ch-vazio g"><div>🎫</div><b>${GC.filtro === "abertos" ? "Nenhum chamado esperando" : "Nada por aqui"}</b><p>Quando um acampante pedir Agapix ou fizer uma reclamação, aparece aqui e você recebe uma notificação.</p></div>`}</div>`;
  el.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { GC.filtro = b.dataset.f; desenharGerente(); });
  el.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { GC.tipo = b.dataset.t; desenharGerente(true); });
  el.querySelectorAll(".gc-card").forEach(b => b.onclick = () => detalheGerente(GC.dados.lista.find(h => String(h.id) === b.dataset.id)));
  contagemGerente(k);
}
const RESPOSTAS = { pagamento: ["Conferido, parabéns! 🎉", "Pode me procurar no balcão do banco?", "Mande uma foto mais nítida, por favor.", "Essa atividade não vale Agapix."], reclamacao: ["Obrigado por avisar, vamos resolver.", "Já corrigimos. Confere aí!", "Me procura no balcão do banco para conversarmos."], outro: ["Obrigado pela mensagem!", "Me procura no balcão do banco."] };
function detalheGerente(h){
  if (!h) return; const ab = aberto(h), pag = h.tipo === "pagamento";
  if (h.novo_gerente) { rpc("chamado_visto", { p_token: sessao.token, p_id: h.id }).catch(() => {}); h.novo_gerente = false; }
  abrirModal(`<div class="gc-det"><div class="ch-det-t"><span class="ch-ic g t-${h.tipo}">${TIPO[h.tipo][0]}</span><div><small>${TIPO[h.tipo][1]} #${h.id}${h.motivo ? " · " + esc(h.motivo) : ""}</small><h3>${esc(h.assunto)}</h3></div></div>
    <div class="gc-quem"><b>${esc(h.nome)}</b><span>conta ${String(h.numero).padStart(4, "0")}${h.grupo ? " · " + esc(h.grupo) : ""} · saldo α$ ${fmt(h.saldo)}</span></div>
    <dl>${h.programacao ? `<dt>Programação</dt><dd>${esc(h.programacao)}</dd>` : ""}${pag ? `<dt>Pede</dt><dd><b>α$ ${h.valor_pedido}</b></dd>` : ""}<dt>Aberto</dt><dd>${quando(h.criado_em)}</dd><dt>Situação</dt><dd><span class="ch-st ${ST[h.status][1]}">${ST[h.status][0]}</span>${h.atendido_por && !ab ? " por " + esc(h.atendido_por) : ""}</dd></dl>
    ${h.texto ? `<p class="ch-txt">${esc(h.texto).replace(/\n/g, "<br>")}</p>` : ""}
    ${h.anexos.length ? `<div class="gc-lbl">Provas (${h.anexos.length}) · toque para ampliar</div>${miniAnexos(h.anexos, true)}` : `<div class="gc-lbl">Sem fotos ou vídeos</div>`}
    ${h.msgs.length ? `<div class="gc-lbl">Conversa</div><div class="ch-conv">${conversa(h, true)}</div>` : ""}
    ${ab ? `<div class="gc-lbl">Resposta para ${esc(h.nome.split(" ")[0])}</div><div class="ch-chips ch-mini" id="gd-rap">${(RESPOSTAS[h.tipo] || []).map(r => `<button class="chip">${esc(r)}</button>`).join("")}</div>
      <textarea id="gd-txt" maxlength="1000" placeholder="Escreva uma resposta (opcional para aprovar)"></textarea>
      ${pag ? `<div class="gd-val"><span>Pagar</span><button data-d="-5">−</button><input id="gd-v" inputmode="numeric" value="${h.valor_pedido}"><button data-d="5">+</button></div><div id="gd-desl"></div>` : `<button class="btn amarelo" id="gd-res">✅ Marcar como resolvido</button>`}
      <div class="gh-acoes"><button class="btn claro" id="gd-msg">💬 Só responder</button><button class="btn claro gd-no" id="gd-rec">✕ Recusar</button></div>` : ""}
    <button class="btn claro" onclick="fecharModal()">Fechar</button></div>`);
  ligarAnexos($("#modal-corpo"), h.anexos);
  if (!ab) return;
  $$("#gd-rap .chip").forEach(b => b.onclick = () => { $("#gd-txt").value = b.textContent; });
  const txt = () => $("#gd-txt").value.trim();
  const decidir = async (acao, valor) => { try { await rpc("ger_chamado_decidir", { p_token: sessao.token, p_id: h.id, p_acao: acao, p_valor: valor || null, p_resposta: txt() });
      fecharModal(); toast(acao === "aprovar" ? `Pago: α$ ${valor} para ${h.nome.split(" ")[0]} ✅` : acao === "recusar" ? "Chamado recusado" : "Chamado resolvido ✅"); desenharGerente(true); return true; }
    catch (e) { toast(e.message); return false; } };
  if (pag) {
    const v = $("#gd-v"), val = () => Math.max(0, Math.min(500, parseInt(v.value.replace(/\D/g, "")) || 0));
    let sl; const montar = () => { $("#gd-desl").innerHTML = ""; sl = gDeslizar($("#gd-desl"), `Deslize para pagar α$ ${val()}`, () => val() >= 1 ? decidir("aprovar", val()) : (toast("Informe o valor."), false)); };
    v.oninput = () => { v.value = v.value.replace(/\D/g, "").slice(0, 3); montar(); };
    $$(".gd-val [data-d]").forEach(b => b.onclick = () => { v.value = Math.max(1, Math.min(500, val() + +b.dataset.d)); montar(); });
    montar();
  } else $("#gd-res").onclick = () => decidir("resolver");
  $("#gd-rec").onclick = () => { if (!txt()) { toast("Escreva o motivo da recusa para a pessoa entender."); $("#gd-txt").focus(); return; } decidir("recusar"); };
  $("#gd-msg").onclick = async () => { if (!txt()) return toast("Escreva a resposta.");
    try { await rpc("chamado_msg", { p_token: sessao.token, p_id: h.id, p_texto: txt() }); fecharModal(); toast("Resposta enviada ✓"); desenharGerente(true); } catch (e) { toast(e.message); } };
}
// contador: selo no Mais, cartão no Início
function contagemGerente(k){
  GC.k = k; const n = (k && k.abertos) || 0;
  const it = $('#aba-mais [data-m="chamados"] small'); if (it) it.textContent = n ? `${n} esperando resposta` : "Pedidos de Agapix e reclamações";
}
async function contarGerente(){ if (!sessao || sessao.papel !== "gerente") return; try { const r = await rpc("ger_chamados", { p_token: sessao.token, p_filtro: "abertos" }); contagemGerente(r.contagem); } catch (e) {} }
window.gDesenharChamados = desenharGerente;
window.gAposPainel = () => contagemGerente(GC.k || {}) || contarGerente();
setInterval(() => { if (!document.hidden && ehGerente()) { contarGerente(); const at = $("#abas-g button.ativa"); if (at && at.dataset.aba === "chamados" && $("#modal").classList.contains("hidden")) desenharGerente(true); } }, 20000);
const _ini2 = iniciar; iniciar = function(){ const r = _ini2.apply(this, arguments); if (ehGerente()) setTimeout(contarGerente, 1500); return r; };

/* =============================================================== estilos */
const css = document.createElement("style"); css.textContent = `
.ch-rodape{text-align:center;margin:26px 0 6px}
#ch-entrada{border:0;background:none;color:var(--cinza);font:600 13px var(--fonte);padding:8px 10px;cursor:pointer}
#ch-entrada b{color:var(--marrom);text-decoration:underline;text-underline-offset:3px}
#ch-entrada em{font-style:normal;margin-left:6px;font-size:11px;font-weight:900;padding:2px 7px;border-radius:999px;background:#D7263D;color:#fff}
body.ch-aberto{overflow:hidden}
#ch-tela{position:fixed;inset:0;z-index:900;background:var(--papel);overflow-y:auto;-webkit-overflow-scrolling:touch;animation:chEntra .28s cubic-bezier(.22,1,.36,1)}
@keyframes chEntra{from{transform:translateX(30px);opacity:0}}
.ch-topo{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:6px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:var(--cafe2,#3A251B);color:#FBF3E4}
html.noite .ch-topo{background:#120C09}
.ch-topo h2{margin:0;font:400 22px var(--fonte-apoio);letter-spacing:.3px}
.ch-volta{width:44px;height:44px;border:0;background:none;color:inherit;display:grid;place-items:center}.ch-volta svg{width:26px;height:26px}
.ch-corpo{max-width:560px;margin:0 auto;padding:14px 16px 40px}
.ch-novo{display:flex;align-items:center;gap:12px;width:100%;padding:16px;border-radius:20px;border:0;background:var(--mostarda);color:#3A251B;box-shadow:0 4px 0 #b98a1c;text-align:left;cursor:pointer}
.ch-novo i{font-style:normal;font-size:30px;font-weight:900;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.45);flex:none}
.ch-novo b{display:block;font-size:17px;font-weight:900}.ch-novo small{display:block;font-size:12.5px;font-weight:700;opacity:.8;margin-top:2px}
.ch-sec{margin:20px 2px 8px;font:400 18px var(--fonte-apoio);color:var(--marrom)}
.ch-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;margin-bottom:8px;border-radius:16px;border:1px solid var(--linha);background:var(--creme);color:inherit;text-align:left;cursor:pointer}
.ch-ic{font-size:22px;width:42px;height:42px;flex:none;border-radius:12px;display:grid;place-items:center;background:var(--papel)}
.ch-m{flex:1;min-width:0}.ch-m b{display:block;font-size:15px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ch-m small{display:block;font-size:12px;color:var(--cinza);font-weight:600;margin-top:2px}
.ch-st{font-size:11px;font-weight:900;letter-spacing:.3px;padding:4px 8px;border-radius:8px;white-space:nowrap;flex:none}
.st-ab{background:#F5E3B5;color:#7A5410}.st-an{background:#D5E6FA;color:#1D4B8F}.st-ok{background:#D3F0DB;color:#22663A}.st-no{background:#F8D5D5;color:#9B2222}
.ch-ponto{position:absolute;top:8px;right:8px;width:10px;height:10px;border-radius:50%;background:#D7263D;box-shadow:0 0 0 2px var(--creme)}
.ch-vazio{text-align:center;padding:30px 16px;color:var(--cinza)}.ch-vazio div{font-size:46px}.ch-vazio b{display:block;font-size:17px;color:var(--marrom);margin:6px 0}.ch-vazio p{font-size:14px;line-height:1.45;margin:0}
.ch-intro{font:400 20px var(--fonte-apoio);color:var(--marrom);margin:6px 2px 12px}
.ch-tipo{display:flex;align-items:center;gap:14px;width:100%;padding:16px;margin-bottom:10px;border-radius:20px;border:2px solid var(--linha);background:var(--creme);color:inherit;text-align:left;cursor:pointer;box-shadow:var(--sombra)}
.ch-tipo i{font-style:normal;font-size:30px;width:56px;height:56px;flex:none;border-radius:16px;display:grid;place-items:center}
.ch-tipo.pag i{background:#FCE7A8}.ch-tipo.rec i{background:#FAD2C8}.ch-tipo.out i{background:#D8E7F7}
.ch-tipo b{display:block;font-size:17px;font-weight:900}.ch-tipo small{display:block;font-size:13px;color:var(--cinza);font-weight:600;margin-top:3px;line-height:1.35}
.ch-form label{display:block;font-weight:900;font-size:14.5px;margin:16px 2px 7px}.ch-opc{font-weight:600;color:var(--cinza);font-size:12.5px}
.ch-form input,.ch-form textarea,.ch-resp textarea,.gc-det textarea{width:100%;box-sizing:border-box;border:2px solid var(--linha);border-radius:14px;padding:12px;font:600 15.5px var(--fonte);background:#fff;color:inherit}
html.noite .ch-form input,html.noite .ch-form textarea,html.noite .ch-resp textarea{background:#1E1612}
.ch-form textarea,.ch-resp textarea{min-height:110px;resize:vertical}
.ch-chips{display:flex;flex-wrap:wrap;gap:6px}.ch-chips .chip{margin:0}.ch-chips.ch-mini{margin-top:7px}.ch-chips.ch-mini .chip{font-size:12.5px;padding:5px 10px}
#cf-outro{width:88px!important;padding:7px 10px!important;border-radius:999px!important;font-size:14px!important}
.ch-provas{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ch-provas:empty{display:none}
.ch-prova{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:#000}.ch-prova img,.ch-prova video{width:100%;height:100%;object-fit:cover}
.ch-prova>i{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;color:#fff;font-size:26px;text-shadow:0 2px 6px rgba(0,0,0,.6)}
.ch-prova button{position:absolute;top:5px;right:5px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;font-weight:900}
.ch-prova small{position:absolute;left:5px;bottom:5px;font-size:10.5px;font-weight:800;color:#fff;background:rgba(0,0,0,.55);padding:2px 5px;border-radius:6px}
.ch-add{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.ch-add.cheio{opacity:.4}
.ch-add button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 4px;border-radius:14px;border:2px dashed var(--marrom2);background:transparent;color:inherit;font-size:24px;cursor:pointer}
.ch-add span{font-size:12.5px;font-weight:800}
.ch-dica{font-size:12px;color:var(--cinza);margin:8px 2px 16px}
.ch-envio{padding:14px;border-radius:16px;background:var(--creme);border:1px solid var(--linha)}.ch-envio b{font-size:14.5px}
.ch-barra{height:10px;border-radius:9px;background:var(--linha);overflow:hidden;margin-top:8px}.ch-barra i{display:block;height:100%;width:3%;background:var(--mostarda);transition:width .2s}
.ch-feito{text-align:center;padding:30px 6px}.ch-feito h3{font:400 26px var(--fonte-apoio);margin:12px 0 6px}.ch-feito p{font-size:15px;line-height:1.45}
.ch-selo{width:84px;height:84px;margin:0 auto;border-radius:50%;display:grid;place-items:center;font-size:44px;font-weight:900;color:#fff;background:#3E7C4F;box-shadow:0 0 0 10px rgba(62,124,79,.18);animation:chSelo .6s cubic-bezier(.22,1.6,.36,1)}
@keyframes chSelo{from{transform:scale(.2)}}
.ch-aviso{background:#FBE7C6;color:#7A4A06;border-radius:12px;padding:10px;font-size:13.5px!important}
.ch-det{background:var(--creme);border:1px solid var(--linha);border-radius:20px;padding:16px}
.ch-det-t{display:flex;gap:12px;align-items:center}.ch-det-t small{font-size:12.5px;font-weight:800;color:var(--cinza)}.ch-det-t h3{margin:2px 0 0;font-size:19px;line-height:1.2}
.ch-ic.g{width:50px;height:50px;font-size:26px}
.ch-linha{display:flex;align-items:center;margin:16px 0 6px}
.ch-passo{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;position:relative;font-size:11.5px;font-weight:800;color:var(--cinza)}
.ch-passo:not(:first-child):before{content:"";position:absolute;top:13px;right:50%;width:100%;height:3px;background:var(--linha);z-index:0}
.ch-passo.on:not(:first-child):before{background:#3E7C4F}
.ch-passo i{position:relative;z-index:1;font-style:normal;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--linha);color:var(--cinza);font-weight:900}
.ch-passo.on i{background:#3E7C4F;color:#fff}.ch-passo.on{color:var(--marrom)}
.ch-pago{margin-top:10px;padding:11px 12px;border-radius:14px;background:#D3F0DB;color:#22663A;font-weight:700;font-size:14.5px}
.ch-recusa{margin-top:10px;padding:11px 12px;border-radius:14px;background:#F8D5D5;color:#9B2222;font-weight:700;font-size:14px}
.ch-det dl,.gc-det dl{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:12px 0;font-size:14px}.ch-det dt,.gc-det dt{color:var(--cinza);font-weight:700}.ch-det dd,.gc-det dd{margin:0;font-weight:700}
.ch-txt{font-size:15px;line-height:1.5;margin:8px 0;white-space:normal}
.ch-anx{display:flex;gap:6px;overflow-x:auto;margin-top:10px}.ch-anx button{position:relative;flex:none;width:72px;height:72px;border-radius:12px;overflow:hidden;border:0;padding:0;background:#000;cursor:pointer}
.ch-anx.g{display:grid;grid-template-columns:repeat(3,1fr)}.ch-anx.g button{width:auto;height:auto;aspect-ratio:1}
.ch-anx img,.ch-anx video{width:100%;height:100%;object-fit:cover;pointer-events:none}
.ch-anx button.vid:after{content:"\\25B6\\FE0E";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:24px;text-shadow:0 2px 8px rgba(0,0,0,.7)}
.ch-conv{display:flex;flex-direction:column;gap:8px}
.ch-msg{max-width:84%;align-self:flex-start;padding:10px 12px;border-radius:16px 16px 16px 4px;background:var(--creme);border:1px solid var(--linha);font-size:14.5px;line-height:1.4}
.ch-msg small{display:block;font-size:11px;font-weight:800;color:var(--cinza);margin-bottom:3px}
.ch-msg.eu{align-self:flex-end;border-radius:16px 16px 4px 16px;background:#FCE7A8;border-color:#F0D27A;color:#3A251B}.ch-msg.eu small{color:#7A5641}
.ch-resp{margin-top:16px}.ch-resp .btn{margin-top:8px}
.ch-fim{text-align:center;color:var(--cinza);font-size:14px;margin-top:18px}
#ch-lb{position:fixed;inset:0;z-index:6000;background:rgba(0,0,0,.94);display:grid;place-items:center;padding:16px}
#ch-lb img,#ch-lb video{max-width:100%;max-height:88vh;border-radius:10px}
.ch-lb-x{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:20px;font-weight:900}
/* gerente */
.gc-ini{display:flex;align-items:center;gap:12px;width:100%;margin:2px 0 12px;padding:13px 14px;border-radius:18px;border:1px solid #FFB35C;background:linear-gradient(120deg,#3A2410,#1A1E36);color:#FFE7C7;text-align:left}
.gc-ini i{font-style:normal;font-size:24px;width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;background:#F07B1A;animation:chPulsa 1.6s infinite}
.gc-ini div{flex:1}.gc-ini b{display:block;font-size:15.5px}.gc-ini small{display:block;font-size:12.5px;opacity:.8;font-weight:600;margin-top:2px}.gc-ini span{font-size:24px;font-weight:900}
.gc-selo{position:absolute;top:2px;left:calc(50% + 6px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#F07B1A;color:#fff;font-size:11px;font-weight:900;display:grid;place-items:center}
#abas-g [data-aba="mais"]{position:relative}
.gc-res{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
.gc-res div{background:#21252F;border:1px solid #383E4C;border-radius:16px;padding:10px 12px}.gc-res b{display:block;font:400 28px var(--fonte-apoio);color:#F6F7F9}.gc-res small{font-size:11.5px;color:#AEB6C5;font-weight:700}
.gc-f{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:12px}.gc-sep{width:1px;height:22px;background:#454C5C;margin:0 2px}
.gc-card{display:flex;align-items:center;gap:12px;width:100%;padding:12px;margin-bottom:8px;border-radius:18px;border:1px solid #383E4C;background:#21252F;color:#F6F7F9;text-align:left;cursor:pointer}
.gc-card.novo{border-color:#F07B1A;box-shadow:0 0 0 1px #F07B1A inset}
.gc-ic{font-size:22px;width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;background:#363C4A}
.t-pagamento{background:#3A3010!important}.t-reclamacao{background:#3E1A1A!important}.t-outro{background:#363C4A!important}
.gc-m{flex:1;min-width:0}.gc-m b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gc-m>small{display:block;font-size:12px;color:#AEB6C5;font-weight:600;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gc-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;align-items:center}.gc-tags span{font-size:11.5px;font-weight:800;color:#DDE2EA}.gc-tags .gc-val{color:#F5C23F}
.gc-th{width:54px;height:54px;flex:none;border-radius:12px;overflow:hidden;display:grid;place-items:center;background:#363C4A;font-size:22px}.gc-th img{width:100%;height:100%;object-fit:cover}
.ch-vazio.g b{color:#F6F7F9}
html.gtema .ch-st{opacity:1!important}html.gtema .st-ab{background:#4A3A12!important;color:#FFD66B!important}html.gtema .st-an{background:#173A6B!important;color:#9FD0FF!important}
html.gtema .st-ok{background:#123D25!important;color:#7FE0A0!important}html.gtema .st-no{background:#4A1A1F!important;color:#FF9A9A!important}
html.gtema .gc-det .chip{background:#363C4A!important;color:#F6F7F9!important;border-color:#454C5C!important}
.gc-det .ch-det-t small{color:#AEB6C5}.gc-det .ch-txt{background:#0B1830;border-radius:14px;padding:12px}
.gc-quem{margin:12px 0 0;padding:10px 12px;border-radius:14px;background:#0B1830}.gc-quem b{display:block}.gc-quem span{font-size:12.5px;color:#AEB6C5;font-weight:600}
.gc-det dt{color:#AEB6C5!important}
.gc-lbl{font-size:12px;letter-spacing:.8px;text-transform:uppercase;font-weight:900;color:#F5C23F;margin:14px 0 6px}
.gc-det textarea{min-height:80px;margin-top:8px;background:#0B1830;border-color:#454C5C;color:#F6F7F9}
.gc-det .ch-msg{background:#2A2F3B;border-color:#454C5C;color:#F6F7F9}.gc-det .ch-msg small{color:#AEB6C5}.gc-det .ch-msg.eu{background:#14623F;border-color:#1F9D55;color:#fff}.gc-det .ch-msg.eu small{color:#DDE2EA}
.gd-val{display:flex;align-items:center;gap:8px;margin:12px 0 4px}.gd-val span{font-weight:900;flex:1}
.gd-val button{width:42px;height:42px;border-radius:12px;border:1px solid #454C5C;background:#363C4A;color:#F6F7F9;font-size:22px;font-weight:900}
.gd-val input{width:90px;text-align:center;font:400 26px var(--fonte-apoio);padding:6px;border-radius:12px;border:2px solid #F5C23F;background:#0B1830;color:#F5C23F}
#gd-desl{margin:8px 0}
.gd-no{color:#FF9A9A!important;border-color:#5A2A35!important}
`; document.head.appendChild(css);
})();
