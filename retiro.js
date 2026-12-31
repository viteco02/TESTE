/* =====================================================================
   AgaBank — módulo do RETIRO
   Agenda + check-in, meditação, desafios, oração, diário, placar,
   quiz, enquetes, medalhas e catálogo do leilão (cliente e gerente)
   ===================================================================== */
{
const SVG = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = {
  agenda: SVG('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
  qr: SVG('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M14 21h7v-4"/>'),
  livro: SVG('<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M19 19v3H6a2 2 0 0 1 0-4h13"/><path d="M8.5 7.5h6.5M8.5 11h4.5"/>'),
  alvo: SVG('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
  maos: '<svg viewBox="0 0 256 256" fill="currentColor" stroke="none"><path d="M235.32,180l-36.24-36.25L162.62,28.7A20,20,0,0,0,128,26.66,20,20,0,0,0,93.38,28.7L56.92,143.79,20.68,180a16,16,0,0,0,0,22.62l32.69,32.69a16,16,0,0,0,22.63,0L124.28,187a40.68,40.68,0,0,0,3.72-4.29,40.68,40.68,0,0,0,3.72,4.29L180,235.32a16,16,0,0,0,22.63,0l32.69-32.69A16,16,0,0,0,235.32,180ZM64.68,224,32,191.32l12.69-12.69,32.69,32.69ZM120,158.75a23.85,23.85,0,0,1-7,17L88.68,200,56,167.32l13.65-13.66a8,8,0,0,0,2-3.34l37-116.68a8.13,8.13,0,0,1,.18-.53A4,4,0,0,1,120,34.75Zm23,17a23.85,23.85,0,0,1-7-17v-124a4,4,0,0,1,7.15-1.83,8.13,8.13,0,0,1,.18.53l37,116.68a8,8,0,0,0,2,3.34L200,167.32,167.32,200ZM191.32,224,158.63,191.32l12.69-12.69L204,211.32Z"/></svg>',
  pena: SVG('<path d="M20 4c-8 0-14 6-14 14v2h2c8 0 12-6 12-16z"/><path d="M4 20L14 10"/>'),
  trofeu: SVG('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
  quiz: SVG('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.01"/>'),
  enquete: SVG('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  martelo: SVG('<path d="M14.5 3.5l6 6M12 6l6 6M13.2 4.8l-6.4 6.4M17.2 8.8l-6.4 6.4M9.5 13.5L3 20"/><path d="M14 21h7"/>'),
  foto: SVG('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/>'),
  telao: SVG('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  medalha: SVG('<circle cx="12" cy="14" r="6"/><path d="M8.5 9L6 2h4l2 5M15.5 9L18 2h-4l-2 5"/><path d="M12 11.5l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/>'),
  coroa: SVG('<path d="M3 18h18M4 18L3 7l5 4 4-7 4 7 5-4-1 11"/>')
};
Object.assign(ICONES_NOTIF, { agenda: IC.agenda, desafio: IC.alvo, oracao: IC.maos, conquista: IC.medalha, quiz: IC.quiz, enquete: IC.enquete,
  ranking: IC.coroa, meta: IC.trofeu, retrospectiva: IC.medalha, suspeita: SVG('<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.01"/>') });
const MEDALHA_IC = { pontual: IC.agenda, generoso: SVG('<path d="M4.5 10.5V9a3 3 0 0 1 3-3H19"/><path d="M15.5 2.5L19.5 6l-4 3.5"/><path d="M19.5 13.5V15a3 3 0 0 1-3 3H5"/><path d="M8.5 14.5L4.5 18l4 3.5"/>'),
  guerreiro: IC.maos, sabio: IC.quiz, desafiante: IC.alvo, voz: SVG('<path d="M3.5 9.5v5h3.5l9 4.5V5L7 9.5z"/><path d="M19.5 9.5a4 4 0 0 1 0 5M7.5 14.5l1.5 5h2.5l-1-3.7"/>') };
ICONES_NOTIF.concurso = IC.medalha; ICONES_NOTIF.jogo = IC.trofeu; ICONES_NOTIF.amigo = ICONES_NOTIF.amigo || IC.maos;
const TIPOS = { palestra: "Palestra", culto: "Culto", refeicao: "Refeição", atividade: "Atividade", livre: "Livre" };
const hm = d => new Date(d).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const diaChave = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`; };
const diaNome = k => { const [y,m,d] = k.split("-").map(Number); const x = new Date(y, m-1, d);
  const hoje = diaChave(Date.now()); if (k === hoje) return "Hoje";
  return x.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }).replace(".", ""); };
const erroModal = e => abrirModal(`<h3>Ops!</h3><p>${esc(e.message || e)}</p><button class="btn claro" onclick="fecharModal()">Fechar</button>`);
/* ---------- menus em cartões: cada item com ícone e "para que serve" ---------- */
const MENUS = {
  agenda: { titulo: "Retiro", sub: "Tudo do retiro num lugar só.", cont: "ag-c", itens: [
    ["programacao", "📅", "Cronograma", "O que acontece hoje e a que horas"], ["cardapio", "🍽️", "Cardápio", "As refeições de cada dia"],
    ["radio", "📻", "Rádio", "Peça uma música ou mande um recado"], ["concurso", "📸", "Reconeclicado", "Concurso de fotos do retiro"],
    ["scrap", "📒", "Scrapbook", "Sua foto numa moldura especial"], ["memorias", "🎞️", "Memórias", "Fotos e vídeos da galera"],
    ["leilao", "🔨", "Leilão", "Veja os itens e dê lances com Agapix"],
    ["avaliacao", icone("chat-teardrop-text"), "Que bom, Que pena, Que tal", "Avalie o retiro e ganhe Agapix"]] },
  fe: { titulo: "Espiritual", sub: "Seu tempo com Deus durante o retiro.", cont: "fe-c", itens: [
    ["meditacao", "📖", "Meditação do dia", "A leitura e a reflexão de hoje"], ["oracao", "🙏", "Pedidos de oração", "Peça oração e ore pelos outros"],
    ["amigo", "💛", "Amigo de oração", "A pessoa que você cuida em oração"], ["diario", "📓", "Meu diário", "Suas anotações (só você vê)"]] },
  jogos: { titulo: "Gincana", sub: "Desafios, pontos e a disputa entre as equipes.", cont: "jg-c", itens: [
    ["desafios", "🎯", "Desafios", "Missões que valem Agapix"], ["gincana", "🏁", "Provas da gincana", "As provas e quem está na frente"],
    ["placar", "🏆", "Placar das equipes", "Quanto cada equipe já juntou"], ["ranking", "📊", "Ranking", "Quem mais pontuou no retiro"],
    ["quiz", "❓", "Quiz", "Responda e ganhe pontos"], ["sugestoes", icone("lightbulb"), "Caixa de sugestões", "Ideias para fazer ainda neste retiro"], ["medalhas", "🎖️", "Minhas medalhas", "Conquistas que você já ganhou"]] },
};
/** Mostra o menu de cartões (atual = null) ou o cabeçalho "‹ voltar" da seção aberta. Devolve true se a seção deve carregar. */
function menu(raiz, chave, atual, escolher, voltar, filtro, topo = ""){
  const M = MENUS[chave], itens = filtro ? M.itens.filter(filtro) : M.itens;
  if (!atual) {
    if (!raiz.querySelector(".hub")) {
      raiz.innerHTML = topo + `<div class="hub"><div class="hub-tit"><b>${M.titulo}</b><small>${M.sub} Toque para abrir.</small></div>
        <div class="hub-grid">${itens.map(([k, ic, n, d]) => `<button class="hub-i" data-k="${k}"><span class="hub-ic">${ic}</span><b>${n}</b><small>${d}</small></button>`).join("")}</div></div>`;
      raiz.querySelectorAll(".hub-i").forEach(b => b.onclick = () => escolher(b.dataset.k));
      const t = raiz.querySelector("#jg-retro"); if (t) t.onclick = () => abrirRetrospectiva();
    }
    return false;
  }
  const cab = raiz.querySelector(`#hub-cab-${chave}`);
  if (!cab || cab.dataset.k !== atual) {
    const it = M.itens.find(x => x[0] === atual) || ["", "", M.titulo];
    raiz.innerHTML = `<div class="hub-cab" id="hub-cab-${chave}" data-k="${atual}"><button class="hub-volta" type="button" aria-label="Voltar">‹</button><span class="hub-ic">${it[1]}</span><div><small>${M.titulo}</small><b>${it[2]}</b></div></div><div id="${M.cont}"></div>`;
    raiz.querySelector(".hub-volta").onclick = voltar;
  }
  return true;
}
const seg = (id, itens, ativo) => `<div class="seg" id="${id}">${itens.map(([k,t]) => `<button type="button" data-k="${k}" class="${k===ativo?"on":""}">${t}</button>`).join("")}</div>`;
const ligarSeg = (id, fn) => { $$(`#${id} button`).forEach(b => b.onclick = () => { $$(`#${id} button`).forEach(o => o.classList.toggle("on", o === b)); try { b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); } catch (e) {} fn(b.dataset.k); });
  const on = $(`#${id} button.on`); if (on) try { on.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} };
window.seg = seg; window.ligarSeg = ligarSeg;
const vazio = t => `<div class="bloco" style="text-align:center;color:var(--cinza)">${t}</div>`;
const val = id => { const e = $(id); return e ? e.value : ""; };

/* ============================ CLIENTE ============================ */
let subAg = null;
window.irRetiroC = k => { subAg = k; trocarAbaC("agenda"); };
let abaC = "banco", subFe = null, subJogos = null, agendaDia = null, cacheAgenda = [];

$$("#abas-c button").forEach(b => b.addEventListener("click", () => { if (b.dataset.aba === abaC) { if (abaC === "agenda") subAg = null; if (abaC === "fe") subFe = null; if (abaC === "jogos") subJogos = null; } trocarAbaC(b.dataset.aba); }));
function trocarAbaC(a){
  abaC = a;
  $$("#abas-c button").forEach(b => b.classList.toggle("ativa", b.dataset.aba === a));
  ["banco","agenda","fe","jogos","games","estudio"].forEach(x => { const e = $("#aba-c-"+x); if (e) e.classList.toggle("hidden", x !== a); });
  window.scrollTo(0, 0); carregarAbaC();
}
window.carregarAbaC = function(silencioso){
  if (!sessao || sessao.papel !== "cliente") return;
  if (abaC === "banco") carregarCliente(true);
  else if (abaC === "agenda") carregarAgenda(silencioso);
  else if (abaC === "estudio" && !silencioso) window.estudioRadio("#aba-c-estudio");
  else if (abaC === "fe") carregarFe(silencioso);
  else if (abaC === "jogos") carregarJogos(silencioso);
  else if (abaC === "games" && !silencioso) { gamesEl = null; carregarGames($("#aba-c-games")); }
};
// atualização automática da aba aberta (o saldo já se atualiza sozinho)
setInterval(() => {
  if (document.hidden || !sessao) return;
  if (sessao.papel === "cliente" && ["agenda","jogos"].includes(abaC)) carregarAbaC(true);
  if (sessao.papel === "cliente" && abaC === "fe" && subFe === "oracao") carregarFe(true);
  if (sessao.papel === "gerente" && telaoAberto) desenharTelao();
}, 12000);
window.MEDALHA_IC = MEDALHA_IC; window.IC_MEDALHA = IC.medalha;
const _iniciar = iniciar;
iniciar = function(){ abaC = "banco"; _iniciar(); if (sessao && sessao.papel === "cliente") trocarAbaC("banco"); };

/* ---------- Medalhas ---------- */
async function carregarConquistas(alvo = "#jg-c"){
  try {
    const r = await rpc("minhas_conquistas", { p_token: sessao.token });
    const ganhas = r.medalhas.filter(m => m.ganhou).length;
    if (!$(alvo)) return;
    $(alvo).innerHTML = `<h2>Medalhas <span class="etq am">${ganhas}/${r.medalhas.length}</span></h2>
      ${r.mais_generoso_nome ? `<div class="bloco" style="display:flex;gap:12px;align-items:center;margin:0 0 10px;padding:12px 14px">
        <div style="width:38px;height:38px;border-radius:50%;background:var(--mostarda);color:var(--cafe);display:grid;place-items:center;flex:none">${IC.coroa}</div>
        <div><b style="font-size:14px">${r.mais_generoso ? "Você é o mais generoso do retiro!" : "Mais generoso do retiro"}</b>
        <div style="font-size:13px;color:var(--marrom)">${r.mais_generoso ? "Ninguém transferiu mais α$ para os outros." : esc(r.mais_generoso_nome)}</div></div></div>` : ""}
      <div class="medalhas">${r.medalhas.map(m => `<div class="medalha ${m.ganhou?"ok":""}">
        <div class="m">${MEDALHA_IC[m.codigo] || IC.medalha}</div><b>${esc(m.titulo)}</b>
        <small>${m.ganhou ? "Conquistada!" : esc(m.descricao)}</small>
        ${m.ganhou ? `<button class="mini cl cmp-bt" data-md="${m.codigo}" aria-label="Compartilhar a medalha ${esc(m.titulo)}">${icone("share-network")} Compartilhar</button>` : `<div class="prog"><i style="width:${Math.round(100*m.progresso/m.meta)}%"></i></div><small>${m.progresso}/${m.meta}</small>`}
      </div>`).join("")}</div>${ganhas > 1 ? `<button class="btn amarelo" id="md-todas" style="margin-top:14px">Compartilhar todas as minhas medalhas</button>` : ""}`;
    $$(alvo + " [data-md]").forEach(b => b.onclick = () => window.compartilharMedalha(r.medalhas.find(m => m.codigo === b.dataset.md)));
    if ($("#md-todas")) $("#md-todas").onclick = () => window.compartilharMedalhas(r.medalhas.filter(m => m.ganhou));
  } catch (e) {}
}

/* ---------- Agenda + check-in ---------- */
function fimDe(a, lista){
  if (a.fim) return new Date(a.fim);
  const prox = lista.find(b => new Date(b.inicio) > new Date(a.inicio));
  const umaHora = new Date(new Date(a.inicio).getTime() + 3600e3);
  return prox && new Date(prox.inicio) < umaHora ? new Date(prox.inicio) : umaHora;
}
function situacao(lista){
  const agora = Date.now(); let atual = null, proxima = null;
  for (const a of lista) {
    const ini = new Date(a.inicio).getTime(), fim = fimDe(a, lista).getTime();
    if (ini <= agora && agora < fim) atual = atual || a;
    if (ini > agora && !proxima) proxima = a;
  }
  return { atual, proxima };
}
const checkinAberto = a => { const t = Date.now(), ini = new Date(a.inicio).getTime();
  return t >= ini - 15*60e3 && t <= (a.fim ? new Date(a.fim).getTime() : ini + 2*3600e3); };

/* ---------- Cardápio ---------- */
const REFEICOES = [["cafe", "☕", "Café da manhã"], ["almoco", "🍽️", "Almoço"], ["lanche", "🥪", "Lanche"], ["jantar", "🍲", "Jantar"], ["ceia", "🌙", "Ceia"]];
const DIAS_RETIRO = ["2027-02-05", "2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09", "2027-02-10"];
const diaCurto = s => { const [a, m, d] = s.split("-").map(Number); return ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][new Date(a, m - 1, d).getDay()] + " " + d; };
let diaCardapio = null;
async function verCardapio(el){
  let l; try { l = await rpc("cardapio", { p_token: sessao.token }); } catch (e) { el.innerHTML = vazio(esc(e.message)); return; }
  const hoje = isoLocal(Date.now()).data;
  const dias = [...new Set(DIAS_RETIRO.concat(l.map(x => x.dia)))].sort();
  if (!diaCardapio || !dias.includes(diaCardapio)) diaCardapio = dias.includes(hoje) ? hoje : dias[0];
  const doDia = l.filter(x => x.dia === diaCardapio);
  el.innerHTML = `<div class="cd-topo"><b>🍽️ Cardápio do retiro</b><small>O que vai ter em cada refeição</small></div>
    <div class="cd-dias">${dias.map(d => `<button class="chip ${d === diaCardapio ? "on" : ""}" data-d="${d}">${diaCurto(d)}</button>`).join("")}</div>
    ${doDia.length ? REFEICOES.filter(([k]) => doDia.some(x => x.refeicao === k)).map(([k, ic, nome]) => { const x = doDia.find(y => y.refeicao === k);
      return `<div class="cd-ref"><div class="cd-ic">${ic}</div><div style="flex:1"><div class="cd-cab"><b>${nome}</b>${x.hora ? `<span>${esc(x.hora)}</span>` : ""}</div>
        <ul>${x.itens.split(/\n|;/).map(i => i.trim()).filter(Boolean).map(i => `<li>${esc(i)}</li>`).join("")}</ul></div></div>`; }).join("")
      : vazio(l.length ? "O cardápio deste dia ainda não foi publicado." : "O cardápio vai ser publicado pela organização em breve. 🍽️")}`;
  el.querySelectorAll(".cd-dias [data-d]").forEach(b => b.onclick = () => { diaCardapio = b.dataset.d; verCardapio(el); });
}
async function gCardapio(){
  const el = $("#r-c"); const l = await rpc("cardapio", { p_token: sessao.token });
  if (!diaCardapio) diaCardapio = DIAS_RETIRO[0];
  el.innerHTML = `<p style="font-size:13px;margin:0 2px 8px">Escreva um item por linha. Refeição em branco não aparece para os acampantes.</p>
    <div class="cd-dias">${DIAS_RETIRO.map(d => `<button class="chip ${d === diaCardapio ? "on" : ""}" data-d="${d}">${diaCurto(d)}</button>`).join("")}</div>
    ${REFEICOES.map(([k, ic, nome]) => { const x = l.find(y => y.dia === diaCardapio && y.refeicao === k) || {};
      return `<div class="bloco"><div class="linha2" style="align-items:center"><h4 style="margin:0">${ic} ${nome}</h4><input data-h="${k}" placeholder="horário (ex.: 7h30)" value="${esc(x.hora || "")}" style="margin:0"></div>
        <textarea data-i="${k}" placeholder="ex.:\nPão integral\nFrutas\nSuco de acerola">${esc(x.itens || "")}</textarea></div>`; }).join("")}
    <button class="btn amarelo" id="cd-salvar">Salvar ${diaCurto(diaCardapio)}</button>`;
  el.querySelectorAll(".cd-dias [data-d]").forEach(b => b.onclick = () => { diaCardapio = b.dataset.d; gCardapio(); });
  $("#cd-salvar").onclick = async () => { try { for (const [k] of REFEICOES) await rpc("ger_salvar_cardapio", { p_token: sessao.token, p_dia: diaCardapio, p_refeicao: k,
      p_hora: el.querySelector(`[data-h="${k}"]`).value, p_itens: el.querySelector(`[data-i="${k}"]`).value }); toast("Cardápio salvo ✔"); } catch (e) { toast(e.message); } };
}
async function carregarAgenda(silencioso){
  const raiz = $("#aba-c-agenda");
  const novo = !$(`#hub-cab-agenda[data-k="${subAg}"]`);
  if (!menu(raiz, "agenda", subAg, k => { subAg = k; carregarAgenda(); window.scrollTo(0, 0); }, () => { subAg = null; carregarAgenda(); })) { if (window.avNoMenu) avNoMenu(); return; }
  if (silencioso && novo) silencioso = false;
  if (subAg === "radio") { if (!silencioso) window.radioCliente("#ag-c"); return; }
  if (subAg === "scrap") { if (!silencioso) window.scrapbook("#ag-c"); return; }
  if (subAg === "memorias") { if (!silencioso) window.memorias("#ag-c", false); return; }
  if (subAg === "concurso") { if (!silencioso) window.reconeclicado("#ag-c"); return; }
  if (subAg === "avaliacao") { window.avaliacaoAba(silencioso); return; }
  if (subAg === "cardapio") { if (!silencioso) verCardapio($("#ag-c")); return; }
  if (subAg === "leilao") { if (!silencioso) carregarLeilao($("#ag-c")); return; }
  try { cacheAgenda = await rpc("programacao", { p_token: sessao.token }); desenharAgenda(); }
  catch (e) { if (!cacheAgenda.length) $("#ag-c").innerHTML = vazio(esc(e.message)); }
}
function desenharAgenda(){
  const lista = cacheAgenda, el = $("#ag-c");
  if (!lista.length) { el.innerHTML = `<h2 style="margin-top:6px">Programação</h2>` + vazio("A programação do retiro ainda não foi publicada."); return; }
  const dias = [...new Set(lista.map(a => diaChave(a.inicio)))];
  const hoje = diaChave(Date.now());
  if (!agendaDia || !dias.includes(agendaDia)) agendaDia = dias.includes(hoje) ? hoje : (dias.find(d => d > hoje) || dias[dias.length-1]);
  const { atual, proxima } = situacao(lista);
  const destaque = (a, rot) => a ? `<div class="bloco" style="background:${rot==="Agora"?"var(--cafe)":"var(--creme)"};color:${rot==="Agora"?"#fff":"inherit"}">
      <span class="etq ${rot==="Agora"?"am":"ca"}">${rot}</span>
      <h4 style="margin-top:8px;font-size:20px">${esc(a.titulo)}</h4>
      <p style="color:inherit;opacity:.85">${hm(a.inicio)}${a.local ? " · " + esc(a.local) : ""}</p>
      ${!a.fiz_checkin && checkinAberto(a) && a.checkin_valor > 0 ? `<button class="btn amarelo" style="margin-top:12px" data-scan>Fazer check-in · ganhe ${agTxt(a.checkin_valor)}</button>` : ""}
      ${a.fiz_checkin ? `<p style="color:inherit;font-weight:800;margin-top:10px">✓ Check-in feito</p>` : ""}</div>` : "";
  const doDia = lista.filter(a => diaChave(a.inicio) === agendaDia);
  el.innerHTML = `${destaque(atual, "Agora")}${destaque(proxima, "A seguir")}
    <button class="btn" style="display:flex;align-items:center;justify-content:center;gap:8px" data-scan><span style="width:20px;height:20px;display:inline-flex">${IC.qr}</span>Escanear QR de check-in</button>
    <h2>Programação</h2>
    <div class="valores" id="ag-dias">${dias.map(d => `<button type="button" class="chip ${d===agendaDia?"on":""}" data-d="${d}">${diaNome(d)}</button>`).join("")}</div>
    <div class="lista" style="margin-top:12px">${doDia.map(a => {
      const fim = fimDe(a, lista).getTime(), passou = fim < Date.now(), agora = atual && atual.id === a.id;
      return `<div class="ativ ${agora?"agora":""} ${passou&&!agora?"passou":""}">
        <div class="hora">${hm(a.inicio)}<small>${a.fim ? "até " + hm(a.fim) : ""}</small></div>
        <div style="flex:1;min-width:0"><div style="font-weight:800">${esc(a.titulo)}</div>
          <div class="sub">${TIPOS[a.tipo]||""}${a.local ? " · " + esc(a.local) : ""}</div>
          ${a.descricao ? `<div class="sub">${esc(a.descricao)}</div>` : ""}
          <div class="acao">${a.fiz_checkin ? `<span class="etq ve">✓ presença</span>` :
            a.checkin_valor > 0 ? (checkinAberto(a) ? `<button class="mini" data-scan>Check-in · ${agTxt(a.checkin_valor)}</button>` : passou ? "" : `<span class="etq">check-in vale ${agTxt(a.checkin_valor)}</span>`) : ""}</div>
        </div></div>`; }).join("")}</div>`;
  $$("#ag-dias .chip").forEach(c => c.onclick = () => { agendaDia = c.dataset.d; desenharAgenda(); });
  $$("#ag-c [data-scan]").forEach(b => b.onclick = () => abrirScanner("Check-in", "Aponte a câmera para o QR Code da atividade."));
}
window.fazerCheckin = async function(codigo){
  try {
    const r = await rpc("checkin", { p_token: sessao.token, p_codigo: codigo });
    abrirModal(`<div style="text-align:center;padding:10px 0">
      <div style="width:84px;height:84px;border-radius:50%;margin:0 auto 12px;display:grid;place-items:center;background:${r.pontual?"var(--mostarda)":"#EADCC6"};color:var(--cafe);font-size:42px;font-weight:900">✓</div>
      <h3>Check-in feito!</h3><p>${esc(r.titulo)}</p>
      <p style="font-size:22px;font-weight:900;color:var(--cafe);margin-top:12px">${r.pontual ? (r.valor ? "+ " + ag(r.valor) : "Presença registrada") : "Presença registrada"}</p>
      ${r.pontual ? "" : `<p style="font-size:13.5px">Chegou depois do horário, por isso não valeu α$ desta vez.</p>`}</div>
      <button class="btn amarelo" onclick="fecharModal()">Amém!</button>`);
    if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    carregarCliente(); carregarNotificacoes(); if (abaC === "agenda") carregarAgenda();
  } catch (e) { erroModal(e); }
};

/* ---------- Espiritual ---------- */
function carregarFe(silencioso){
  const el = $("#aba-c-fe");
  if (subFe === "desafios") subFe = null;
  const novo = !$(`#hub-cab-fe[data-k="${subFe}"]`);
  if (!menu(el, "fe", subFe, k => { subFe = k; carregarFe(); window.scrollTo(0, 0); }, () => { subFe = null; carregarFe(); })) return;
  ({ meditacao: feMeditacao, oracao: feOracao, diario: feDiario, amigo: () => window.amigoOracao("#fe-c") })[subFe]();
}
async function feMeditacao(alvo){
  const C = typeof alvo === "string" ? $(alvo) : (alvo || $("#fe-c"));
  if (!C) return;
  let d; try { d = await rpc("devocionais", { p_token: sessao.token }); } catch (e) { C.innerHTML = vazio(esc(e.message)); return; }
  const prep = d.itens.filter(m => m.serie === "preparo"), ret = d.itens.filter(m => m.serie === "retiro");
  const hojeRet = ret.find(m => m.dia === d.hoje && m.aberta);
  const destaque = hojeRet || prep.find(m => !m.lida) || ret.filter(m => m.aberta).pop() || prep[prep.length - 1];
  const lidasP = prep.filter(m => m.lida).length;
  const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const dataTxt = s => { const [a, m, dd] = s.split("-").map(Number); const dt = new Date(a, m - 1, dd); return `${String(dd).padStart(2, "0")}/${String(m).padStart(2, "0")} · ${DIAS[dt.getDay()]}`; };
  const item = (m, n) => m.aberta
    ? `<button class="md-item ${m.lida ? "lida" : ""}" data-md="${m.id}"><span class="md-n">${m.lida ? "✓" : n}</span><span class="md-tx"><b>${esc(m.titulo)}</b><small>${esc(m.referencia || "")}${m.serie === "retiro" ? " · " + dataTxt(m.dia) : ""}</small></span><span class="md-seta">›</span></button>`
    : `<div class="md-item trancada"><span class="md-n">🔒</span><span class="md-tx"><b>Dia ${n} do retiro</b><small>abre ${dataTxt(m.dia)} às ${m.liberar_em}</small></span></div>`;
  C.innerHTML = (destaque ? `<div class="md-hero">
      <span class="etq am">${hojeRet ? "Meditação de hoje" : destaque.lida ? "Releia" : destaque.serie === "preparo" ? "Preparação · " + destaque.ordem + " de " + prep.length : "Meditação"}</span>
      <h3>${esc(destaque.titulo)}</h3><p class="md-ref">${esc(destaque.referencia || "")}</p>
      ${destaque.texto_biblico ? `<p class="md-vers">“${esc(destaque.texto_biblico)}”</p>` : ""}
      <button class="btn amarelo" data-md="${destaque.id}">Ler meditação</button></div>` : "")
    + `<div id="fe-videos"></div>`
    + `<h2>Semana de preparação <small class="md-prog">${lidasP}/${prep.length}</small></h2><div class="md-barra"><i style="width:${prep.length ? Math.round(100 * lidasP / prep.length) : 0}%"></i></div>
       <div class="md-lista">${prep.map((m, i) => item(m, i + 1)).join("")}</div>
       <h2>No retiro · 5 a 10 de fevereiro</h2><div class="md-lista">${ret.map((m, i) => item(m, i + 1)).join("")}</div>`;
  window.videosMeditacao && videosMeditacao(C.querySelector("#fe-videos"));
  C.querySelectorAll("[data-md]").forEach(b => b.onclick = () => lerMeditacao(d.itens.find(m => String(m.id) === b.dataset.md), () => feMeditacao(C)));
}
function lerMeditacao(m, depois){
  abrirModal(`<div class="md-ler"><span class="etq am">${m.serie === "preparo" ? "Preparação · " + m.ordem : "Retiro · dia " + m.ordem}</span>
    <h3>${esc(m.titulo)}</h3><p class="md-ref">${esc(m.referencia || "")}</p>
    ${m.texto_biblico ? `<blockquote>“${esc(m.texto_biblico)}”<small>${esc(m.referencia || "")} · ARC</small></blockquote>` : ""}
    ${(m.reflexao || "").split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join("")}
    ${m.pergunta ? `<div class="md-box"><b>Para pensar</b><p>${esc(m.pergunta)}</p></div>` : ""}
    ${m.oracao ? `<div class="md-box ora"><b>🙏 Oração</b><p>${esc(m.oracao)}</p></div>` : ""}</div>
    ${m.lida ? `<p style="text-align:center;color:var(--cinza);font-size:13px">Você já meditou nesta ✓</p>` : `<button class="btn amarelo" id="md-ok">Meditei ✓</button>`}
    <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
  if ($("#md-ok")) $("#md-ok").onclick = async () => { try { await rpc("devocional_lida", { p_token: sessao.token, p_id: m.id }); fecharModal(); toast("Que Deus fale com você hoje 🙏"); depois && depois(); } catch (e) { toast(e.message); } };
}
const STATUS = { pendente: ["etq am", "Aguardando aprovação"], aprovado: ["etq ve", "✓ Cumprido"], recusado: ["etq ca", "Não aprovado · tente de novo"] };
async function feDesafios(){
  try {
    const l = await rpc("desafios", { p_token: sessao.token });
    const feitos = l.filter(d => d.status === "aprovado").length;
    const livres = l.filter(d => !d.status || d.status === "recusado");
    $("#dz-c").innerHTML = (livres.length ? `<button class="btn amarelo" id="dz-sortear" style="display:flex;align-items:center;justify-content:center;gap:10px">
        <span class="dado">🎲</span>Sortear um desafio surpresa</button>` : "")
      + (l.length ? `<p style="color:var(--marrom);margin:14px 2px 0">Cumpra os desafios e ganhe α$. Você completou <b>${feitos} de ${l.length}</b>.</p>` : "") + (l.length ? l.map(d => `
      <div class="bloco"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <h4>${esc(d.titulo)}</h4><span class="etq am">${agTxt(d.valor)}</span></div>
        ${d.descricao ? `<p>${esc(d.descricao)}</p>` : ""}
        <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:8px">
          ${d.status ? `<span class="${STATUS[d.status][0]}">${STATUS[d.status][1]}</span>` : `<span style="font-size:12.5px;color:var(--cinza)">${d.precisa_aprovacao ? "O gerente confirma antes de pagar" : "Vale na hora"}</span>`}
          ${!d.status || d.status === "recusado" ? `<button class="mini" data-d="${d.id}">Cumpri!</button>` : ""}</div></div>`).join("")
      : vazio("Os desafios aparecem aqui em breve."));
    const sortear = () => {
      const d = livres[Math.floor(Math.random() * livres.length)];
      abrirModal(`<div style="text-align:center"><div class="dado grande">🎲</div><h3>Sorteando…</h3></div>`);
      setTimeout(() => {
        abrirModal(`<div style="text-align:center"><span class="etq am" style="font-size:13px">DESAFIO SURPRESA · ${agTxt(d.valor)}</span>
          <h3 style="font-size:22px;margin-top:14px">${esc(d.titulo)}</h3>${d.descricao ? `<p style="font-size:15.5px">${esc(d.descricao)}</p>` : ""}
          <p style="font-size:12.5px;color:var(--cinza)">${d.precisa_aprovacao ? "Depois de cumprir, marque aqui e o gerente confirma." : "Vale na hora que você marcar."}</p></div>
          <button class="btn amarelo" id="dz-ja">Já cumpri!</button>${livres.length > 1 ? '<button class="btn claro" id="dz-outro">Sortear outro</button>' : ""}
          <button class="btn claro" onclick="fecharModal()">Aceito o desafio!</button>`);
        $("#dz-ja").onclick = () => cumprir(d);
        if ($("#dz-outro")) $("#dz-outro").onclick = sortear;
      }, 900);
    };
    if ($("#dz-sortear")) $("#dz-sortear").onclick = sortear;
    const cumprir = d => {
      let fotoDz = null;
      abrirModal(`<h3>${esc(d.titulo)}</h3><p>Conte rapidinho como foi (opcional).</p>
        <textarea id="dz-com" maxlength="300" placeholder="ex.: orei pela Ana da Equipe Raiz"></textarea>
        ${d.precisa_aprovacao ? `<label class="foto-anexo" id="dz-foto-lbl" style="margin-top:12px"><input type="file" accept="image/*" id="dz-foto" class="hidden"><span id="dz-foto-txt">📷 Enviar foto de comprovação</span></label>
          <p style="font-size:12.5px;margin-top:6px">A foto ajuda o gerente a aprovar mais rápido.</p>` : ""}
        <div id="t-erro" class="erro hidden"></div>
        <button class="btn amarelo" id="dz-ok">Marcar como cumprido</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
      if ($("#dz-foto")) $("#dz-foto").onchange = async e => { const f = e.target.files[0]; if (!f) return;
        try { fotoDz = await reduzirFoto(f); const l = $("#dz-foto-lbl"); l.style.backgroundImage = `url('${fotoDz}')`; l.classList.add("com-foto"); $("#dz-foto-txt").textContent = "Foto anexada · toque para trocar"; }
        catch (x) { toast("Não consegui abrir essa foto."); } };
      $("#dz-ok").onclick = async () => {
        const b = $("#dz-ok"); b.disabled = true; b.textContent = "Enviando…";
        try { const r = await rpc("cumprir_desafio", { p_token: sessao.token, p_desafio: d.id, p_comentario: val("#dz-com"), p_foto: fotoDz });
          fecharModal(); toast(r.status === "aprovado" ? `Desafio cumprido! +${agTxt(r.valor)}` : "Enviado! O gerente vai confirmar.");
          feDesafios(); carregarCliente(); carregarNotificacoes(); }
        catch (e) { mostrarErro(e.message); b.disabled = false; b.textContent = "Marcar como cumprido"; }
      };
    };
    $$("#dz-c [data-d]").forEach(b => b.onclick = () => cumprir(l.find(x => x.id == b.dataset.d)));
  } catch (e) { $("#dz-c").innerHTML = vazio(esc(e.message)); }
}
async function feOracao(){
  try {
    const l = await rpc("mural", { p_token: sessao.token });
    $("#fe-c").innerHTML = `<button class="btn amarelo" id="or-novo">Fazer um pedido de oração</button>` +
      (l.length ? l.map(o => `<div class="bloco">
        <div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:14px">${o.anonimo ? "Anônimo" : esc(o.autor)}${o.minha ? ' <span class="etq">seu pedido</span>' : ""}</b>
        <small style="color:var(--cinza)">${quando(o.criado_em)}</small></div>
        <p style="font-size:15.5px;color:var(--cafe);white-space:pre-wrap">${esc(o.texto)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">
          <span style="font-size:13px;color:var(--marrom);font-weight:700">${o.orando} ${o.orando == 1 ? "pessoa orando" : "pessoas orando"}</span>
          <button class="co-bt ${o.eu_orando ? "on" : ""}" data-o="${o.id}" aria-pressed="${!!o.eu_orando}">${coracaoLiquido()}<span>${o.eu_orando ? "Estou orando" : "Orar também"}</span></button></div></div>`).join("")
      : vazio("Nenhum pedido ainda. Seja o primeiro a compartilhar."));
    $("#or-novo").onclick = () => {
      abrirModal(`<h3>Pedido de oração</h3>
        <textarea id="or-txt" maxlength="500" placeholder="Pelo que você quer que a gente ore?"></textarea>
        <label class="lembrar"><input type="checkbox" id="or-anon"><span class="chave"></span>Publicar como anônimo</label>
        <div id="t-erro" class="erro hidden"></div>
        <button class="btn amarelo" id="or-ok">Publicar no mural</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
      $("#or-ok").onclick = async () => {
        try { await rpc("pedir_oracao", { p_token: sessao.token, p_texto: val("#or-txt"), p_anonimo: $("#or-anon").checked });
          fecharModal(); toast("Pedido publicado 🙏"); feOracao(); } catch (e) { mostrarErro(e.message); }
      };
    };
    $$("#fe-c [data-o]").forEach(b => b.onclick = async () => {
      if (b._ind) return; b._ind = 1; b.classList.add("mexe"); const lig = b.classList.toggle("on"); b.querySelector("span").textContent = lig ? "Estou orando" : "Orar também"; if (lig && navigator.vibrate) navigator.vibrate(25);
      try { const min = new Promise(r => setTimeout(r, 1350)); await rpc("orar", { p_token: sessao.token, p_oracao: Number(b.dataset.o) }); await min; if (b.isConnected) feOracao(); } catch (e) { toast(e.message); }
    });
  } catch (e) { $("#fe-c").innerHTML = vazio(esc(e.message)); }
}
// Diário: fica SOMENTE neste celular (localStorage), ninguém mais vê
const chaveDiario = () => "agape_diario_" + (meuUsuario || sessao.nome);
const lerDiario = () => { try { return JSON.parse(localStorage.getItem(chaveDiario())) || []; } catch (e) { return []; } };
const gravarDiario = l => { try { localStorage.setItem(chaveDiario(), JSON.stringify(l)); return true; } catch (e) { return false; } };
function feDiario(){
  const l = lerDiario();
  $("#fe-c").innerHTML = `<div class="bloco" style="background:#FFF6DF;border-color:var(--mostarda)"><b style="font-size:14px">Só você vê isto.</b>
      <p>O diário fica guardado apenas neste celular. Nem o gerente nem o servidor têm acesso.</p></div>
    <label>O que Deus falou com você hoje?</label>
    <textarea id="di-txt" placeholder="Escreva aqui…"></textarea>
    <button class="btn amarelo" id="di-ok">Guardar no diário</button>
    ${l.length ? `<h2>Minhas anotações</h2>` + l.map(n => `<div class="bloco"><div style="display:flex;justify-content:space-between;gap:8px">
      <small style="color:var(--cinza);font-weight:700">${dataHora(n.data)}</small><button class="link" style="font-size:13px" data-x="${n.id}">apagar</button></div>
      <p class="diario-item" style="color:var(--cafe);font-size:15.5px">${esc(n.texto)}</p><button class="mini cl cmp-bt" data-cmp="${n.id}">${icone("share-network")} Compartilhar como imagem</button></div>`).join("") : ""}`;
  $("#di-ok").onclick = () => {
    const t = val("#di-txt").trim(); if (!t) return toast("Escreva alguma coisa primeiro.");
    l.unshift({ id: Date.now(), data: new Date().toISOString(), texto: t });
    if (!gravarDiario(l)) return toast("Não consegui guardar neste aparelho.");
    toast("Guardado no seu diário"); feDiario();
  };
  $$("#fe-c [data-cmp]").forEach(b => b.onclick = () => window.compartilharDiario(l.find(n => String(n.id) === b.dataset.cmp)));
  $$("#fe-c [data-x]").forEach(b => b.onclick = () => {
    abrirModal(`<h3>Apagar anotação?</h3><p>Ela some deste celular e não dá para recuperar.</p>
      <button class="btn" id="di-del">Apagar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $("#di-del").onclick = () => { gravarDiario(l.filter(n => n.id != b.dataset.x)); fecharModal(); feDiario(); };
  });
}

/* ---------- GAMES: vitrine de todos os jogos ---------- */
const GAMES = [
  { id: "forca", nome: "Forca", ic: "🪢", jog: "2 a 6", fmt: "1x1 ou galera", tx: "Adivinhe a palavra do retiro antes do boneco ficar completo.", ok: true, antigo: true },
  { id: "memoria", nome: "Jogo da Memória", ic: "🃏", jog: "2 a 4", fmt: "1x1 ou galera", tx: "Ache os pares dos temas JA de todos os anos. Quem acerta joga de novo!", ok: true, antigo: true },
  { id: "x1", nome: "X1", ic: "⚔️", jog: "2", fmt: "1 contra 1", tx: "Duelo de perguntas nos dois celulares. Escolham as categorias: quem responder certo primeiro pontua!", destaque: true, ok: true },
  { id: "desconectados", nome: "Os Desconectados", ic: "📵", jog: "5 a 10", fmt: "galera", tx: "Tem infiltrado no retiro! Faça as tarefas, descubra quem derruba o sinal e vote.", destaque: true, ok: true },
  { id: "cartas", nome: "Conectei!", ic: "🃏", jog: "4 a 8", fmt: "cartas, solo ou duplas", tx: "Junte os trios de gestos e refaça a conexão com Deus, com a família e com os amigos. Cuidado com a Fofoca!", destaque: true, ok: true },
  { id: "maior", nome: "Super Ágape", ic: "👑", jog: "2 a 8", fmt: "cartas, todos contra todos", tx: "32 personagens da Bíblia, 5 atributos. Escolha o melhor da sua carta e leve as cartas de todo mundo!", destaque: true, ok: true },
  { id: "infiltrado", nome: "Quem é o Infiltrado?", ic: "🕵️", jog: "4 a 10", fmt: "galera em roda", tx: "Todos sabem a palavra, menos um. Deem dicas cara a cara e votem.", ok: true },
  { id: "meiapista", nome: "Meia Pista", ic: "🧩", jog: "2", fmt: "dupla", tx: "Cada celular mostra metade da pista. Só resolve quem conversa!", ok: true },
  { id: "mimica", nome: "Mímica Bíblica", ic: "🎭", jog: "4+", fmt: "equipes", tx: "O celular mostra a palavra só pra quem vai fazer a mímica. 60 segundos!", ok: true },
  { id: "bomba", nome: "Bomba-relógio", ic: "💣", jog: "3+", fmt: "galera, 1 celular", tx: "Responda o tema e passe o celular. Não deixe a bomba explodir na sua mão!", ok: true },
  { id: "desenha", nome: "Desenha e Adivinha", ic: "🎨", jog: "3 a 8", fmt: "galera", tx: "Um desenha um personagem ou cena bíblica, a galera adivinha.", ok: true },
  { id: "stop", nome: "Stop Bíblico", ic: "✋", jog: "2 a 8", fmt: "galera", tx: "Sorteou a letra: personagem, livro, cidade… Quem gritar STOP primeiro?", ok: true },
  { id: "quemsou", nome: "Quem Sou Eu?", ic: "❓", jog: "3+", fmt: "galera", tx: "Descubra o personagem bíblico que está na sua testa pelas dicas da galera.", ok: true },
  { id: "tabuleiro", nome: "Reconectado — o tabuleiro", ic: "🎲", jog: "6 a 8", fmt: "galera", tx: "Ande pelo retiro, junte as 4 conexões e chegue primeiro à Fogueira.", ok: true },
  { id: "sinal", nome: "Sinal Perdido", ic: "📡", jog: "individual", fmt: "contra o tempo", tx: "Siga as pistas para reconectar a antena. Cada um recebe pistas diferentes!", ok: true }
];
let gameAberto = null, gamesEl = null;
function carregarGames(alvo){
  const el = alvo || gamesEl || $("#aba-c-games"); gamesEl = alvo || (gamesEl && document.body.contains(gamesEl) ? gamesEl : $("#aba-c-games"));
  if (gameAberto) {
    el.innerHTML = `<button class="link gm-voltar" id="gm-voltar">← Todos os games</button><div id="gm-c"></div>`;
    $("#gm-voltar").onclick = () => window.voltarGames();
    const g = GAMES.find(x => x.id === gameAberto);
    if (g && g.antigo) window.jogosSala("#gm-c", null, g.id); else window.abrirGame(gameAberto, $("#gm-c")); return;
  }
  const card = g => `<button class="gm-card ${g.destaque ? "dest" : ""}" data-g="${g.id}">
      <span class="gm-ic">${g.ic}</span><span class="gm-tx"><b>${esc(g.nome)}</b><small>${esc(g.tx)}</small>
      <span class="gm-tags"><i>👥 ${g.jog}</i><i>${esc(g.fmt)}</i><i class="ok">jogar</i></span></span></button>`;
  el.innerHTML = `<div class="gm-hero"><b>Games</b><small>Chame a galera, jogue junto e ganhe Agapix. Quem termina primeiro pontua mais! 🔒 Print bloqueado durante as partidas.</small></div>
    <h2>Destaques</h2>${GAMES.filter(g => g.destaque).map(card).join("")}
    <h2>Para a galera</h2>${GAMES.filter(g => !g.destaque && !["meiapista","sinal"].includes(g.id)).map(card).join("")}
    <h2>Em dupla ou contra o tempo</h2>${GAMES.filter(g => ["meiapista","sinal"].includes(g.id)).map(card).join("")}`;
  el.querySelectorAll(".gm-card").forEach(b => b.onclick = () => { gameAberto = b.dataset.g; carregarGames(el); });
}
window.voltarGames = () => { gameAberto = null; if (window.gFechar) window.gFechar(); carregarGames(); };
window.carregarGames = carregarGames;

/* ---------- Jogos: placar, quiz, enquetes ---------- */
function carregarJogos(silencioso){
  const el = $("#aba-c-jogos");
  const rankOk = minhaConta && minhaConta.ranking_publico;
  const placOk = !!(minhaConta && minhaConta.placar_liberado);   // o placar só aparece depois que o gerente libera
  if (subJogos === "ranking" && !rankOk) subJogos = "placar";
  if (["placar","gincana"].includes(subJogos) && !placOk) { subJogos = null; el.innerHTML = ""; }
  if (el.dataset.plac !== String(placOk)) { el.dataset.plac = placOk; if (!subJogos) el.innerHTML = ""; }
  if (subJogos === "jogos") subJogos = "desafios";
  const novo = !$(`#hub-cab-jogos[data-k="${subJogos}"]`);
  if (!menu(el, "jogos", subJogos, k => { subJogos = k; carregarJogos(); window.scrollTo(0, 0); }, () => { subJogos = null; carregarJogos(); }, x => x[0] === "ranking" ? rankOk : ["placar","gincana"].includes(x[0]) ? placOk : true,
    minhaConta && minhaConta.retrospectiva ? `<button class="btn amarelo" id="jg-retro" style="margin:6px 0 4px">✨ Ver minha retrospectiva do retiro</button>` : "")) return;
  if (silencioso && (!novo && ["enquetes","desafios","jogos"].includes(subJogos))) return;
  if (silencioso && !novo && !["placar","ranking","gincana"].includes(subJogos)) return; // não atrapalha quem está respondendo
  ({ desafios: () => { $("#jg-c").innerHTML = '<div id="dz-c"></div>'; feDesafios(); }, gincana: () => window.jgGincana(), jogos: () => window.jogosSala("#jg-c"), placar: jgPlacar, ranking: jgRanking, quiz: jgQuiz, sugestoes: () => window.sugestoesCliente("#jg-c"), medalhas: () => carregarConquistas("#jg-c") })[subJogos]();
}
const barrasPlacar = (eq, meu) => { const max = Math.max(1, ...eq.map(e => e.total));
  return eq.map((e, i) => `<div class="barra ${e.grupo === meu ? "eu" : ""}"><div class="n">${i+1}º</div>
    <div class="t"><div><span>${esc(e.grupo)}</span><span>${agTxt(e.total)}</span></div>
    <div class="b"><i style="width:${Math.max(3, Math.round(100*e.total/max))}%"></i></div></div></div>`).join(""); };
async function jgRanking(){
  try {
    const r = await rpc("ranking", { p_token: sessao.token });
    if (!r.liberado) { $("#jg-c").innerHTML = vazio("O ranking ainda não foi liberado pelo gerente."); return; }
    const medalha = i => i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i + 1) + "º";
    $("#jg-c").innerHTML = `<div class="bloco"><h4>Os mais ricos do retiro</h4><p>Você está em <b>${r.minha_posicao}º lugar</b>.</p></div>
      <div class="lista" style="margin-top:12px">${r.top.map((p, i) => `<div class="item ${p.eu ? "eu" : ""}" style="${p.eu ? "background:#FFF6DF" : ""}"><div style="width:34px;text-align:center;font-weight:900;font-size:${i < 3 ? 22 : 15}px">${medalha(i)}</div>
        <div class="meio"><div class="t1">${esc(p.nome)}${p.eu ? ' <span class="tag">você</span>' : ""}</div><div class="t2">${esc(p.grupo || "")}</div></div><div class="val">${agTxt(p.saldo)}</div></div>`).join("")}</div>`;
  } catch (e) { $("#jg-c").innerHTML = vazio(esc(e.message)); }
}
async function jgPlacar(){
  try {
    const r = await rpc("placar", { p_token: sessao.token }), meu = $("#c-grupo").textContent;
    const metas = r.equipes.filter(e => e.meta);
    $("#jg-c").innerHTML = `<div class="bloco"><h4>Placar das equipes</h4><p style="margin-bottom:6px">Soma dos α$ de cada equipe, ao vivo.</p>
      ${r.equipes.length ? barrasPlacar(r.equipes, meu) : "<p>Sem equipes ainda.</p>"}</div>`
      + (metas.length ? `<div class="bloco"><h4>Metas das equipes</h4>${metas.map(e => { const pc = Math.min(100, Math.round(100 * e.total / e.meta));
          return `<div class="barra ${e.grupo === meu ? "eu" : ""}"><div class="t"><div><span>${esc(e.grupo)}${e.batida_em ? " ✔" : ""}</span><span>${agTxt(e.total)} / ${agTxt(e.meta)}</span></div>
            <div class="b"><i style="width:${pc}%;${e.batida_em ? "background:var(--verde)" : ""}"></i></div>
            ${e.premio ? `<div style="font-size:12.5px;font-weight:600;color:var(--marrom);margin-top:3px">Prêmio: ${esc(e.premio)}</div>` : ""}</div></div>`; }).join("")}</div>` : "");
  } catch (e) { $("#jg-c").innerHTML = vazio(esc(e.message)); }
}
function restante(ate){ const s = Math.max(0, Math.round((new Date(ate) - Date.now())/1000)); return s >= 60 ? `${Math.floor(s/60)} min` : `${s} s`; }
async function jgQuiz(){
  try {
    const l = await rpc("quiz", { p_token: sessao.token });
    const abertas = l.filter(q => q.aberta && q.minha_escolha == null), resto = l.filter(q => !(q.aberta && q.minha_escolha == null));
    const certas = l.filter(q => q.acertou).length;
    $("#jg-c").innerHTML = (abertas.length ? `<div class="bloco" style="background:var(--cafe);color:#fff;border:0;text-align:center">
        <b style="font-size:18px">Rodada relâmpago!</b><p style="color:#E9DCCF">Responda antes do tempo acabar. Cada acerto vale α$.</p></div>` : "")
      + abertas.map(q => `<div class="bloco"><div style="display:flex;justify-content:space-between;gap:8px"><span class="etq am">${agTxt(q.valor)}</span>
          <span class="etq ca">⏱ ${restante(q.aberta_ate)}</span></div><h4 style="margin-top:10px">${esc(q.pergunta)}</h4>
          ${q.opcoes.map((o, i) => `<button class="opcao" data-q="${q.id}" data-i="${i}">${String.fromCharCode(65+i)}) ${esc(o)}</button>`).join("")}</div>`).join("")
      + (!abertas.length ? vazio("Nenhuma pergunta aberta agora. Fique de olho: o gerente libera rodadas relâmpago nos intervalos!") : "")
      + (resto.length ? `<h2>Já respondidas · ${certas} acerto${certas===1?"":"s"}</h2>` + resto.map(q => `<div class="bloco"><h4 style="font-size:15px">${esc(q.pergunta)}</h4>
          ${q.opcoes.map((o, i) => `<div class="opcao ${i===q.correta?"certa":""} ${i===q.minha_escolha&&i!==q.correta?"errada":""}" style="cursor:default">${String.fromCharCode(65+i)}) ${esc(o)}${i===q.minha_escolha?" · sua resposta":""}</div>`).join("")}
          <p style="font-weight:800">${q.minha_escolha == null ? "Não respondeu a tempo" : q.acertou ? `Acertou! +${agTxt(q.valor)}` : "Não foi dessa vez"}</p></div>`).join("") : "");
    $$("#jg-c [data-q]").forEach(b => b.onclick = async () => {
      $$(`#jg-c [data-q="${b.dataset.q}"]`).forEach(x => x.disabled = true);
      try { const r = await rpc("responder_quiz", { p_token: sessao.token, p_pergunta: Number(b.dataset.q), p_escolha: Number(b.dataset.i) });
        b.classList.add(r.acertou ? "certa" : "errada");
        if (!r.acertou) $(`#jg-c [data-q="${b.dataset.q}"][data-i="${r.correta}"]`).classList.add("certa");
        toast(r.acertou ? `Acertou! +${agTxt(r.valor)}` : "Errou… a certa está em verde");
        setTimeout(() => { jgQuiz(); carregarCliente(); }, 1600);
      } catch (e) { toast(e.message); jgQuiz(); }
    });
  } catch (e) { $("#jg-c").innerHTML = vazio(esc(e.message)); }
}
async function jgEnquetes(){
  try {
    const l = await rpc("enquetes", { p_token: sessao.token });
    const abertas = l.filter(e => e.aberta && e.minha_resposta == null), feitas = l.filter(e => e.minha_resposta != null);
    $("#jg-c").innerHTML = (abertas.length ? abertas.map(e => `<div class="bloco" data-e="${e.id}">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><h4>${esc(e.pergunta)}</h4><span class="etq am">ganhe ${agTxt(e.valor)}</span></div>
        ${e.tipo === "estrelas" ? `<div class="estrelas">${[1,2,3,4,5].map(n => `<button type="button" data-n="${n}">★</button>`).join("")}</div>`
          : e.opcoes.map((o, i) => `<button type="button" class="opcao" data-n="${i}">${esc(o)}</button>`).join("")}
        <textarea placeholder="Quer comentar? (opcional)" style="min-height:70px;margin-top:10px" maxlength="400"></textarea>
        <button class="btn amarelo" data-enviar>Enviar resposta</button></div>`).join("")
      : vazio("Nenhuma enquete aberta agora. Quando tiver, ela aparece aqui valendo α$!"))
      + (feitas.length ? `<h2>Você já respondeu</h2>` + feitas.map(e => `<div class="bloco" style="padding:12px 16px"><b style="font-size:14.5px">${esc(e.pergunta)}</b>
          <p>${e.tipo === "estrelas" ? "★".repeat(e.minha_resposta) : esc(e.opcoes[e.minha_resposta])}</p></div>`).join("") : "");
    $$("#jg-c [data-e]").forEach(card => {
      let escolha = null;
      card.querySelectorAll("[data-n]").forEach(b => b.onclick = () => {
        escolha = Number(b.dataset.n);
        card.querySelectorAll("[data-n]").forEach(x => x.classList.toggle(x.classList.contains("opcao") ? "certa" : "on",
          x.classList.contains("opcao") ? x === b : Number(x.dataset.n) <= escolha));
      });
      card.querySelector("[data-enviar]").onclick = async () => {
        if (escolha === null) return toast("Escolha uma resposta.");
        try { const r = await rpc("responder_enquete", { p_token: sessao.token, p_enquete: Number(card.dataset.e), p_resposta: escolha, p_comentario: card.querySelector("textarea").value });
          toast(`Obrigado! +${agTxt(r.valor)}`); jgEnquetes(); carregarCliente(); }
        catch (e) { toast(e.message); }
      };
    });
  } catch (e) { $("#jg-c").innerHTML = vazio(esc(e.message)); }
}

