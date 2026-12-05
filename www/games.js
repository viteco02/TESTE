/* ================= GAMES — salas, cronômetro, bloqueio de print e as telas de cada jogo ================= */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const URL_JOGOS = SUPABASE_URL + "/functions/v1/jogos";
const pr = n => String(n || "").split(" ")[0];
const CORES_J = ["#E63946", "#F4A261", "#2A9D8F", "#457B9D", "#9B5DE5", "#F15BB5", "#00BBF9", "#8AC926", "#FFB703", "#6D4C41", "#118AB2", "#EF476F", "#06D6A0", "#073B4C", "#FB8500", "#8338EC"];
const INFO = {
  x1: { ic: "⚔️", regras: ["A mesma pergunta aparece nos dois celulares ao mesmo tempo.", "Quem acertar primeiro leva os pontos — quanto mais rápido, mais pontos.", "Errou? Fica travado naquela pergunta e o outro ainda pode responder.", "Valendo do banco, ou com investimento: cada um coloca um valor e quem vencer leva tudo."] },
  desconectados: { ic: "📵", regras: ["Cada um recebe um papel secreto: Reconectado ou Desconectado.", "Reconectados fazem tarefas pelo mapa para restaurar o sinal.", "Desconectados derrubam os outros sem ninguém ver e sabotam o retiro.", "Achou alguém sem sinal? Reporte! A discussão é cara a cara, a votação é no app."] },
  infiltrado: { ic: "🕵️", regras: ["Todos recebem a mesma palavra… menos um: o infiltrado.", "Em roda, cada um fala UMA dica sobre a palavra, sem entregar.", "Depois todos votam em quem acham que é o infiltrado.", "Se o infiltrado for pego, ainda pode vencer adivinhando a palavra!"] },
  meiapista: { ic: "🧩", regras: ["Joguem em dupla, lado a lado.", "Cada celular mostra só METADE de cada pista.", "Conversem para juntar as metades e responder.", "Quanto mais rápido a dupla terminar as 5 pistas, maior o prêmio."] },
  mimica: { ic: "🎭", regras: ["A galera se divide em duas equipes.", "Na sua vez, o celular mostra a palavra só para você: faça a mímica!", "Sua equipe adivinha em voz alta. Acertou? Toque em ✓.", "60 segundos por vez. A equipe com mais acertos vence."] },
  bomba: { ic: "💣", regras: ["Um celular só, a galera em roda.", "Aparece um tema: fale uma resposta e passe o celular para o lado.", "Não pode repetir resposta! A bomba explode a qualquer momento.", "Quem estiver com o celular na explosão paga uma prenda divertida."] },
  desenha: { ic: "🎨", regras: ["Na sua vez, escolha uma palavra e desenhe.", "Os outros digitam o que acham que é.", "Quem acerta primeiro ganha mais pontos; quem desenha ganha quando acertam.", "Nada de escrever letras no desenho! 😄"] },
  stop: { ic: "✋", regras: ["Sorteamos uma letra.", "Preencha: personagem, livro, lugar bíblico, animal e fruta ou comida.", "Completou tudo? Grite STOP! Todo mundo para.", "Resposta única vale 10, repetida vale 5. A galera pode contestar respostas."] },
  quemsou: { ic: "❓", regras: ["Cada um recebe um personagem bíblico secreto — que só os outros veem.", "Façam perguntas de sim ou não uns aos outros, em roda.", "Achou que sabe quem é? Chute no app.", "Quem descobrir primeiro ganha mais. Errou? Espera 20 segundos."] },
  tabuleiro: { ic: "🎲", regras: ["Cada um começa na Fogueira sem conexões.", "Role o dado e ande pelo retiro.", "Auditório, Refeitório, Quadra e Lago dão as conexões Deus, Família, Amigos e Propósito — acerte a pergunta!", "Quem voltar à Fogueira com as 4 conexões vence."] },
  sinal: { ic: "📡", regras: ["O sinal do retiro caiu: resolva 8 pistas para reconectar a antena.", "Cada celular recebe pistas diferentes — não adianta olhar o do lado.", "Errar soma 15 s, pedir dica soma 45 s, sair do app soma 30 s.", "Fique esperto: pode faltar energia no meio do caminho…"] },
};
const NOMES = { x1: "X1", desconectados: "Os Desconectados", infiltrado: "Quem é o Infiltrado?", meiapista: "Meia Pista", mimica: "Mímica Bíblica", bomba: "Bomba-relógio",
  desenha: "Desenha e Adivinha", stop: "Stop Bíblico", quemsou: "Quem Sou Eu?", tabuleiro: "Reconectado — o tabuleiro", sinal: "Sinal Perdido" };
const CATS = { at: "Antigo Testamento", nt: "Novo Testamento", pers: "Personagens", vers: "Complete o versículo", geral: "Conhecimentos gerais" };

/* ---------- servidor ---------- */
async function fnJogos(corpo){
  if (window.__gamesDemo) return window.__gamesDemo(Object.assign({ token: sessao.token }, corpo));
  const r = await fetch(URL_JOGOS, { method: "POST", headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }, body: JSON.stringify(Object.assign({ token: sessao.token }, corpo)) });
  const j = await r.json().catch(() => ({ erro: "Sem resposta do servidor. Confira a internet." }));
  if (j && j.erro) throw new Error(j.erro);
  if (!r.ok) throw new Error("Falha no servidor dos games.");
  return j;
}
window.fnJogos = fnJogos;

/* ---------- proteção: sem print, e saída do app registrada ---------- */
const plug = () => { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins.AlertaOracao; };
function protegerTela(on){ try { const A = plug(); if (A && A.protegerTela) A.protegerTela({ ligado: !!on }); } catch (e) {} }

