/* AgaBank · Login da Rádio
   Os radialistas são da equipe da direção do retiro: não têm conta de Agapix e não são gerentes.
   Têm um painel próprio, com o estúdio no centro e tudo o que precisam para falar no ar. */
(() => {
const R = { aba: "agora", timer: null, prog: [], gin: null, dev: null, card: [], fila: { itens: [] }, avisos: [] };
const ehRadio = () => sessao && sessao.papel === "radio";
const hm = d => { const t = new Date(d); return String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0"); };
const falta = d => { const m = Math.round((new Date(d) - Date.now()) / 60000); return m <= 0 ? "agora" : m < 60 ? `em ${m} min` : `em ${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`; };
const diaTxt = d => { const t = new Date(d), h = new Date(); h.setHours(0, 0, 0, 0); const x = new Date(t); x.setHours(0, 0, 0, 0);
  const dif = Math.round((x - h) / 864e5); return dif === 0 ? "Hoje" : dif === 1 ? "Amanhã" : dif === -1 ? "Ontem" : t.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" }); };
const REF = { cafe: "Café da manhã", almoco: "Almoço", lanche: "Lanche", jantar: "Jantar", ceia: "Ceia" };
const IC = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ABAS = [
  ["agora", IC('<circle cx="12" cy="12" r="2.5"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14"/>'), "No ar"],
  ["estudio", IC('<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>'), "Estúdio"],
  ["prog", IC('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'), "Agenda"],
  ["placar", IC('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'), "Gincana"],
  ["eu", IC('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'), "Eu"]];

function montar(){
  if ($("#tela-radio")) return;
  const s = document.createElement("section"); s.id = "tela-radio"; s.className = "hidden";
  s.innerHTML = `<header class="rr-topo"><div class="rr-in">
      <div class="rr-marca"><span class="rr-mic">${ABAS[1][1]}<i class="rr-luz"></i></span><div><b>Rádio</b><img src="img/reconectados-texto.png" alt="Reconectados"></div></div>
      <div class="acoes"><button class="icone-btn" id="r-sino" aria-label="Notificações"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span class="badge hidden">0</span></button></div>
    </div></header>
    ${ABAS.map(([k]) => `<div class="wrap rr-aba ${k === "agora" ? "" : "hidden"}" id="aba-r-${k}"></div>`).join("")}
    <nav class="abas rr-nav" id="abas-r"><div class="in">${ABAS.map(([k, ic, t]) => `<button data-aba="${k}" class="${k === "agora" ? "ativa" : ""}">${ic}${t}</button>`).join("")}</div></nav>`;
  document.body.appendChild(s);
  $("#r-sino").onclick = () => abrirNotificacoes();
  $$("#abas-r button").forEach(b => b.onclick = () => irAba(b.dataset.aba));
}
function irAba(k){
  R.aba = k; $$("#abas-r button").forEach(b => b.classList.toggle("ativa", b.dataset.aba === k));
  $$("#tela-radio .rr-aba").forEach(e => e.classList.toggle("hidden", e.id !== "aba-r-" + k));
  window.scrollTo(0, 0); desenhar(k);
}
async function buscar(){
  const tk = { p_token: sessao.token };
  await Promise.all([
    rpc("programacao", tk).then(r => R.prog = r || []).catch(() => {}),
    rpc("placar_gincana", { p_token: sessao.token }).then(r => R.gin = r).catch(() => {}),
    rpc("devocionais", tk).then(r => R.dev = r).catch(() => {}),
    rpc("cardapio", tk).then(r => R.card = r || []).catch(() => {}),
    rpc("radio_fila", { p_token: sessao.token, p_status: "fila" }).then(r => R.fila = r || { itens: [] }).catch(() => {}),
    rpc("radio_avisos", tk).then(r => R.avisos = r || []).catch(() => {})]);
}
function desenhar(k){
  if (k === "estudio") return window.estudioRadio && estudioRadio("#aba-r-estudio");
  if (k === "agora") return agora();
  if (k === "prog") return programacao();
  if (k === "placar") return placar();
  if (k === "eu") return eu();
}

/* ---------- No ar: o que a rádio precisa saber agora ---------- */
async function agora(silencioso){
  const el = $("#aba-r-agora"); if (!el) return;
  if (!silencioso && !el.innerHTML) el.innerHTML = `<div class="vazio">Ligando o estúdio…</div>`;
  await buscar(); if (!ehRadio()) return;
  const h = new Date().getHours(), sauda = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  const ativos = R.fila.itens.filter(p => ["novo", "vai_tocar", "proxima"].includes(p.status));
  const rec = ativos.filter(p => p.tipo !== "musica").length, mus = ativos.filter(p => p.tipo === "musica").length, av = R.avisos.filter(a => !a.lido).length;
  const t = Date.now(), atual = R.prog.filter(a => new Date(a.inicio) <= t && (!a.fim || new Date(a.fim) > t)).pop(), prox = R.prog.filter(a => new Date(a.inicio) > t).slice(0, 3);
  const top = (R.gin && R.gin.equipes || []).slice(0, 3);
  const dv = R.dev && (R.dev.itens.find(x => x.dia === R.dev.hoje && x.aberta) || R.dev.itens.filter(x => x.aberta).pop());
  const hojeISO = new Date().toISOString().slice(0, 10), agoraHM = hm(new Date());
  const ref = R.card.find(x => x.dia === hojeISO && (x.hora || "99:99") >= agoraHM) || R.card.find(x => x.dia > hojeISO);
  el.innerHTML = `<div class="rr-ola"><div><small>${sauda},</small><h1>${esc(sessao.nome.split(" ")[0])}</h1><span class="rr-etq">🎙️ Equipe da Rádio · Direção do retiro</span></div><div class="rr-hora" id="rr-hora">${hm(new Date())}</div></div>
    <button class="rr-estudio ${rec + mus + av ? "tem" : ""}" id="rr-ir"><div class="rr-onair"><i></i>${rec + mus + av ? "NA FILA" : "ESTÚDIO"}</div>
      <div class="rr-nums"><div><b>${rec}</b><small>recado${rec === 1 ? "" : "s"}</small></div><div><b>${mus}</b><small>música${mus === 1 ? "" : "s"}</small></div><div class="${av ? "av" : ""}"><b>${av}</b><small>aviso${av === 1 ? "" : "s"} da direção</small></div></div>
      <span class="rr-entrar">Entrar no estúdio ›</span></button>
    <h3 class="rr-sec">Agora no retiro</h3>
    <div class="rr-card rr-agora">${atual ? `<div class="rr-ag-at"><span class="rr-vivo"><i></i>ACONTECENDO</span><b>${esc(atual.titulo)}</b><small>${atual.local ? esc(atual.local) + " · " : ""}desde ${hm(atual.inicio)}${atual.fim ? " até " + hm(atual.fim) : ""}</small></div>` : ""}
      ${prox.map((a, i) => `<div class="rr-ag-px ${i ? "" : "um"}"><span>${hm(a.inicio)}</span><div><b>${esc(a.titulo)}</b><small>${a.local ? esc(a.local) + " · " : ""}${falta(a.inicio)}</small></div></div>`).join("")
        || (atual ? "" : `<div class="vazio" style="padding:10px">Nada na programação por enquanto.</div>`)}</div>
    <h3 class="rr-sec">Para anunciar</h3>
    <div class="rr-grade">
      <button class="rr-mini" data-ir="placar"><small>🏆 Gincana</small>${top.length ? top.map((e, i) => `<div class="rr-pos"><i>${i + 1}º</i><b>${esc(e.grupo)}</b><span>${e.total}</span></div>`).join("") : `<p>Placar ainda zerado</p>`}</button>
      <div class="rr-mini"><small>🍽️ Próxima refeição</small>${ref ? `<b class="rr-big">${REF[ref.refeicao] || esc(ref.refeicao)}${ref.hora ? " · " + esc(String(ref.hora).slice(0, 5)) : ""}</b><p>${esc(String(ref.itens || "").replace(/\n/g, " · ")).slice(0, 120)}</p>` : `<p>Cardápio não cadastrado</p>`}</div>
    </div>
    ${dv ? `<div class="rr-card rr-palavra"><small>📖 Palavra do dia${dv.referencia ? " · " + esc(dv.referencia) : ""}</small><p>${esc(dv.texto_biblico || dv.titulo || "")}</p></div>` : ""}
    <p class="rr-rodape">Você faz parte da direção do retiro. Este login não tem conta de Agapix.</p>`;
  $("#rr-ir").onclick = () => irAba("estudio");
  $$("#aba-r-agora [data-ir]").forEach(b => b.onclick = () => irAba(b.dataset.ir));
}

/* ---------- Programação completa ---------- */
async function programacao(){
  const el = $("#aba-r-prog"); if (!el.innerHTML) el.innerHTML = `<div class="vazio">Carregando…</div>`;
  try { R.prog = await rpc("programacao", { p_token: sessao.token }) || []; } catch (e) {}
  const t = Date.now(), dias = {};
  R.prog.forEach(a => { const k = new Date(a.inicio).toDateString(); (dias[k] = dias[k] || []).push(a); });
  el.innerHTML = `<div class="rr-tit"><small>Para avisar no ar</small><h1>Programação</h1></div>` + (Object.values(dias).map(l => `<h3 class="rr-sec">${diaTxt(l[0].inicio)}</h3><div class="rr-card rr-lista">${l.map(a => {
      const fim = a.fim ? new Date(a.fim) : new Date(new Date(a.inicio).getTime() + 3600e3), ag = new Date(a.inicio) <= t && fim > t, foi = fim <= t;
      return `<div class="rr-pg ${ag ? "ag" : foi ? "foi" : ""}"><span>${hm(a.inicio)}</span><div><b>${esc(a.titulo)}${ag ? ' <em class="rr-vivo"><i></i>AGORA</em>' : ""}</b><small>${a.local ? esc(a.local) : ""}${!foi && !ag ? (a.local ? " · " : "") + falta(a.inicio) : ""}</small>${a.descricao ? `<p>${esc(a.descricao)}</p>` : ""}</div></div>`; }).join("")}</div>`).join("")
    || `<div class="vazio">A programação ainda não foi cadastrada.</div>`);
  const ag = el.querySelector(".rr-pg.ag"); if (ag) setTimeout(() => ag.scrollIntoView({ block: "center", behavior: "smooth" }), 200);
}

/* ---------- Placar da gincana ---------- */
async function placar(){
  const el = $("#aba-r-placar"); if (!el.innerHTML) el.innerHTML = `<div class="vazio">Carregando…</div>`;
  try { R.gin = await rpc("placar_gincana", { p_token: sessao.token }); } catch (e) {}
  const eq = (R.gin && R.gin.equipes) || [], mx = Math.max(1, ...eq.map(e => e.total)), pv = (R.gin && R.gin.provas) || [];
  if (R.gin && R.gin.liberado === false) { el.innerHTML = `<div class="rr-tit"><small>Gincana</small><h1>Placar da gincana</h1></div><div class="rr-card"><p>O placar ainda não foi liberado. Ele aparece aqui quando a direção liberar para as equipes.</p></div>`; return; }
  el.innerHTML = `<div class="rr-tit"><small>Para anunciar no ar</small><h1>Placar da gincana</h1></div>
    <div class="rr-card">${eq.map((e, i) => `<div class="rr-eq"><i class="p${i}">${i + 1}º</i><div><b>${esc(e.grupo)}</b><div class="rr-barra"><span style="width:${e.total / mx * 100}%"></span></div></div><strong>${e.total}<small> pts</small></strong></div>`).join("") || `<div class="vazio">Nenhuma equipe ainda.</div>`}</div>
    <button class="rr-card rr-pro-rot" id="rr-rot"><span>🎙️</span><div><b>Falas prontas da gincana</b><small>Placar, disputa, provas e torcida no Roteiro do estúdio</small></div><em>›</em></button>
    ${pv.length ? `<h3 class="rr-sec">Provas</h3><div class="rr-card rr-lista">${pv.map(p => { const v = Object.entries(p.pontos || {}).sort((a, b) => b[1] - a[1]);
      return `<div class="rr-pv"><b>${esc(p.nome)}</b><small>${v.length && v[0][1] ? v.map(([g, n]) => `${esc(g)} ${n}`).join(" · ") : "ainda sem pontos"}</small></div>`; }).join("")}</div>` : ""}`;
  $("#rr-rot").onclick = () => irParaRoteiro("gincana");
}

function irParaRoteiro(cat){ if (window.estAba) estAba("roteiro"); if (window.rtCategoria) rtCategoria(cat); irAba("estudio"); }
/* ---------- Eu ---------- */
function eu(){
  const ini = sessao.nome.split(" ").filter(Boolean).slice(0, 2).map(p => p[0]).join("").toUpperCase();
  $("#aba-r-eu").innerHTML = `<div class="rr-eu"><div class="rr-av">${esc(ini)}</div><h2>${esc(sessao.nome)}</h2><span class="rr-etq">🎙️ Equipe da Rádio · Direção do retiro</span></div>
    <div class="rr-card rr-info"><p><b>O que você faz por aqui</b></p><ul><li>Recebe os recados e pedidos de música dos acampantes e decide o que vai ao ar.</li><li>Lê os avisos que a organização manda para a rádio.</li><li>Acompanha a programação e o placar para anunciar.</li></ul>
      <p class="rr-nota">Este login é da equipe: não tem conta de Agapix, então você não recebe, não paga e não aparece nos rankings.</p></div>
    <button class="btn claro" id="r-pin">🔑 Trocar meu PIN</button>
    <button class="btn claro" id="r-noite">🌙 Modo noite</button>
    <button class="btn claro rr-sair" id="r-sair">Sair</button>`;
  $("#r-pin").onclick = () => modalPin();
  $("#r-noite").onclick = () => { document.documentElement.classList.toggle("noite"); try { localStorage.setItem("agape_noite", document.documentElement.classList.contains("noite") ? "1" : "0"); } catch (e) {} };
  $("#r-sair").onclick = () => sair();
}

/* ---------- entrada e saída ---------- */
window.iniciarRadio = function(){
  montar(); ["login", "cliente", "gerente"].forEach(t => $("#tela-" + t).classList.add("hidden")); $("#tela-radio").classList.remove("hidden");
  $$("#tela-radio .rr-aba").forEach(e => e.innerHTML = ""); irAba("agora");
  clearInterval(R.timer);
  R.timer = setInterval(() => { if (document.hidden || !ehRadio()) return; const hr = $("#rr-hora"); if (hr) hr.textContent = hm(new Date());
    if (R.aba === "agora" && !(new Date().getSeconds() % 20) && $("#modal").classList.contains("hidden")) agora(true); }, 1000);
};
const _sair = sair;
sair = function(){ clearInterval(R.timer); const t = $("#tela-radio"); if (t) t.classList.add("hidden"); return _sair.apply(this, arguments); };
const _mostrar = mostrar;
mostrar = function(t){ const r = $("#tela-radio"); if (r) r.classList.add("hidden"); return _mostrar(t); };
// notificação de recado novo leva direto ao estúdio
const _irN = window.irParaNotificacao;
window.irParaNotificacao = function(n){ if (ehRadio()) { fecharModal(); if (/^radio/.test(n.tipo)) return irAba("estudio");
    return abrirModal(`<h3>${esc(n.titulo)}</h3>${n.corpo ? `<p style="white-space:pre-wrap">${esc(n.corpo)}</p>` : ""}<button class="btn claro" onclick="fecharModal()">Fechar</button>`); }
  return _irN(n); };

/* ---------- do lado do gerente: Retiro › Equipe da Rádio ---------- */
window.equipeRadio = function(){
  const l = (typeof contas !== "undefined" ? contas : []).filter(c => c.papel === "radio");
  abrirModal(`<h3>🎙️ Equipe da Rádio</h3><p>Os radialistas fazem parte da direção do retiro: entram pelo botão <b>Rádio</b>, cuidam do estúdio e <b>não têm conta de Agapix</b> (não recebem, não pagam, não entram em ranking). Também não são gerentes.</p>
    <div class="lista" style="margin:10px 0">${l.length ? l.map(c => `<div class="item clicavel" data-rid="${c.id}"><div class="bola" style="background:#2A1A12;color:#F5C23F">🎙️</div><div class="meio"><div class="t1">${esc(c.nome)}${c.ativo ? "" : ' <span class="tag">encerrada</span>'}</div><div class="t2">@${esc(c.usuario)}</div></div></div>`).join("")
      : `<div class="vazio">Ninguém na equipe da rádio ainda.</div>`}</div>
    <button class="btn amarelo" id="er-novo">＋ Novo login da rádio</button><button class="btn claro" onclick="fecharModal()">Fechar</button>
    <p style="font-size:12.5px;color:var(--cinza);text-align:center">Para passar um acampante para a rádio, abra a pessoa em Pessoas (o saldo precisa estar zerado).</p>`);
  $$("#modal-corpo [data-rid]").forEach(b => b.onclick = () => modalConta(contas.find(c => c.id === b.dataset.rid)));
  $("#er-novo").onclick = () => {
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    abrirModal(`<h3>Novo login da rádio</h3><label>Nome</label><input id="er-n" placeholder="ex.: Pedro Henrique">
      <label>Usuário</label><input id="er-u" autocapitalize="none" placeholder="ex.: pedro.radio"><label>PIN</label><input id="er-p" inputmode="numeric" maxlength="6" value="${pin}">
      <div id="t-erro" class="erro hidden"></div><button class="btn amarelo" id="er-ok">Criar login</button><button class="btn claro" id="er-v">Voltar</button>`);
    $("#er-v").onclick = equipeRadio;
    $("#er-n").oninput = () => { const u = $("#er-u"); if (!u.dataset.mexeu) u.value = $("#er-n").value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim().split(/\s+/).filter(Boolean).slice(0, 1).join("") + (($("#er-n").value.trim()) ? ".radio" : ""); };
    $("#er-u").oninput = () => $("#er-u").dataset.mexeu = 1;
    $("#er-ok").onclick = async () => { const nome = $("#er-n").value.trim(), usuario = $("#er-u").value.trim().toLowerCase(), p = $("#er-p").value.trim();
      try { await rpc("ger_criar_conta", { p_token: sessao.token, p_nome: nome, p_usuario: usuario, p_pin: p, p_grupo: null, p_papel: "radialista" });
        abrirModal(`<h3>Login da rádio criado ✔</h3><p>Passe para <b>${esc(nome)}</b>:</p><div class="cartao-papel" style="font-size:18px;margin:12px 0">Entrar como: <b>Rádio</b><br>Usuário: <b>${esc(usuario)}</b><br>PIN: <b>${esc(p)}</b></div><button class="btn amarelo" onclick="fecharModal()">Fechar</button>`);
        carregarGerente(); } catch (e) { mostrarErro(e.message); } };
  };
};

const css = document.createElement("style"); css.textContent = `
#tela-radio{min-height:100vh;background:#15100E;color:#F4EBDD;padding-bottom:96px;--r-sup:#211915;--r-borda:#33261F;--r-txt2:#B9A897}
html.noite #tela-radio{background:#0C0908}
.rr-topo{position:sticky;top:0;z-index:20;background:rgba(21,16,14,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--r-borda);padding-top:env(safe-area-inset-top)}
.rr-in{max-width:620px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;padding:12px 16px}
.rr-marca{display:flex;align-items:center;gap:10px}.rr-marca b{display:block;font:400 13px var(--fonte-apoio);letter-spacing:3px;color:#FF6B5A;text-transform:uppercase;line-height:1}
.rr-marca img{display:block;height:22px;margin-top:5px}
.rr-mic{position:relative;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(150deg,#F5C23F,#D99A1E);color:#2A1A12}.rr-mic svg{width:24px;height:24px}
.rr-luz{position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:#FF3B30;box-shadow:0 0 0 3px #15100E,0 0 10px #FF3B30;animation:rrLuz 1.4s infinite}
@keyframes rrLuz{50%{opacity:.35}}
#tela-radio .icone-btn{background:var(--r-sup);color:#F4EBDD;border-color:var(--r-borda)}
#tela-radio .wrap{max-width:620px;margin:0 auto;padding:16px}
.rr-ola{display:flex;align-items:flex-end;justify-content:space-between;margin:4px 2px 14px}.rr-ola small{color:var(--r-txt2);font-weight:700}.rr-ola h1{margin:0;font:400 38px/1 var(--fonte-apoio);color:#FBF3E4}
.rr-etq{display:inline-block;margin-top:8px;font-size:12px;font-weight:800;color:#F5C23F;background:rgba(245,194,63,.12);padding:4px 10px;border-radius:999px}
.rr-hora{font:400 40px/1 var(--fonte-apoio);color:#F5C23F;letter-spacing:1px}
.rr-estudio{display:block;width:100%;text-align:left;border:0;border-radius:24px;padding:18px;color:#FBF3E4;cursor:pointer;background:radial-gradient(120% 120% at 0% 0%,#4A2A20 0%,#2A1A14 55%,#1A120E 100%);box-shadow:0 0 0 1px #4A3024 inset,0 14px 30px -18px #000}
.rr-estudio.tem{box-shadow:0 0 0 2px #FF3B30 inset,0 14px 30px -14px rgba(255,59,48,.5)}
.rr-onair{display:inline-flex;align-items:center;gap:7px;font:400 14px var(--fonte-apoio);letter-spacing:3px;color:#FF6B5A;border:1.5px solid #FF6B5A;border-radius:8px;padding:4px 10px}
.rr-onair i,.rr-vivo i{width:8px;height:8px;border-radius:50%;background:#FF3B30;animation:rrLuz 1.2s infinite}
.rr-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 0 12px}.rr-nums b{display:block;font:400 42px/1 var(--fonte-apoio)}.rr-nums small{font-size:12px;font-weight:700;color:var(--r-txt2)}
.rr-nums .av b{color:#F5C23F}
.rr-entrar{display:block;text-align:center;padding:12px;border-radius:14px;background:#F5C23F;color:#2A1A12;font-weight:900;font-size:15.5px}
.rr-sec{margin:22px 2px 8px;font:400 18px var(--fonte-apoio);letter-spacing:.5px;color:#E9DCC8}
.rr-card{background:var(--r-sup);border:1px solid var(--r-borda);border-radius:20px;padding:14px;margin-bottom:10px}
.rr-ag-at{padding-bottom:12px;margin-bottom:10px;border-bottom:1px solid var(--r-borda)}.rr-ag-at b{display:block;font-size:20px;margin-top:6px}.rr-ag-at small,.rr-ag-px small{color:var(--r-txt2);font-weight:600;font-size:13px}
.rr-vivo{display:inline-flex;align-items:center;gap:6px;font:400 11px var(--fonte-apoio);letter-spacing:2px;color:#FF6B5A;font-style:normal}
.rr-ag-px{display:flex;gap:12px;align-items:center;padding:7px 0}.rr-ag-px span{font:400 20px var(--fonte-apoio);color:#F5C23F;width:56px}.rr-ag-px b{display:block;font-size:15px}
.rr-ag-px.um b{font-size:17px}
.rr-grade{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.rr-mini{display:block;text-align:left;background:var(--r-sup);border:1px solid var(--r-borda);border-radius:20px;padding:14px;color:inherit;font:inherit}
.rr-mini>small{display:block;font-size:12px;font-weight:800;color:var(--r-txt2);margin-bottom:8px}.rr-mini p{margin:4px 0 0;font-size:13px;color:var(--r-txt2);line-height:1.35}
.rr-big{display:block;font-size:16px}
.rr-pos{display:flex;align-items:center;gap:7px;margin:5px 0;font-size:14px}.rr-pos i{font:400 15px var(--fonte-apoio);color:var(--r-txt2);font-style:normal;width:22px}.rr-pos:first-of-type i{color:#F5C23F}.rr-pos b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rr-pos span{font:400 16px var(--fonte-apoio)}
.rr-palavra{margin-top:10px;background:linear-gradient(150deg,#2B2018,#1E1612)}.rr-palavra small{font-size:12px;font-weight:800;color:#F5C23F}.rr-palavra p{margin:8px 0 0;font-size:15.5px;line-height:1.5;font-style:italic}
.rr-rodape{text-align:center;font-size:12px;color:#7D6B5B;margin:22px 0 0}
.rr-tit small{color:var(--r-txt2);font-weight:700}.rr-tit h1{margin:0 0 4px;font:400 34px var(--fonte-apoio);color:#FBF3E4}
.rr-lista{padding:4px 14px}
.rr-pg{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--r-borda)}.rr-pg:last-child{border:0}
.rr-pg>span{font:400 19px var(--fonte-apoio);color:#F5C23F;width:54px;flex:none}.rr-pg b{font-size:15.5px}.rr-pg small{display:block;color:var(--r-txt2);font-size:13px;font-weight:600;margin-top:2px}.rr-pg p{margin:6px 0 0;font-size:13.5px;color:#D7C8B5;line-height:1.4}
.rr-pg.foi{opacity:.45}.rr-pg.ag{background:rgba(255,59,48,.08);margin:0 -14px;padding:12px 14px;border-radius:14px}
.rr-eq{display:flex;align-items:center;gap:12px;padding:9px 0}.rr-eq>i{font:400 24px var(--fonte-apoio);font-style:normal;width:36px;color:var(--r-txt2)}.rr-eq>i.p0{color:#F5C23F}
.rr-eq>div{flex:1;min-width:0}.rr-eq b{font-size:16px}.rr-barra{height:8px;border-radius:8px;background:#33261F;margin-top:6px;overflow:hidden}.rr-barra span{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#D99A1E,#F5C23F)}
.rr-eq strong{font:400 26px var(--fonte-apoio)}.rr-eq strong small{font-size:13px;color:var(--r-txt2)}
.rr-pro-rot{display:flex;align-items:center;gap:12px;width:100%;text-align:left;color:inherit;font:inherit;cursor:pointer}.rr-pro-rot>span{font-size:22px;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:rgba(245,194,63,.15)}.rr-pro-rot div{flex:1}.rr-pro-rot b{display:block;font-size:15px}.rr-pro-rot small{color:var(--r-txt2);font-size:12.5px;font-weight:600}.rr-pro-rot em{font-style:normal;font-size:22px;color:#F5C23F}
.rr-pv{padding:10px 0;border-bottom:1px solid var(--r-borda)}.rr-pv:last-child{border:0}.rr-pv b{display:block}.rr-pv small{color:var(--r-txt2);font-size:13px;font-weight:600}
.rr-eu{text-align:center;margin:10px 0 18px}.rr-av{width:84px;height:84px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;font:400 34px var(--fonte-apoio);color:#2A1A12;background:linear-gradient(150deg,#F5C23F,#D99A1E);box-shadow:0 0 0 4px #15100E,0 0 0 6px #F5C23F}
.rr-eu h2{margin:0;font:400 26px var(--fonte-apoio);color:#FBF3E4}
#tela-radio .rd-item{color:var(--cafe)}#tela-radio .rd-topo{color:#FBF3E4}
.rr-info p{margin:0 0 6px;font-size:14.5px}.rr-info ul{margin:0 0 10px;padding-left:20px;font-size:14px;line-height:1.5;color:#D7C8B5}.rr-nota{font-size:12.5px!important;color:var(--r-txt2)}
#tela-radio .btn.claro{background:var(--r-sup);color:#F4EBDD;border-color:var(--r-borda)}
#tela-radio .rr-sair{color:#FF8A7A!important}
.rr-nav{background:rgba(21,16,14,.96)!important;border-top:1px solid var(--r-borda)!important}
.rr-nav button{color:#8C7B6B!important}.rr-nav button.ativa{color:#F5C23F!important}
`; document.head.appendChild(css);
})();