/* ---------- Leilão (catálogo) ---------- */
async function carregarLeilao(alvo){
  const el = alvo || $("#ag-c");
  try {
    const l = await rpc("leilao", { p_token: sessao.token });
    el.innerHTML = `<div class="bloco" style="background:var(--cafe);color:#fff;border:0;margin-top:6px">
        <span class="etq am">Catálogo do leilão</span>
        <h4 style="margin-top:8px;font-size:20px">Junte α$ e dê seus lances no fim do retiro!</h4>
        <p style="color:#E9DCCF">Seu saldo agora: <b style="color:var(--mostarda)">${agTxt(meuSaldo)}</b></p></div>`
      + (l.length ? l.map(i => { const falta = i.lance_minimo - meuSaldo;
          return `<div class="item-leilao"><div class="foto" ${i.foto ? `style="background-image:url('${i.foto}')"` : ""}>${i.foto ? "" : IC.foto}</div>
          <div class="info"><h4 style="margin:0;font-size:18px">${esc(i.titulo)}</h4>
          ${i.descricao ? `<p style="margin:6px 0 0;color:var(--marrom);font-size:14.5px">${esc(i.descricao)}</p>` : ""}
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px">
            <span>Lance mínimo <b class="ag" style="font-size:18px"><i>α</i>$ ${fmt(i.lance_minimo)}</b></span>
            ${falta > 0 ? `<span class="etq">faltam ${agTxt(falta)}</span>` : `<span class="etq ve">dá para você!</span>`}</div></div></div>`; }).join("")
        : vazio("Os itens do leilão vão aparecer aqui. Vá juntando seus α$!"));
  } catch (e) { el.innerHTML = vazio(esc(e.message)); }
}