/* ---------- estado da sala aberta ---------- */
const S = { id: null, v: -1, visao: null, el: null, timer: null, offset: 0, ultimoTick: 0, chave: null, ocupado: false, render: null, saiuEm: 0 };
window._gs = S;
const agoraSrv = () => Date.now() + S.offset;
const EU = () => S.visao && S.visao.eu;
const seg = ms => Math.max(0, Math.ceil(ms / 1000));
const mmss = ms => { const s = seg(ms); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const nomeJ = id => { const j = S.visao && S.visao.jogadores.find(x => x.id === id); return j ? j.nome : "?"; };
const corJ = id => { const k = S.visao ? S.visao.jogadores.findIndex(x => x.id === id) : 0; return CORES_J[(k < 0 ? 0 : k) % CORES_J.length]; };
const avatar = (id, tam = 34) => `<span class="gx-av" style="width:${tam}px;height:${tam}px;background:${corJ(id)};font-size:${tam * .42}px">${esc(pr(nomeJ(id))[0] || "?")}</span>`;

async function agir(tipo, dados, silencioso){
  try {
    const acoes = ["entrar", "sair", "tick", "saiu_app", "config", "iniciar"];
    const r = await fnJogos(acoes.includes(tipo) ? { acao: tipo, partida: S.id, dados } : { acao: "acao", partida: S.id, tipo, dados });
    if (r.visao && r.v > S.v) aplicar(r.v, r.visao); return r;
  } catch (e) { if (!silencioso) toast(e.message); return null; }
}
window.gAgir = agir;

function aplicar(v, visao, agora){
  if (agora) S.offset = agora - Date.now();
  else if (visao.agora) S.offset = visao.agora - Date.now() + 150;
  const fase0 = S.visao && S.visao.fase; S.v = v; S.visao = visao; desenhar();
  if (fase0 !== visao.fase) { protegerTela(visao.fase === "jogo"); if (visao.fase === "fim" && window.plim && visao.resultado && visao.resultado.ranking.some(r => r.id === visao.eu && r.premio > 0)) plim(); }
}
async function puxar(){
  if (!S.id || S.ocupado) return; S.ocupado = true;
  try {
    if (S.visao && S.visao.jogo === "desconectados" && S.visao.fase === "jogo" && window._desSync) await window._desSync();
    else { const r = await rpc("games_visao", { p_token: sessao.token, p_partida: S.id, p_versao: S.v }); if (r.agora) S.offset = r.agora - Date.now(); if (r.visao) aplicar(r.v, r.visao); }
  } catch (e) { if (/não está nesta partida/.test(e.message)) { fecharSala(); return toast("Você saiu da partida."); } }
  finally { S.ocupado = false; }
  const v = S.visao; if (v && v.fase === "jogo" && v.prazo && agoraSrv() > v.prazo + 250 && Date.now() - S.ultimoTick > 1500) { S.ultimoTick = Date.now(); agir("tick", {}, true); }
}
window._gPuxar = puxar;
function relogios(){
  $$("[data-ate]").forEach(e => { const ms = Number(e.dataset.ate) - agoraSrv(); e.textContent = e.dataset.fmt === "s" ? seg(ms) + "s" : mmss(ms); e.classList.toggle("urg", ms < 6000); });
  $$("[data-desde]").forEach(e => { e.textContent = mmss(agoraSrv() - Number(e.dataset.desde) + Number(e.dataset.mais || 0)); });
  $$("[data-barra]").forEach(e => { const [a, b] = e.dataset.barra.split(",").map(Number); e.style.width = Math.max(0, Math.min(100, (b - agoraSrv()) / (b - a) * 100)) + "%"; });
  $$("[data-revela]").forEach(e => { const ok = agoraSrv() >= Number(e.dataset.revela); if (e.classList.contains("hidden") === ok) { e.classList.toggle("hidden", !ok); const c = $("#x1-cont"); if (c) c.classList.toggle("hidden", ok); } });
  if (S.visao && S.visao.jogo === "sinal" && S.visao.g) { const a = $("#sn-apagao"); if (a) a.classList.toggle("hidden", agoraSrv() > S.visao.g.apagaoAte); }
}
document.addEventListener("visibilitychange", () => {
  if (!S.id || !S.visao || S.visao.fase !== "jogo") return;
  if (document.hidden) { S.saiuEm = Date.now(); agir("saiu_app", {}, true); }
  else if (S.saiuEm) { S.saiuEm = 0; const pen = { meiapista: " (+30 s para a dupla)", sinal: " (+30 s no seu tempo)" }[S.visao.jogo] || ""; toast("Saída do app registrada" + pen + ". Nada de pesquisar! 😉"); puxar(); }
});

function fecharSala(){ clearInterval(S.timer); S.timer = null; S.id = null; S.v = -1; S.visao = null; S.chave = null; protegerTela(false); if (window._desParar) window._desParar(); document.body.classList.remove("gx-cheia"); }
window.gFechar = fecharSala;
async function abrirSala(el, id, inicial){
  fecharSala(); S.el = el; S.id = id;
  if (inicial) aplicar(inicial.v, inicial.visao);
  else { el.innerHTML = `<div class="vazio">Entrando na sala…</div>`; await puxar(); }
  S.timer = setInterval(() => { if (!document.body.contains(S.el)) return fecharSala(); relogios(); }, 250);
  const loop = async () => { if (!S.id) return; await puxar(); const rapido = S.visao && S.visao.fase === "jogo" && ["x1", "desenha", "desconectados"].includes(S.visao.jogo); setTimeout(loop, rapido ? 450 : 900); };
  setTimeout(loop, 600);
}

/* ---------- desenho da sala: espera, jogo, fim ---------- */
function desenhar(){
  const v = S.visao, el = S.el; if (!v || !el || !document.body.contains(el)) return;
  if (v.fase === "espera") return desenharEspera(v, el);
  if (v.fase === "fim") return desenharFim(v, el);
  const R = RENDER[v.jogo]; if (!R) return;
  const chave = R.chave ? R.chave(v) : JSON.stringify(v.g);
  const foco = document.activeElement && el.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (chave === S.chave && (foco || R.manter)) { if (R.atualizar) R.atualizar(v, el); return; }
  S.chave = chave;
  R.html(v, el); relogios();
}
const cab = v => `<div class="gx-cab"><button class="gx-sair" id="gx-sair">✕</button><b>${INFO[v.jogo].ic} ${esc(v.nome)}</b><span class="gx-lock" title="Print bloqueado durante o jogo">🔒</span></div>`;
function ligarSair(){ const b = $("#gx-sair"); if (b) b.onclick = () => {
  abrirModal(`<h3>Sair da partida?</h3><p>${S.visao.fase === "jogo" ? "Se sair agora, você deixa a partida (e pode perder o que estava valendo)." : "Você pode voltar depois pelo código."}</p>
    <button class="btn" id="gx-sim">Sair</button><button class="btn claro" onclick="fecharModal()">Continuar jogando</button>`);
  $("#gx-sim").onclick = async () => { fecharModal(); await agir("sair", {}, true); fecharSala(); window.abrirGame(S.jogoLobby || S.visao && S.visao.jogo); };
}; }

function desenharEspera(v, el){
  S.chave = null; S.jogoLobby = v.jogo;
  const souHost = v.host === EU(), n = v.jogadores.length, cod = S.codigo || "";
  const x1 = v.jogo === "x1";
  const foco = document.activeElement && el.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName);
  if (foco) return;
  el.innerHTML = cab(v) + `<div class="gx-espera">
      <div class="gx-cod"><small>Código da sala</small><b>${esc(S.codigoSala || "")}</b><small>Passe o código para a galera entrar</small></div>
      <h4>Jogadores (${n}/${v.max})</h4>
      <div class="gx-lista">${v.jogadores.map(j => `<div class="gx-jog">${avatar(j.id)}<span>${esc(j.nome)}${j.id === v.host ? " <i>👑 criou</i>" : ""}</span>
        ${x1 && v.cfg.modo === "investimento" ? `<em>${v.cfg.aposta[j.id] ? `α$ ${v.cfg.aposta[j.id]}${v.cfg.pronto[j.id] ? " ✓" : ""}` : "—"}</em>` : ""}</div>`).join("")}</div>
      ${x1 ? esperaX1(v, souHost) : ""}
      ${n < v.min ? `<p class="gx-aviso">Precisa de pelo menos ${v.min} jogador${v.min > 1 ? "es" : ""} para começar.</p>` : ""}
      ${souHost ? `<button class="btn amarelo" id="gx-ini" ${n < v.min ? "disabled" : ""}>▶ Começar partida</button>` : `<p class="gx-aviso">Aguardando ${esc(pr(nomeJ(v.host)))} começar…</p>`}
      <button class="btn claro" id="gx-sair2">Sair da sala</button>
      <details class="gx-regras"><summary>Como jogar</summary><ol>${INFO[v.jogo].regras.map(r => `<li>${esc(r)}</li>`).join("")}</ol></details></div>`;
  ligarSair(); $("#gx-sair2").onclick = () => $("#gx-sair").click();
  const ini = $("#gx-ini"); if (ini) ini.onclick = async () => { ini.disabled = true; await agir("iniciar"); ini.disabled = false; };
  if (x1) ligarEsperaX1(v, souHost);
}
function esperaX1(v, souHost){
  const c = v.cfg, inv = c.modo === "investimento";
  return `<div class="bloco gx-x1cfg"><h4>Regras do duelo</h4>
    ${souHost ? `<label>Categorias</label><div class="gx-chips">${Object.entries(CATS).map(([k, t]) => `<button class="chip ${c.categorias.includes(k) ? "on" : ""}" data-cat="${k}">${t}</button>`).join("")}</div>
      <label>Perguntas</label><div class="gx-chips">${[5, 10].map(n => `<button class="chip ${c.rodadas === n ? "on" : ""}" data-rod="${n}">${n}</button>`).join("")}</div>
      <label>Valendo</label><div class="gx-chips"><button class="chip ${!inv ? "on" : ""}" data-modo="banco">🏦 Prêmio do banco</button><button class="chip ${inv ? "on" : ""}" data-modo="investimento">⚔️ Com investimento</button></div>`
    : `<p>${c.categorias.map(k => CATS[k]).join(" · ")}<br>${c.rodadas} perguntas · ${inv ? "⚔️ com investimento" : "🏦 prêmio do banco"}</p>`}
    ${inv ? `<div class="gx-inv"><label>Quanto você coloca? (máx. α$ ${S.x1max || 50}, até metade do seu saldo)</label>
      <div class="linha2"><input id="gx-val" type="number" min="1" max="${S.x1max || 50}" inputmode="numeric" value="${c.aposta[EU()] || ""}" placeholder="α$"><button class="btn claro" id="gx-apostar" style="margin:0">Definir</button></div>
      ${c.aposta[EU()] && !c.pronto[EU()] ? `<button class="btn amarelo" id="gx-conf">✓ Concordo com os valores</button>` : ""}
      <p class="gx-miud">Os valores ficam guardados pelo banco durante a partida. Quem vencer leva tudo; empate devolve.</p></div>` : ""}</div>`;
}
function ligarEsperaX1(v, souHost){
  const c = v.cfg, mud = d => agir("config", Object.assign({ categorias: c.categorias, rodadas: c.rodadas, modo: c.modo }, d));
  $$("[data-cat]").forEach(b => b.onclick = () => { const k = b.dataset.cat, s = new Set(c.categorias); s.has(k) ? s.delete(k) : s.add(k); if (!s.size) return toast("Deixe pelo menos uma categoria."); mud({ categorias: [...s] }); });
  $$("[data-rod]").forEach(b => b.onclick = () => mud({ rodadas: Number(b.dataset.rod) }));
  $$("[data-modo]").forEach(b => b.onclick = () => mud({ modo: b.dataset.modo }));
  const ap = $("#gx-apostar"); if (ap) ap.onclick = () => agir("apostar", { valor: Number($("#gx-val").value) });
  const cf = $("#gx-conf"); if (cf) cf.onclick = () => agir("confirmar", {});
}

function desenharFim(v, el){
  S.chave = null; protegerTela(false); if (window._desParar) window._desParar(); document.body.classList.remove("gx-cheia");
  const r = v.resultado || { titulo: "Fim de jogo", ranking: [] }, eu = r.ranking.find(x => x.id === EU());
  el.innerHTML = cab(v) + `<div class="gx-fim"><div class="gx-trofeu">${r.cancelada ? "🏁" : eu && eu.premio > 0 ? "🏆" : "🎉"}</div><h3>${esc(r.titulo)}</h3>
    ${r.motivo ? `<p class="gx-motivo">${esc(r.motivo)}</p>` : ""}
    ${eu && eu.premio > 0 ? `<div class="gx-ganhou">Você ganhou <b>α$ ${eu.premio}</b>!${eu.teto ? "<small>(chegou no limite de prêmios de hoje)</small>" : ""}</div>` : ""}
    ${eu && eu.teto && !eu.premio ? `<p class="gx-miud">Você já chegou no limite de prêmios dos games hoje. Amanhã tem mais!</p>` : ""}
    <div class="gx-rank">${r.ranking.map((x, i) => `<div class="gx-rk ${x.id === EU() ? "eu" : ""}"><span class="gx-pos">${i + 1}º</span>${avatar(x.id, 30)}<span class="gx-rkn"><b>${esc(x.nome)}</b>${x.info ? `<small>${esc(x.info)}</small>` : ""}</span>
      ${x.pontos != null && v.jogo !== "sinal" && v.jogo !== "meiapista" ? `<em>${x.pontos} pts</em>` : ""}${x.premio > 0 ? `<em class="ag">+α$ ${x.premio}</em>` : ""}</div>`).join("")}</div>
    <button class="btn amarelo" id="gx-denovo">Jogar de novo</button><button class="btn claro" id="gx-volta">Voltar aos games</button></div>`;
  $("#gx-sair").onclick = () => { fecharSala(); window.abrirGame(v.jogo); };
  $("#gx-volta").onclick = () => { fecharSala(); window.voltarGames(); };
  $("#gx-denovo").onclick = () => { fecharSala(); criar(v.jogo, el, v.jogo === "x1" ? { categorias: v.cfg.categorias, rodadas: v.cfg.rodadas, modo: v.cfg.modo } : null); };
}

