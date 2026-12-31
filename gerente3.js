/* AgaBank · Painel do gerente (parte 3): sala do telão (o gerente escolhe o que projetar) e o relatório do dia em PDF */
(() => {
const { G, souGerente, nome1, AN, irPara, hojeTxt } = window.__gHelpers;

/* =============================================================== TELÃO */
const CENAS = [
  { id: "abertura", ic: "🎬", t: "Abertura", s: "Logo do Reconectados e boas-vindas" },
  { id: "ranking", ic: "🏆", t: "Ranking das equipes", s: "Saldo somado de cada equipe" },
  { id: "top", ic: "⭐", t: "Maiores saldos", s: "Os 10 mais ricos do retiro" },
  { id: "economia", ic: "💰", t: "Economia agora", s: "Circulação, pagamentos e termômetro" },
  { id: "grafico", ic: "📈", t: "O dia hora a hora", s: "Gráfico do Agapix que entrou" },
  { id: "feed", ic: "🧾", t: "Últimos pagamentos", s: "Quem ganhou o quê, ao vivo" },
  { id: "chuva", ic: "☔", t: "Chuva de Agapix", s: "Contagem e quem pegou" },
  { id: "contagem", ic: "⏳", t: "Contagem regressiva", s: "Para a próxima programação", form: true },
  { id: "mensagem", ic: "💬", t: "Mensagem na tela", s: "Um texto grande, do seu jeito", form: true },
  { id: "versiculo", ic: "📖", t: "Versículo", s: "Texto bíblico em destaque", form: true },
  { id: "carrossel", ic: "🔁", t: "Carrossel", s: "Passa sozinho pelas telas que você escolher", form: true },
  { id: "preto", ic: "⬛", t: "Tela preta", s: "Pausa: apaga o telão" },
];
const nomeCena = id => id === "fim" ? "Nada" : (CENAS.find(c => c.id === id) || {}).t || id;
const TL = { estado: { cena: "abertura" }, modo: localStorage.getItem("agabank_telao_modo") || "aqui", dados: null, pessoas: [], chuvaSt: null, carIdx: 0, carEm: 0 };

async function buscarDados(){
  try { TL.dados = await rpc("ger_painel", { p_token: sessao.token }); G.painel = TL.dados; } catch (e) {}
  try { TL.pessoas = await rpc("ger_pessoas", { p_token: sessao.token }); } catch (e) {}
  if (TL.dados && TL.dados.chuva) { try { TL.chuvaSt = await rpc("ger_chuva_status", { p_token: sessao.token, p_id: TL.dados.chuva.id }); } catch (e) {} } else TL.chuvaSt = null;
}
const dois = n => String(n).padStart(2, "0");
// desenha uma cena dentro de um container 16:9 (unidades cq = relativas ao próprio telão)
function htmlCena(est){
  const p = TL.dados || {}, cena = est.cena === "carrossel" ? ((est.cenas || ["ranking", "top", "economia"])[TL.carIdx % Math.max(1, (est.cenas || ["ranking"]).length)]) : est.cena;
  const cab = `<div class="gt-cab"><span class="wm"><b>Aga</b><i>Bank</i></span><span class="gt-sub" style="font-size:2.6cqmin;letter-spacing:.4cqmin">RECONECTADOS 2027 · AO VIVO</span><span class="gt-rel">${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span></div>`;
  const tick = () => { const tk = (p.recentes || []).map(r => `${r.valor > 0 ? "<b>+α$ " + fmt(r.valor) + "</b>" : "−α$ " + fmt(-r.valor)} ${esc(nome1(r.nome))} · ${esc((r.descricao || "").slice(0, 40))}`).join("  •  ") || "Bem-vindos ao Reconectados 2027!";
    return `<div class="gt-rodape" data-k="${esc(tk)}"><div class="gt-ticker">${tk}</div></div>`; };
  const cheio = (h, rod = true) => `<div class="gt-in gt-c1">${cab}<div class="gt-corpo">${h}</div>${rod ? tick() : ""}</div>`;
  const maxEq = Math.max(1, ...(p.equipes || []).map(e => e.saldo));
  if (cena === "fim") return `<div class="gt-in gt-preto gt-nada"><span>Nada no telão</span></div>`;
  if (cena === "preto") return `<div class="gt-in gt-preto"></div>`;
  if (cena === "abertura") return `<div class="gt-in gt-abre"><img class="gt-setas" src="img/setas.png" alt=""><img class="gt-rec" src="img/reconectados-texto.png" alt="Reconectados"><div class="gt-bv">${esc(est.texto || "Bem-vindos ao retiro!")}</div><div class="gt-rel2">${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</div></div>`;
  if (cena === "ranking") return cheio(`<div class="gt-card gt-full"><h4>🏆 Ranking das equipes</h4>${(p.equipes || []).slice(0, 8).map((e, i) => `<div class="gt-eq g2" style="animation-delay:${i * .12}s"><span class="p">${i + 1}º</span><div class="n"><b>${esc(e.grupo)}</b><div class="b"><i style="width:${e.saldo / maxEq * 100}%"></i></div></div><span class="v">α$ ${fmt(e.saldo)}</span></div>`).join("") || '<div class="gt-sub">Sem equipes ainda.</div>'}</div>`);
  if (cena === "top") { const l = (TL.pessoas || []).filter(x => x.papel === "cliente" && x.ativo).sort((a, b) => b.saldo - a.saldo).slice(0, 10);
    return cheio(`<div class="gt-card gt-full"><h4>⭐ Maiores saldos do retiro</h4><div class="gt-top2">${l.map((t, i) => `<div class="gt-top g2" style="animation-delay:${i * .08}s"><span style="width:5cqmin;color:${i < 3 ? "#F5C23F" : "#8DA3C0"};font-family:var(--fonte-apoio)">${i + 1}</span><b>${esc(t.nome)}</b><small>${esc(t.grupo || "")}</small><span>α$ ${fmt(t.saldo)}</span></div>`).join("")}</div></div>`); }
  if (cena === "economia") { const media = p.circulacao / Math.max(1, p.clientes || 1), nv = media < 15 ? ["Seca", "#7CC4FF"] : media < 60 ? ["Saudável", "#4ADE80"] : media < 150 ? ["Aquecida", "#F5C23F"] : ["Inflação", "#FF7A7A"];
    return cheio(`<div class="gt-grade4">
      <div class="gt-card gt-dest"><h4>💰 Em circulação</h4><div class="gt-big"><i>α$</i>${fmt(p.circulacao || 0)}</div><div class="gt-sub">${p.clientes || 0} acampantes · média α$ ${fmt(Math.round(media || 0))}</div></div>
      <div class="gt-card"><h4>✅ Pago hoje</h4><div class="gt-mid">α$ ${fmt(p.pago_hoje || 0)}</div><div class="gt-sub">${p.n_pag_hoje || 0} pagamentos</div></div>
      <div class="gt-card"><h4>🔁 Transferências</h4><div class="gt-mid">${fmt(p.n_transf_hoje || 0)}</div><div class="gt-sub">α$ ${fmt(p.transf_hoje || 0)} entre a galera</div></div>
      <div class="gt-card"><h4>🌡️ Economia</h4><div class="gt-mid" style="color:${nv[1]}">${nv[0]}</div><div class="gt-sub">média por acampante</div></div>
      <div class="gt-card"><h4>📱 No app agora</h4><div class="gt-mid">${(p.acesso || {}).agora || 0}</div><div class="gt-sub">${(p.acesso || {}).hoje || 0} abriram o app hoje</div></div></div>`); }
  if (cena === "grafico") { const hs = (p.por_hora || []).filter(x => x.h >= 6), mx = Math.max(5, ...hs.map(x => x.ganho + x.transf));
    return cheio(`<div class="gt-card gt-full"><h4>📈 O dia hora a hora</h4><div class="gt-barras">${hs.map((x, i) => `<div class="gt-bar"><div class="gt-bi" style="height:${(x.ganho + x.transf) / mx * 100}%;animation-delay:${i * .04}s"><i style="height:${x.transf / Math.max(1, x.ganho + x.transf) * 100}%"></i></div><small>${x.h % 2 ? "" : x.h + "h"}</small></div>`).join("")}</div>
      <div class="gt-sub" style="margin-top:1cqmin"><span style="color:#7CC4FF">■</span> prêmios e pagamentos &nbsp; <span style="color:#F5C23F">■</span> transferências</div></div>`); }
  if (cena === "feed") return cheio(`<div class="gt-card gt-full"><h4>🧾 Últimos pagamentos</h4>${(p.recentes || []).slice(0, 7).map((r, i) => `<div class="gt-feed g2" style="animation-delay:${i * .1}s"><b>${esc(r.nome)}</b><span class="d">${esc(r.descricao || "")}</span><span class="v ${r.valor > 0 ? "m" : "n"}">${r.valor > 0 ? "+" : "−"}α$ ${fmt(Math.abs(r.valor))}</span></div>`).join("") || '<div class="gt-sub">Nenhum pagamento ainda.</div>'}</div>`, false);
  if (cena === "chuva") { const ch = p.chuva && new Date(p.chuva.fim) > Date.now() ? p.chuva : null, st = TL.chuvaSt;
    return `<div class="gt-in gt-chuvacena">${ch ? `<div class="gt-gotas">${"α".repeat(30).split("").map((a, i) => `<span style="left:${(i * 37) % 100}%;animation-delay:${(i % 7) * .35}s">α</span>`).join("")}</div>` : ""}
      <div class="gt-chc"><div style="font-size:12cqmin">☔</div><h2>${ch ? "Está chovendo Agapix!" : "Chuva de Agapix"}</h2>
      ${ch ? `<div class="gt-big" data-ate="${ch.fim}">0:00</div><div class="gt-mid">α$ ${ch.valor} para quem estiver com o app aberto</div>` : `<div class="gt-mid">Fique de olho: a qualquer momento pode chover!</div>`}
      ${st ? `<div class="gt-sub" style="font-size:3.4cqmin;margin-top:2cqmin">${st.pessoas} ${st.pessoas === 1 ? "pessoa pegou" : "pessoas pegaram"} · α$ ${fmt(st.total)}</div>` : ""}</div></div>`; }
  if (cena === "contagem") return `<div class="gt-in gt-centro"><div class="gt-ct-t">${esc(est.titulo || "A programação começa em")}</div><div class="gt-ct" data-ate="${est.ate}">--:--</div><div class="gt-sub" style="font-size:3cqmin">${esc(est.local || "")}</div></div>`;
  if (cena === "mensagem") return `<div class="gt-in gt-centro"><div class="gt-msg-t">${esc(est.titulo || "")}</div><div class="gt-msg">${esc(est.texto || "")}</div></div>`;
  if (cena === "versiculo") return `<div class="gt-in gt-centro gt-vers"><div class="gt-vq">“</div><div class="gt-msg" style="font-family:var(--fonte);font-weight:700">${esc(est.texto || "")}</div><div class="gt-vr">${esc(est.ref || "")}</div></div>`;
  return cheio(`<div class="gt-sub">—</div>`);
}
function pintarRelogios(el){
  el.querySelectorAll("[data-ate]").forEach(x => { const s = Math.max(0, Math.round((new Date(x.dataset.ate) - Date.now()) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    x.textContent = h ? `${h}:${dois(m)}:${dois(s % 60)}` : `${m}:${dois(s % 60)}`; if (!s && x.classList.contains("gt-ct")) x.classList.add("zero"); });
}
// pinta a cena num container, sem reiniciar o letreiro se nada mudou
function pintarCena(box, est){
  if (!box) return;
  const velho = box.querySelector(".gt-rodape"), chave = JSON.stringify([est, TL.carIdx]);
  const html = htmlCena(est);
  if (box.dataset.k === chave && box.dataset.h === html) { pintarRelogios(box); return; }
  const mudou = box.dataset.k !== chave; box.dataset.k = chave; box.dataset.h = html; box.innerHTML = html;
  const novo = box.querySelector(".gt-rodape"); if (velho && novo && velho.dataset.k === novo.dataset.k && !mudou) novo.replaceWith(velho);
  if (mudou) box.firstElementChild && box.firstElementChild.classList.add("entra");
  pintarRelogios(box);
}

/* ------- telão em tela cheia: neste aparelho (controlado aqui) ou como receptor (segue o celular do gerente) ------- */
let telaoLoop = null;
function abrirTela(receptor){
  if (TL.estado.cena === "fim") projetar("abertura", {});
  if (abrirTela.fechar) abrirTela.fechar(); let cheia = false, fechado = false;
  const el = document.createElement("div"); el.id = "gtv"; el.className = receptor ? "receptor" : "";
  el.innerHTML = `<div class="gt-tela" id="gt-tela"></div><div class="gt-cam"><button class="gt-sai" data-k="x" aria-label="Sair do telão"><i>✕</i><span>Sair do telão</span></button><div class="gt-ctrl" id="gt-ctrl">${receptor ? `<span>📡 Este aparelho é o telão · segue o celular do gerente</span>` : `<button data-k="-1" aria-label="Tela anterior">◀</button><span id="gt-nome">${nomeCena(TL.estado.cena)}</span><button data-k="1" aria-label="Próxima tela">▶</button>`}</div></div>`;
  document.body.appendChild(el);
  const ajusta = () => el.classList.toggle("gira", innerHeight > innerWidth); ajusta(); addEventListener("resize", ajusta);
  try { if (el.requestFullscreen) el.requestFullscreen().then(() => { cheia = true; return screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape").catch(() => {}); }).catch(() => {}); } catch (e) {}
  if (AN() && AN().telaAcesa) AN().telaAcesa({ ligar: true }).catch(() => {});
  let esconde; const mostraCtrl = () => { el.classList.add("ctrl-on"); clearTimeout(esconde); esconde = setTimeout(() => el.classList.remove("ctrl-on"), 6000); };
  el.addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return mostraCtrl();
    if (b.dataset.k === "x") return fechar();
    const simples = CENAS.filter(c => !c.form), i = simples.findIndex(c => c.id === TL.estado.cena); projetar(simples[(i + Number(b.dataset.k) + simples.length) % simples.length].id, {}); mostraCtrl(); });
  /* sair também pelo Esc, pelo botão de voltar do celular ou saindo da tela cheia */
  const tecla = e => { if (e.key === "Escape") fechar(); }, tela = () => { if (cheia && !document.fullscreenElement) fechar(); }, volta = () => fechar(true);
  addEventListener("keydown", tecla); document.addEventListener("fullscreenchange", tela); try { history.pushState({ telao: 1 }, ""); } catch (e) {} addEventListener("popstate", volta);
  const fechar = deVolta => { if (fechado) return; fechado = true; abrirTela.fechar = null; removeEventListener("keydown", tecla); document.removeEventListener("fullscreenchange", tela); removeEventListener("popstate", volta); if (deVolta !== true) try { if (history.state && history.state.telao) history.back(); } catch (e) {}
    clearInterval(telaoLoop); removeEventListener("resize", ajusta); try { if (document.fullscreenElement) document.exitFullscreen(); screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {}
    if (AN() && AN().telaAcesa) AN().telaAcesa({ ligar: false }).catch(() => {}); el.remove(); if (window.gDesenharSala) gDesenharSala(); };
  abrirTela.fechar = fechar; let dadosEm = 0, verEm = 0;
  const passo = async () => {
    if (!document.body.contains(el)) return clearInterval(telaoLoop);
    if (receptor && Date.now() - verEm > 2000) { verEm = Date.now(); try { const t = await rpc("ger_telao_ver", { p_token: sessao.token }); if (t && JSON.stringify(t) !== JSON.stringify(TL.estado)) { TL.estado = t; TL.carIdx = 0; TL.carEm = Date.now(); } } catch (e) {} if (TL.estado.cena === "fim") return fechar(); }
    if (Date.now() - dadosEm > 8000) { dadosEm = Date.now(); await buscarDados(); }
    if (TL.estado.cena === "carrossel" && Date.now() - TL.carEm > (TL.estado.seg || 12) * 1000) { TL.carIdx++; TL.carEm = Date.now(); }
    pintarCena($("#gt-tela"), TL.estado); const nm = $("#gt-nome"); if (nm) nm.textContent = nomeCena(TL.estado.cena);
  };
  passo(); telaoLoop = setInterval(passo, 1000); mostraCtrl();
}
window.gAbrirTelao = () => abrirTela(false);

async function projetar(cena, extra){
  TL.estado = Object.assign({ cena }, extra || {}); TL.carIdx = 0; TL.carEm = Date.now();
  try { await rpc("ger_telao", { p_token: sessao.token, p_telao: TL.estado }); } catch (e) {}
  const t = $("#gt-tela"); if (t) pintarCena(t, TL.estado);
  if ($("#aba-telao") && !$("#aba-telao").classList.contains("hidden")) desenharSala();
  if (navigator.vibrate) navigator.vibrate(30);
}

/* neste aparelho, tocar numa tela já abre ela inteira; no outro, só troca o que está passando lá */
function mostrarCena(id, extra){ projetar(id, extra || {}); if (TL.modo === "aqui") abrirTela(false); else toast(nomeCena(id) + " está no telão"); }
/* ------- sala do telão: escolhe a cena e projeta ------- */
function formCena(c){
  const ok = extra => { fecharModal(); mostrarCena(c.id, extra); };
  if (c.id === "contagem") {
    abrirModal(`<h3>⏳ Contagem regressiva</h3><label>Título</label><input id="tc-t" value="O culto começa em"><label>Local (opcional)</label><input id="tc-l" placeholder="ex.: no auditório">
      <label>Quanto tempo</label><div class="gv-ops" id="tc-m">${[5, 10, 15, 30, 60].map(m => `<button class="chip ${m === 10 ? "on" : ""}" data-m="${m}">${m} min</button>`).join("")}</div>
      <button class="btn amarelo" id="tc-ok">📺 Projetar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    let m = 10; $$("#tc-m .chip").forEach(b => b.onclick = () => { m = +b.dataset.m; $$("#tc-m .chip").forEach(x => x.classList.toggle("on", x === b)); });
    $("#tc-ok").onclick = () => ok({ titulo: $("#tc-t").value.trim(), local: $("#tc-l").value.trim(), ate: new Date(Date.now() + m * 60e3).toISOString() });
  } else if (c.id === "mensagem") {
    abrirModal(`<h3>💬 Mensagem na tela</h3><label>Título (opcional)</label><input id="tm-t" maxlength="60" placeholder="ex.: Atenção, galera!"><label>Mensagem</label><textarea id="tm-x" maxlength="220" style="min-height:110px" placeholder="O que vai aparecer grande no telão"></textarea>
      <button class="btn amarelo" id="tm-ok">📺 Projetar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#tm-ok").onclick = () => { if (!$("#tm-x").value.trim()) return toast("Escreva a mensagem."); ok({ titulo: $("#tm-t").value.trim(), texto: $("#tm-x").value.trim() }); };
  } else if (c.id === "versiculo") {
    abrirModal(`<h3>📖 Versículo</h3><label>Texto</label><textarea id="tv-x" style="min-height:110px">Eis que estou convosco todos os dias, até à consumação dos séculos.</textarea><label>Referência</label><input id="tv-r" value="Mateus 28:20">
      <button class="btn amarelo" id="tv-ok">📺 Projetar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#tv-ok").onclick = () => ok({ texto: $("#tv-x").value.trim(), ref: $("#tv-r").value.trim() });
  } else if (c.id === "carrossel") {
    const op = CENAS.filter(x => !x.form && !["preto"].includes(x.id)); let sel = new Set(["ranking", "top", "economia", "feed"]), seg = 12;
    abrirModal(`<h3>🔁 Carrossel</h3><p>O telão passa sozinho por estas telas:</p><div class="gv-ops" id="tk-c">${op.map(x => `<button class="chip ${sel.has(x.id) ? "on" : ""}" data-c="${x.id}">${x.ic} ${x.t}</button>`).join("")}</div>
      <label>Tempo em cada tela</label><div class="gv-ops" id="tk-s">${[8, 12, 20, 30].map(s => `<button class="chip ${s === seg ? "on" : ""}" data-s="${s}">${s} s</button>`).join("")}</div>
      <button class="btn amarelo" id="tk-ok">📺 Projetar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $$("#tk-c .chip").forEach(b => b.onclick = () => { sel.has(b.dataset.c) ? sel.delete(b.dataset.c) : sel.add(b.dataset.c); b.classList.toggle("on"); });
    $$("#tk-s .chip").forEach(b => b.onclick = () => { seg = +b.dataset.s; $$("#tk-s .chip").forEach(x => x.classList.toggle("on", x === b)); });
    $("#tk-ok").onclick = () => { if (!sel.size) return toast("Escolha pelo menos uma tela."); ok({ cenas: [...sel], seg }); };
  }
}
async function desenharSala(){
  const el = $("#aba-telao"); if (!el) return;
  if (!TL.dados) await buscarDados();
  try { const t = await rpc("ger_telao_ver", { p_token: sessao.token }); if (t && t.cena) TL.estado = t; } catch (e) {}
  const aqui = TL.modo === "aqui", noAr = !aqui && TL.estado.cena !== "fim";
  el.innerHTML = `<div class="gi-topo"><div><small>Você decide o que aparece</small><h1>Telão</h1></div></div>
    <div class="gs-onde"><button class="${TL.modo === "aqui" ? "on" : ""}" data-m="aqui"><i>📱</i><b>Neste aparelho</b><small>Celular ou notebook ligado no data show</small></button>
      <button class="${TL.modo === "outro" ? "on" : ""}" data-m="outro"><i>🖥️</i><b>Em outro aparelho</b><small>Você controla daqui; o telão segue</small></button></div>
    ${TL.modo === "outro" ? `<div class="gs-dica">No notebook ou na TV ligada ao data show, entre como gerente, abra <b>Menu › Telão</b> e toque em <b>“Usar este aparelho como telão”</b>. Tudo o que você escolher aqui aparece lá em até 2 segundos.<button class="btn" id="gs-receptor" style="margin-top:10px">📡 Usar este aparelho como telão</button></div>` : ""}
    <div class="gs-noar ${noAr ? "vivo" : ""}"><div class="gs-noar-t">${noAr ? `<span class="gs-ponto"></span>NO TELÃO AGORA · <b>${esc(nomeCena(TL.estado.cena))}</b>` : aqui ? `ÚLTIMA TELA · <b>${esc(nomeCena(TL.estado.cena))}</b>` : "<b>NADA NO TELÃO</b>"}</div><div class="gs-prev"><div class="gs-prev-in" id="gs-prev"></div></div>
      ${aqui ? `<button class="btn amarelo" id="gs-abrir">📺 Abrir em tela cheia</button><p class="gs-como">Para sair, toque no <b>✕</b> do canto da tela.</p>` : noAr ? `<div class="gs-par"><button class="btn" id="gs-pausa">Deixar preta</button><button class="btn gs-tirar" id="gs-tirar">✕ Tirar do telão</button></div>` : `<p class="gs-como">Toque numa das telas abaixo para mostrar.</p>`}</div>
    <div class="gi-sec"><h3>O que você quer mostrar?</h3></div>
    <div class="gs-cenas">${CENAS.map(c => `<button class="gs-cena ${noAr && TL.estado.cena === c.id ? "on" : ""}" data-c="${c.id}"><i>${c.ic}</i><b>${c.t}</b><small>${c.s}</small>${noAr && TL.estado.cena === c.id ? '<em>NO AR</em>' : ""}</button>`).join("")}</div>`;
  $$(".gs-onde button").forEach(b => b.onclick = () => { TL.modo = b.dataset.m; localStorage.setItem("agabank_telao_modo", TL.modo); desenharSala(); });
  $$(".gs-cena").forEach(b => b.onclick = () => { const c = CENAS.find(x => x.id === b.dataset.c); c.form ? formCena(c) : mostrarCena(c.id); });
  if ($("#gs-tirar")) $("#gs-tirar").onclick = () => { projetar("fim", {}); toast("Telão desligado"); };
  if ($("#gs-pausa")) $("#gs-pausa").onclick = () => projetar("preto", {});
  if ($("#gs-abrir")) $("#gs-abrir").onclick = () => abrirTela(false);
  if ($("#gs-receptor")) $("#gs-receptor").onclick = () => abrirTela(true);
  pintarCena($("#gs-prev"), TL.estado);
}
window.gDesenharSala = desenharSala;
window.gSalaTelao = () => irPara("telao");
// a prévia da sala também anda (relógios, carrossel)
setInterval(() => { const pv = $("#gs-prev"); if (!pv || !pv.offsetParent) return;
  if (TL.estado.cena === "carrossel" && Date.now() - TL.carEm > (TL.estado.seg || 12) * 1000) { TL.carIdx++; TL.carEm = Date.now(); }
  pintarCena(pv, TL.estado); }, 1000);

const css = document.createElement("style"); css.textContent = `
#gtv{position:fixed;inset:0;z-index:5200;background:#000;overflow:hidden}
#gtv .gt-tela{position:absolute;left:50%;top:50%;width:100vw;height:100vh;transform:translate(-50%,-50%);container-type:size}
#gtv.gira .gt-tela{width:100vh;height:100vw;transform:translate(-50%,-50%) rotate(90deg)}
#gtv{cursor:pointer}#gtv .gt-cab{padding-right:64px}#gtv .gt-abre .gt-rel2{right:86px;top:18px;line-height:50px;font-size:26px}#gtv .gt-cam{position:absolute;left:50%;top:50%;width:100vw;height:100vh;transform:translate(-50%,-50%);pointer-events:none;z-index:3}#gtv.gira .gt-cam{width:100vh;height:100vw;transform:translate(-50%,-50%) rotate(90deg)}
#gtv .gt-sai{position:absolute;right:max(16px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top));pointer-events:auto;display:flex;align-items:center;gap:0;height:50px;min-width:50px;padding:0 13px;border-radius:25px;border:2px solid rgba(255,255,255,.55);background:rgba(18,20,26,.6);color:#fff;font:900 17px/1 var(--fonte);cursor:pointer;opacity:.7;transition:.25s}
#gtv.gira .gt-sai{right:max(16px,env(safe-area-inset-bottom));top:16px}#gtv .gt-sai i{font-style:normal;font-size:20px;width:20px;text-align:center;display:grid;place-items:center}#gtv .gt-sai span{max-width:0;overflow:hidden;white-space:nowrap;transition:max-width .3s,margin .3s}
#gtv.ctrl-on .gt-sai{opacity:1;background:#D92D3A;border-color:#fff}#gtv.ctrl-on .gt-sai span{max-width:150px;margin-left:9px}
#gtv .gt-ctrl{position:absolute;left:50%;bottom:18px;transform:translate(-50%,30px);opacity:0;transition:.3s;display:flex;align-items:center;gap:10px;background:rgba(18,20,26,.94);border:2px solid #fff;border-radius:34px;padding:7px 9px;color:#fff;font-weight:800;font-size:16px;white-space:nowrap}
#gtv.ctrl-on .gt-ctrl{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#gtv .gt-ctrl button{border:0;border-radius:24px;background:#F5C23F;color:#12141A;width:56px;height:48px;font-weight:900;font-size:18px;cursor:pointer}
#gtv .gt-ctrl span{padding:0 10px;min-width:120px;text-align:center}
.gt-nada{display:flex!important;align-items:center;justify-content:center;color:#AEB6C5;font:400 7cqmin var(--fonte-apoio)}
.gs-noar.vivo{border-color:#FF4D4D}.gs-como{margin:10px 2px 0;font-size:14px;color:#DFE3EA;text-align:center}.gs-par{display:grid;grid-template-columns:1fr 1.25fr;gap:8px}html.gtema .btn.gs-tirar{background:#D92D3A;color:#fff;box-shadow:0 3px 0 #7D131D}
.gs-prev{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000;box-shadow:0 0 0 1px #454C5C}
.gs-prev-in{position:absolute;inset:0;container-type:size}
.gt-in{position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr auto;gap:2.4cqmin;padding:3.4cqmin 3.2cqmin;color:#EAF2FA;background:radial-gradient(90% 90% at 20% 0%,#1B3E73 0%,#0A1B38 50%,#050D1E 100%);overflow:hidden}
.gt-in.entra{animation:gtEntra .6s cubic-bezier(.22,1,.36,1)}
@keyframes gtEntra{from{opacity:0;transform:scale(1.03)}}
.gt-in .gt-cab{display:flex;align-items:center;justify-content:space-between}
.gt-in .gt-cab .wm{font-size:5.4cqmin}.gt-in .gt-cab .wm b{color:#EAF2FA}.gt-in .gt-cab .wm i{color:#7CC4FF}
.gt-in .gt-rel{font:400 6.2cqmin var(--fonte-apoio);color:#BFD7F2}
.gt-in .gt-corpo{min-height:0;display:grid}
.gt-in .gt-card{background:rgba(255,255,255,.05);border:1px solid rgba(124,196,255,.18);border-radius:2.4cqmin;padding:2.6cqmin 3cqmin;min-height:0;overflow:hidden}
.gt-in h4{margin:0 0 1.6cqmin;font:400 3.6cqmin var(--fonte-apoio);letter-spacing:.3cqmin;color:#7CC4FF;text-transform:uppercase}
.gt-in .gt-eq{display:flex;align-items:center;gap:1.8cqmin;margin:1.6cqmin 0}
.gt-in .gt-eq .p{font:400 5.4cqmin var(--fonte-apoio);width:7cqmin;color:#8DA3C0}.gt-in .gt-eq:nth-of-type(1) .p{color:#F5C23F}
.gt-in .gt-eq .n{flex:1;min-width:0}.gt-in .gt-eq .n b{display:block;font-size:3.8cqmin}
.gt-in .gt-eq .b{height:1.8cqmin;border-radius:2cqmin;background:rgba(255,255,255,.08);margin-top:1cqmin;overflow:hidden}.gt-in .gt-eq .b i{display:block;height:100%;background:linear-gradient(90deg,#3D8FE0,#7CC4FF);animation:gtBarra 1.2s cubic-bezier(.22,1,.36,1) both}
@keyframes gtBarra{from{width:0!important}}
.gt-in .gt-eq .v{font:400 5.4cqmin var(--fonte-apoio)}
.gt-in .g2{animation:gtLinha .6s cubic-bezier(.22,1,.36,1) both}@keyframes gtLinha{from{opacity:0;transform:translateX(-4cqmin)}}
.gt-in .gt-big{font:400 12cqmin/1 var(--fonte-apoio)}.gt-in .gt-big i{font-style:normal;color:#F5C23F;font-size:.5em;margin-right:1cqmin}
.gt-in .gt-mid{font:400 7cqmin/1.1 var(--fonte-apoio)}
.gt-in .gt-sub{font-size:2.6cqmin;color:#9DB2CF}
.gt-in .gt-top2{display:grid;grid-template-columns:1fr 1fr;gap:0 4cqmin}
.gt-in .gt-top{display:flex;align-items:baseline;gap:1.4cqmin;margin:1.2cqmin 0;font-size:3.2cqmin}.gt-in .gt-top b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gt-in .gt-top small{font-size:2.2cqmin;color:#8DA3C0}.gt-in .gt-top span:last-child{font:400 3.8cqmin var(--fonte-apoio)}
.gt-in .gt-grade4{display:grid;grid-template-columns:1.3fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:2.2cqmin}.gt-in .gt-dest{grid-row:1/3;display:flex;flex-direction:column;justify-content:center}
.gt-in .gt-barras{display:flex;align-items:flex-end;gap:.8cqmin;height:58cqmin}
.gt-in .gt-bar{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:.6cqmin}.gt-in .gt-bar small{font-size:2cqmin;color:#8DA3C0;height:2.6cqmin}
.gt-in .gt-bi{width:100%;background:#7CC4FF;border-radius:.8cqmin .8cqmin 0 0;display:flex;align-items:flex-start;overflow:hidden;animation:gtSobe 1s cubic-bezier(.22,1,.36,1) both;transform-origin:bottom}.gt-in .gt-bi i{display:block;width:100%;background:#F5C23F}
@keyframes gtSobe{from{transform:scaleY(0)}}
.gt-in .gt-feed{display:flex;align-items:center;gap:2cqmin;padding:1.4cqmin 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:3.2cqmin}.gt-in .gt-feed b{width:30%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gt-in .gt-feed .d{flex:1;color:#9DB2CF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gt-in .gt-feed .v{font:400 4.2cqmin var(--fonte-apoio)}.gt-in .gt-feed .v.m{color:#4ADE80}.gt-in .gt-feed .v.n{color:#FF9A9A}
.gt-in .gt-rodape{height:7cqmin;border-radius:2cqmin;background:rgba(255,255,255,.05);overflow:hidden;display:flex;align-items:center}
.gt-in .gt-ticker{display:flex;gap:6cqmin;white-space:nowrap;font-size:3cqmin;animation:gtRola 40s linear infinite;padding-left:100%}.gt-in .gt-ticker b{color:#4ADE80}
.gt-in.gt-preto{background:#000}
.gt-in.gt-abre{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqmin;background:radial-gradient(70% 70% at 50% 45%,#4A3024 0%,#2A1A13 55%,#120A07 100%)}
.gt-abre .gt-setas{width:30cqmin;animation:gtGira 1.6s cubic-bezier(.22,1,.36,1) both,gtFlutua 4s 1.6s ease-in-out infinite;filter:drop-shadow(0 0 4cqmin rgba(245,194,63,.45))}
@keyframes gtGira{from{transform:rotate(-540deg) scale(.2);opacity:0}}@keyframes gtFlutua{50%{transform:translateY(-1.5cqmin)}}
.gt-abre .gt-rec{width:62cqmin;animation:gtRec 1.2s .9s cubic-bezier(.22,1,.36,1) both}@keyframes gtRec{from{clip-path:inset(0 50% 0 50%);filter:blur(8px)}to{clip-path:inset(0 0 0 0)}}
.gt-abre .gt-bv{font:400 6cqmin var(--fonte-apoio);color:#FBF3E4;letter-spacing:.4cqmin;animation:gtLinha .8s 1.6s both}
.gt-abre .gt-rel2{position:absolute;right:3cqmin;top:3cqmin;font:400 5cqmin var(--fonte-apoio);color:rgba(245,194,63,.8)}
.gt-in.gt-centro{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2cqmin;padding:6cqmin 8cqmin}
.gt-ct-t{font:400 6cqmin var(--fonte-apoio);color:#BFD7F2;letter-spacing:.3cqmin}
.gt-ct{font:400 30cqmin/1 var(--fonte-apoio);color:#fff;text-shadow:0 0 6cqmin rgba(124,196,255,.5)}.gt-ct.zero{color:#F5C23F;animation:gtPisca 1s infinite}@keyframes gtPisca{50%{opacity:.4}}
.gt-msg-t{font:400 5cqmin var(--fonte-apoio);color:#7CC4FF;letter-spacing:.4cqmin;text-transform:uppercase}
.gt-msg{font:400 8cqmin/1.2 var(--fonte-apoio);color:#fff;max-width:92%;animation:gtLinha .8s both}
.gt-vers{background:radial-gradient(70% 70% at 50% 45%,#2A3F6E 0%,#0B1A33 60%,#050D1E 100%)}
.gt-vq{font:400 22cqmin/0.6 Georgia,serif;color:#F5C23F;opacity:.7}.gt-vr{font:400 4.4cqmin var(--fonte-apoio);color:#F5C23F;letter-spacing:.3cqmin}
.gt-in.gt-chuvacena{display:flex;align-items:center;justify-content:center;background:radial-gradient(70% 70% at 50% 40%,#123A6B,#061630 80%)}
.gt-chc{position:relative;text-align:center}.gt-chc h2{font:400 8cqmin var(--fonte-apoio);margin:0 0 2cqmin}
.gt-gotas span{position:absolute;top:-8cqmin;font:400 6cqmin var(--fonte-apoio);color:#F5C23F;text-shadow:0 0 2cqmin rgba(245,194,63,.7);animation:gtCai 3.2s linear infinite}
@keyframes gtCai{to{transform:translateY(120cqh) rotate(300deg)}}
@keyframes gtRola{to{transform:translateX(-100%)}}
/* sala */
.gs-onde{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.gs-onde button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:12px;border-radius:18px;border:1px solid #454C5C;background:#21252F;color:#F6F7F9}
.gs-onde button i{font-style:normal;font-size:22px}.gs-onde button b{font-size:14px}.gs-onde button small{font-size:11.5px;color:#AEB6C5;font-weight:600}
.gs-onde button.on{border-color:#F5C23F;background:#3A3220;box-shadow:0 0 0 2px rgba(245,194,63,.35)}
.gs-dica{background:#21252F;border:1px dashed #6B7488;border-radius:16px;padding:12px;font-size:13px;color:#DFE3EA;margin-bottom:12px}
.gs-noar{background:#21252F;border:1px solid #383E4C;border-radius:20px;padding:12px}
.gs-noar-t{font-size:12px;letter-spacing:1px;color:#AEB6C5;font-weight:900;margin-bottom:8px;display:flex;align-items:center;gap:6px}.gs-noar-t b{color:#F6F7F9}
.gs-ponto{width:9px;height:9px;border-radius:50%;background:#FF4D4D;animation:x1Pisca 1s infinite}
.gs-noar .btn{margin:10px 0 0}
.gs-cenas{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.gs-cena{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;padding:14px 12px;border-radius:18px;border:1px solid #383E4C;background:#21252F;color:#F6F7F9}
.gs-cena i{font-style:normal;font-size:24px}.gs-cena b{font-size:14px}.gs-cena small{font-size:11.5px;color:#AEB6C5;font-weight:600;line-height:1.3}
.gs-cena.on{border-color:#FF4D4D;background:linear-gradient(160deg,#2A1626,#21252F)}
.gs-cena em{position:absolute;right:10px;top:10px;font-style:normal;font-size:10px;font-weight:900;letter-spacing:1px;color:#fff;background:#FF4D4D;border-radius:6px;padding:2px 6px}
`; document.head.appendChild(css);

/* =============================================================== RELATÓRIO DO DIA EM PDF */
const carregarJsPDF = () => window.jspdf ? Promise.resolve() : new Promise((ok, erro) => { const s = document.createElement("script"); s.src = "vendor/jspdf.umd.min.js"; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
const PW = 1240, PH = 1754, M = 80, NAVY = "#0B1E3D", AZUL = "#1D4B8F", CEU = "#3D8FE0", OURO = "#E0A92A", TXT = "#1B2433", CINZA = "#6B7A90", LINHA = "#E3E8F0";
function fonte(x, peso, tam, fam){ x.font = `${peso} ${tam}px ${fam === "t" ? "'Fjalla One', 'Arial Narrow', sans-serif" : "'Marva', Montserrat, sans-serif"}`; }
function texto(x, t, X, Y, { peso = 600, tam = 22, fam, cor = TXT, al = "left", max } = {}){ fonte(x, peso, tam, fam); x.fillStyle = cor; x.textAlign = al; let s = String(t ?? "");
  if (max) while (x.measureText(s).width > max && s.length > 3) s = s.slice(0, -2).trimEnd() + "…"; x.fillText(s, X, Y); }
function rr(x, X, Y, W, H, R, cor, borda){ x.beginPath(); x.roundRect(X, Y, W, H, R); if (cor) { x.fillStyle = cor; x.fill(); } if (borda) { x.strokeStyle = borda; x.lineWidth = 2; x.stroke(); } }
function pagina(n, total, sub){
  const c = document.createElement("canvas"); c.width = PW; c.height = PH; const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, PW, PH);
  const g = x.createLinearGradient(0, 0, PW, 200); g.addColorStop(0, NAVY); g.addColorStop(1, AZUL); x.fillStyle = g; x.fillRect(0, 0, PW, 190);
  x.fillStyle = "rgba(124,196,255,.18)"; x.beginPath(); x.arc(PW - 90, 30, 150, 0, 7); x.fill();
  fonte(x, 700, 54); x.fillStyle = "#FBF3E4"; x.textAlign = "left"; x.fillText("Aga", M, 98); const w = x.measureText("Aga").width; fonte(x, 300, 54); x.fillStyle = "#7CC4FF"; x.fillText("Bank", M + w + 2, 98);
  texto(x, "RELATÓRIO DO DIA", M, 146, { peso: 400, tam: 30, fam: "t", cor: "#BFD7F2" });
  texto(x, hojeTxt(), PW - M, 98, { peso: 700, tam: 26, cor: "#FBF3E4", al: "right" });
  texto(x, sub, PW - M, 140, { peso: 600, tam: 20, cor: "#BFD7F2", al: "right" });
  x.fillStyle = LINHA; x.fillRect(M, PH - 90, PW - 2 * M, 2);
  texto(x, "Retiro Espiritual Reconectados 2027 · gerado pelo AgaBank", M, PH - 52, { tam: 18, cor: CINZA });
  texto(x, `Página ${n} de ${total}`, PW - M, PH - 52, { tam: 18, cor: CINZA, al: "right" });
  return [c, x];
}
function secao(x, t, Y){ texto(x, t.toUpperCase(), M, Y, { peso: 400, tam: 30, fam: "t", cor: AZUL }); x.fillStyle = OURO; x.fillRect(M, Y + 12, 60, 5); return Y + 50; }
async function montarPaginas(){
  const [p, tr] = await Promise.all([rpc("ger_painel", { p_token: sessao.token }), rpc("ger_transacoes", { p_token: sessao.token, p_limite: 800 })]);
  let pes = []; try { pes = await rpc("ger_pessoas", { p_token: sessao.token }); } catch (e) {}
  try { await Promise.all([document.fonts.load("700 30px Marva"), document.fonts.load("300 30px Marva"), document.fonts.load("400 30px 'Fjalla One'")]); } catch (e) {}
  const ini = new Date(); ini.setHours(0, 0, 0, 0);
  const pagos = tr.filter(t => t.gerente && new Date(t.criado_em) >= ini && !(t.descricao || "").startsWith("Estorno")).slice(0, 34);
  const sub = `Gerado às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} por ${sessao.nome}`;
  const [c1, x] = pagina(1, 2, sub); let Y = 250;
  // KPIs
  const kp = [["Em circulação", "α$ " + fmt(p.circulacao), `${p.clientes} acampantes`], ["Pago hoje", "α$ " + fmt(p.pago_hoje), `${p.n_pag_hoje} pagamento(s)`], ["Retirado hoje", "α$ " + fmt(p.retirado_hoje), "leilão, lojinha, multas"],
    ["Transferências", fmt(p.n_transf_hoje), `α$ ${fmt(p.transf_hoje)} entre a galera`], ["Abriram o app hoje", fmt((p.acesso || {}).hoje || 0), `${(p.acesso || {}).nunca || 0} nunca entraram`], ["Mais rico", p.mais_rico ? nome1(p.mais_rico.nome) : "—", p.mais_rico ? "α$ " + fmt(p.mais_rico.saldo) : ""]];
  const cw = (PW - 2 * M - 40) / 3;
  kp.forEach(([t, v, s], i) => { const X = M + (i % 3) * (cw + 20), YY = Y + Math.floor(i / 3) * 170; rr(x, X, YY, cw, 150, 20, i === 0 ? "#EEF5FF" : "#F6F8FB", i === 0 ? "#BFD7F2" : LINHA);
    texto(x, t.toUpperCase(), X + 24, YY + 42, { peso: 800, tam: 17, cor: CINZA }); texto(x, v, X + 24, YY + 98, { peso: 400, tam: 46, fam: "t", cor: i === 0 ? AZUL : TXT, max: cw - 40 }); texto(x, s, X + 24, YY + 130, { tam: 18, cor: CINZA, max: cw - 40 }); });
  Y += 370;
  // gráfico hora a hora
  Y = secao(x, "O dia hora a hora", Y);
  const hs = (p.por_hora || []).filter(h => h.h >= 6), mx = Math.max(5, ...hs.map(h => h.ganho + h.transf)), gH = 280, gW = PW - 2 * M, bw = gW / hs.length;
  x.strokeStyle = LINHA; x.lineWidth = 2; for (let k = 0; k <= 4; k++) { const yy = Y + gH - k * gH / 4; x.beginPath(); x.moveTo(M, yy); x.lineTo(M + gW, yy); x.stroke(); if (k) texto(x, fmt(Math.round(mx * k / 4)), M + gW, yy - 6, { tam: 15, cor: CINZA, al: "right" }); }
  hs.forEach((h, i) => { const X = M + i * bw + 6, w = bw - 12, hg = h.ganho / mx * gH, ht = h.transf / mx * gH;
    if (hg) rr(x, X, Y + gH - hg, w, hg, 6, CEU); if (ht) rr(x, X, Y + gH - hg - ht, w, ht, 6, OURO);
    if (h.h % 2 === 0) texto(x, h.h + "h", X + w / 2, Y + gH + 30, { tam: 16, cor: CINZA, al: "center" }); });
  rr(x, M, Y + gH + 50, 20, 20, 4, CEU); texto(x, "Prêmios e pagamentos", M + 30, Y + gH + 67, { tam: 18, cor: CINZA }); rr(x, M + 300, Y + gH + 50, 20, 20, 4, OURO); texto(x, "Transferências", M + 330, Y + gH + 67, { tam: 18, cor: CINZA });
  Y += gH + 120;
  // termômetro
  const media = p.circulacao / Math.max(1, p.clientes), nv = media < 15 ? ["SECA", CEU, "Pouco Agapix por pessoa: bom momento para soltar prêmios."] : media < 60 ? ["SAUDÁVEL", "#2E9E5B", "Quantidade boa de Agapix circulando."] : media < 150 ? ["AQUECIDA", OURO, "Bastante dinheiro na mão: leilão e lojinha vão render bem."] : ["INFLAÇÃO", "#D7263D", "Agapix demais: segure os prêmios e use o leilão."];
  rr(x, M, Y, PW - 2 * M, 120, 20, "#F6F8FB", LINHA); texto(x, "TERMÔMETRO DA ECONOMIA", M + 28, Y + 44, { peso: 800, tam: 17, cor: CINZA }); texto(x, nv[0], M + 28, Y + 96, { peso: 400, tam: 44, fam: "t", cor: nv[1] });
  texto(x, `Média de α$ ${fmt(Math.round(media))} por pessoa. ${nv[2]}`, M + 290, Y + 82, { tam: 21, cor: TXT, max: PW - 2 * M - 320 });
  Y += 170;
  // equipes
  Y = secao(x, "Ranking das equipes", Y);
  const eq = (p.equipes || []).slice(0, 8), mxe = Math.max(1, ...eq.map(e => e.saldo));
  eq.forEach((e, i) => { const yy = Y + i * 58; texto(x, (i + 1) + "º", M, yy + 30, { peso: 400, tam: 30, fam: "t", cor: i ? CINZA : OURO }); texto(x, e.grupo, M + 60, yy + 22, { peso: 700, tam: 22, max: 360 });
    texto(x, `${e.membros} pessoa(s)`, M + 60, yy + 46, { tam: 16, cor: CINZA }); rr(x, M + 440, yy + 12, 520, 18, 9, "#EEF2F7"); rr(x, M + 440, yy + 12, Math.max(18, 520 * e.saldo / mxe), 18, 9, i ? CEU : OURO);
    texto(x, "α$ " + fmt(e.saldo), PW - M, yy + 30, { peso: 400, tam: 28, fam: "t", al: "right" }); });
  // página 2
  const [c2, y2] = pagina(2, 2, sub); let Z = 250;
  Z = secao(y2, "Maiores saldos", Z);
  const top = pes.filter(a => a.papel === "cliente" && a.ativo).sort((a, b) => b.saldo - a.saldo).slice(0, 10);
  top.forEach((t, i) => { const col = i < 5 ? 0 : 1, yy = Z + (i % 5) * 52, X = M + col * ((PW - 2 * M) / 2 + 10);
    texto(y2, (i + 1) + ".", X, yy + 26, { peso: 400, tam: 26, fam: "t", cor: i < 3 ? OURO : CINZA }); texto(y2, t.nome, X + 44, yy + 26, { peso: 700, tam: 21, max: 330 }); texto(y2, "α$ " + fmt(t.saldo), X + (PW - 2 * M) / 2 - 20, yy + 26, { peso: 400, tam: 26, fam: "t", al: "right" }); });
  Z += 5 * 52 + 40;
  Z = secao(y2, "Pontos de atenção", Z);
  const ac = p.acesso || {}, at = [...(p.alertas || []).slice(0, 5).map(a => "⚠ " + a.titulo), ac.nunca ? `${ac.nunca} acampante(s) nunca entraram no app` : "", ac.sem_perm ? `${ac.sem_perm} com permissão faltando no celular` : "", p.zerados ? `${p.zerados} com saldo zerado` : "", ac.congeladas ? `${ac.congeladas} conta(s) congelada(s)` : ""].filter(Boolean);
  (at.length ? at : ["Tudo tranquilo: nenhum sinal fora do normal nas últimas 24 horas."]).forEach((a, i) => texto(y2, "• " + a, M, Z + 8 + i * 38, { tam: 21, max: PW - 2 * M }));
  Z += Math.max(1, at.length) * 38 + 50;
  Z = secao(y2, "Pagamentos e retiradas de hoje", Z);
  const cols = [[M, "HORA"], [M + 110, "PESSOA"], [M + 430, "MOTIVO"], [PW - M - 180, "POR"], [PW - M, "VALOR"]];
  cols.forEach(([X, t], i) => texto(y2, t, X, Z, { peso: 800, tam: 16, cor: CINZA, al: i === 4 ? "right" : "left" })); Z += 14; y2.fillStyle = LINHA; y2.fillRect(M, Z, PW - 2 * M, 2); Z += 34;
  const cabe = Math.floor((PH - 140 - Z) / 36);
  pagos.slice(0, cabe).forEach((t, i) => { if (i % 2) { y2.fillStyle = "#F7F9FC"; y2.fillRect(M - 10, Z - 24, PW - 2 * M + 20, 36); }
    texto(y2, new Date(t.criado_em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }), M, Z, { tam: 18, cor: CINZA }); texto(y2, t.nome, M + 110, Z, { peso: 700, tam: 18, max: 300 });
    texto(y2, t.descricao || "—", M + 430, Z, { tam: 18, max: PW - 2 * M - 640 }); texto(y2, nome1(t.gerente), PW - M - 180, Z, { tam: 18, cor: CINZA, max: 120 });
    texto(y2, (t.valor > 0 ? "+" : "−") + " α$ " + fmt(Math.abs(t.valor)), PW - M, Z, { peso: 800, tam: 18, cor: t.valor > 0 ? "#2E9E5B" : "#C0392B", al: "right" }); Z += 36; });
  if (!pagos.length) texto(y2, "Nenhum pagamento do gerente hoje.", M, Z, { tam: 20, cor: CINZA });
  else if (pagos.length > cabe) texto(y2, `… e mais ${pagos.length - cabe} lançamento(s). A lista completa está em Exportar planilha.`, M, Z + 6, { tam: 17, cor: CINZA });
  return [c1, c2];
}
async function relatorioPDF(){
  abrirModal(`<h3>📄 Relatório do dia</h3><div class="vazio">Montando o PDF…</div>`);
  try {
    await carregarJsPDF(); const pags = await montarPaginas();
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", compress: true });
    pags.forEach((c, i) => { if (i) doc.addPage(); doc.addImage(c.toDataURL("image/jpeg", .9), "JPEG", 0, 0, 210, 297); });
    const d = new Date(), nome = `AgaBank-relatorio-${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}.pdf`;
    const b64 = doc.output("datauristring").split(",")[1];
    abrirModal(`<h3>📄 Relatório do dia</h3><p>${pags.length} páginas em PDF, prontas para mandar no grupo da liderança ou imprimir.</p>
      <div style="display:grid;gap:10px;max-height:46vh;overflow:auto;margin:10px 0">${pags.map(c => `<img src="${c.toDataURL("image/jpeg", .7)}" style="width:100%;border-radius:10px;box-shadow:0 0 0 1px #22385E">`).join("")}</div>
      <button class="btn amarelo" id="rp-env">📤 Compartilhar o PDF</button><button class="btn claro" id="rp-txt">Copiar o resumo em texto</button><button class="btn claro" onclick="fecharModal()">Fechar</button>`);
    $("#rp-env").onclick = async () => {
      const C = window.Capacitor;
      if (C && C.isNativePlatform && C.isNativePlatform() && C.Plugins.Filesystem) {
        try { const r = await C.Plugins.Filesystem.writeFile({ path: nome, data: b64, directory: "CACHE" }); await C.Plugins.Share.share({ title: "Relatório do dia · AgaBank", files: [r.uri] }); } catch (e) { toast("Não consegui compartilhar: " + e.message); }
        return; }
      const blob = doc.output("blob"); try { const f = new File([blob], nome, { type: "application/pdf" }); if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], title: "Relatório do dia" }); } catch (e) {}
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    };
    $("#rp-txt").onclick = () => window.gResumoTexto && gResumoTexto();
  } catch (e) { abrirModal(`<h3>Relatório do dia</h3><p>Não consegui montar o PDF: ${esc(e.message || String(e))}</p><button class="btn claro" onclick="fecharModal()">Fechar</button>`); }
}
window.gRelatorioPDF = relatorioPDF;
})();