/* ---------- Notificação clicável: leva para o lugar certo ---------- */
window.irParaNotificacao = function(n){
  fecharModal();
  const aviso = () => abrirModal(`<div class="ic ${n.tipo}" style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center;margin-bottom:10px">${ICONES_NOTIF[n.tipo] || ICONES_NOTIF.aviso}</div>
    <h3>${esc(n.titulo)}</h3>${n.corpo ? `<p style="white-space:pre-wrap">${esc(n.corpo)}</p>` : ""}${n.criado_em ? `<p style="font-size:12.5px;color:var(--cinza)">${dataHora(n.criado_em)}</p>` : ""}
    <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
  if (sessao.papel === "gerente") {
    const aba = k => $(`#abas-g [data-aba="${k}"]`).click();
    if (n.tipo === "transferencia") return aba("extrato");
    if (n.tipo === "seguranca") return aba("clientes");
    if (n.tipo === "suspeita" || n.tipo === "meta") return aba("extrato");
    if (n.tipo === "desafio") { aba("retiro"); return abrirRetiro("desafios"); }
    if (n.tipo === "sugestao") { aba("retiro"); return abrirRetiro("sugestoes"); }
    if (n.tipo === "amigo") { aba("eu"); return abrirPraMim("amigo"); }
    if (n.tipo === "concurso") { aba("eu"); return abrirPraMim("concurso"); }
    if (n.tipo === "radio") { aba("eu"); return abrirPraMim("radio"); }
    return aviso();
  }
  const rolar = sel => setTimeout(() => { const e = $(sel); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); }, 350);
  switch (n.tipo) {
    case "credito": case "debito": case "recebido": trocarAbaC("banco"); return rolar("#c-extrato");
    case "conquista": subJogos = "medalhas"; return trocarAbaC("jogos");
    case "amigo": subFe = "amigo"; return trocarAbaC("fe");
    case "jogo": subJogos = "jogos"; return trocarAbaC("jogos");
    case "concurso": subAg = "concurso"; return trocarAbaC("agenda");
    case "radio": subAg = "radio"; return trocarAbaC("agenda");
    case "radio_novo": if (sessao.radio) return trocarAbaC("estudio"); subAg = "radio"; return trocarAbaC("agenda");
    case "agenda": return trocarAbaC("agenda");
    case "desafio": subJogos = "desafios"; return trocarAbaC("jogos");
    case "oracao": subFe = "oracao"; return trocarAbaC("fe");
    case "quiz": subJogos = "quiz"; return trocarAbaC("jogos");
    case "enquete": case "sugestao": subJogos = "sugestoes"; return trocarAbaC("jogos");
    case "placar": subJogos = "gincana"; return trocarAbaC("jogos");
    case "ranking": subJogos = !/^Sua equipe/.test(n.titulo || "") && minhaConta && minhaConta.ranking_publico ? "ranking" : "placar"; return trocarAbaC("jogos");
    case "meta": subJogos = "placar"; return trocarAbaC("jogos");
    case "retrospectiva": return abrirRetrospectiva();
    default: return aviso();
  }
};