/* ---------- lobby de cada jogo ---------- */
async function criar(jogo, el, cfg){
  try { const r = await fnJogos({ acao: "criar", jogo, cfg }); S.codigoSala = r.codigo; abrirSala(el, r.partida, { v: r.v, visao: r.visao }); }
  catch (e) { toast(e.message); }
}
async function entrarCodigo(cod, el){
  try { const r = await fnJogos({ acao: "entrar", codigo: String(cod).trim() }); S.codigoSala = String(cod).trim(); abrirSala(el, r.partida, { v: r.v, visao: r.visao }); }
  catch (e) { toast(e.message); }
}
window.abrirGame = async function(jogo, alvo){
  const el = alvo || $("#gm-c") || S.el; S.el = el; S.jogoLobby = jogo; fecharSala();
  if (jogo === "bomba") return window.bombaRelogio(el);
  el.innerHTML = `<div class="vazio">Carregando…</div>`;
  let l; try { l = await rpc("games_lobby", { p_token: sessao.token }); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  S.x1max = l.x1 && l.x1.max; const cfg = (l.cfg || {})[jogo] || { ligado: true, premio: 0 };
  const abertas = l.abertas.filter(s => s.jogo === jogo), minhas = l.minhas.filter(s => s.jogo === jogo);
  el.innerHTML = `<div class="gx-lobby"><div class="gx-hero"><span>${INFO[jogo].ic}</span><div><b>${esc(NOMES[jogo])}</b>
      <small>${cfg.premio ? `Vale até <b>α$ ${cfg.premio}</b> do banco${jogo === "x1" ? " (ou o pote, no modo com investimento)" : ""}` : "Vale a honra (e a resenha)!"} · Prêmios dos games hoje: α$ ${l.ganho_hoje} de ${l.teto}</small></div></div>
    <ol class="gx-reg">${INFO[jogo].regras.map(r => `<li>${esc(r)}</li>`).join("")}</ol>
    ${cfg.ligado ? `<button class="btn amarelo" id="gx-criar">+ Criar sala</button>
      <div class="bloco"><label>Entrar com o código</label><div class="linha2"><input id="gx-cod" inputmode="numeric" maxlength="4" placeholder="ex.: 4821"><button class="btn amarelo" id="gx-ent" style="margin:0">Entrar</button></div></div>`
      : `<div class="bloco"><p>Esse jogo está pausado pela organização agora. 🙏</p></div>`}
    ${minhas.length ? `<h2>Minhas partidas</h2>${minhas.map(s => `<button class="jg-sala" data-id="${s.id}" data-cod="${s.codigo}"><span class="jg-ic">${INFO[jogo].ic}</span><span class="jg-tx"><b>Sala ${s.codigo}</b><small>${s.status === "jogo" ? "em andamento — toque para voltar" : "esperando jogadores"} · ${s.n} jogador(es)</small></span><span class="jg-cod">${s.codigo}</span></button>`).join("")}` : ""}
    <h2>Salas esperando jogadores</h2>${abertas.length ? abertas.map(s => `<button class="jg-sala" data-cod="${s.codigo}"><span class="jg-ic">${INFO[jogo].ic}</span><span class="jg-tx"><b>Sala de ${esc(pr(s.host))}</b><small>${s.n}/${s.max} jogadores${s.modo === "investimento" ? " · ⚔️ com investimento" : ""}</small></span><span class="jg-cod">${s.codigo}</span></button>`).join("") : `<div class="vazio">Nenhuma sala aberta. Crie uma e chame a galera!</div>`}</div>`;
  const c = $("#gx-criar"); if (c) c.onclick = () => { c.disabled = true; criar(jogo, el); };
  const en = $("#gx-ent"); if (en) en.onclick = () => entrarCodigo($("#gx-cod").value, el);
  el.querySelectorAll(".jg-sala").forEach(b => b.onclick = () => { S.codigoSala = b.dataset.cod; if (b.dataset.id) abrirSala(el, Number(b.dataset.id)); else entrarCodigo(b.dataset.cod, el); });
};

/* ---------- peças comuns ---------- */
const timer = (ate, txt = "") => `<span class="gx-timer">${txt}<b data-ate="${ate}">--</b></span>`;
const barra = (de, ate) => `<div class="gx-barra"><i data-barra="${de},${ate}"></i></div>`;
function pista(p, nome){
  if (!p) return "";
  let h = `<div class="gx-pista"><h4>${esc(p.titulo || "")}</h4>`;
  if (p.texto) h += `<div class="gx-ptxt ${p.mono ? "mono" : ""} ${p.grande ? "grande" : ""}">${esc(p.texto)}</div>`;
  if (p.lista) h += `<ul>${p.lista.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  if (p.legenda) h += `<div class="gx-leg">${p.legenda.map(x => `<span>${esc(x)}</span>`).join("")}</div>`;
  if (p.grade) h += `<table class="gx-grade"><tr><th></th>${"ABCDE".split("").map(c => `<th>${c}</th>`).join("")}</tr>${[0, 1, 2, 3, 4].map(r => `<tr><th>${r + 1}</th>${[0, 1, 2, 3, 4].map(c => `<td>${p.grade[r * 5 + c]}</td>`).join("")}</tr>`).join("")}</table>`;
  if (p.alfabeto) h += `<div class="gx-alfa">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c => `<span>${c}</span>`).join("")}</div>`;
  if (p.extra) h += `<p class="gx-extra">${esc(p.extra)}</p>`;
  if (p.dica) h += `<p class="gx-extra">${esc(p.dica)}</p>`;
  h += `</div>`;
  if (p.ordenar) h += `<div class="gx-ord" data-n="${p.ordenar.length}">${p.ordenar.map((x, i) => `<button class="gx-och" data-o="${esc(x)}">${esc(x)}</button>`).join("")}</div><div class="gx-ordsel"></div><button class="btn claro gx-ordlimpa" type="button">Recomeçar a ordem</button>`;
  else if (p.opcoes) h += `<div class="gx-ops">${p.opcoes.map(o => `<button class="gx-op" data-r="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  else h += `<div class="gx-resp"><input id="gx-r" ${p.numerico ? 'inputmode="numeric"' : 'autocapitalize="characters"'} autocomplete="off" placeholder="${esc(p.pede || "Resposta")}"><button class="btn amarelo" id="gx-env">Responder</button></div>`;
  return h;
}
function ligarPista(enviar){
  const inp = $("#gx-r"), b = $("#gx-env");
  if (b) { b.onclick = () => { if (inp.value.trim()) enviar(inp.value.trim()); }; inp.onkeydown = e => { if (e.key === "Enter") b.click(); }; }
  $$(".gx-op").forEach(o => o.onclick = () => enviar(o.dataset.r));
  const ord = $(".gx-ord");
  if (ord) { const n = Number(ord.dataset.n), sel = [], ver = () => { $(".gx-ordsel").innerHTML = sel.map((x, i) => `<span>${i + 1}. ${esc(x)}</span>`).join(""); };
    $$(".gx-och").forEach(o => o.onclick = () => { if (o.disabled) return; o.disabled = true; sel.push(o.dataset.o); ver(); if (sel.length === n) enviar(sel.slice()); });
    $(".gx-ordlimpa").onclick = () => { sel.length = 0; $$(".gx-och").forEach(o => o.disabled = false); ver(); }; }
}

/* ================= renderizadores ================= */
const RENDER = {};

/* ----- X1 ----- */
RENDER.x1 = {
  chave: v => JSON.stringify([v.g.i, v.g.f, v.g.minha, v.g.pts, v.g.quem]),
  html(v, el) {
    const g = v.g, [a, b] = v.jogadores, q = g.pergunta, rev = g.f === "revelar";
    el.innerHTML = cab(v) + `<div class="x1">
      <div class="x1-placar">${[a, b].map(j => `<div class="x1-p ${g.quem === j.id && rev ? "pontuou" : ""}">${avatar(j.id, 40)}<b>${esc(pr(j.nome))}</b><span>${g.pts[j.id]} pts</span></div>`).join(`<div class="x1-vs">VS<small>${g.i + 1}/${g.total}</small>${g.pote ? `<em>pote α$ ${g.pote}</em>` : ""}</div>`)}</div>
      ${g.f === "pergunta" ? barra(g.ini, g.fim) : `<div class="gx-barra"><i style="width:0"></i></div>`}
      <div id="x1-cont" class="x1-cont ${agoraSrv() >= g.ini || rev ? "hidden" : ""}">Prepare-se… <b data-ate="${g.ini}" data-fmt="s"></b></div>
      <div class="x1-q ${agoraSrv() >= g.ini || rev ? "" : "hidden"}" ${g.f === "pergunta" ? `data-revela="${g.ini}"` : ""}>
        <small>${esc(q.cat)}</small><h3>${esc(q.texto)}</h3>
        <div class="x1-ops">${q.opcoes.map((o, i) => `<button class="x1-op ${rev && i === g.correta ? "certa" : ""} ${g.minha === i ? "errada" : ""}" data-op="${i}" ${g.minha !== null || rev ? "disabled" : ""}>${"ABCD"[i]}) ${esc(o)}</button>`).join("")}</div>
        <p class="x1-msg">${rev ? (g.quem ? (g.quem === EU() ? `⚡ Você foi mais rápido! +${g.ganhou} pts` : `⚡ ${esc(pr(nomeJ(g.quem)))} respondeu primeiro: +${g.ganhou} pts`) : "Ninguém acertou essa.") : g.minha !== null ? "❌ Errou! Torça para o outro errar também…" : ""}</p></div></div>`;
    ligarSair(); $$(".x1-op").forEach(o => o.onclick = () => { $$(".x1-op").forEach(x => x.disabled = true); agir("responder", { i: g.i, op: Number(o.dataset.op) }); });
  },
};

/* ----- Quem é o Infiltrado ----- */
RENDER.infiltrado = {
  chave: v => JSON.stringify([v.g.f, v.g.jaVotaram, v.g.meuVoto, !!v.g.opcoes]),
  html(v, el) {
    const g = v.g, souHost = v.host === EU();
    const carta = `<div class="inf-carta ${g.souInf ? "inf" : ""}" id="inf-carta"><small>Categoria: ${esc(g.cat)}</small>
      <div class="inf-seg"><b>${g.souInf ? "🕵️ Você é o INFILTRADO" : esc(g.palavra)}</b><small>${g.souInf ? "Ninguém pode descobrir! Escute as dicas e tente adivinhar a palavra." : "Dê dicas sem entregar a palavra."}</small></div>
      <div class="inf-tampa">Toque e segure para ver sua carta 👀</div></div>`;
    let corpo = "";
    if (g.f === "ver") corpo = `<p class="gx-centro">Todos vejam sua carta (sem mostrar para ninguém!) ${timer(g.ate)}</p>`;
    if (g.f === "dicas") corpo = `<div class="bloco"><h4>Hora das dicas — em roda, nesta ordem:</h4><ol class="inf-ordem">${g.ordem.map(id => `<li>${avatar(id, 26)} ${esc(nomeJ(id))}</li>`).join("")}</ol>
        <p>Cada um fala UMA palavra ou frase curta. Podem dar mais de uma volta! ${timer(g.ate, "Votação em ")}</p>
        ${souHost ? `<button class="btn amarelo" id="inf-votar">Ir para a votação agora</button>` : ""}</div>`;
    if (g.f === "votacao") corpo = `<div class="bloco"><h4>Quem é o infiltrado? ${timer(g.ate)}</h4>
        <div class="gx-votos">${v.jogadores.filter(j => !j.saiu && j.id !== EU()).map(j => `<button class="gx-voto ${g.meuVoto === j.id ? "on" : ""}" data-alvo="${j.id}" ${g.meuVoto ? "disabled" : ""}>${avatar(j.id, 30)} ${esc(j.nome)}</button>`).join("")}</div>
        <p class="gx-miud">${g.jaVotaram.length}/${v.jogadores.filter(j => !j.saiu).length} já votaram</p></div>`;
    if (g.f === "chute") corpo = g.opcoes ? `<div class="bloco"><h4>Pegaram você! Última chance: qual é a palavra? ${timer(g.ate)}</h4><div class="gx-ops">${g.opcoes.map(o => `<button class="gx-op" data-p="${esc(o)}">${esc(o)}</button>`).join("")}</div></div>`
      : `<div class="bloco"><h4>🎯 ${esc(nomeJ(g.apuracao.alvo))} era o infiltrado!</h4><p>Agora ele tenta adivinhar a palavra… ${timer(g.ate)}</p></div>`;
    el.innerHTML = cab(v) + `<div class="inf">${carta}${corpo}</div>`;
    ligarSair();
    const c = $("#inf-carta"), mostra = on => c.classList.toggle("aberta", on);
    c.addEventListener("pointerdown", () => mostra(true)); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => c.addEventListener(ev, () => mostra(false)));
    const vb = $("#inf-votar"); if (vb) vb.onclick = () => agir("votar_agora");
    $$(".gx-voto").forEach(b => b.onclick = () => agir("votar", { alvo: b.dataset.alvo }));
    $$("[data-p]").forEach(b => b.onclick = () => agir("chutar", { palavra: b.dataset.p }));
  },
};

/* ----- Quem Sou Eu ----- */
RENDER.quemsou = {
  chave: v => JSON.stringify([v.g.acertou, v.g.trava, v.g.acertos, v.g.outros.map(o => o.acertou)]),
  html(v, el) {
    const g = v.g, travado = g.trava > agoraSrv();
    el.innerHTML = cab(v) + `<div class="qs"><div class="qs-topo">${timer(g.fim, "⏱ ")}<span>${g.acertos.length}/${v.jogadores.length} descobriram</span></div>
      <div class="qs-eu">${g.acertou ? `🎉 Você é <b>${esc(g.meu)}</b>!` : `Você é… <b>???</b><small>Pergunte à galera (só sim ou não!)</small>`}</div>
      <h4>Os personagens da galera</h4><div class="qs-outros">${g.outros.map(o => `<div class="qs-o ${o.acertou ? "ok" : ""}">${avatar(o.id, 30)}<span><small>${esc(pr(o.nome))} é</small><b>${esc(o.personagem)}</b></span>${o.acertou ? "✓" : ""}</div>`).join("")}</div>
      ${g.acertou ? "" : `<h4>Quem você acha que é? ${travado ? `<span class="gx-trava">aguarde ${timer(g.trava)}</span>` : ""}</h4>
        <div class="gx-ops">${g.opcoes.map(o => `<button class="gx-op" data-n="${esc(o)}" ${travado ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`}
      ${g.acertos.length ? `<p class="gx-miud">Ordem: ${g.acertos.map((a, i) => `${i + 1}º ${esc(pr(a.nome))}`).join(" · ")}</p>` : ""}</div>`;
    ligarSair();
    $$("[data-n]").forEach(b => b.onclick = () => { $$("[data-n]").forEach(x => x.disabled = true); agir("chutar", { nome: b.dataset.n }); });
    if (travado) setTimeout(() => { if (S.visao === v) { S.chave = null; desenhar(); } }, g.trava - agoraSrv() + 100);
  },
};

/* ----- Meia Pista ----- */
RENDER.meiapista = {
  chave: v => JSON.stringify([v.g.i, v.g.erros]),
  html(v, el) {
    const g = v.g;
    el.innerHTML = cab(v) + `<div class="mp"><div class="mp-topo"><span>Pista ${Math.min(g.i + 1, g.total)}/${g.total}</span><span>⏱ <b data-desde="${g.ini}" data-mais="${g.penal}">0:00</b></span><span>${g.erros} erro(s)</span></div>
      <div class="mp-dupla">🧩 Você e <b>${esc(pr(g.parceiro))}</b>: cada um tem METADE da pista. Conversem!</div>
      ${g.ultimo && !g.ultimo.ok ? `<p class="gx-erro">❌ “${esc(g.ultimo.txt)}” não é. +20 s</p>` : ""}
      ${pista(g.pista)}</div>`;
    ligarSair(); ligarPista(r => agir("responder", { i: g.i, resposta: r }));
  },
};

/* ----- Sinal Perdido ----- */
RENDER.sinal = {
  chave: v => JSON.stringify([v.g.i, v.g.erros, v.g.fimEm, !!v.g.dica, v.g.corrida]),
  html(v, el) {
    const g = v.g; if (g.espectador) { el.innerHTML = cab(v) + `<div class="vazio">Acompanhando a corrida…</div>`; return ligarSair(); }
    const barras = Array.from({ length: g.total }, (_, i) => `<i class="${i < g.i ? "on" : ""}"></i>`).join("");
    el.innerHTML = cab(v) + `<div class="sn">
      <div class="sn-sinal"><div class="sn-barras">${barras}</div><span>⏱ <b data-desde="${g.ini}" data-mais="${g.penal}">0:00</b></span></div>
      ${g.fimEm ? `<div class="sn-fim">📡 Antena reconectada!<small>Esperando a galera terminar…</small></div>` : `
      <p class="sn-hist">📻 ${esc(g.historia)}</p>
      ${g.relampago && g.relampago > agoraSrv() ? `<div class="sn-rel">⚡ PISTA RELÂMPAGO! Resolva em ${timer(g.relampago)} e ganhe −30 s</div>` : ""}
      ${g.ultimo && !g.ultimo.ok ? `<p class="gx-erro">❌ Resposta errada: +15 s</p>` : ""}
      <div class="sn-etapa">Etapa ${g.i + 1} de ${g.total}</div>
      ${pista(Object.assign({}, g.pista, { dica: g.dica ? "💡 " + g.dica : null }))}
      ${g.dica ? "" : `<button class="link sn-dica" id="sn-dica">💡 Pedir dica (+45 s)</button>`}`}
      ${g.corrida.length > 1 ? `<h4>Corrida</h4><div class="sn-corrida">${g.corrida.map(c => `<div><span>${esc(pr(c.nome))}</span><div class="sn-mini"><i style="width:${c.i / g.total * 100}%"></i></div>${c.fim ? "📡" : ""}</div>`).join("")}</div>` : ""}
      <div class="sn-apagao hidden" id="sn-apagao"><b>💡 QUEDA DE ENERGIA!</b><small>Espere a luz voltar… o tempo continua correndo.</small></div></div>`;
    ligarSair(); if (!g.fimEm) ligarPista(r => agir("responder", { i: g.i, resposta: r }));
    const d = $("#sn-dica"); if (d) d.onclick = () => agir("dica");
  },
};

/* ----- Stop Bíblico ----- */
RENDER.stop = {
  chave: v => JSON.stringify([v.g.r, v.g.f, v.g.cont, v.g.parou]),
  html(v, el) {
    const g = v.g, mostrar = g.todas;
    let corpo = "";
    if (g.f === "escrever" || g.f === "parando") {
      const antes = agoraSrv() < g.ini;
      corpo = `<div class="st-letra"><small>Letra</small><b>${antes ? "?" : g.letra}</b>${timer(g.f === "parando" ? g.ate : g.fim, "⏱ ")}</div>
        ${g.f === "parando" ? `<div class="st-parou">✋ STOP! ${g.parou ? esc(pr(nomeJ(g.parou))) + " parou a rodada." : "O tempo acabou."}</div>` : ""}
        <div class="st-campos">${g.cats.map((c, i) => `<label>${esc(c)}</label><input data-c="${i}" autocomplete="off" autocapitalize="words" maxlength="40" value="${esc((g.minhas || [])[i] || "")}" ${g.f === "parando" ? "disabled" : ""} placeholder="${antes ? "" : g.letra + "…"}">`).join("")}</div>
        ${g.f === "escrever" ? `<button class="btn amarelo st-stop" id="st-stop">✋ STOP!</button>` : ""}`;
    } else {
      corpo = `<div class="st-letra"><small>Letra</small><b>${g.letra}</b>${g.f === "revisar" ? timer(g.ate, "Contestar: ") : ""}</div>
        <p class="gx-miud">${g.f === "revisar" ? "Toque numa resposta que você acha que NÃO vale para contestar." : "Resultado da rodada"}</p>
        ${g.cats.map((c, ci) => `<div class="st-cat"><h5>${esc(c)}</h5>${mostrar.map(p => { const r = p.resps[ci] || "", k = `${p.id}|${ci}`, cont = (g.cont && g.cont[k]) || [];
          const val = g.valid ? g.valid[p.id][ci] : null;
          return `<button class="st-r ${cont.includes(EU()) ? "contra" : ""} ${val === false ? "inval" : val ? "val" : ""}" data-alvo="${p.id}" data-cat="${ci}" ${g.f !== "revisar" || !r || p.id === EU() ? "disabled" : ""}>
            <small>${esc(pr(p.nome))}</small>${esc(r || "—")}${cont.length ? ` <i>👎${cont.length}</i>` : ""}</button>`; }).join("")}</div>`).join("")}
        ${g.ganhos ? `<div class="st-ganhos">${v.jogadores.map(j => `<span>${esc(pr(j.nome))}: +${g.ganhos[j.id] || 0}${g.parou === j.id ? " (STOP +5)" : ""}</span>`).join("")}</div>` : ""}`;
    }
    el.innerHTML = cab(v) + `<div class="st"><div class="st-topo">Rodada ${g.r + 1}/${g.total} · ${v.jogadores.map(j => `${esc(pr(j.nome))} ${g.pts[j.id]}`).join(" · ")}</div>${corpo}</div>`;
    ligarSair();
    const ler = () => $$(".st-campos input").map(i => i.value.trim());
    let t = null; $$(".st-campos input").forEach(i => i.oninput = () => { clearTimeout(t); t = setTimeout(() => agir("enviar", { resps: ler() }, true), 1200); });
    const sb = $("#st-stop"); if (sb) sb.onclick = () => agir("stop", { resps: ler() });
    $$(".st-r").forEach(b => b.onclick = () => agir("contestar", { alvo: b.dataset.alvo, cat: Number(b.dataset.cat) }));
    if (g.f === "escrever" && agoraSrv() < g.ini) setTimeout(() => { S.chave = null; desenhar(); }, g.ini - agoraSrv() + 50);
    if (g.f === "parando") agir("enviar", { resps: ler() }, true);
  },
};

/* ----- Mímica ----- */
RENDER.mimica = {
  chave: v => JSON.stringify([v.g.f, v.g.ator, v.g.palavra, v.g.pts, v.g.turno]),
  html(v, el) {
    const g = v.g, souAtor = g.ator === EU(), eqNome = { A: "Mostarda", B: "Café" }, minhaVez = g.minha === g.vez;
    let corpo;
    if (g.f === "preparar") corpo = `<div class="mm-big">${souAtor ? "🎭 Sua vez de fazer a mímica!<small>Pegue o celular e vá para a frente da sua equipe.</small>" : `🎭 ${esc(pr(nomeJ(g.ator)))} vai fazer a mímica para a equipe ${eqNome[g.vez]}`}${timer(g.ate, "Começa em ")}</div>`;
    else if (g.f === "mimica") corpo = souAtor ? `<div class="mm-palavra"><small>Faça a mímica de:</small><b>${esc(g.palavra)}</b>${timer(g.ate, "⏱ ")}</div>
        <div class="mm-bts"><button class="btn claro" id="mm-pular" ${g.pulos >= 3 ? "disabled" : ""}>Pular (${3 - g.pulos})</button><button class="btn amarelo" id="mm-ok">✓ Acertaram!</button></div>`
      : minhaVez ? `<div class="mm-big">🗣️ Adivinhe em voz alta!<small>${esc(pr(nomeJ(g.ator)))} está fazendo a mímica.</small>${timer(g.ate, "⏱ ")}</div>`
      : `<div class="mm-palavra fiscal"><small>Equipe ${eqNome[g.vez]} jogando. A palavra é:</small><b>${esc(g.palavra)}</b><small>Fiscalize! Nada de falar ou apontar.</small>${timer(g.ate, "⏱ ")}</div>`;
    else corpo = `<div class="mm-big">⏰ Tempo!<small>${(g.acertadas || []).length} acerto(s) neste turno${(g.acertadas || []).length ? ": " + g.acertadas.map(esc).join(", ") : ""}</small></div>`;
    el.innerHTML = cab(v) + `<div class="mm"><div class="mm-placar">${["A", "B"].map(k => `<div class="mm-eq ${k === g.vez ? "vez" : ""} eq${k}"><b>${eqNome[k]}</b><span>${g.pts[k]}</span><small>${g.eq[k].map(id => esc(pr(nomeJ(id)))).join(", ")}</small></div>`).join("")}</div>
      <p class="gx-miud gx-centro">Turno ${Math.min(g.turno + 1, g.total)} de ${g.total} · você é da equipe ${eqNome[g.minha]}</p>${corpo}</div>`;
    ligarSair();
    const ok = $("#mm-ok"); if (ok) ok.onclick = () => { if (navigator.vibrate) navigator.vibrate(40); agir("acertou"); };
    const pu = $("#mm-pular"); if (pu) pu.onclick = () => agir("pular");
  },
};

/* ----- Desenha e Adivinha ----- */
let tracos = { turno: -1, desde: 0, lista: [], puxando: false };
RENDER.desenha = {
  chave: v => JSON.stringify([v.g.f, v.g.t, v.g.des, !!v.g.palavra, v.g.acertou]),
  manter: true,
  atualizar(v) { const g = v.g; const f = $("#ds-feed"); if (f) { f.innerHTML = feedHtml(g); f.scrollTop = 1e6; } const m = $("#ds-mask"); if (m && g.mask) m.textContent = g.mask.split("").join(" ");
    const p = $("#ds-pts"); if (p) p.innerHTML = ptsHtml(v); },
  html(v, el) {
    const g = v.g, souDes = g.souDes;
    if (tracos.turno !== g.t) tracos = { turno: g.t, desde: 0, lista: [], puxando: false };
    let topo;
    if (g.f === "escolher") topo = souDes ? `<div class="ds-escolha"><b>Escolha o que vai desenhar ${timer(g.ate)}</b>${g.opcoes.map((o, i) => `<button class="btn amarelo" data-k="${i}">${esc(o)}</button>`).join("")}</div>`
      : `<div class="ds-msg">✏️ ${esc(pr(nomeJ(g.des)))} está escolhendo a palavra… ${timer(g.ate)}</div>`;
    else if (g.f === "desenhar") topo = `<div class="ds-msg">${souDes ? `Desenhe: <b>${esc(g.palavra)}</b>` : g.acertou ? `✅ Você acertou: <b>${esc(g.palavra)}</b>` : `<span id="ds-mask" class="ds-mask">${(g.mask || "").split("").join(" ")}</span>`} ${timer(g.ate)}</div>`;
    else topo = `<div class="ds-msg">A palavra era <b>${esc(g.palavra || "")}</b></div>`;
    el.innerHTML = cab(v) + `<div class="ds"><div class="ds-pts" id="ds-pts">${ptsHtml(v)}</div>${topo}
      <div class="ds-tela"><canvas id="ds-c" width="1000" height="1000"></canvas></div>
      ${souDes && g.f === "desenhar" ? `<div class="ds-ferr">${["#2F1D14", "#E63946", "#2A9D8F", "#457B9D", "#F4A261", "#8AC926"].map((c, i) => `<button class="ds-cor ${i ? "" : "on"}" data-cor="${c}" style="background:${c}"></button>`).join("")}
        <button class="ds-tam" data-tam="6">fino</button><button class="ds-tam on" data-tam="14">médio</button><button class="ds-tam" data-tam="34">grosso</button><button class="ds-limpa" id="ds-limpa">🗑️</button></div>` : ""}
      ${!souDes && g.f === "desenhar" && !g.acertou ? `<div class="gx-resp"><input id="ds-chute" autocomplete="off" placeholder="Seu palpite…"><button class="btn amarelo" id="ds-env">Chutar</button></div>` : ""}
      <div class="ds-feed" id="ds-feed">${feedHtml(g)}</div></div>`;
    ligarSair();
    $$("[data-k]").forEach(b => b.onclick = () => agir("escolher", { k: Number(b.dataset.k) }));
    const ch = $("#ds-chute"); if (ch) { const env = () => { const t = ch.value.trim(); if (!t) return; ch.value = ""; agir("chute", { texto: t }); }; $("#ds-env").onclick = env; ch.onkeydown = e => { if (e.key === "Enter") env(); }; }
    const cv = $("#ds-c"); redesenhar(cv); if (souDes && g.f === "desenhar") pincel(cv, g.t); else puxarTracos(g.t);
    $("#ds-feed").scrollTop = 1e6;
  },
};
const feedHtml = g => g.feed.slice(-12).map(f => f.sis ? `<p class="sis">${esc(f.sis)}</p>` : f.ok ? `<p class="ok">✅ ${esc(f.nome)} acertou!</p>` : `<p><b>${esc(f.nome)}:</b> ${esc(f.txt)}${f.quase ? " <i>quase!</i>" : ""}</p>`).join("");
const ptsHtml = v => v.jogadores.map(j => `<span class="${j.id === v.g.des ? "des" : ""}">${esc(pr(j.nome))} <b>${v.g.pts[j.id]}</b></span>`).join("");
function linha(ctx, t){ if (t.limpar) { ctx.clearRect(0, 0, 1000, 1000); return; } ctx.strokeStyle = t.c; ctx.lineWidth = t.w; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); t.p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (t.p.length === 1) ctx.lineTo(t.p[0][0] + .1, t.p[0][1]); ctx.stroke(); }
function redesenhar(cv){ const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, 1000, 1000); tracos.lista.forEach(t => t.limpar ? (c.fillStyle = "#fff", c.fillRect(0, 0, 1000, 1000)) : linha(c, t)); }
async function puxarTracos(turno){
  if (tracos.puxando) return; tracos.puxando = true;
  const loop = async () => {
    const cv = $("#ds-c"); if (!cv || !S.visao || S.visao.jogo !== "desenha" || tracos.turno !== turno || S.visao.g.souDes && S.visao.g.f === "desenhar") { tracos.puxando = false; return; }
    try { const l = await rpc("games_tracos", { p_token: sessao.token, p_partida: S.id, p_turno: turno, p_desde: tracos.desde });
      const c = cv.getContext("2d"); for (const x of l) { tracos.desde = x.id; for (const t of x.d.t || []) { tracos.lista.push(t); if (t.limpar) { c.fillStyle = "#fff"; c.fillRect(0, 0, 1000, 1000); } else linha(c, t); } } } catch (e) {}
    setTimeout(loop, 500);
  };
  loop();
}
function pincel(cv, turno){
  let cor = "#2F1D14", tam = 14, atual = null, fila = [];
  const pos = ev => { const r = cv.getBoundingClientRect(); return [Math.round((ev.clientX - r.left) / r.width * 1000), Math.round((ev.clientY - r.top) / r.height * 1000)]; };
  const ctx = cv.getContext("2d");
  cv.onpointerdown = ev => { cv.setPointerCapture(ev.pointerId); atual = { c: cor, w: tam, p: [pos(ev)] }; linha(ctx, atual); };
  cv.onpointermove = ev => { if (!atual) return; const p = pos(ev), u = atual.p[atual.p.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 4) return; atual.p.push(p); linha(ctx, { c: atual.c, w: atual.w, p: [u, p] }); };
  const fim = () => { if (atual) { fila.push(atual); tracos.lista.push(atual); atual = null; } };
  cv.onpointerup = cv.onpointercancel = fim;
  $$(".ds-cor").forEach(b => b.onclick = () => { cor = b.dataset.cor; $$(".ds-cor").forEach(x => x.classList.toggle("on", x === b)); });
  $$(".ds-tam").forEach(b => b.onclick = () => { tam = Number(b.dataset.tam); $$(".ds-tam").forEach(x => x.classList.toggle("on", x === b)); });
  $("#ds-limpa").onclick = () => { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 1000, 1000); fila.push({ limpar: 1 }); tracos.lista.push({ limpar: 1 }); };
  const envio = setInterval(async () => {
    if (!document.body.contains(cv)) return clearInterval(envio);
    const pend = fila.splice(0); if (atual && atual.p.length > 1) { pend.push({ c: atual.c, w: atual.w, p: atual.p.slice() }); atual = { c: atual.c, w: atual.w, p: [atual.p[atual.p.length - 1]] }; }
    if (!pend.length) return;
    try { await rpc("games_traco", { p_token: sessao.token, p_partida: S.id, p_turno: turno, p_dados: { t: pend } }); } catch (e) {}
  }, 400);
}

/* ----- Reconectado: o tabuleiro ----- */
const CON = { deus: ["🙏", "Deus"], familia: ["🏠", "Família"], amigos: ["🤝", "Amigos"], proposito: ["🎯", "Propósito"] };
const ICASA = { fogueira: "🔥", deus: "🙏", familia: "🏠", amigos: "🤝", proposito: "🎯", bencao: "✨", semsinal: "📵", agape: "💛", trilha: "🥾", troca: "🔄" };
function celulaXY(i){ // 24 casas no contorno de uma grade 7x7, começando no canto de baixo à esquerda e subindo
  if (i <= 6) return [0, 6 - i]; if (i <= 12) return [i - 6, 0]; if (i <= 18) return [6, i - 12]; return [6 - (i - 18), 6];
}
RENDER.tabuleiro = {
  chave: v => JSON.stringify([v.g.f, v.g.jog, v.g.pos, v.g.con, v.g.semSinal, v.g.log.length, v.g.dado, !!v.g.resp]),
  html(v, el) {
    const g = v.g, minha = g.jog === EU();
    const cel = g.casas.map((c, i) => { const [x, y] = celulaXY(i); const aqui = g.ordem.filter(id => g.pos[id] === i);
      return `<div class="tb-c t-${c.t}" style="grid-column:${x + 1};grid-row:${y + 1}"><span class="tb-ic">${ICASA[c.t]}</span><small>${esc(c.n)}</small>
        <div class="tb-pecas">${aqui.map(id => `<i style="background:${corJ(id)}" title="${esc(nomeJ(id))}">${esc(pr(nomeJ(id))[0])}</i>`).join("")}</div></div>`; }).join("");
    let acao = "";
    if (g.f === "rolar") acao = minha ? `<button class="btn amarelo tb-rolar" id="tb-rolar">🎲 Rolar o dado</button>${timer(g.ate)}` : `<p>Vez de <b>${esc(pr(nomeJ(g.jog)))}</b> ${timer(g.ate)}</p>`;
    else if (g.f === "pergunta") acao = `<div class="tb-q"><small>Conexão ${esc(g.pergunta.con)} ${timer(g.ate)}</small><b>${esc(g.pergunta.texto)}</b>
        ${minha ? `<div class="gx-ops">${g.pergunta.opcoes.map((o, i) => `<button class="gx-op" data-op="${i}">${esc(o)}</button>`).join("")}</div>` : `<p class="gx-miud">${esc(pr(nomeJ(g.jog)))} está respondendo…</p>`}</div>`;
    else if (g.f === "escolher") acao = minha ? `<div class="tb-q"><b>${g.escolhaTipo === "agape" ? "💛 Ágape! Escolha quem vai avançar 2 casas:" : "🔄 Troca! Escolha com quem trocar de lugar:"}</b>${timer(g.ate)}
        <div class="gx-votos">${g.alvos.map(id => `<button class="gx-voto" data-alvo="${id}">${avatar(id, 26)} ${esc(pr(nomeJ(id)))}</button>`).join("")}</div></div>` : `<p>${esc(pr(nomeJ(g.jog)))} está escolhendo… ${timer(g.ate)}</p>`;
    else acao = g.dado ? `<div class="tb-dado">🎲 ${g.dado}</div>` : "";
    if (g.resp && g.f === "mostrar") acao += `<p class="${g.resp.ok ? "gx-ok" : "gx-erro"}">${g.resp.ok ? "✅ Acertou!" : "❌ Errou!"}</p>`;
    const orar = g.semSinal.filter(id => id !== EU());
    el.innerHTML = cab(v) + `<div class="tb">
      <div class="tb-grade">${cel}<div class="tb-meio">${acao}</div></div>
      ${orar.length ? `<div class="tb-orar">${orar.map(id => `<button class="btn claro" data-orar="${id}">🙏 Orar por ${esc(pr(nomeJ(id)))} (ele não perde a vez)</button>`).join("")}</div>` : ""}
      <div class="tb-jogs">${g.ordem.map(id => `<div class="tb-j ${id === g.jog ? "vez" : ""}">${avatar(id, 28)}<b>${esc(pr(nomeJ(id)))}</b><span>${Object.keys(CON).map(k => `<i class="${g.con[id].includes(k) ? "on" : ""}" title="${CON[k][1]}">${CON[k][0]}</i>`).join("")}</span>${g.semSinal.includes(id) ? "📵" : ""}</div>`).join("")}</div>
      <div class="tb-log">${g.log.slice().reverse().map(l => `<p>${esc(l.txt)}</p>`).join("")}</div>
      <p class="gx-miud gx-centro">A partida acaba em ${timer(g.fimJogo)}</p></div>`;
    ligarSair();
    const r = $("#tb-rolar"); if (r) r.onclick = () => { r.disabled = true; agir("rolar"); };
    $$("[data-op]").forEach(b => b.onclick = () => { $$("[data-op]").forEach(x => x.disabled = true); agir("responder", { op: Number(b.dataset.op) }); });
    $$(".tb-q [data-alvo]").forEach(b => b.onclick = () => agir("escolher", { alvo: b.dataset.alvo }));
    $$("[data-orar]").forEach(b => b.onclick = () => agir("orar", { alvo: b.dataset.orar }));
  },
};