/* ============================== GERENTE ============================== */
let subR = null, telaoAberto = null;
const CARDS_R = [
  ["programacao", IC.agenda, "Cronograma e check-in", "Horários e QR das atividades"],
  ["cardapio", SVG('<path d="M4 3v8a3 3 0 0 0 3 3v7M7 3v6M10 3v8a3 3 0 0 1-3 3"/><path d="M17 21V3c-2.5 1.5-3.5 4-3.5 7.5S15 14 17 14"/>'), "Cardápio", "Refeições de cada dia"],
  ["meditacoes", IC.livro, "Meditações", "Texto do dia"],
  ["videos", SVG('<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.5l5 2.5-5 2.5z"/>'), "Vídeos para meditar", "Pastores e convidados"],
  ["gincana", IC.trofeu, "Gincana", "Provas e pontos das equipes"],
  ["forca", SVG('<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="17.5" cy="13.8" r="1"/>'), "Forca", "Prêmio e limite por dia"],
  ["memoria", SVG('<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="17.5" cy="13.8" r="1"/>'), "Jogo da memória", "Prêmio e limite por dia"],
  ["games", SVG('<path d="M6.5 7h11a4.5 4.5 0 0 1 4.4 5.5l-1 4.4a2.6 2.6 0 0 1-4.5 1.1L14.6 16H9.4l-1.8 2a2.6 2.6 0 0 1-4.5-1.1l-1-4.4A4.5 4.5 0 0 1 6.5 7z"/><path d="M7.5 10.5v3M6 12h3"/>'), "Games", "X1, Desconectados, tabuleiro… prêmios e perguntas"],
  ["placar", IC.telao, "Placar no telão", "Com QR para ver por prova"],
  ["sorteio", SVG('<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 4"/><circle cx="12" cy="12" r="1.5"/>'), "Sorteio", "Sortear um nome da galera"],
  ["desafios", IC.alvo, "Desafios", "Criar e analisar"],
  ["quiz", IC.quiz, "Quiz bíblico", "Rodadas relâmpago"],
  ["sugestoes", SVG('<path d="M9 17.5h6M10 21h4"/><path d="M8.8 14.5a6 6 0 1 1 6.4 0c-.6.5-.7 1.2-.7 3h-5c0-1.8-.1-2.5-.7-3z"/>'), "Caixa de sugestões", "Ideias dos acampantes"],
  ["oracao", IC.maos, "Mural de oração", "Editar e excluir pedidos"],
  ["radio", SVG('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l10-5"/><circle cx="15" cy="14" r="3"/><path d="M6 12h4M6 16h4"/>'), "Rádio", "Recados e pedidos de música"],
  ["concurso", SVG('<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2.5h5L16 6"/>'), "Reconeclicado", "Concurso da foto mais criativa"],
  ["memorias", SVG('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>'), "Memórias do retiro", "Fotos e vídeos enviados"],
  ["leilao", IC.martelo, "Leilão", "Catálogo com fotos"],
  ["placarlib", IC.trofeu, "Placar das equipes", ""],
  ["ranking", IC.coroa, "Ranking dos mais ricos", ""],
  ["retro", IC.medalha, "Retrospectiva do retiro", ""],
  ["avaliacao", SVG('<path d="M4 4h16v12H9l-5 4z"/><path d="M8 8.5h8M8 12h5"/>'), "Que bom, Que pena, Que tal", "Avaliação do retiro"],
  ["amigos", IC.maos, "Amigo de oração", "Revelar e ver quem ora por quem"],
  ["quit", SVG('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M8 12.2l2.8 2.8L16.5 9.3"/>'), "Contas dos quitados", "Quem já pagou no financeiro"],
  ["lote", SVG('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M19 8v6M16 11h6"/>'), "Cadastro em lote", "Cole a lista de nomes"],
  ["cartoes", SVG('<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/>'), "Cartões para imprimir", "Usuário e PIN de cada um"],
  ["sub", SVG('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/><path d="M17 4l2 2 3-3"/>'), "Subgerente", "Criar um ajudante"],
  ["radiolog", SVG('<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>'), "Equipe da Rádio", "Login da rádio, sem Agapix"],
  ["regras", SVG('<path d="M4 6h16M4 12h10M4 18h6"/><circle cx="18" cy="15" r="3"/>'), "Regras do banco", "Limite diário e subgerente"],
  ["metas", IC.trofeu, "Metas das equipes", "Alvo e prêmio"],
  ["backup", SVG('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>'), "Backup / planilha", "Baixar tudo em CSV"]
];
const CATEGORIAS = [
  ["Programação", "Cronograma, check-in, cardápio, meditações e vídeos", ["programacao","cardapio","meditacoes","videos"]],
  ["Gincana e jogos", "Pontos, jogos, telão, sorteio, desafios, quiz e sugestões", ["gincana","games","jogos","placar","sorteio","desafios","quiz","sugestoes"]],
  ["Comunidade, rádio e leilão", "Mural, rádio, Reconeclicado, memórias e leilão", ["oracao","radio","concurso","memorias","leilao"]],
  ["Liberar para os clientes", "Placar, avaliação, ranking, retrospectiva e amigo de oração", ["placarlib","avaliacao","ranking","retro","amigos"]],
  ["Pessoas e banco", "Cadastro, cartões, subgerente, rádio, regras, metas e backup", ["quit","lote","cartoes","sub","radiolog","regras","metas","backup"]]
];
const ACOES_R = { quit: () => contasQuitados(), lote: () => abrirCadastroLote(), cartoes: () => cartoesImprimir(null), sub: () => criarSubgerente(), radiolog: () => window.equipeRadio && equipeRadio(), regras: () => abrirRegras(),
  metas: () => abrirMetas(), backup: () => baixarBackup(), ranking: () => alternarLiberacao("ranking"), placarlib: () => alternarLiberacao("placar"), retro: () => alternarLiberacao("retrospectiva") };