/* ---------- painel do gerente ---------- */
window.gGamesPainel = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo; let d;
  try { d = await rpc("ger_games", { p_token: sessao.token }); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  const jogos = Object.keys(NOMES);
  el.innerHTML = `<div class="bloco rl-stats"><div><b>${d.hoje.partidas}</b><small>partidas hoje</small></div><div><b>α$ ${d.hoje.pago}</b><small>pagos hoje</small></div><div><b>α$ ${d.hoje.x1_pote}</b><small>investido no X1 hoje</small></div><div><b>${d.ativas.length}</b><small>salas abertas</small></div></div>
    <div class="bloco"><label>Teto de prêmios dos games por pessoa, por dia (α$)</label><input id="gg-teto" type="number" min="0" value="${d.teto}">
      <p class="gx-miud">Somando todos os jogos. O investimento do X1 não conta: ele é dinheiro dos próprios jogadores.</p></div>
    <div class="bloco"><h4 style="margin:0 0 6px">⚔️ X1 com investimento</h4>
      <label class="rl-lig"><input type="checkbox" id="gg-x1l" ${d.x1_ligada ? "checked" : ""}> Permitir partidas com investimento</label>
      <div class="linha2"><div><label>Máximo por partida (α$)</label><input id="gg-x1m" type="number" min="1" value="${d.x1_max}"></div><div><label>Partidas por pessoa/dia</label><input id="gg-x1d" type="number" min="0" value="${d.x1_por_dia}"></div></div>
      <p class="gx-miud">Ninguém pode investir mais do que a metade do próprio saldo.</p></div>
    <h3 style="margin:14px 2px 6px">Jogos</h3>
    ${jogos.map(k => `<div class="bloco gg-j"><label class="rl-lig"><input type="checkbox" data-lig="${k}" ${d.jogos[k] && d.jogos[k].ligado ? "checked" : ""}> ${INFO[k].ic} ${esc(NOMES[k])}</label>
      ${k === "bomba" ? `<p class="gx-miud">Joga num celular só, sem prêmio.</p>` : `<label>Prêmio${k === "tabuleiro" ? " do vencedor" : k === "mimica" || k === "desconectados" || k === "infiltrado" ? " por vencedor" : " máximo (1º lugar)"} (α$)</label><input type="number" min="0" data-pre="${k}" value="${d.jogos[k] ? d.jogos[k].premio : 0}">`}</div>`).join("")}
    <button class="btn amarelo" id="gg-salvar">Salvar configurações</button>
    <h3 style="margin:16px 2px 6px">Salas abertas agora</h3>
    ${d.ativas.length ? d.ativas.map(a => `<div class="bloco gg-sala"><b>${INFO[a.jogo] ? INFO[a.jogo].ic : "🎮"} ${esc(NOMES[a.jogo] || a.jogo)} · sala ${a.codigo}</b><small>${a.status === "jogo" ? "em andamento" : "esperando"} · ${esc(a.nomes || "")}</small><button class="link" data-enc="${a.id}">Encerrar</button></div>`).join("") : `<div class="vazio">Nenhuma sala aberta.</div>`}
    <h3 style="margin:16px 2px 6px">Banco de perguntas (X1 e tabuleiro)</h3>
    <div class="gx-chips">${Object.entries(CATS).map(([k, t]) => `<button class="chip" data-pc="${k}">${t} (${(d.perguntas || {})[k] || 0})</button>`).join("")}</div><div id="gg-perg"></div>`;
  $("#gg-salvar").onclick = async () => {
    const jg = {}; jogos.forEach(k => { const pre = el.querySelector(`[data-pre="${k}"]`); jg[k] = { ligado: el.querySelector(`[data-lig="${k}"]`).checked, premio: pre ? Number(pre.value) : 0 }; });
    try { await rpc("ger_games_salvar", { p_token: sessao.token, p_dados: { teto: Number($("#gg-teto").value), x1_ligada: $("#gg-x1l").checked, x1_max: Number($("#gg-x1m").value), x1_por_dia: Number($("#gg-x1d").value), jogos: jg } }); toast("Games salvos ✔"); }
    catch (e) { toast(e.message); }
  };
  el.querySelectorAll("[data-enc]").forEach(b => b.onclick = async () => { try { await fnJogos({ acao: "encerrar", partida: Number(b.dataset.enc) }); toast("Partida encerrada."); window.gGamesPainel(el); } catch (e) { toast(e.message); } });
  el.querySelectorAll("[data-pc]").forEach(b => b.onclick = () => { el.querySelectorAll("[data-pc]").forEach(x => x.classList.toggle("on", x === b)); perguntasCat(b.dataset.pc); });
  async function perguntasCat(cat){
    const box = $("#gg-perg"); box.innerHTML = `<div class="vazio">Carregando…</div>`;
    const l = await rpc("ger_perguntas", { p_token: sessao.token, p_cat: cat });
    const form = (q = { pergunta: "", opcoes: ["", "", "", ""], correta: 0, ativa: true }) => `<div class="bloco gg-form"><textarea id="pq-t" placeholder="Pergunta">${esc(q.pergunta)}</textarea>
      ${q.opcoes.map((o, i) => `<div class="gg-op"><input type="radio" name="pq-c" value="${i}" ${q.correta === i ? "checked" : ""}><input id="pq-o${i}" value="${esc(o)}" placeholder="Opção ${"ABCD"[i]}"></div>`).join("")}
      <p class="gx-miud">Marque a bolinha da resposta certa. As opções aparecem embaralhadas no jogo.</p>
      ${q.id ? `<label class="rl-lig"><input type="checkbox" id="pq-a" ${q.ativa ? "checked" : ""}> Ativa</label>` : ""}
      <button class="btn amarelo" id="pq-s">${q.id ? "Salvar pergunta" : "Adicionar pergunta"}</button></div>`;
    box.innerHTML = form() + l.map(q => `<div class="bloco gg-q ${q.ativa ? "" : "off"}" data-q="${q.id}"><b>${esc(q.pergunta)}</b><small>✓ ${esc(q.opcoes[q.correta])}${q.ativa ? "" : " · desativada"}</small></div>`).join("");
    const ligar = (id) => { $("#pq-s").onclick = async () => { try { await rpc("ger_pergunta_salvar", { p_token: sessao.token, p_id: id || null, p_cat: cat, p_pergunta: $("#pq-t").value,
        p_opcoes: [0, 1, 2, 3].map(i => $("#pq-o" + i).value), p_correta: Number((el.querySelector("[name=pq-c]:checked") || {}).value || 0), p_ativa: $("#pq-a") ? $("#pq-a").checked : true }); toast("Pergunta salva ✔"); perguntasCat(cat); } catch (e) { toast(e.message); } }; };
    ligar(null);
    box.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const q = l.find(x => String(x.id) === b.dataset.q); box.querySelector(".gg-form").outerHTML = form(q); ligar(q.id); box.scrollIntoView({ behavior: "smooth" }); });
  }
};