let catAberta = 0, cfgCache = null, avCache = null;
const SETA_VOLTAR = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
window.abrirRetiro = function(sub){
  subR = sub || null;
  const el = $("#aba-retiro");
  if (!subR) {
    const card = k => { const [, ic, t, s0] = CARDS_R.find(c => c[0] === k);
      const lig = k === "ranking" ? cfgCache && cfgCache.ranking_publico : k === "retro" ? cfgCache && cfgCache.retrospectiva_liberada : k === "placarlib" ? !!(cfgCache && cfgCache.placar_liberado) : null;
      const s = k === "avaliacao" ? (avCache && window.avEtiqueta ? avEtiqueta(avCache) : s0) : lig === null ? s0 : (lig ? '<span class="etq ve">● LIGADO</span>' : '<span class="etq">○ DESLIGADO</span>');
      return `<button class="card-r" data-r="${k}">${ic}<b>${t}</b><small>${s}</small>${k === "desafios" ? '<span class="badge hidden" id="r-pend"></span>' : ""}</button>`; };
    el.innerHTML = `<div class="pg-tit"><b>Retiro</b><small>Tudo o que você controla no retiro, separado por assunto. Toque num assunto para ver as opções.</small></div>` + CATEGORIAS.map(([t, d, itens], i) => `
      <div class="categoria ${i === catAberta ? "aberta" : ""}" data-cat="${i}">
        <button class="cat-topo" type="button"><span><b>${t}</b><small>${d}</small></span><i class="cat-seta">${SETA_VOLTAR}</i></button>
        <div class="cat-corpo"><div class="cards-retiro">${itens.map(card).join("")}</div></div></div>`).join("");
    $$("#aba-retiro .cat-topo").forEach(b => b.onclick = () => { const c = b.parentNode, i = Number(c.dataset.cat);
      catAberta = catAberta === i ? -1 : i; $$("#aba-retiro .categoria").forEach(x => x.classList.toggle("aberta", Number(x.dataset.cat) === catAberta)); });
    $$("#aba-retiro [data-r]").forEach(b => b.onclick = () => ACOES_R[b.dataset.r] ? ACOES_R[b.dataset.r]() : abrirRetiro(b.dataset.r));
    rpc("ger_desafios", { p_token: sessao.token }).then(r => { const b = $("#r-pend"); if (b && r.pendentes.length) { b.textContent = r.pendentes.length; b.classList.remove("hidden"); } }).catch(()=>{});
    if (!abrirRetiro._cfg) { abrirRetiro._cfg = true; Promise.all([rpc("ger_config", { p_token: sessao.token }), rpc("avaliacao", { p_token: sessao.token }).catch(() => null)]).then(([r, a]) => { cfgCache = r.config; avCache = a; if (!subR) abrirRetiro(); }).catch(()=>{}).finally(() => abrirRetiro._cfg = false); }
    return;
  }
  const t = CARDS_R.find(c => c[0] === subR);
  el.innerHTML = `<div class="hub-cab"><button class="hub-volta" id="r-voltar" type="button" aria-label="Voltar">‹</button><span class="hub-ic r-ic">${t[1]}</span><div><small>Retiro</small><b>${t[2]}</b></div></div><div id="r-c"><div class="vazio">Carregando…</div></div>`;
  $("#r-voltar").onclick = () => abrirRetiro();
  window.scrollTo(0, 0);
  ({ programacao: gProgramacao, cardapio: gCardapio, desafios: gDesafios, meditacoes: gMeditacoes, quiz: gQuiz, sugestoes: () => window.gSugestoes(),
     leilao: gLeilao, oracao: gOracao, placar: gPlacar, gincana: () => window.gGincana(), sorteio: () => window.gSorteio(), radio: () => window.estudioRadio("#r-c"), videos: () => window.gVideos("#r-c"), memorias: () => window.memorias("#r-c", true), concurso: () => window.gConcurso("#r-c"), forca: () => window.gJogos("#r-c", "forca"), memoria: () => window.gJogos("#r-c", "memoria"), games: () => window.gGamesPainel("#r-c"), amigos: () => window.gAmigos("#r-c"), avaliacao: () => window.gAvaliacao() })[subR]();
};

/* ---------- PRA MIM: o gerente também participa do retiro ---------- */
const CARDS_EU = [
  ["amigo", IC.maos, "Amigo de oração", "Sortear e mandar mensagens"],
  ["concurso", SVG('<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2.5h5L16 6"/>'), "Reconeclicado", "Mandar a minha foto e votar"],
  ["meditacao", IC.livro, "Meditação do dia", "Texto e vídeos para meditar"],
  ["radio", SVG('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l10-5"/><circle cx="15" cy="14" r="3"/><path d="M6 12h4M6 16h4"/>'), "Rádio", "Mandar recado ou pedir música"],
  ["scrap", SVG('<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="6" width="10" height="8" rx="1"/><path d="M7 17h6"/>'), "Scrapbook", "Molduras do retiro para postar"],
  ["jogos", SVG('<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="17.5" cy="13.8" r="1"/>'), "Games", "Todos os jogos com a galera"]
];
window.abrirPraMim = function(sub){
  const el = $("#aba-eu"); if (!el) return;
  if (!sub) {
    el.innerHTML = `<div class="pg-tit"><b>Participar também</b><small>Você também está no retiro, ${esc((sessao.nome || "").split(" ")[0])}! Aqui você participa junto com a galera.</small></div>
      <div class="cards-retiro">${CARDS_EU.map(([k, ic, t, s]) => `<button class="card-r" data-eu="${k}">${ic}<b>${t}</b><small>${s}</small></button>`).join("")}</div>`;
    $$("#aba-eu [data-eu]").forEach(b => b.onclick = () => abrirPraMim(b.dataset.eu));
    return;
  }
  const t = CARDS_EU.find(c => c[0] === sub);
  el.innerHTML = `<div class="hub-cab"><button class="hub-volta" id="eu-voltar" type="button" aria-label="Voltar">‹</button><span class="hub-ic r-ic">${t[1]}</span><div><small>Participar também</small><b>${t[2]}</b></div></div><div id="eu-c"><div class="vazio">Carregando…</div></div>`;
  $("#eu-voltar").onclick = () => abrirPraMim();
  window.scrollTo(0, 0);
  const c = $("#eu-c");
  ({ amigo: () => window.amigoOracao(c), concurso: () => window.reconeclicado(c), meditacao: () => feMeditacao(c), radio: () => window.radioCliente(c), scrap: () => window.scrapbook(c), jogos: () => { gameAberto = null; carregarGames(c); } })[sub]();
};
const LIBERAR = { ranking: ["ranking_publico", "o ranking dos mais ricos", "Ranking"], retrospectiva: ["retrospectiva_liberada", "a retrospectiva do retiro", "Retrospectiva"], placar: ["placar_liberado", "o placar das equipes", "Placar"] };
window.alternarLiberacao = async function(item){
  const [k, nome, curto] = LIBERAR[item];
  try { cfgCache = (await rpc("ger_config", { p_token: sessao.token })).config; } catch (e) { return toast(e.message); }
  const lig = !!cfgCache[k], verbo = item === "placar" ? (lig ? "Esconder" : "Liberar") : (lig ? "Desligar" : "Ligar");
  abrirModal(`<h3>${verbo} ${nome}?</h3>
    <p>${lig ? `Os clientes deixam de ver ${nome} na hora.` + (item === "placar" ? " Você pode atualizar os pontos com calma e liberar de novo." : "") : `Todos os clientes passam a ver ${nome} na hora e recebem um aviso.`}</p>
    <div id="t-erro" class="erro hidden"></div><button class="btn ${lig ? "" : "amarelo"}" id="lb-ok">Sim, ${verbo.toLowerCase()}</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
  $("#lb-ok").onclick = async () => {
    try { cfgCache = await rpc("ger_liberar", { p_token: sessao.token, p_item: item, p_valor: !lig }); fecharModal();
      toast(item === "placar" ? (lig ? "Placar escondido dos clientes" : "Placar liberado para as equipes") : `${curto} ${!lig ? "ligado(a) para todos ✔" : "desligado(a)"}`); abrirRetiro(subR); }
    catch (e) { mostrarErro(e.message); }
  };
};
const recarregarR = () => abrirRetiro(subR);
const salvarCom = (fn, args, msg) => async () => {
  try { await rpc(fn, Object.assign({ p_token: sessao.token }, args())); fecharModal(); toast(msg); recarregarR(); }
  catch (e) { mostrarErro(e.message); }
};
const rodape = (id, txt) => `<div id="t-erro" class="erro hidden"></div><button class="btn amarelo" id="${id}">${txt}</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`;
function confirmar(titulo, texto, fn){
  abrirModal(`<h3>${titulo}</h3><p>${texto}</p><div id="t-erro" class="erro hidden"></div>
    <button class="btn" id="cf-ok">Confirmar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
  $("#cf-ok").onclick = async () => { try { await fn(); fecharModal(); recarregarR(); } catch (e) { mostrarErro(e.message); } };
}
function abrirTelao(html, tipo){
  let t = $("#telao"); if (!t) { t = document.createElement("div"); t.id = "telao"; t.className = "telao"; document.body.appendChild(t); }
  telaoAberto = tipo || "fixo";
  t.innerHTML = `<button class="fechar" id="tl-x">✕ Sair do telão</button><div style="width:100%;max-width:1100px" id="tl-c">${html}</div>`;
  t.classList.remove("hidden");
  $("#tl-x").onclick = () => { t.classList.add("hidden"); telaoAberto = null;
    try { if (document.fullscreenElement) document.exitFullscreen().catch(()=>{}); } catch (e) {} };
  try { t.requestFullscreen && t.requestFullscreen().catch(()=>{}); } catch (e) {}
}

/* ---------- Programação ---------- */
const doisDig = n => String(n).padStart(2, "0");
const isoLocal = d => { const x = new Date(d); return { data: `${x.getFullYear()}-${doisDig(x.getMonth()+1)}-${doisDig(x.getDate())}`, hora: `${doisDig(x.getHours())}:${doisDig(x.getMinutes())}` }; };
async function gProgramacao(){
  const l = await rpc("programacao", { p_token: sessao.token });
  const dias = [...new Set(l.map(a => diaChave(a.inicio)))];
  $("#r-c").innerHTML = `<button class="btn amarelo" id="pg-novo">+ Nova atividade</button>` + (l.length ? dias.map(d => `<h2>${diaNome(d)}</h2><div class="lista">${
    l.filter(a => diaChave(a.inicio) === d).map(a => `<div class="ativ ativ-ed" data-edl="${a.id}"><div class="hora">${hm(a.inicio)}<small>${a.fim ? "até " + hm(a.fim) : ""}</small></div>
      <div style="flex:1;min-width:0"><div style="font-weight:800">${esc(a.titulo)}</div>
      <div class="sub">${TIPOS[a.tipo]}${a.local ? " · " + esc(a.local) : ""} · check-in ${a.checkin_valor ? agTxt(a.checkin_valor) + " até " + a.tolerancia_min + " min" : "sem α$"}</div>
      <div class="acao" style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="mini es" data-qr="${a.id}">QR check-in</button>
        <button class="mini cl" data-pr="${a.id}">Presenças (${a.presentes})</button>
        <button class="mini" data-ed="${a.id}">✎ Editar</button></div></div></div>`).join("")}</div>`).join("")
    : vazio("Nenhuma atividade cadastrada. Comece pela programação do primeiro dia."));
  $("#pg-novo").onclick = () => formAtividade();
  $$("#r-c [data-ed]").forEach(b => b.onclick = e => { e.stopPropagation(); formAtividade(l.find(a => a.id == b.dataset.ed)); });
  $$("#r-c [data-edl]").forEach(b => b.onclick = e => { if (e.target.closest("button") || (sessao && sessao.nivel === "sub")) return; formAtividade(l.find(a => a.id == b.dataset.edl)); });
  $$("#r-c [data-qr]").forEach(b => b.onclick = () => { const a = l.find(x => x.id == b.dataset.qr);
    abrirTelao(`<span class="etq am" style="font-size:16px;padding:6px 14px">CHECK-IN · ${agTxt(a.checkin_valor)}</span>
      <h1 style="margin-top:14px">${esc(a.titulo)}</h1><p style="font-size:clamp(16px,2.2vw,24px);color:#E9DCCF;margin:0">${hm(a.inicio)}${a.local ? " · " + esc(a.local) : ""}</p>
      <div class="qr-caixa" style="margin:22px auto">${qrSvg("AGAPIX-CHECKIN:" + a.codigo)}</div>
      <p style="font-size:clamp(15px,2vw,22px);color:#E9DCCF">Abra o AgaBank → Retiro → Cronograma → Escanear QR de check-in</p>`); });
  $$("#r-c [data-pr]").forEach(b => b.onclick = async () => { const a = l.find(x => x.id == b.dataset.pr);
    try { const r = await rpc("ger_presencas", { p_token: sessao.token, p_atividade: a.id });
      abrirModal(`<h3>${esc(a.titulo)}</h3><p><b>${r.presentes.length}</b> presentes · <b>${r.ausentes.length}</b> ainda não fizeram check-in</p>
        <h2>Presentes</h2><div class="lista">${r.presentes.map(p => `<div class="item"><div class="meio"><div class="t1">${esc(p.nome)}</div>
          <div class="t2">${p.grupo ? esc(p.grupo) + " · " : ""}${hm(p.criado_em)}</div></div>${p.pontual ? '<span class="etq ve">na hora</span>' : '<span class="etq">atrasado</span>'}</div>`).join("") || '<div class="vazio">Ninguém ainda.</div>'}</div>
        <h2>Faltando</h2><div class="lista">${r.ausentes.map(p => `<div class="item"><div class="meio"><div class="t1">${esc(p.nome)}</div><div class="t2">${esc(p.grupo||"")}</div></div></div>`).join("") || '<div class="vazio">Todo mundo veio!</div>'}</div>
        ${r.presentes.length ? `<button class="btn amarelo" id="pr-pagar">Pagar quem fez check-in (${r.presentes.length})</button>` : ""}
        <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
      if ($("#pr-pagar")) $("#pr-pagar").onclick = () => { fecharModal(); $('#abas-g [data-aba="enviar"]').click(); selecionarPresentes(a.id, a.titulo); window.scrollTo(0, 0); };
    } catch (e) { erroModal(e); } });
}
function formAtividade(a){
  const ini = a ? isoLocal(a.inicio) : { data: isoLocal(Date.now()).data, hora: "" }, fim = a && a.fim ? isoLocal(a.fim) : null;
  abrirModal(`<h3>${a ? "Editar atividade" : "Nova atividade"}</h3>
    <label>Nome</label><input id="fa-t" maxlength="80" value="${esc(a?.titulo||"")}" placeholder="ex.: Palestra: Reconectados com Deus">
    <div class="linha2"><div><label>Tipo</label><select id="fa-tp">${Object.entries(TIPOS).map(([k,t]) => `<option value="${k}" ${a?.tipo===k?"selected":""}>${t}</option>`).join("")}</select></div>
    <div><label>Local</label><input id="fa-l" maxlength="60" value="${esc(a?.local||"")}" placeholder="Salão principal"></div></div>
    <label>Dia</label><input id="fa-d" type="date" value="${ini.data}">
    <div class="linha2"><div><label>Início</label><input id="fa-i" type="time" value="${ini.hora}"></div><div><label>Fim (opcional)</label><input id="fa-f" type="time" value="${fim ? fim.hora : ""}"></div></div>
    <div class="linha2"><div><label>Check-in vale (α$)</label><input id="fa-v" type="number" min="0" inputmode="numeric" value="${a ? a.checkin_valor : 0}"></div>
    <div><label>Tolerância (min)</label><input id="fa-tol" type="number" min="0" inputmode="numeric" value="${a ? a.tolerancia_min : 10}"></div></div>
    <p style="font-size:12.5px">O check-in abre 15 min antes. Deixe o valor em 0 para pagar depois, na aba Pagar → "Selecionar quem fez check-in". Se colocar um valor, quem escanear até a tolerância ganha na hora.</p>
    <label>Descrição (opcional)</label><input id="fa-ds" maxlength="200" value="${esc(a?.descricao||"")}">
    ${a ? '<button class="link" id="fa-del" style="margin-top:10px">Excluir atividade</button>' : ""}
    ${rodape("fa-ok", "Salvar")}`);
  $("#fa-ok").onclick = salvarCom("ger_salvar_atividade", () => {
    const d = val("#fa-d"), i = val("#fa-i"), f = val("#fa-f");
    if (!d || !i) throw new Error("Informe o dia e o horário de início.");
    return { p_id: a ? a.id : null, p_titulo: val("#fa-t"), p_local: val("#fa-l"), p_tipo: val("#fa-tp"), p_descricao: val("#fa-ds"),
      p_inicio: new Date(`${d}T${i}`).toISOString(), p_fim: f ? new Date(`${d}T${f}`).toISOString() : null,
      p_checkin_valor: Number(val("#fa-v")||0), p_tolerancia_min: Number(val("#fa-tol")||0) };
  }, a ? "Atividade atualizada" : "Atividade criada");
  if (a) $("#fa-del").onclick = () => confirmar("Excluir atividade?", `"${esc(a.titulo)}" e as presenças dela serão apagadas.`,
    () => rpc("ger_excluir_atividade", { p_token: sessao.token, p_id: a.id }));
}

/* ---------- Desafios ---------- */
async function gDesafios(){
  const r = await rpc("ger_desafios", { p_token: sessao.token });
  $("#r-c").innerHTML = (r.pendentes.length ? `<h2 style="margin-top:6px">Para analisar <span class="etq am">${r.pendentes.length}</span></h2>` + r.pendentes.map(p => `
      <div class="bloco"><b>${esc(p.nome)}</b> <span style="color:var(--cinza);font-size:13px">${esc(p.grupo||"")}</span>
      <p style="color:var(--cafe);font-weight:700">${esc(p.desafio)} · ${agTxt(p.valor)}</p>${p.comentario ? `<p>"${esc(p.comentario)}"</p>` : ""}
      ${p.tem_foto ? '<span class="etq am">📷 com foto</span>' : ""}
      <button class="btn amarelo" style="margin-top:10px;padding:11px" data-an="${p.id}">Analisar</button></div>`).join("") : "")
    + `<button class="btn amarelo" id="dz-novo">+ Novo desafio</button>`
    + (r.desafios.length ? `<h2>Desafios</h2>` + r.desafios.map(d => `<div class="bloco" style="${d.ativo?"":"opacity:.6"}">
      <div style="display:flex;justify-content:space-between;gap:8px"><h4>${esc(d.titulo)}</h4><span class="etq am">${agTxt(d.valor)}</span></div>
      ${d.descricao ? `<p>${esc(d.descricao)}</p>` : ""}
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
        <span style="font-size:13px;color:var(--marrom);font-weight:700">${d.cumpridos} cumpriram${d.pendentes ? ` · ${d.pendentes} aguardando` : ""} · ${d.precisa_aprovacao ? "com aprovação" : "automático"}${d.ativo ? "" : " · desativado"}</span>
        <button class="mini cl" data-ed="${d.id}">Editar</button></div></div>`).join("") : vazio("Crie o primeiro desafio. Ex.: “Ore por alguém da outra equipe”."));
  $$("#r-c [data-an]").forEach(b => b.onclick = async () => {
    const p = r.pendentes.find(x => String(x.id) === b.dataset.an);
    abrirModal(`<h3>Analisar desafio</h3>
      <div class="bloco" style="margin-top:8px"><span class="etq am">${agTxt(p.valor)}</span><h4 style="margin-top:8px">${esc(p.desafio)}</h4>${p.desafio_descricao ? `<p>${esc(p.desafio_descricao)}</p>` : ""}</div>
      <div class="bloco"><b>${esc(p.nome)}</b> <span style="color:var(--cinza);font-size:13px">${esc(p.grupo || "")} · ${quando(p.criado_em)}</span>
        <p style="color:var(--cafe)">${p.comentario ? "“" + esc(p.comentario) + "”" : "Sem comentário."}</p></div>
      <div id="an-foto">${p.tem_foto ? '<div class="vazio">Carregando foto…</div>' : '<p style="text-align:center;color:var(--cinza)">Sem foto de comprovação.</p>'}</div>
      <div id="t-erro" class="erro hidden"></div>
      <div class="linha2"><button class="btn" id="an-nao">Reprovar</button><button class="btn amarelo" id="an-sim">Aprovar e pagar</button></div>
      <button class="btn claro" onclick="fecharModal()">Fechar</button>`);
    if (p.tem_foto) rpc("foto_desafio", { p_token: sessao.token, p_resposta: p.id }).then(f => { if ($("#an-foto")) $("#an-foto").innerHTML = f.foto ? `<img class="comprovante-img" src="${f.foto}" alt="Foto enviada por ${esc(p.nome)}">` : ""; }).catch(()=>{});
    const avaliar = async ok => { try { await rpc("ger_avaliar_desafio", { p_token: sessao.token, p_resposta: p.id, p_aprovar: ok }); fecharModal();
      toast(ok ? "Aprovado e pago ✔" : "Reprovado"); recarregarR(); } catch (e) { mostrarErro(e.message); } };
    $("#an-sim").onclick = () => avaliar(true); $("#an-nao").onclick = () => avaliar(false);
  });
  $$("#r-c [data-av]").forEach(b => b.onclick = async () => {
    try { await rpc("ger_avaliar_desafio", { p_token: sessao.token, p_resposta: Number(b.dataset.av), p_aprovar: b.dataset.ok === "1" });
      toast(b.dataset.ok === "1" ? "Aprovado e pago ✔" : "Recusado"); recarregarR(); } catch (e) { toast(e.message); } });
  $("#dz-novo").onclick = () => formDesafio();
  $$("#r-c [data-ed]").forEach(b => b.onclick = () => formDesafio(r.desafios.find(d => d.id == b.dataset.ed)));
}
function formDesafio(d){
  abrirModal(`<h3>${d ? "Editar desafio" : "Novo desafio"}</h3>
    <label>Desafio</label><input id="fd-t" maxlength="80" value="${esc(d?.titulo||"")}" placeholder="ex.: Leia o Salmo 23">
    <label>Explicação (opcional)</label><input id="fd-d" maxlength="200" value="${esc(d?.descricao||"")}">
    <div class="linha2"><div><label>Vale (α$)</label><input id="fd-v" type="number" min="0" inputmode="numeric" value="${d ? d.valor : 10}"></div>
    <div><label>Pagamento</label><select id="fd-a"><option value="1">Eu aprovo antes</option><option value="0" ${d && !d.precisa_aprovacao ? "selected" : ""}>Automático</option></select></div></div>
    ${d ? `<label>Situação</label><select id="fd-at"><option value="1">Ativo</option><option value="0" ${d.ativo ? "" : "selected"}>Desativado</option></select>` : ""}
    ${rodape("fd-ok", "Salvar")}`);
  $("#fd-ok").onclick = salvarCom("ger_salvar_desafio", () => ({ p_id: d ? d.id : null, p_titulo: val("#fd-t"), p_descricao: val("#fd-d"),
    p_valor: Number(val("#fd-v")||0), p_precisa_aprovacao: val("#fd-a") === "1", p_ativo: d ? val("#fd-at") === "1" : true }), "Desafio salvo");
}

/* ---------- Meditações ---------- */
async function gMeditacoes(){
  const l = await rpc("ger_devocionais", { p_token: sessao.token });
  const bloco = (titulo, itens) => `<h2>${titulo}</h2>` + (itens.length ? itens.map(m => `<div class="bloco">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="etq ${m.serie === "preparo" ? "ve" : ""}">${m.serie === "preparo" ? "Preparação " + m.ordem + " · disponível já" : diaNome(m.dia) + " · " + m.hora}</span>
      <button class="mini cl" data-ed="${m.id}">Editar</button></div>
      <h4 style="margin-top:8px">${esc(m.titulo)}</h4><p style="font-size:13px;color:var(--cinza)">${esc(m.referencia || "")} · ${m.leitores} pessoa(s) já meditaram</p></div>`).join("") : vazio("Nada aqui ainda."));
  $("#r-c").innerHTML = `<button class="btn amarelo" id="md-novo">+ Meditação</button>
    <p style="font-size:13px;margin:8px 2px">A <b>preparação</b> fica disponível desde já. As do <b>retiro</b> abrem no dia e no horário escolhidos.</p>`
    + bloco("Semana de preparação", l.filter(m => m.serie === "preparo")) + bloco("No retiro", l.filter(m => m.serie === "retiro"));
  $("#md-novo").onclick = () => formMeditacao();
  $$("#r-c [data-ed]").forEach(b => b.onclick = () => formMeditacao(l.find(m => String(m.id) === b.dataset.ed)));
}
function formMeditacao(m){
  abrirModal(`<h3>${m ? "Editar meditação" : "Nova meditação"}</h3>
    <div class="linha2"><div><label>Série</label><select id="fm-s"><option value="preparo" ${m && m.serie === "preparo" ? "selected" : ""}>Preparação</option><option value="retiro" ${!m || m.serie === "retiro" ? "selected" : ""}>No retiro</option></select></div>
    <div><label>Ordem</label><input id="fm-o" type="number" min="1" value="${m ? m.ordem : ""}"></div></div>
    <div class="linha2"><div><label>Dia (retiro)</label><input id="fm-d" type="date" value="${m && m.dia || "2027-02-05"}"></div>
    <div><label>Abre às</label><input id="fm-h" type="time" value="${m ? m.hora : "06:00"}"></div></div>
    <label>Título</label><input id="fm-ti" maxlength="80" value="${esc(m?.titulo||"")}">
    <label>Referência bíblica</label><input id="fm-r" maxlength="60" value="${esc(m?.referencia||"")}" placeholder="ex.: João 15:5">
    <label>Texto bíblico</label><textarea id="fm-t" maxlength="1500">${esc(m?.texto_biblico||"")}</textarea>
    <label>Reflexão</label><textarea id="fm-x" maxlength="4000" style="min-height:180px">${esc(m?.reflexao||"")}</textarea>
    <label>Para pensar</label><input id="fm-p" maxlength="200" value="${esc(m?.pergunta||"")}">
    <label>Oração</label><textarea id="fm-or" maxlength="600">${esc(m?.oracao||"")}</textarea>
    ${rodape("fm-ok", "Salvar")}`);
  $("#fm-ok").onclick = salvarCom("ger_salvar_devocional", () => ({ p_id: m ? m.id : null, p_serie: val("#fm-s"), p_ordem: Number(val("#fm-o")) || null, p_dia: val("#fm-d") || null, p_hora: val("#fm-h"),
    p_titulo: val("#fm-ti"), p_referencia: val("#fm-r"), p_texto: val("#fm-t"), p_reflexao: val("#fm-x"), p_pergunta: val("#fm-p"), p_oracao: val("#fm-or") }), "Meditação salva");
}

/* ---------- Quiz ---------- */
async function gQuiz(){
  const l = await rpc("ger_quiz", { p_token: sessao.token });
  const st = q => q.aberta ? `<span class="etq am">aberta · ${restante(q.aberta_ate)}</span>` : q.aberta_ate ? `<span class="etq">encerrada</span>` : `<span class="etq ca">não liberada</span>`;
  $("#r-c").innerHTML = `<div class="bloco" style="background:var(--cafe);color:#fff;border:0"><h4>Rodada relâmpago</h4>
      <p style="color:#E9DCCF">Marque as perguntas e libere. Todos recebem notificação e têm o tempo escolhido para responder.</p>
      <div class="linha2" style="margin-top:8px"><select id="qz-min"><option value="2">2 minutos</option><option value="5" selected>5 minutos</option><option value="10">10 minutos</option><option value="15">15 minutos</option><option value="30">30 minutos</option></select>
      <button class="btn amarelo" id="qz-lib" style="margin-top:0">Liberar</button></div></div>
    <button class="btn claro" id="qz-novo">+ Nova pergunta</button>`
    + (l.length ? l.map(q => `<div class="bloco"><label style="display:flex;gap:10px;align-items:flex-start;margin:0;font-size:15px;color:var(--cafe)">
        <input type="checkbox" data-sel="${q.id}" style="width:22px;height:22px;flex:none;margin-top:2px" ${!q.aberta_ate ? "checked" : ""}><span>${esc(q.pergunta)}</span></label>
        <p style="font-size:13px">Certa: <b>${esc(q.opcoes[q.correta])}</b> · ${agTxt(q.valor)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px">${st(q)}
          <span style="font-size:13px;color:var(--marrom);font-weight:700">${q.acertos}/${q.respostas} acertos</span>
          <button class="mini cl" data-ed="${q.id}">Editar</button></div></div>`).join("") : vazio("Cadastre as perguntas antes do retiro e libere nos intervalos."));
  $("#qz-novo").onclick = () => formPergunta();
  $$("#r-c [data-ed]").forEach(b => b.onclick = () => formPergunta(l.find(q => q.id == b.dataset.ed)));
  $("#qz-lib").onclick = () => {
    const ids = $$("#r-c [data-sel]").filter(c => c.checked).map(c => Number(c.dataset.sel));
    if (!ids.length) return toast("Marque as perguntas da rodada.");
    confirmar("Liberar rodada relâmpago?", `${ids.length} pergunta(s) por ${val("#qz-min")} minutos. Todos os clientes serão avisados.`,
      () => rpc("ger_liberar_rodada", { p_token: sessao.token, p_perguntas: ids, p_minutos: Number(val("#qz-min")) }).then(() => toast("Rodada liberada!")));
  };
}
function formPergunta(q){
  const ops = q ? q.opcoes : ["", "", "", ""];
  abrirModal(`<h3>${q ? "Editar pergunta" : "Nova pergunta"}</h3>
    <label>Pergunta</label><textarea id="fq-p" maxlength="300" style="min-height:80px">${esc(q?.pergunta||"")}</textarea>
    <label>Alternativas (marque a certa)</label>
    ${[0,1,2,3].map(i => `<div style="display:flex;gap:10px;align-items:center;margin-top:8px"><input type="radio" name="fq-c" value="${i}" style="width:22px;height:22px;flex:none" ${q && q.correta===i ? "checked" : !q && i===0 ? "checked" : ""}>
      <input class="fq-o" maxlength="120" placeholder="${String.fromCharCode(65+i)}) ${i>1 ? "(opcional)" : ""}" value="${esc(ops[i]||"")}"></div>`).join("")}
    <label>Vale (α$)</label><input id="fq-v" type="number" min="0" inputmode="numeric" value="${q ? q.valor : 5}">
    ${q ? '<button class="link" id="fq-del" style="margin-top:10px">Excluir pergunta</button>' : ""}
    ${rodape("fq-ok", "Salvar")}`);
  $("#fq-ok").onclick = salvarCom("ger_salvar_pergunta", () => {
    const todas = $$(".fq-o").map(i => i.value.trim()); const marcada = Number($('input[name="fq-c"]:checked').value);
    if (!todas[marcada]) throw new Error("A alternativa marcada como certa está vazia.");
    const opcoes = [], mapa = {}; todas.forEach((t, i) => { if (t) { mapa[i] = opcoes.length; opcoes.push(t); } });
    return { p_id: q ? q.id : null, p_pergunta: val("#fq-p"), p_opcoes: opcoes, p_correta: mapa[marcada], p_valor: Number(val("#fq-v")||0) };
  }, "Pergunta salva");
  if (q) $("#fq-del").onclick = () => confirmar("Excluir pergunta?", esc(q.pergunta), () => rpc("ger_excluir_pergunta", { p_token: sessao.token, p_id: q.id }));
}

/* ---------- Enquetes ---------- */
async function gEnquetes(){
  const l = await rpc("ger_enquetes", { p_token: sessao.token });
  const resultado = e => {
    const cont = {}; (e.contagem||[]).forEach(c => cont[c.resposta] = c.qtd);
    const itens = e.tipo === "estrelas" ? [5,4,3,2,1].map(n => ["★".repeat(n), cont[n]||0]) : e.opcoes.map((o, i) => [o, cont[i]||0]);
    const max = Math.max(1, ...itens.map(i => i[1]));
    return (e.tipo === "estrelas" && e.media ? `<p style="font-size:22px;font-weight:900;color:var(--cafe)">${String(e.media).replace(".", ",")} <span style="color:#C9951C">★</span> <span style="font-size:13px;color:var(--cinza)">média</span></p>` : "")
      + itens.map(([t, n]) => `<div class="barra"><div class="t"><div><span style="font-size:14px">${esc(t)}</span><span style="font-size:14px">${n}</span></div>
        <div class="b" style="height:10px"><i style="width:${Math.round(100*n/max)}%"></i></div></div></div>`).join("")
      + (e.comentarios && e.comentarios.length ? `<details style="margin-top:8px"><summary style="font-weight:800;cursor:pointer">${e.comentarios.length} comentário(s)</summary>
        ${e.comentarios.map(c => `<p style="border-left:3px solid var(--mostarda);padding-left:10px">${esc(c)}</p>`).join("")}</details>` : "");
  };
  $("#r-c").innerHTML = `<button class="btn amarelo" id="en-novo">+ Nova enquete</button>` + (l.length ? l.map(e => `<div class="bloco">
      <div style="display:flex;justify-content:space-between;gap:8px"><h4>${esc(e.pergunta)}</h4><span class="etq ${e.aberta?"am":""}">${e.aberta ? "aberta" : "encerrada"}</span></div>
      <p style="font-size:13px">${e.respostas} resposta(s) · vale ${agTxt(e.valor)}</p>${resultado(e)}
      ${e.aberta ? `<button class="mini cl" style="margin-top:10px" data-fim="${e.id}">Encerrar enquete</button>` : ""}</div>`).join("")
    : vazio("Crie uma enquete. Ex.: “O que achou da palestra de hoje?”"));
  $("#en-novo").onclick = () => {
    abrirModal(`<h3>Nova enquete</h3>
      <label>Pergunta</label><input id="fe-p" maxlength="140" placeholder="O que achou da palestra de hoje?">
      <div class="linha2"><div><label>Tipo de resposta</label><select id="fe-t"><option value="estrelas">Estrelas (1 a 5)</option><option value="opcoes">Opções</option></select></div>
      <div><label>Vale (α$)</label><input id="fe-v" type="number" min="0" inputmode="numeric" value="5"></div></div>
      <div id="fe-ops" class="hidden"><label>Opções (uma por linha)</label><textarea id="fe-o" placeholder="Sim\nNão\nMais ou menos"></textarea></div>
      <p style="font-size:12.5px">Todos recebem notificação. Quem responder ganha os α$ na hora.</p>
      ${rodape("fe-ok", "Publicar enquete")}`);
    $("#fe-t").onchange = () => $("#fe-ops").classList.toggle("hidden", val("#fe-t") !== "opcoes");
    $("#fe-ok").onclick = salvarCom("ger_criar_enquete", () => ({ p_pergunta: val("#fe-p"), p_tipo: val("#fe-t"),
      p_opcoes: val("#fe-t") === "opcoes" ? val("#fe-o").split("\n").map(x => x.trim()).filter(Boolean) : null, p_valor: Number(val("#fe-v")||0) }), "Enquete publicada");
  };
  $$("#r-c [data-fim]").forEach(b => b.onclick = () => confirmar("Encerrar enquete?", "Ninguém mais poderá responder.",
    () => rpc("ger_encerrar_enquete", { p_token: sessao.token, p_id: Number(b.dataset.fim) })));
}

/* ---------- Leilão ---------- */
async function gLeilao(){
  const l = await rpc("leilao", { p_token: sessao.token });
  $("#r-c").innerHTML = `<p style="color:var(--marrom);margin:4px 2px 0">Os clientes veem este catálogo na aba Leilão, com quanto falta para cada item.</p>
    <button class="btn amarelo" id="lt-novo">+ Novo item</button>` + (l.length ? `<div class="lista" style="margin-top:12px">${l.map(i => `<div class="item">
      <div style="width:56px;height:56px;border-radius:10px;flex:none;background:#E7DDD0 center/cover;${i.foto ? `background-image:url('${i.foto}')` : ""}"></div>
      <div class="meio"><div class="t1">${esc(i.titulo)}</div><div class="t2">lance mínimo ${agTxt(i.lance_minimo)}</div></div>
      <button class="mini cl" data-ed="${i.id}">Editar</button></div>`).join("")}</div>` : vazio("Cadastre os itens com foto para a galera ir juntando α$."));
  $("#lt-novo").onclick = () => formItem();
  $$("#r-c [data-ed]").forEach(b => b.onclick = () => formItem(l.find(i => i.id == b.dataset.ed)));
}
async function reduzirFoto(arquivo){
  const img = await createImageBitmap(arquivo); const k = Math.min(1, 900 / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width*k); c.height = Math.round(img.height*k);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.72);
}
function formItem(i){
  let foto = null;
  abrirModal(`<h3>${i ? "Editar item" : "Novo item do leilão"}</h3>
    <label class="item-leilao" style="display:block;cursor:pointer;margin-top:10px"><div class="foto" id="fi-prev" ${i && i.foto ? `style="background-image:url('${i.foto}')"` : ""}>${i && i.foto ? "" : IC.foto}</div>
      <div style="padding:10px;text-align:center;font-weight:800;color:var(--marrom)">${i && i.foto ? "Trocar foto" : "Escolher foto"}</div>
      <input type="file" accept="image/*" id="fi-f" class="hidden"></label>
    <label>Nome do item</label><input id="fi-t" maxlength="80" value="${esc(i?.titulo||"")}" placeholder="ex.: Bíblia de estudo">
    <label>Descrição (opcional)</label><input id="fi-d" maxlength="200" value="${esc(i?.descricao||"")}">
    <label>Lance mínimo (α$)</label><input id="fi-v" type="number" min="0" inputmode="numeric" value="${i ? i.lance_minimo : 50}">
    ${i ? '<button class="link" id="fi-del" style="margin-top:10px">Excluir item</button>' : ""}
    ${rodape("fi-ok", "Salvar")}`);
  $("#fi-f").onchange = async e => { const f = e.target.files[0]; if (!f) return;
    try { foto = await reduzirFoto(f); const p = $("#fi-prev"); p.style.backgroundImage = `url('${foto}')`; p.innerHTML = ""; } catch (x) { toast("Não consegui abrir essa foto."); } };
  $("#fi-ok").onclick = salvarCom("ger_salvar_item", () => ({ p_id: i ? i.id : null, p_titulo: val("#fi-t"), p_descricao: val("#fi-d"), p_lance_minimo: Number(val("#fi-v")||0), p_foto: foto }), "Item salvo");
  if (i) $("#fi-del").onclick = () => confirmar("Excluir item?", esc(i.titulo), () => rpc("ger_excluir_item", { p_token: sessao.token, p_id: i.id }));
}

/* ---------- Mural (moderação) ---------- */
async function gOracao(){
  const l = await rpc("mural", { p_token: sessao.token });
  $("#r-c").innerHTML = `<p style="color:var(--marrom);margin:4px 2px 0">Pedidos anônimos continuam anônimos também para o gerente. Você pode corrigir o texto ou excluir um pedido inadequado.</p>`
    + (l.length ? l.map(o => `<div class="bloco"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:14px">${o.anonimo ? "Anônimo" : esc(o.autor)}</b>
      <small style="color:var(--cinza)">${quando(o.criado_em)}</small></div><p style="color:var(--cafe);white-space:pre-wrap">${esc(o.texto)}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><span style="font-size:13px;font-weight:700;color:var(--marrom)">${o.orando} orando</span>
      <span style="display:flex;gap:6px"><button class="mini cl" data-edo="${o.id}">Editar</button><button class="mini es" data-oc="${o.id}">Excluir</button></span></div></div>`).join("") : vazio("Nenhum pedido ainda."));
  $$("#r-c [data-oc]").forEach(b => b.onclick = () => confirmar("Excluir pedido?", "Ele sai do mural de todos.",
    () => rpc("ger_ocultar_oracao", { p_token: sessao.token, p_oracao: Number(b.dataset.oc) }).then(() => toast("Pedido excluído"))));
  $$("#r-c [data-edo]").forEach(b => b.onclick = () => { const o = l.find(x => String(x.id) === b.dataset.edo);
    abrirModal(`<h3>Editar pedido</h3><textarea id="eo-t" maxlength="500">${esc(o.texto)}</textarea>${rodape("eo-ok", "Salvar")}`);
    $("#eo-ok").onclick = salvarCom("ger_editar_oracao", () => ({ p_oracao: o.id, p_texto: val("#eo-t") }), "Pedido atualizado"); });
}

/* ---------- Placar / telão (gincana + QR para ver por prova) ---------- */
window.URL_PLACAR = "https://raw.githack.com/viteco02/TESTE/banco-agape/www/index.html#placar";
async function gPlacar(){
  const g = await rpc("placar_gincana", { p_token: sessao.token });
  const temGincana = g.provas.length > 0;
  $("#r-c").innerHTML = `<button class="btn amarelo" id="pl-telao" style="display:flex;align-items:center;justify-content:center;gap:8px"><span style="width:20px;height:20px;display:inline-flex">${IC.telao}</span>Abrir no telão</button>
    <div class="bloco"><h4>${temGincana ? "Placar da gincana" : "Placar das equipes (α$)"}</h4>${temGincana ? barrasGincana(g.equipes) : (await (async () => { const r = await rpc("placar", { p_token: sessao.token }); return barrasPlacar(r.equipes, null); })())}</div>
    <div class="bloco" style="text-align:center"><h4>QR do placar detalhado</h4><p>Aparece no telão. Quem escanear com a câmera do celular vê os pontos de cada prova.</p>
      <div class="qr-caixa" style="width:180px">${qrSvg(URL_PLACAR)}</div></div>
    <p style="font-size:13px;color:var(--cinza);text-align:center">Dica: espelhe a tela do celular no projetor. O telão se atualiza sozinho. Os pontos são lançados em Gincana.</p>`;
  $("#pl-telao").onclick = () => { abrirTelao("", "placar"); desenharTelao(); };
}
window.barrasGincana = (eq, meu) => { const max = Math.max(1, ...eq.map(e => e.total));
  return eq.map((e, i) => `<div class="barra ${e.grupo === meu ? "eu" : ""}"><div class="n">${i+1}º</div>
    <div class="t"><div><span>${esc(e.grupo)}</span><span>${fmt(e.total)} pts</span></div>
    <div class="b"><i style="width:${Math.max(3, Math.round(100*e.total/max))}%"></i></div></div></div>`).join(""); };
async function desenharTelao(){
  if (telaoAberto !== "placar") return;
  try { const g = await rpc("placar_gincana", { p_token: sessao.token }); const c = $("#tl-c"); if (!c) return;
    const gin = g.provas.length > 0, r = gin ? null : await rpc("placar", { p_token: sessao.token });
    c.innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4vw;align-items:center;text-align:left">
      <div><div class="olho" style="font-size:clamp(13px,1.6vw,18px)">Retiro espiritual ${REC()} 2027</div>
      <h1 style="margin:10px 0 26px">${gin ? "Placar da gincana" : "Placar das equipes"}</h1>${gin ? barrasGincana(g.equipes) : barrasPlacar(r.equipes, null)}
      <p style="color:#E9DCCF;margin-top:20px">Atualizado às ${hm(g.atualizado)}</p></div>
      <div style="text-align:center"><div class="qr-caixa" style="width:min(26vw,260px);margin:0 auto">${qrSvg(URL_PLACAR)}</div>
      <p style="color:#E9DCCF;font-weight:700;font-size:clamp(13px,1.6vw,18px);margin-top:10px">Aponte a câmera<br>e veja os pontos de cada prova</p></div></div>`;
  } catch (e) {}
}
}