/* ---------- registra renderizador externo (Os Desconectados) ---------- */
window.gRegistrar = (jogo, r) => { RENDER[jogo] = r; };
window._gAplicar = aplicar;
window.gUtil = { EU, cab, ligarSair, avatar, timer, corJ, nomeJ, agoraSrv, agir, S, pr, desenhar, relogios, mmss };

/* ---------- estilos ---------- */
const css = document.createElement("style");
css.textContent = `
.gx-cab{display:flex;align-items:center;gap:10px;margin:6px 0 10px}.gx-cab b{flex:1;font-size:17px;font-weight:900}
.gx-sair{width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.08);font-size:16px;cursor:pointer;color:inherit}
html.noite .gx-sair{background:rgba(255,255,255,.1)}.gx-lock{font-size:14px;opacity:.6}
.gx-av{display:inline-grid;place-items:center;border-radius:50%;color:#fff;font-weight:900;flex:none;text-transform:uppercase}
.gx-lobby .gx-hero{display:flex;gap:12px;align-items:center;padding:16px;border-radius:20px;background:linear-gradient(135deg,#4A3024,#7A5641);color:#fff;margin:6px 0 8px}
.gx-hero>span{font-size:40px}.gx-hero b{display:block;font-size:20px;font-weight:900;color:var(--mostarda)}.gx-hero small{display:block;font-size:12.5px;color:#F1E5D6;margin-top:3px;line-height:1.4}
.gx-reg{margin:6px 0 12px 18px;padding:0;font-size:14px;line-height:1.45}.gx-reg li{margin:3px 0}
.gx-espera{text-align:center}.gx-cod{background:var(--cafe);color:#fff;border-radius:18px;padding:14px;margin-bottom:12px}
.gx-cod b{display:block;font-size:44px;letter-spacing:8px;color:var(--mostarda);font-weight:900}.gx-cod small{display:block;font-size:12.5px;color:#E9DCCF}
.gx-lista{display:flex;flex-direction:column;gap:6px;text-align:left;margin-bottom:10px}.gx-jog{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:var(--creme);border:1px solid var(--linha)}
html.noite .gx-jog{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}
.gx-jog>span:not(.gx-av){flex:1;font-weight:700}.gx-jog i{font-style:normal;font-size:12px;color:var(--cinza)}.gx-jog em{font-style:normal;font-weight:900}
.gx-aviso{color:var(--cinza);font-size:14px}.gx-miud{font-size:12.5px;color:var(--cinza);margin:6px 2px}.gx-centro{text-align:center}
.gx-regras{text-align:left;margin-top:12px}.gx-regras summary{font-weight:800;cursor:pointer}
.gx-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.gx-x1cfg{text-align:left}.gx-x1cfg h4{margin:0 0 6px}
.gx-timer{display:inline-flex;gap:4px;align-items:center;font-weight:800;white-space:nowrap}.gx-timer b{font-variant-numeric:tabular-nums}.gx-timer b.urg,b.urg{color:#C8402E}
.gx-barra{height:8px;border-radius:8px;background:rgba(0,0,0,.08);overflow:hidden;margin:8px 0}.gx-barra i{display:block;height:100%;background:linear-gradient(90deg,#E63946,#F5C23F);transition:width .25s linear}
.gx-ops{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.gx-op{padding:13px 8px;border-radius:14px;border:2px solid var(--linha);background:var(--creme);font:inherit;font-weight:800;color:inherit;cursor:pointer}
html.noite .gx-op{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14)}.gx-op:disabled{opacity:.5}
.gx-resp{display:flex;gap:8px;margin:10px 0}.gx-resp input{flex:1;min-width:0;margin:0}.gx-resp .btn{margin:0;width:auto;padding:0 16px}
.gx-erro{color:#C8402E;font-weight:800;margin:6px 0}.gx-ok{color:#2E7D4F;font-weight:800;margin:6px 0}
.gx-votos{display:flex;flex-direction:column;gap:6px;margin:8px 0}.gx-voto{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;border:2px solid var(--linha);background:var(--creme);font:inherit;font-weight:800;color:inherit;text-align:left;cursor:pointer}
html.noite .gx-voto{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.12)}.gx-voto.on{border-color:var(--mostarda);background:rgba(245,194,63,.2)}
.gx-fim{text-align:center}.gx-trofeu{font-size:64px}.gx-fim h3{margin:4px 0 6px;font-size:22px}.gx-motivo{color:var(--cinza);margin:0 0 8px}
.gx-ganhou{background:linear-gradient(100deg,#F5C23F,#FFD05C);color:#2F1D14;border-radius:16px;padding:12px;font-size:18px;margin:8px 0}.gx-ganhou small{display:block;font-size:12px}
.gx-rank{text-align:left;margin:10px 0}.gx-rk{display:flex;align-items:center;gap:8px;padding:8px;border-bottom:1px solid var(--linha)}.gx-rk.eu{background:rgba(245,194,63,.15);border-radius:12px}
.gx-pos{width:26px;font-weight:900}.gx-rkn{flex:1;min-width:0}.gx-rkn b{display:block}.gx-rkn small{color:var(--cinza);font-size:12px}.gx-rk em{font-style:normal;font-weight:900;margin-left:6px}.gx-rk em.ag{color:#2E7D4F}
.gx-pista{background:var(--creme);border:1px solid var(--linha);border-radius:16px;padding:12px;margin:8px 0}html.noite .gx-pista{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}
.gx-pista h4{margin:0 0 6px}.gx-pista ul{margin:4px 0 0 18px;padding:0}.gx-pista li{margin:4px 0}
.gx-ptxt{font-size:18px;font-weight:800;word-break:break-word}.gx-ptxt.mono{font-family:monospace;font-size:26px;letter-spacing:4px}.gx-ptxt.grande{font-size:30px;letter-spacing:6px;line-height:1.4}
.gx-leg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}.gx-leg span{background:rgba(245,194,63,.18);border-radius:8px;padding:6px;text-align:center;font-weight:800;font-size:16px}
.gx-grade{border-collapse:collapse;margin:6px auto}.gx-grade td,.gx-grade th{width:40px;height:40px;text-align:center;font-weight:900;font-size:18px;border:1px solid var(--linha)}.gx-grade th{background:rgba(245,194,63,.2);font-size:14px}
.gx-alfa{display:flex;flex-wrap:wrap;gap:3px;margin-top:8px}.gx-alfa span{width:24px;height:26px;display:grid;place-items:center;border-radius:6px;background:rgba(0,0,0,.06);font-weight:800;font-size:13px}
.gx-extra{font-weight:700;margin:8px 0 0}
.gx-ord{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.gx-och{padding:10px 12px;border-radius:12px;border:2px solid var(--linha);background:var(--creme);font:inherit;font-weight:700;color:inherit;cursor:pointer}.gx-och:disabled{opacity:.35}
.gx-ordsel{display:flex;flex-direction:column;gap:3px;margin:6px 0;font-weight:800}.gx-ordlimpa{margin-top:4px}
.x1-placar{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px}.x1-p{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px;border-radius:16px;transition:background .3s}
.x1-p.pontuou{background:rgba(46,125,79,.2)}.x1-p b{font-size:15px}.x1-p span{font-size:22px;font-weight:900}
.x1-vs{text-align:center;font-weight:900;font-size:22px;color:var(--mostarda)}.x1-vs small{display:block;font-size:12px;color:var(--cinza)}.x1-vs em{display:block;font-style:normal;font-size:12px;color:#2E7D4F}
.x1-cont{text-align:center;font-size:20px;font-weight:900;padding:40px 0}.x1-cont b{display:block;font-size:56px;color:var(--mostarda)}
.x1-q small{color:var(--cinza);font-weight:800;font-size:12px;text-transform:uppercase;letter-spacing:.5px}.x1-q h3{margin:4px 0 10px;font-size:20px;line-height:1.3}
.x1-ops{display:flex;flex-direction:column;gap:8px}.x1-op{padding:14px;border-radius:14px;border:2px solid var(--linha);background:var(--creme);font:inherit;font-weight:800;font-size:16px;text-align:left;color:inherit;cursor:pointer}
html.noite .x1-op{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14)}.x1-op.certa{background:#2E7D4F;color:#fff;border-color:#2E7D4F;opacity:1}.x1-op.errada{background:#C8402E;color:#fff;border-color:#C8402E;opacity:1}
.x1-msg{text-align:center;font-weight:800;min-height:22px}
.inf-carta{position:relative;border-radius:20px;background:linear-gradient(135deg,#4A3024,#7A5641);color:#fff;padding:18px;text-align:center;user-select:none;-webkit-user-select:none;touch-action:none;margin-bottom:12px;min-height:150px}
.inf-carta>small{display:block;color:#E9DCCF;font-weight:800}.inf-seg{visibility:hidden;margin-top:10px}.inf-seg b{display:block;font-size:30px;color:var(--mostarda)}.inf-seg small{display:block;color:#F1E5D6;margin-top:6px}
.inf-carta.aberta .inf-seg{visibility:visible}.inf-carta.aberta .inf-tampa{display:none}.inf-carta.inf .inf-seg b{color:#FF8A80}
.inf-tampa{position:absolute;inset:44px 14px 14px;display:grid;place-items:center;border:2px dashed rgba(255,255,255,.4);border-radius:14px;font-weight:800}
.inf-ordem{margin:6px 0 6px 0;padding-left:22px}.inf-ordem li{margin:5px 0;display:list-item}
.qs-topo{display:flex;justify-content:space-between;font-weight:800;margin-bottom:8px}.qs-eu{text-align:center;padding:16px;border-radius:18px;background:var(--cafe);color:#fff;font-size:18px}.qs-eu b{color:var(--mostarda);font-size:26px;display:block}.qs-eu small{display:block;color:#E9DCCF;font-size:13px}
.qs-outros{display:grid;grid-template-columns:1fr 1fr;gap:6px}.qs-o{display:flex;align-items:center;gap:8px;padding:8px;border-radius:12px;background:var(--creme);border:1px solid var(--linha)}.qs-o.ok{opacity:.6}
html.noite .qs-o{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}.qs-o>span:not(.gx-av){flex:1;min-width:0}.qs-o small{display:block;color:var(--cinza);font-size:11.5px}.qs-o b{display:block;font-size:14px}
.gx-trava{font-size:13px;color:#C8402E}
.mp-topo,.sn-sinal{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px}.mp-dupla{background:rgba(245,194,63,.18);border-radius:12px;padding:10px;font-size:14px}
.sn-barras{display:flex;gap:3px;align-items:flex-end;height:26px}.sn-barras i{width:9px;border-radius:2px;background:rgba(0,0,0,.12)}.sn-barras i:nth-child(n){height:calc(30% + var(--h,0px))}
.sn-barras i{height:40%}.sn-barras i:nth-child(2n){height:55%}.sn-barras i:nth-child(3n){height:70%}.sn-barras i:nth-child(4n){height:85%}.sn-barras i:nth-child(8){height:100%}.sn-barras i.on{background:#2E7D4F}
.sn-hist{font-style:italic;color:var(--cinza)}.sn-rel{background:linear-gradient(90deg,#F5C23F,#FF8A3D);color:#2F1D14;font-weight:900;padding:10px;border-radius:12px;animation:rlPulsa 1s infinite}
.sn-etapa{font-weight:900;margin-top:6px}.sn-dica{margin:6px 0;font-weight:800}.sn-fim{text-align:center;font-size:24px;font-weight:900;padding:30px 0}.sn-fim small{display:block;font-size:14px;color:var(--cinza)}
.sn-corrida div{display:flex;align-items:center;gap:8px;font-size:13px;margin:3px 0}.sn-corrida span{width:80px}.sn-mini{flex:1;height:8px;border-radius:8px;background:rgba(0,0,0,.1);overflow:hidden}.sn-mini i{display:block;height:100%;background:#2E7D4F}
.sn-apagao{position:fixed;inset:0;z-index:250;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px}.sn-apagao b{font-size:24px}.sn-apagao small{color:#aaa}
.st-topo{font-size:13px;font-weight:800;color:var(--cinza);margin-bottom:8px}.st-letra{display:flex;align-items:center;gap:12px;justify-content:center;margin-bottom:8px}.st-letra small{font-weight:800}.st-letra b{font-size:56px;font-weight:900;color:var(--mostarda);line-height:1}
.st-campos label{font-weight:800;font-size:13px;margin-top:6px;display:block}.st-campos input{margin-top:3px}.st-stop{font-size:22px;font-weight:900;padding:16px;background:#C8402E!important;color:#fff!important}
.st-parou{text-align:center;font-size:20px;font-weight:900;color:#C8402E}.st-cat h5{margin:10px 0 4px}.st-cat{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.st-cat h5{width:100%}
.st-r{padding:6px 10px;border-radius:10px;border:2px solid var(--linha);background:var(--creme);font:inherit;font-weight:800;color:inherit;cursor:pointer;text-align:left}.st-r small{display:block;font-size:10.5px;color:var(--cinza)}
.st-r.contra{border-color:#C8402E}.st-r.inval{text-decoration:line-through;opacity:.55}.st-r.val{border-color:#2E7D4F}.st-r i{font-style:normal}
.st-ganhos{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;font-weight:900}
.mm-placar{display:flex;gap:8px}.mm-eq{flex:1;border-radius:16px;padding:10px;text-align:center;border:3px solid transparent}.mm-eq.eqA{background:#F5C23F;color:#2F1D14}.mm-eq.eqB{background:#4A3024;color:#fff}.mm-eq.vez{border-color:#E63946}
.mm-eq b{display:block}.mm-eq span{display:block;font-size:32px;font-weight:900}.mm-eq small{font-size:11.5px;opacity:.85}
.mm-big{text-align:center;font-size:22px;font-weight:900;padding:28px 10px}.mm-big small{display:block;font-size:14px;color:var(--cinza);margin:8px 0}
.mm-palavra{text-align:center;padding:24px 10px;border-radius:20px;background:var(--cafe);color:#fff;margin-top:10px}.mm-palavra b{display:block;font-size:30px;color:var(--mostarda);margin:10px 0}.mm-palavra small{display:block;color:#E9DCCF}.mm-palavra.fiscal{background:#5E3E2E}
.mm-bts{display:flex;gap:10px;margin-top:12px}.mm-bts .btn{margin:0}
.ds-pts{display:flex;flex-wrap:wrap;gap:6px;font-size:12.5px;margin-bottom:6px}.ds-pts span{background:rgba(0,0,0,.06);border-radius:10px;padding:3px 8px}.ds-pts span.des{background:rgba(245,194,63,.35)}
.ds-msg{text-align:center;font-weight:800;margin:6px 0;display:flex;justify-content:center;gap:10px;align-items:center;flex-wrap:wrap}.ds-mask{font-family:monospace;font-size:24px;letter-spacing:2px}
.ds-tela{background:#fff;border-radius:16px;overflow:hidden;border:2px solid var(--linha);aspect-ratio:1;touch-action:none}.ds-tela canvas{width:100%;height:100%;display:block;touch-action:none}
.ds-ferr{display:flex;gap:6px;align-items:center;margin:8px 0;flex-wrap:wrap}.ds-cor{width:32px;height:32px;border-radius:50%;border:3px solid transparent;cursor:pointer}.ds-cor.on{border-color:var(--mostarda)}
.ds-tam,.ds-limpa{padding:6px 10px;border-radius:10px;border:2px solid var(--linha);background:var(--creme);font:inherit;font-weight:800;font-size:12px;color:inherit;cursor:pointer}.ds-tam.on{border-color:var(--mostarda)}
.ds-escolha{display:flex;flex-direction:column;gap:6px;margin:6px 0}.ds-escolha .btn{margin:0}.ds-feed{max-height:150px;overflow:auto;font-size:13.5px;margin-top:8px}.ds-feed p{margin:3px 0}.ds-feed .ok{color:#2E7D4F;font-weight:800}.ds-feed .sis{color:var(--cinza);font-style:italic}.ds-feed i{color:#E36B4A;font-style:normal;font-weight:800}
.tb-grade{display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(7,1fr);gap:3px;aspect-ratio:1;position:relative}
.tb-c{border-radius:8px;background:var(--creme);border:1px solid var(--linha);display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden;padding:1px}
html.noite .tb-c{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.1)}
.tb-c small{font-size:7.5px;font-weight:800;line-height:1;text-align:center}.tb-ic{font-size:15px;line-height:1.1}.t-fogueira{background:#E76F51!important;color:#fff}
.t-deus,.t-familia,.t-amigos,.t-proposito{background:rgba(245,194,63,.35)!important}.t-semsinal{background:rgba(200,64,46,.2)!important}
.tb-pecas{position:absolute;bottom:1px;left:1px;right:1px;display:flex;flex-wrap:wrap;gap:1px;justify-content:center}.tb-pecas i{width:13px;height:13px;border-radius:50%;font-style:normal;font-size:8px;color:#fff;font-weight:900;display:grid;place-items:center;border:1px solid #fff}
.tb-meio{grid-column:2/7;grid-row:2/7;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6px;overflow:auto;gap:4px}
.tb-meio .btn{margin:0}.tb-dado{font-size:42px;font-weight:900}.tb-q{width:100%}.tb-q b{display:block;font-size:14px;margin:4px 0}.tb-q .gx-ops{grid-template-columns:1fr}.tb-q .gx-op{padding:8px;font-size:13px}
.tb-q .gx-votos{gap:4px}.tb-q .gx-voto{padding:6px;font-size:13px}
.tb-jogs{display:flex;flex-direction:column;gap:4px;margin-top:10px}.tb-j{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px}.tb-j.vez{background:rgba(245,194,63,.25)}.tb-j b{flex:1}.tb-j i{font-style:normal;opacity:.2;font-size:16px}.tb-j i.on{opacity:1}
.gg-j{padding:10px 12px}.gg-j input[type=number]{margin-top:4px}.gg-sala{display:flex;flex-direction:column;gap:2px}.gg-sala small{color:var(--cinza)}.gg-op{display:flex;gap:8px;align-items:center;margin-top:6px}.gg-op input[type=radio]{width:22px;height:22px;flex:none;margin:0}.gg-op input:not([type=radio]){margin:0}
.gg-q{cursor:pointer;padding:10px 12px}.gg-q b{display:block;font-size:14px}.gg-q small{color:var(--cinza)}.gg-q.off{opacity:.5}
.tb-log{max-height:130px;overflow:auto;font-size:13px;margin-top:8px}.tb-log p{margin:3px 0}.tb-orar{margin-top:8px}
`;
document.head.appendChild(css);
}
