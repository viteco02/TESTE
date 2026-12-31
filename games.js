/* ================= GAMES — salas, cronômetro, bloqueio de print e as telas de cada jogo ================= */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const URL_JOGOS = SUPABASE_URL + "/functions/v1/jogos";
const pr = n => String(n || "").split(" ")[0];
const CORES_J = ["#E63946", "#F4A261", "#2A9D8F", "#457B9D", "#9B5DE5", "#F15BB5", "#00BBF9", "#8AC926", "#FFB703", "#6D4C41", "#118AB2", "#EF476F", "#06D6A0", "#073B4C", "#FB8500", "#8338EC"];
const INFO = {
  x1: { ic: "⚔️", regras: ["A mesma pergunta aparece nos dois celulares ao mesmo tempo.", "Quem acertar primeiro leva os pontos — quanto mais rápido, mais pontos.", "Errou? Fica travado naquela pergunta e o outro ainda pode responder.", "Quem cria a sala escolhe o nível: fácil, médio ou difícil. Quanto mais difícil, maior o prêmio.", "Valendo do banco, ou com investimento: cada um coloca um valor e quem vencer leva tudo."] },
  desconectados: { ic: "📵", regras: ["Cada um recebe um papel secreto: reconectado ou desconectado.", "Os reconectados fazem tarefas pelo retiro para o sinal voltar.", "Os desconectados derrubam a galera sem ninguém ver, sabotam e somem pelos alçapões.", "Achou alguém sem sinal? Reporte. Sabe quem é, ou quer blefar? Aperte o botão vermelho da mesa do gramado: vai direto para a votação.", "Nos alçapões você entra em um lugar e sai em outro.", "Na reunião todo mundo conversa e vota em quem é o desconectado. O mais votado vai embora do retiro.", "Quem fica sem sinal vira fantasma e ainda ajuda terminando as tarefas."] },
  cartas: { ic: "🃏", regras: ["De 4 a 8 jogadores, cada um com 5 cartas.", "Refaça três conexões: com Deus, com a família e com os amigos. Cada uma é um trio de gestos.", "Em cada rodada, todo mundo escolhe uma carta ao mesmo tempo. Elas viram juntas.", "Benefícios ajudam você e até os outros: Perdão, Abraço, Wi-Fi do retiro, Modo foco e Desafio bíblico.", "Malefícios atrapalham: Correria, Celular na mesa, Fofoca, Queda de sinal e Modo avião.", "Trio fechado fica protegido e dá um presente. Quem fechar os três trios primeiro vence."] },
  maior: { ic: "👑", regras: ["De 2 a 8 jogadores. As 32 cartas são divididas igualmente e ficam viradas para baixo.", "Cada um vê só a própria carta do topo. Quem está na vez escolhe um atributo: Poder, Estratégia, Velocidade, Influência ou Energia.", "Todos revelam juntos. O maior valor leva as cartas e escolhe o próximo atributo.", "Empatou? As cartas ficam na mesa para quem vencer a rodada seguinte.", "Jesus é a carta máxima: 99 em tudo. Quando Ele aparece, ninguém escolhe atributo: a pessoa já ganhou a rodada.", "Ficou sem cartas, está fora. Vence quem conquistar as 32.", "Com 2 jogadores, a partida dura 5 minutos: vence quem tiver mais cartas."] },
  infiltrado: { ic: "🕵️", regras: ["Todos recebem a mesma palavra… menos um: o infiltrado.", "Em roda, cada um fala UMA dica sobre a palavra, sem entregar.", "Depois todos votam em quem acham que é o infiltrado.", "Se o infiltrado for pego, ainda pode vencer adivinhando a palavra!"] },
  meiapista: { ic: "🧩", regras: ["Joguem em dupla, lado a lado.", "Cada celular mostra só METADE de cada pista.", "Conversem para juntar as metades e responder.", "Quanto mais rápido a dupla terminar as 5 pistas, maior o prêmio."] },
  mimica: { ic: "🎭", regras: ["A galera se divide em duas equipes.", "Na sua vez, o celular mostra a palavra só para você: faça a mímica!", "Sua equipe adivinha em voz alta. Acertou? Toque em ✓.", "60 segundos por vez. A equipe com mais acertos vence."] },
  bomba: { ic: "💣", regras: ["Um celular só, a galera em roda.", "Aparece um tema: fale uma resposta e passe o celular para o lado.", "Não pode repetir resposta! A bomba explode a qualquer momento.", "Quem estiver com o celular na explosão paga uma prenda divertida."] },
  desenha: { ic: "🎨", regras: ["Na sua vez, escolha uma palavra e desenhe.", "Os outros digitam o que acham que é.", "Quem acerta primeiro ganha mais pontos; quem desenha ganha quando acertam.", "Nada de escrever letras no desenho! 😄"] },
  stop: { ic: "✋", regras: ["Sorteamos uma letra.", "Preencha: personagem, livro, lugar bíblico, animal e fruta ou comida.", "Completou tudo? Grite STOP! Todo mundo para.", "Resposta única vale 10, repetida vale 5. A galera pode contestar respostas."] },
  quemsou: { ic: "❓", regras: ["Cada um recebe um personagem bíblico secreto — que só os outros veem.", "Façam perguntas de sim ou não uns aos outros, em roda.", "Achou que sabe quem é? Chute no app.", "Quem descobrir primeiro ganha mais. Errou? Espera 20 segundos."] },
  tabuleiro: { ic: "🎲", regras: ["Cada um começa na Fogueira sem conexões.", "Role o dado e ande pelo retiro.", "Auditório, Refeitório, Quadra e Lago dão as conexões Deus, Família, Amigos e Propósito — acerte a pergunta!", "Quem voltar à Fogueira com as 4 conexões vence."] },
  sinal: { ic: "🕵️", regras: ["Um mistério no retiro: o sinal sumiu! Examine 8 evidências e descubra o que aconteceu.", "Jogue sozinho (cada um com seu caso) ou em equipe (um caso dividido entre os celulares).", "Errar soma 15 s, pedir dica soma 45 s, sair do app soma 30 s.", "Fique esperto: pode faltar energia no meio do caminho…"] },
};
const NOMES = { x1: "X1", desconectados: "Os Desconectados", cartas: "Conectei!", maior: "Super Ágape", infiltrado: "Quem é o Infiltrado?", meiapista: "Meia Pista", mimica: "Mímica Bíblica", bomba: "Bomba-relógio",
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
  const loop = async () => { if (!S.id) return; await puxar(); const rapido = S.visao && S.visao.fase === "jogo" && ["x1", "desenha", "desconectados", "cartas", "maior"].includes(S.visao.jogo); setTimeout(loop, rapido ? 450 : 900); };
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
const cab = v => `<div class="gx-cab"><b>${INFO[v.jogo].ic} ${esc(v.nome)}</b>${v.jogo !== "x1" && NIVTX[v.jogo] && v.fase !== "espera" && v.cfg.nivel ? `<span class="nx-tag n${nivX1(v.cfg.nivel).n}">${barrasX1(v.cfg.nivel)}${nivX1(v.cfg.nivel).nome}</span>` : ""}<span class="gx-lock" title="Print bloqueado durante o jogo">🔒</span><button class="gx-sairbt" id="gx-sair">✕ ${v.jogo !== "x1" && NIVTX[v.jogo] && v.fase !== "espera" ? "Sair" : "Sair do jogo"}</button></div>`;
window._ucLigarSair = () => ligarSair();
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
  if (foco) { if (v.jogo === "desconectados") window._desEsperaChat(v); if (v.jogo !== "desconectados" || el.dataset.modo === v.cfg.modo) return; }
  el.dataset.modo = v.cfg.modo || "";
  el.innerHTML = cab(v) + `<div class="gx-espera">${x1 ? `<div class="x1v2 sala">${x1Poster(v)}</div>` : ""}
      <div class="gx-cod"><small>Código da sala</small><b>${esc(S.codigoSala || "")}</b><small>Passe o código para a galera entrar</small></div>
      <h4>Jogadores (${n}/${v.max})</h4>
      <div class="gx-lista">${v.jogadores.map(j => `<div class="gx-jog">${avatar(j.id)}<span>${esc(j.nome)}${j.id === v.host ? " <i>👑 criou</i>" : ""}</span>
        ${x1 && v.cfg.modo === "investimento" ? `<em>${v.cfg.aposta[j.id] ? `α$ ${v.cfg.aposta[j.id]}${v.cfg.pronto[j.id] ? " ✓" : ""}` : "—"}</em>` : ""}</div>`).join("")}</div>
      ${x1 ? esperaX1(v, souHost) : ""}
      ${v.jogo === "desconectados" ? window._desEspera(v, souHost) : ""}
      ${v.jogo === "cartas" ? window._ucEspera(v, souHost) : ""}
      ${v.jogo === "maior" ? window._qmEspera(v, souHost) : ""}
      ${!x1 && NIVTX[v.jogo] ? esperaNivel(v, souHost) : ""}
      ${v.jogo === "sinal" ? `<div class="bloco gx-x1cfg"><h4>Como vão investigar?</h4>${souHost ? `<div class="gx-chips"><button class="chip ${v.cfg.modo !== "equipe" ? "on" : ""}" data-sm="solo">🕵️ Cada um com seu caso</button><button class="chip ${v.cfg.modo === "equipe" ? "on" : ""}" data-sm="equipe">👥 Um caso para a equipe</button></div>` : ""}
        <p class="gx-miud">${v.cfg.modo === "equipe" ? "Todos investigam o MESMO caso. As evidências ficam divididas entre os celulares: só resolve quem conversa!" : "Cada detetive recebe um caso diferente. Quem resolver primeiro ganha mais. Dá para jogar sozinho."}</p></div>` : ""}
      ${n < v.min ? `<p class="gx-aviso">Precisa de pelo menos ${v.min} jogador${v.min > 1 ? "es" : ""} para começar.</p>` : ""}
      ${souHost ? `<button class="btn amarelo" id="gx-ini" ${n < v.min ? "disabled" : ""}>▶ Começar partida</button>` : `<p class="gx-aviso">Aguardando ${esc(pr(nomeJ(v.host)))} começar…</p>`}
      <button class="btn claro" id="gx-sair2">Sair da sala</button>
      <details class="gx-regras"><summary>Como jogar</summary><ol>${INFO[v.jogo].regras.map(r => `<li>${esc(r)}</li>`).join("")}</ol></details></div>`;
  ligarSair(); $("#gx-sair2").onclick = () => $("#gx-sair").click();
  const ini = $("#gx-ini"); if (ini) ini.onclick = async () => { ini.disabled = true; await agir("iniciar"); ini.disabled = false; };
  if (x1) ligarEsperaX1(v, souHost); else if (NIVTX[v.jogo]) $$("[data-niv]").forEach(b => b.onclick = () => { if (b.dataset.niv !== v.cfg.nivel) agir("config", { nivel: b.dataset.niv }); });
  if (v.jogo === "desconectados") window._desEsperaLigar(v);
  if (v.jogo === "cartas") window._ucEsperaLigar(v);
  if (v.jogo === "maior") window._qmLigar(v);
  $$("[data-sm]").forEach(b => b.onclick = () => agir("config", { modo: b.dataset.sm }));
}
/* níveis do X1: quanto cada um paga em relação ao prêmio do gerente (o servidor faz a mesma conta) */
const NIVX1 = { facil: { nome: "Fácil", n: 1, vale: .5 }, medio: { nome: "Médio", n: 2, vale: 1 }, dificil: { nome: "Difícil", n: 3, vale: 2 } };
const nivX1 = k => NIVX1[k] || NIVX1.medio, valeX1 = k => Math.round((S.x1premio || 0) * nivX1(k).vale);
const barrasX1 = k => `<span class="nx-b n${nivX1(k).n}"><i></i><i></i><i></i></span>`;
const NIVTX = {
  x1: ["o que todo mundo ouviu na Escola Sabatina", "para quem lê a Bíblia com atenção", "detalhes que quase ninguém lembra"],
  cartas: ["poucos malefícios, perguntas fáceis e 45 segundos por rodada", "baralho completo, perguntas médias e 35 segundos por rodada", "mais malefícios, perguntas difíceis e 25 segundos por rodada"],
  infiltrado: ["palavras conhecidas, fáceis de dar dica", "histórias, parábolas e coisas do culto", "palavras muito parecidas entre si: a dica precisa ser certeira"],
  quemsou: ["personagens famosos e 6 opções no chute", "personagens conhecidos e 8 opções no chute", "personagens menos lembrados e 12 opções no chute"],
  meiapista: ["palavras curtas e cifra simples", "palavras médias e cifra com salto maior", "palavras longas, e a chave da cifra também é um enigma"],
  sinal: ["evidências simples para aprender a investigar", "cifras e fatos que exigem atenção", "enigmas dentro de enigmas e fatos pouco lembrados"],
  stop: ["letras fáceis, com nome de pessoa, e 100 segundos", "todas as letras que dão jogo e 90 segundos", "seis colunas, com mulher e homem da Bíblia separados"],
  mimica: ["animais, ações e coisas do dia a dia", "histórias da Bíblia e do retiro", "histórias pouco lembradas e ideias, como perdão e saudade"],
  desenha: ["coisas simples de desenhar", "objetos e lugares com mais detalhe", "histórias inteiras e ideias, como perdão e coragem"],
  tabuleiro: ["perguntas que todo mundo ouviu na Escola Sabatina", "perguntas para quem lê a Bíblia com atenção", "perguntas de detalhe, com 5 segundos a mais"],
};
const txNiv = (jogo, k) => (NIVTX[jogo] || NIVTX.x1)[nivX1(k).n - 1];
const pickNivel = (k, premio) => `<div class="nx">${Object.keys(NIVX1).map(q => `<button type="button" class="nx-n n${NIVX1[q].n} ${k === q ? "on" : ""}" data-niv="${q}" aria-pressed="${k === q}">${barrasX1(q)}<b>${NIVX1[q].nome}</b>${premio ? `<em>α$ ${Math.round(premio * NIVX1[q].vale)}</em>` : ""}</button>`).join("")}</div>`;
window._nivUI = { NIVX1, nivX1, pickNivel, barrasX1 };
/* bloco de nível na sala de espera dos outros jogos */
function esperaNivel(v, souHost){
  const k = v.cfg.nivel, p = S.x1premio;
  return `<div class="bloco gx-x1cfg"><h4>Nível do jogo</h4>${souHost ? pickNivel(k, p) : `<div class="nx-ver n${nivX1(k).n}">${barrasX1(k)}<b>Nível ${nivX1(k).nome.toLowerCase()}</b>${p ? `<em>vale até α$ ${valeX1(k)}</em>` : ""}</div>`}
    <p class="gx-miud nx-tx">${nivX1(k).nome}: ${txNiv(v.jogo, k)}.</p></div>`;
}
function esperaX1(v, souHost){
  const c = v.cfg, inv = c.modo === "investimento";
  return `<div class="bloco gx-x1cfg"><h4>Regras do duelo</h4>
    ${souHost ? `<label>Nível das perguntas</label>${pickNivel(c.nivel, inv ? 0 : S.x1premio)}
      <p class="gx-miud nx-tx">${nivX1(c.nivel).nome}: ${txNiv("x1", c.nivel)}.${inv ? " Com investimento, quem vence leva o pote; o nível muda só as perguntas." : ""}</p>
      <label>Categorias</label><div class="gx-chips">${Object.entries(CATS).map(([k, t]) => `<button class="chip ${c.categorias.includes(k) ? "on" : ""}" data-cat="${k}">${t}</button>`).join("")}</div>
      <label>Perguntas</label><div class="gx-chips">${[5, 10].map(n => `<button class="chip ${c.rodadas === n ? "on" : ""}" data-rod="${n}">${n}</button>`).join("")}</div>
      <label>Valendo</label><div class="gx-chips"><button class="chip ${!inv ? "on" : ""}" data-modo="banco">🏦 Prêmio do banco</button><button class="chip ${inv ? "on" : ""}" data-modo="investimento">⚔️ Com investimento</button></div>`
    : `<div class="nx-ver n${nivX1(c.nivel).n}">${barrasX1(c.nivel)}<b>Nível ${nivX1(c.nivel).nome.toLowerCase()}</b>${!inv && S.x1premio ? `<em>vale α$ ${valeX1(c.nivel)}</em>` : ""}</div><p>${c.categorias.map(k => CATS[k]).join(" · ")}<br>${c.rodadas} perguntas · ${inv ? "⚔️ com investimento" : "🏦 prêmio do banco"}</p>`}
    ${inv ? `<div class="gx-inv"><label>Quanto você coloca? (máx. α$ ${S.x1max || 50}, até metade do seu saldo)</label>
      <div class="linha2"><input id="gx-val" type="number" min="1" max="${S.x1max || 50}" inputmode="numeric" value="${c.aposta[EU()] || ""}" placeholder="α$"><button class="btn claro" id="gx-apostar" style="margin:0">Definir</button></div>
      ${c.aposta[EU()] && !c.pronto[EU()] ? `<button class="btn amarelo" id="gx-conf">✓ Concordo com os valores</button>` : ""}
      <p class="gx-miud">Os valores ficam guardados pelo banco durante a partida. Quem vencer leva tudo; empate devolve.</p></div>` : ""}</div>`;
}
function ligarEsperaX1(v, souHost){
  const c = v.cfg, mud = d => agir("config", Object.assign({ categorias: c.categorias, rodadas: c.rodadas, nivel: c.nivel, modo: c.modo }, d));
  $$("[data-cat]").forEach(b => b.onclick = () => { const k = b.dataset.cat, s = new Set(c.categorias); s.has(k) ? s.delete(k) : s.add(k); if (!s.size) return toast("Deixe pelo menos uma categoria."); mud({ categorias: [...s] }); });
  $$("[data-niv]").forEach(b => b.onclick = () => { if (b.dataset.niv !== c.nivel) mud({ nivel: b.dataset.niv }); });
  $$("[data-rod]").forEach(b => b.onclick = () => mud({ rodadas: Number(b.dataset.rod) }));
  $$(".gx-x1cfg [data-modo]").forEach(b => b.onclick = () => mud({ modo: b.dataset.modo }));
  const ap = $("#gx-apostar"); if (ap) ap.onclick = () => agir("apostar", { valor: Number($("#gx-val").value) });
  const cf = $("#gx-conf"); if (cf) cf.onclick = () => agir("confirmar", {});
}

function desenharFim(v, el){
  S.chave = null; protegerTela(false); if (window._desParar) window._desParar(); document.body.classList.remove("gx-cheia");
  const r = v.resultado || { titulo: "Fim de jogo", ranking: [] }, eu = r.ranking.find(x => x.id === EU());
  let x1res = "";
  if (v.jogo === "x1" && !r.cancelada && r.ranking.length === 2) {
    const [p1, p2] = r.ranking, emp = p1.pontos === p2.pontos;
    x1res = `<div class="x1v2 sala"><div class="x1-poster x1-res"><div class="x1-raios"></div><div class="x1-fumaca"></div>
      <div class="x1-ptopo"><span>RESULTADO OFICIAL</span><span>X1 · NÍVEL ${nivX1(v.cfg && v.cfg.nivel).nome.toUpperCase()}</span></div>
      ${emp ? `<div class="x1-ptit">EMPATE<small>NINGUÉM CAIU · OS VALORES VOLTAM PARA CADA UM</small></div>` : `<div class="x1-campeao"><div class="x1-coroa">👑</div><div class="x1f-av" style="--c:${corJ(p1.id)}"><span>${esc((pr(p1.nome)[0] || "?").toUpperCase())}</span></div>
        <b>${primeiroNome(p1.nome)}</b><small>VENCEU POR PONTOS</small></div>`}
      <div class="x1-placarf"><div><b>${p1.pontos}</b><small>${primeiroNome(p1.nome)}</small></div><i>×</i><div><b>${p2.pontos}</b><small>${primeiroNome(p2.nome)}</small></div></div>
      ${!emp && p1.premio > 0 ? `<div class="x1-cint"><i>🏆</i>LEVOU <b>α$ ${p1.premio}</b></div>` : ""}</div></div>`;
  }
  el.innerHTML = cab(v) + `<div class="gx-fim">${x1res}<div class="gx-trofeu" ${x1res ? 'style="display:none"' : ""}>${r.cancelada ? "🏁" : eu && eu.premio > 0 ? "🏆" : "🎉"}</div><h3>${esc(r.titulo)}</h3>
    ${r.motivo ? `<p class="gx-motivo">${esc(r.motivo)}</p>` : ""}
    ${eu && eu.premio > 0 ? `<div class="gx-ganhou">Você ganhou <b>α$ ${eu.premio}</b>!${eu.teto ? "<small>(chegou no limite de prêmios de hoje)</small>" : ""}</div>` : ""}
    ${eu && eu.teto && !eu.premio ? `<p class="gx-miud">Você já chegou no limite de prêmios dos games hoje. Amanhã tem mais!</p>` : ""}
    <div class="gx-rank">${r.ranking.map((x, i) => `<div class="gx-rk ${x.id === EU() ? "eu" : ""}"><span class="gx-pos">${r.posicoes ? r.posicoes[i] : i + 1}º</span>${avatar(x.id, 30)}<span class="gx-rkn"><b>${esc(x.nome)}</b>${x.info ? `<small>${esc(x.info)}</small>` : ""}</span>
      ${x.pontos != null && v.jogo !== "sinal" && v.jogo !== "meiapista" ? `<em>${x.pontos} pts</em>` : ""}${x.premio > 0 ? `<em class="ag">+α$ ${x.premio}</em>` : ""}</div>`).join("")}</div>
    <button class="btn amarelo" id="gx-denovo">Jogar de novo</button><button class="btn claro" id="gx-volta">Voltar aos games</button></div>`;
  $("#gx-sair").onclick = () => { fecharSala(); window.abrirGame(v.jogo); };
  $("#gx-volta").onclick = () => { fecharSala(); window.voltarGames(); };
  $("#gx-denovo").onclick = () => { fecharSala(); criar(v.jogo, el, v.jogo === "x1" ? { categorias: v.cfg.categorias, rodadas: v.cfg.rodadas, nivel: v.cfg.nivel, modo: v.cfg.modo } : v.jogo === "desconectados" ? { modo: v.cfg.modo, discussao: v.cfg.discussao, imps: v.cfg.imps, revelar: v.cfg.revelar, tarefas: v.cfg.tarefas, clima: v.cfg.clima, alcapao: v.cfg.alcapao } : v.jogo === "maior" ? { duracao: v.cfg.duracao, segue: v.cfg.segue } : v.cfg.nivel ? { nivel: v.cfg.nivel, modo: v.cfg.modo, desafios: v.cfg.desafios, passa: v.cfg.passa } : null); };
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
  S.x1max = l.x1 && l.x1.max; const cfg = (l.cfg || {})[jogo] || { ligado: true, premio: 0 }; S.x1premio = cfg.premio;
  const abertas = l.abertas.filter(s => s.jogo === jogo), minhas = l.minhas.filter(s => s.jogo === jogo);
  el.innerHTML = `<div class="gx-lobby"><div class="gx-hero"><span>${INFO[jogo].ic}</span><div><b>${esc(NOMES[jogo])}</b>
      <small>${cfg.premio ? `${NIVTX[jogo] ? `Fácil <b>α$ ${valeX1("facil")}</b> · Médio <b>α$ ${valeX1("medio")}</b> · Difícil <b>α$ ${valeX1("dificil")}</b>${jogo === "x1" ? " (ou o pote, com investimento)" : ""}` : `Vale até <b>α$ ${cfg.premio}</b> do banco`}` : "Vale a honra (e a resenha)!"} · Prêmios dos games hoje: α$ ${l.ganho_hoje} de ${l.teto}</small></div></div>
    <ol class="gx-reg">${INFO[jogo].regras.map(r => `<li>${esc(r)}</li>`).join("")}</ol>
    ${cfg.ligado ? `${jogo === "desconectados" ? `<h2>Criar sala</h2>${window._desModos()}` : `<button class="btn amarelo" id="gx-criar">+ Criar sala</button>`}
      <div class="bloco"><label>Entrar com o código</label><div class="linha2"><input id="gx-cod" inputmode="numeric" maxlength="4" placeholder="ex.: 4821"><button class="btn amarelo" id="gx-ent" style="margin:0">Entrar</button></div></div>`
      : `<div class="bloco"><p>Esse jogo está pausado pela organização agora. 🙏</p></div>`}
    ${minhas.length ? `<h2>Minhas partidas</h2>${minhas.map(s => `<button class="jg-sala" data-id="${s.id}" data-cod="${s.codigo}"><span class="jg-ic">${INFO[jogo].ic}</span><span class="jg-tx"><b>Sala ${s.codigo}</b><small>${s.status === "jogo" ? "em andamento — toque para voltar" : "esperando jogadores"} · ${s.n} jogador(es)</small></span><span class="jg-cod">${s.codigo}</span></button>`).join("")}` : ""}
    <h2>Salas esperando jogadores</h2>${abertas.length ? abertas.map(s => `<button class="jg-sala" data-cod="${s.codigo}"><span class="jg-ic">${INFO[jogo].ic}</span><span class="jg-tx"><b>Sala de ${esc(pr(s.host))}</b><small>${s.n}/${s.max} jogadores${NIVTX[jogo] && s.nivel ? ` · nível ${nivX1(s.nivel).nome.toLowerCase()}` : ""}${s.modo === "duplas" ? " · em duplas" : s.modo === "investimento" ? " · ⚔️ com investimento" : s.modo === "separada" ? " · galera separada" : s.modo === "junta" ? " · galera junta" : ""}</small></span><span class="jg-cod">${s.codigo}</span></button>`).join("") : `<div class="vazio">Nenhuma sala aberta. Crie uma e chame a galera!</div>`}</div>`;
  const c = $("#gx-criar"); if (c) c.onclick = () => { c.disabled = true; criar(jogo, el); };
  el.querySelectorAll("[data-dm]").forEach(b => b.onclick = () => { b.disabled = true; criar(jogo, el, { modo: b.dataset.dm }); });
  const en = $("#gx-ent"); if (en) en.onclick = () => entrarCodigo($("#gx-cod").value, el);
  el.querySelectorAll(".jg-sala").forEach(b => b.onclick = () => { S.codigoSala = b.dataset.cod; if (b.dataset.id) abrirSala(el, Number(b.dataset.id)); else entrarCodigo(b.dataset.cod, el); });
};

/* ---------- peças comuns ---------- */
const timer = (ate, txt = "") => `<span class="gx-timer">${txt}<b data-ate="${ate}">--</b></span>`;
const barra = (de, ate) => `<div class="gx-barra"><i data-barra="${de},${ate}"></i></div>`;
function pista(p){ const r = pistaPartes(p); return r.card + r.resp; }
function pistaPartes(p){
  if (!p) return { card: "", resp: "" };
  let h = `<div class="gx-pista"><h4>${esc(p.titulo || "")}</h4>`;
  if (p.texto) h += `<div class="gx-ptxt ${p.mono ? "mono" : ""} ${p.grande ? "grande" : ""}">${esc(p.texto)}</div>`;
  if (p.lista) h += `<ul>${p.lista.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  if (p.legenda) h += `<div class="gx-leg">${p.legenda.map(x => `<span>${esc(x)}</span>`).join("")}</div>`;
  if (p.grade) h += `<table class="gx-grade"><tr><th></th>${"ABCDE".split("").map(c => `<th>${c}</th>`).join("")}</tr>${[0, 1, 2, 3, 4].map(r => `<tr><th>${r + 1}</th>${[0, 1, 2, 3, 4].map(c => `<td>${p.grade[r * 5 + c]}</td>`).join("")}</tr>`).join("")}</table>`;
  if (p.alfabeto) h += `<div class="gx-alfa">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c => `<span>${c}</span>`).join("")}</div>`;
  if (p.extra) h += `<p class="gx-extra">${esc(p.extra)}</p>`;
  if (p.dica) h += `<p class="gx-extra">${esc(p.dica)}</p>`;
  h += `</div>`; const card = h; h = "";
  if (p.ordenar) h += `<div class="gx-ord" data-n="${p.ordenar.length}">${p.ordenar.map((x, i) => `<button class="gx-och" data-o="${esc(x)}">${esc(x)}</button>`).join("")}</div><div class="gx-ordsel"></div><button class="btn claro gx-ordlimpa" type="button">Recomeçar a ordem</button>`;
  else if (p.opcoes) h += `<div class="gx-ops">${p.opcoes.map(o => `<button class="gx-op" data-r="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  else if (p.pede !== null) h += `<div class="gx-resp"><input id="gx-r" ${p.numerico ? 'inputmode="numeric"' : 'autocapitalize="characters"'} autocomplete="off" placeholder="${esc(p.pede || "Resposta")}"><button class="btn amarelo" id="gx-env">Responder</button></div>`;
  return { card, resp: h };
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
/* X1: noite de luta (pôster de encarada + placar de TV) ----- */
const X1H = { id: null, lances: [], visto: "" };
const primeiroNome = n => esc((pr(n || "") || "?").toUpperCase());
function x1Lutador(j, lado, extra = ""){
  return `<div class="x1f ${lado}"><div class="x1f-av" style="--c:${corJ(j.id)}"><span>${esc((pr(j.nome)[0] || "?").toUpperCase())}</span></div>
    <div class="x1f-canto">${lado === "v" ? "CANTO VERMELHO" : "CANTO AZUL"}</div><b>${primeiroNome(j.nome)}</b>${extra}</div>`;
}
function x1Poster(v, rodape = ""){
  const [a, b] = v.jogadores, cfg = v.cfg || {};
  const pote = (v.g && v.g.pote) || (cfg.modo === "investimento" ? Object.values(cfg.aposta || {}).reduce((s, x) => s + Number(x || 0), 0) : 0);
  const apostaDe = j => cfg.modo === "investimento" && cfg.aposta && cfg.aposta[j.id] ? `<em>α$ ${cfg.aposta[j.id]}${cfg.pronto && cfg.pronto[j.id] ? " ✓" : ""}</em>` : "";
  return `<div class="x1-poster"><div class="x1-raios"></div><div class="x1-fumaca"></div>
    <div class="x1-ptopo"><span>RECONECTADOS 2027</span><span>★ EVENTO PRINCIPAL ★</span></div>
    <div class="x1-ptit">X1<small>DUELO BÍBLICO · ${esc(String(cfg.rodadas || (v.g && v.g.total) || 10))} PERGUNTAS · NÍVEL ${nivX1(cfg.nivel).nome.toUpperCase()}</small></div>
    <div class="x1-ring">${a ? x1Lutador(a, "v", apostaDe(a)) : ""}<div class="x1-vsbig">VS</div>
      ${b ? x1Lutador(b, "a", apostaDe(b)) : `<div class="x1f a espera"><div class="x1f-av"><span>?</span></div><div class="x1f-canto">CANTO AZUL</div><b>DESAFIANTE</b><em>aguardando…</em></div>`}</div>
    <div class="x1-cint"><i>🏆</i>${pote ? `CINTURÃO DE <b>α$ ${pote}</b><small>quem vencer leva tudo</small>` : (cfg.valendo ?? valeX1(cfg.nivel)) ? `VALENDO <b>α$ ${cfg.valendo ?? valeX1(cfg.nivel)}</b><small>prêmio do banco · nível ${nivX1(cfg.nivel).nome.toLowerCase()}</small>` : `VALENDO <b>A HONRA</b>`}</div>${rodape}</div>`;
}
RENDER.x1 = {
  chave: v => JSON.stringify([v.g.i, v.g.f, v.g.minha, v.g.pts, v.g.quem, agoraSrv() < v.g.ini && v.g.i === 0]),
  html(v, el) {
    const g = v.g, [a, b] = v.jogadores, q = g.pergunta, rev = g.f === "revelar", antes = !rev && agoraSrv() < g.ini;
    if (X1H.id !== S.id) { X1H.id = S.id; X1H.lances = []; X1H.visto = ""; }
    let gol = false;
    if (rev && X1H.visto !== String(g.i)) { X1H.visto = String(g.i); X1H.lances.unshift({ i: g.i, quem: g.quem, pts: g.ganhou }); gol = true; }
    // antes da 1ª pergunta: a encarada
    if (g.i === 0 && antes) {
      el.innerHTML = cab(v) + `<div class="x1v2 intro">${x1Poster(v, `<div class="x1-luta">A LUTA COMEÇA EM <b data-ate="${g.ini}" data-fmt="s">--</b></div>`)}</div>`;
      ligarSair(); setTimeout(() => { if (S.visao && S.visao.g === g) { S.chave = null; desenhar(); } }, g.ini - agoraSrv() + 60); return;
    }
    const lider = g.pts[a.id] === g.pts[b.id] ? null : g.pts[a.id] > g.pts[b.id] ? a.id : b.id;
    const time = (j, lado) => `<div class="x1-tm ${lado} ${rev && g.quem === j.id ? "gol" : ""} ${lider === j.id ? "lid" : ""}"><span class="x1-esc" style="--c:${corJ(j.id)}">${esc((pr(j.nome)[0] || "?").toUpperCase())}</span><b>${primeiroNome(j.nome)}</b></div>`;
    const quemNome = g.quem ? primeiroNome(nomeJ(g.quem)) : "";
    el.innerHTML = cab(v) + `<div class="x1v2">
      <div class="x1-tv">
        <div class="x1-tvtopo"><span class="x1-aovivo"><i></i>AO VIVO</span><span class="x1-camp">X1 · NÍVEL ${nivX1(v.cfg && v.cfg.nivel).nome.toUpperCase()}</span><span class="x1-min">${g.i + 1}ª <small>/${g.total}</small></span></div>
        <div class="x1-tvp">${time(a, "v")}<div class="x1-pl"><span class="x1-n ${gol && g.quem === a.id ? "bump" : ""}">${g.pts[a.id]}</span><i>×</i><span class="x1-n ${gol && g.quem === b.id ? "bump" : ""}">${g.pts[b.id]}</span></div>${time(b, "a")}</div>
        <div class="x1-relbar">${g.f === "pergunta" ? `<i data-barra="${g.ini},${g.fim}"></i>` : `<i style="width:0"></i>`}</div>
      </div>
      ${g.pote ? `<div class="x1-potechip">🏆 Cinturão de <b>α$ ${g.pote}</b> · quem vencer leva tudo</div>` : ""}
      <div id="x1-cont" class="x1-round ${!antes ? "hidden" : ""}"><small>PREPARE-SE</small><b>PERGUNTA ${g.i + 1}</b><span data-ate="${g.ini}" data-fmt="s">--</span></div>
      <div class="x1-q2 ${antes ? "hidden" : ""}" ${g.f === "pergunta" ? `data-revela="${g.ini}"` : ""}>
        <span class="x1-cat">${esc(q.cat)}</span><h3>${esc(q.texto)}</h3>
        <div class="x1-ops2">${q.opcoes.map((o, i) => `<button class="x1-op x1-op2 ${rev && i === g.correta ? "certa" : ""} ${g.minha === i ? "errada" : ""}" data-op="${i}" ${g.minha !== null || rev ? "disabled" : ""}><i class="l${i}">${"ABCD"[i]}</i><span>${esc(o)}</span></button>`).join("")}</div>
        <p class="x1-msg2">${rev ? "" : g.minha !== null ? "❌ Errou! Agora é torcer para o adversário errar também…" : ""}</p></div>
      ${rev ? `<div class="x1-golo ${g.quem ? (g.quem === EU() ? "meu" : "dele") : "nada"} ${gol ? "anima" : ""}"><b>${g.quem ? (g.quem === EU() ? "PONTO SEU!" : "PONTO!") : "NINGUÉM PONTUOU"}</b><span>${g.quem ? `⚡ ${quemNome} +${g.ganhou}` : "Resposta certa em verde"}</span></div>` : ""}
      ${X1H.lances.length ? `<div class="x1-lances"><h5>LANCES DA PARTIDA</h5>${X1H.lances.slice(0, 6).map(l => `<div><span class="x1-lmin">${l.i + 1}ª</span>${l.quem ? `<span class="x1-lbola" style="--c:${corJ(l.quem)}"></span><b>${primeiroNome(nomeJ(l.quem))}</b><em>+${l.pts}</em>` : `<span class="x1-lnada">ninguém acertou</span>`}</div>`).join("")}</div>` : ""}
    </div>`;
    ligarSair(); $$(".x1-op").forEach(o => o.onclick = () => { $$(".x1-op").forEach(x => x.disabled = true); agir("responder", { i: g.i, op: Number(o.dataset.op) }); });
    if (gol && navigator.vibrate) navigator.vibrate(g.quem === EU() ? [40, 40, 120] : 60);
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

/* ----- Meia Pista: o bilhete rasgado ao meio ----- */
const RASGO = (() => { const pts = []; for (let i = 0; i <= 24; i++) pts.push([(i % 2 ? 93 : 98) - (i % 5 === 0 ? 2 : 0), i / 24 * 100]); return pts; })();
const rasgoClip = lado => lado === "esq" ? `polygon(0 0,${RASGO.map(([x, y]) => `${x}% ${y}%`).join(",")},0 100%)` : `polygon(100% 0,${RASGO.map(([x, y]) => `${100 - x}% ${y}%`).join(",")},100% 100%)`;
const PECA = `<svg viewBox="0 0 40 40"><path d="M6 10h8a5 5 0 1 1 10 0h8v8a5 5 0 1 1 0 10v8h-8a5 5 0 1 0-10 0H6v-8a5 5 0 1 0 0-10z"/></svg>`;
RENDER.meiapista = {
  chave: v => JSON.stringify([v.g.i, v.g.erros]),
  html(v, el) {
    const g = v.g, k = v.jogadores.findIndex(j => j.id === EU()), lado = (g.i + Math.max(0, k)) % 2 === 0 ? "esq" : "dir";
    const par = v.jogadores.find(j => j.id !== EU()) || { id: "", nome: g.parceiro };
    const partes = pistaPartes(g.pista);
    el.innerHTML = cab(v) + `<div class="mp2">
      <div class="mp2-topo">
        <div class="mp2-dupla"><div class="mp2-pes">${avatar(EU(), 40)}<small>VOCÊ</small></div><div class="mp2-junta">${PECA}${PECA}</div><div class="mp2-pes">${avatar(par.id, 40)}<small>${esc(pr(par.nome || g.parceiro))}</small></div></div>
        <div class="mp2-crono"><small>TEMPO DA DUPLA</small><b data-desde="${g.ini}" data-mais="${g.penal}">0:00</b>${g.erros ? `<em>${g.erros} erro${g.erros > 1 ? "s" : ""} · +${g.erros * 20}s</em>` : `<em>sem erros 👌</em>`}</div>
      </div>
      <div class="mp2-trilha">${Array.from({ length: g.total }, (_, i) => `<div class="mp2-pc ${i < g.i ? "ok" : i === g.i ? "at" : ""}">${PECA}<span>${i + 1}</span></div>`).join("")}</div>
      ${g.ultimo && !g.ultimo.ok ? `<div class="mp2-erro">❌ “${esc(g.ultimo.txt)}” não encaixou · +20 s</div>` : g.ultimo && g.ultimo.ok && g.i > 0 ? `<div class="mp2-ok">🧩 Encaixou! Pista ${g.i} resolvida.</div>` : ""}
      ${g.pista ? `<div class="mp2-mesa ${lado}">
        <div class="mp2-papel" style="clip-path:${rasgoClip(lado)}"><span class="mp2-fita"></span><div class="mp2-meta"><b>PISTA ${g.i + 1}</b><span>SUA METADE · ${lado === "esq" ? "LADO ESQUERDO" : "LADO DIREITO"}</span></div>${partes.card}</div>
        <div class="mp2-outra"><span>${PECA}</span><small>A outra metade está com</small><b>${esc(pr(par.nome || g.parceiro))}</b></div>
      </div>
      <div class="mp2-resp"><small>Juntaram as metades? Respondam:</small>${partes.resp}</div>` : ""}
    </div>`;
    ligarSair(); ligarPista(r => agir("responder", { i: g.i, resposta: r }));
  },
};

/* ----- Sinal Perdido: a mesa do detetive (noir) ----- */
const SN = { i: -1, erros: 0 };
function saco(c, n, total, evid, idx){
  const partes = pistaPartes(Object.assign({}, c, { opcoes: null, ordenar: null, pede: null }));
  return `<div class="snx-saco ${c.tipo === "dica" ? "dep" : ""}" style="--r:${idx % 2 ? 1.2 : -1}deg">
    <div class="snx-zip"><span>EVIDÊNCIA · NÃO VIOLAR</span></div>
    <div class="snx-etq"><div><small>Nº</small><b>${String(n).padStart(2, "0")}<i>/${total}</i></b></div><div><small>ITEM</small><b>${c.tipo === "dica" ? "Depoimento" : esc(evid || "—")}</b></div><div><small>COLETA</small><b>Retiro · 6h</b></div></div>
    <div class="snx-doc">${partes.card}${c.dividida ? `<p class="snx-div">✂️ Este papel foi rasgado: você tem só UMA PARTE. O resto está com a sua equipe. Conversem!</p>` : ""}</div></div>`;
}
RENDER.sinal = {
  chave: v => JSON.stringify([v.g.i, v.g.erros, v.g.fimEm, !!v.g.dica, v.g.corrida, v.g.membros]),
  html(v, el) {
    const g = v.g; if (g.espectador) { el.innerHTML = cab(v) + `<div class="vazio">Acompanhando o caso…</div>`; return ligarSair(); }
    const avancou = SN.i >= 0 && g.i > SN.i, errou = SN.i === g.i && g.erros > SN.erros; SN.i = g.i; SN.erros = g.erros;
    const eq = g.modo === "equipe", carta0 = g.cartas[0], feitas = g.fimEm ? g.total : g.i;
    const pos = i => [((i % 4) + .5) / 4 * 100, (Math.floor(i / 4) + .5) / 2 * 100];
    const fio = feitas > 0 ? Array.from({ length: Math.min(g.total, feitas + 1) }, (_, i) => pos(i).join(",")).join(" ") : "";
    const polas = Array.from({ length: g.total }, (_, i) => `<div class="snx-pola ${i < feitas ? "ok" : i === g.i && !g.fimEm ? "at" : ""}" style="--r:${[-4, 3, -2, 5, 2, -5, 4, -3][i]}deg">
      <i class="snx-tacha"></i><div class="snx-foto">${i < feitas ? "✔" : i === g.i && !g.fimEm ? "🔎" : "?"}</div><small>${i < feitas ? esc(g.resolvidas[i] || "resolvida") : i === g.i && !g.fimEm ? "investigando" : "Nº " + (i + 1)}</small></div>`).join("");
    const resposta = !carta0 ? "" : carta0.ordenar ? pista({ ordenar: carta0.ordenar }) : carta0.opcoes ? `<div class="gx-ops">${carta0.opcoes.map(o => `<button class="gx-op" data-r="${esc(o)}">${esc(o)}</button>`).join("")}</div>`
      : `<div class="gx-resp"><input id="gx-r" ${carta0.numerico ? 'inputmode="numeric"' : 'autocapitalize="characters"'} autocomplete="off" placeholder="${esc(carta0.pede || "escreva aqui")}"><button class="btn amarelo" id="gx-env">CARIMBAR</button></div>`;
    el.innerHTML = cab(v) + `<div class="snx ${eq ? "eq" : ""}"><div class="snx-luz"></div>
      <div class="snx-ficha"><div class="snx-aba">ARQUIVO Nº 2027-${String(feitas + 1).padStart(2, "0")}</div>
        <div class="snx-clip"></div>
        <div class="snx-pfoto"><div class="snx-silh"></div><small>SUSPEITO</small><b>???</b></div>
        <div class="snx-cab"><small class="snx-dep">DEPARTAMENTO DE INVESTIGAÇÃO · AGABANK</small>
        <h2>O SINAL<br>PERDIDO</h2>
        <div class="snx-carimbo">CONFIDENCIAL</div></div>
        <div class="snx-dados"><span><small>TEMPO</small><b data-desde="${g.ini}" data-mais="${g.penal}">0:00</b></span><span><small>PROVAS</small><b>${feitas}/${g.total}</b></span><span><small>ERROS</small><b>${g.erros}</b></span><span><small>DICAS</small><b>${g.dicas}</b></span></div>
        ${eq ? `<div class="snx-equipe">👥 EQUIPE: ${g.membros.map(n => esc(pr(n)).toUpperCase()).join(" · ")}</div>` : ""}</div>
      <div class="snx-cortica"><svg class="snx-fio" viewBox="0 0 100 100" preserveAspectRatio="none">${fio ? `<polyline points="${fio}"/>` : ""}</svg>${polas}</div>
      ${g.fimEm ? `<div class="snx-fim"><div class="sn-stamp ok">CASO ENCERRADO</div><p>${eq ? "Vocês reconectaram a antena!" : "Você reconectou a antena! Esperando os outros detetives…"}</p></div>` : `
      <div class="snx-tele"><div class="snx-tcab"><b>TELEGRAMA</b><span>URGENTE · RETIRO</span></div><p>${esc(g.caso)}</p></div>
      ${g.relampago && g.relampago > agoraSrv() ? `<div class="snx-rel">⚡ PRAZO RELÂMPAGO: resolva em ${timer(g.relampago)} e ganhe −30 s</div>` : ""}
      ${g.ultimo && !g.ultimo.ok && errou ? `<p class="snx-msg no sn-errou">${eq ? esc(pr(g.ultimo.nome)) + " tentou" : "Você tentou"} “${esc(g.ultimo.txt || "…")}”: NÃO CONFERE (+15 s)</p>` : ""}
      ${g.ultimo && g.ultimo.ok && avancou && eq ? `<p class="snx-msg ok">✔ ${esc(pr(g.ultimo.nome))} resolveu a evidência anterior!</p>` : ""}
      <div class="snx-mesa ${avancou ? "entra" : ""} ${errou ? "treme" : ""}">${g.cartas.map((c, k) => saco(c, g.i + 1, g.total, g.evid, k)).join("")}
        ${avancou ? `<div class="sn-stamp ok voa">CONFIRMADO</div>` : ""}${errou ? `<div class="sn-stamp no voa">NÃO CONFERE</div>` : ""}</div>
      ${g.dica ? `<div class="snx-post"><span class="snx-durex"></span><small>O informante disse:</small>${esc(g.dica)}</div>` : ""}
      <div class="snx-laudo"><div class="snx-lcab"><b>LAUDO DO DETETIVE</b><span>${eq ? "qualquer um da equipe pode assinar" : "assinado por você"}</span></div><small>Conclusão sobre a evidência nº ${g.i + 1}:</small>${resposta}</div>
      ${g.dica ? "" : `<button class="snx-fone" id="sn-dica">☎️ Ligar para o informante <small>+45 s no tempo</small></button>`}`}
      ${g.corrida.length > 1 ? `<div class="snx-rivais"><h5>OUTROS DETETIVES NO CASO</h5>${g.corrida.map(c => `<div><span>${esc(pr(c.nome))}</span><div class="snx-rbar"><i style="width:${c.i / g.total * 100}%"></i></div><em>${c.fim ? "✔ resolveu" : c.i + "/" + g.total}</em></div>`).join("")}</div>` : ""}
      <div class="sn-apagao snx-apagao hidden" id="sn-apagao"><div class="snx-lanterna"></div><b>A LUZ CAIU!</b><small>Alguém não quer que você resolva este caso… espere a energia voltar. O tempo continua correndo.</small></div></div>`;
    ligarSair(); if (!g.fimEm) ligarPista(r => agir("responder", { i: g.i, resposta: r }));
    const d = $("#sn-dica"); if (d) d.onclick = () => agir("dica");
    if (avancou && navigator.vibrate) navigator.vibrate(60); if (errou && navigator.vibrate) navigator.vibrate([80, 60, 80]);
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

/* ----- Reconectado: o tabuleiro (a pista tem a forma do R de Reconectados) ----- */
const CON = { deus: ["🙏", "Deus"], familia: ["🏠", "Família"], amigos: ["🤝", "Amigos"], proposito: ["🎯", "Propósito"] };
const ICASA = { fogueira: "🔥", deus: "🙏", familia: "🏠", amigos: "🤝", proposito: "🎯", bencao: "✨", semsinal: "📵", agape: "💛", trilha: "🥾", troca: "🔄" };
const DESC_CASA = { fogueira: "Largada e chegada", deus: "Conexão Deus", familia: "Conexão Família", amigos: "Conexão Amigos", proposito: "Conexão Propósito",
  bencao: "Bênção surpresa", semsinal: "Perde a vez", agape: "Abençoe alguém", trilha: "Atalho +3", troca: "Troca de lugar" };
const TB = { mostrado: {}, fila: {}, dadoVisto: null, logVisto: 0, pts: null, n: 0 };
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dadoHtml = n => `<div class="tb-dadof">${[0,1,2,3,4,5,6,7,8].map(i => `<i class="${(PIPS[n] || []).includes(i) ? "on" : ""}"></i>`).join("")}</div>`;
// a pista são as duas setas do logo Reconectados (em pé): a da direita desce, a da esquerda sobe
const TB_W = 1000, TB_H = 1960;
const TB_A = "M540 190 C 680 190 770 260 770 400 L 770 1680";      // seta que desce (começa na Fogueira)
const TB_B = "M460 1820 C 320 1820 230 1750 230 1610 L 230 400";    // seta que sobe
const TB_PONTA_A = "600,1670 940,1670 770,1870", TB_PONTA_B = "60,410 400,410 230,210";
function pontosPista(n){
  if (TB.pts && TB.n === n) return TB.pts;
  const ns = "http://www.w3.org/2000/svg", sv = document.createElementNS(ns, "svg"); sv.style.cssText = "position:absolute;width:0;height:0;visibility:hidden"; document.body.appendChild(sv);
  const mk = d => { const p = document.createElementNS(ns, "path"); p.setAttribute("d", d); sv.appendChild(p); return p; };
  const pa = mk(TB_A), pb = mk(TB_B), nA = Math.ceil(n / 2), nB = n - nA, pts = [], setas = [];
  const em = (p, k, tot, pad) => { const L = p.getTotalLength() - pad, d = L * k / (tot - 1 || 1), a = p.getPointAtLength(d), b = p.getPointAtLength(Math.min(L + pad, d + 6)); return { x: a.x, y: a.y, ang: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; };
  for (let k = 0; k < nA; k++) pts.push(em(pa, k, nA, 20));
  for (let k = 0; k < nB; k++) pts.push(em(pb, k, nB, 20));
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; if ((i === nA - 1) || i === n - 1) continue; setas.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, ang: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }); }
  sv.remove(); TB.pts = pts; TB.setas = setas; TB.n = n; return pts;
}
function casaPct(i){ const p = TB.pts[i] || TB.pts[0]; return { l: p.x / TB_W * 100, t: p.y / TB_H * 100 }; }
function posPeao(id, casa){
  const el = document.querySelector(`.tb-peao[data-id="${id}"]`); if (!el || !S.visao || !TB.pts) return;
  const g = S.visao.g, aqui = g.ordem.filter(x => (TB.mostrado[x] ?? 0) === casa), k = Math.max(0, aqui.indexOf(id)), n = aqui.length;
  const off = n > 1 ? [[-1, -.7], [1, -.7], [-1, .7], [1, .7], [0, 0], [0, -1.3], [-1.4, 0], [1.4, 0]][k] : [0, 0];
  const p = casaPct(casa); el.style.left = `calc(${p.l}% + ${off[0] * 2.6}%)`; el.style.top = `calc(${p.t}% + ${off[1] * 1.8}%)`; el.style.zIndex = 4 + Math.round(p.t);
}
function reposicionar(){ if (S.visao && S.visao.jogo === "tabuleiro" && S.visao.g && S.visao.g.ordem) S.visao.g.ordem.forEach(id => posPeao(id, TB.mostrado[id] ?? 0)); }
function andar(id, alvo){
  const N = (S.visao && S.visao.g.casas.length) || 36, cur = TB.mostrado[id] ?? 0; if (cur === alvo || TB.fila[id]) return;
  const passos = (alvo - cur + N) % N, el = document.querySelector(`.tb-peao[data-id="${id}"]`);
  if (passos > 9 || !el) { TB.mostrado[id] = alvo; return reposicionar(); }   // troca de lugar: pula direto
  TB.fila[id] = true; let k = 0;
  const passo = () => { k++; TB.mostrado[id] = (cur + k) % N; el.classList.remove("pula"); void el.offsetWidth; el.classList.add("pula"); reposicionar();
    if (k < passos) setTimeout(passo, 280); else { TB.fila[id] = false; const c = document.querySelector(`.tb2-c[data-i="${TB.mostrado[id]}"]`); if (c) { c.classList.add("pousou"); setTimeout(() => c.classList.remove("pousou"), 800); } } };
  setTimeout(passo, 60);
}
RENDER.tabuleiro = {
  manter: true,
  chave: v => "tab" + v.g.ordem.join(",") + v.g.casas.length,
  html(v, el) {
    const g = v.g, N = g.casas.length; TB.mostrado = Object.assign({}, g.pos); TB.fila = {}; TB.ultTxt = (g.log[g.log.length - 1] || {}).txt;
    const pts = pontosPista(N);
    const cel = g.casas.map((c, i) => { const p = pts[i];
      return `<div class="tb2-c t-${c.t} ${i === 0 ? "largada" : ""}" data-i="${i}" style="left:${p.x / TB_W * 100}%;top:${p.y / TB_H * 100}%"><span class="tb2-ic">${ICASA[c.t]}</span>${i ? "" : `<b>FOGUEIRA</b>`}</div>`; }).join("");
    const setas = TB.setas.map((s, i) => i % 2 ? "" : `<i class="tb2-seta" style="left:${s.x / TB_W * 100}%;top:${s.y / TB_H * 100}%;transform:translate(-50%,-50%) rotate(${s.ang}deg)"></i>`).join("");
    const peoes = g.ordem.map(id => `<div class="tb-peao tb2-peao" data-id="${id}" style="--cor:${corJ(id)}"><span>${esc(pr(nomeJ(id))[0])}</span></div>`).join("");
    el.innerHTML = cab(v) + `<div class="tb tb2">
      <div class="tb-aviso tb2-aviso" id="tb-aviso"></div>
      <div class="tb2-mesa"><div class="tb2-tab" id="tb-grade"><div class="tb2-ceu"></div><div class="tb2-lua"></div><div class="tb2-mar"></div>
        <svg class="tb2-svg" viewBox="0 0 ${TB_W} ${TB_H}" preserveAspectRatio="none">
          <defs><linearGradient id="tb2g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset=".5" stop-color="#F5C23F"/><stop offset="1" stop-color="#D99A1E"/></linearGradient></defs>
          <path d="M770 1870 C 700 1940 560 1930 470 1840" class="tb2-pulo"/><path d="M230 210 C 300 120 420 110 530 170" class="tb2-pulo"/>
          <g class="tb2-sombra"><path d="${TB_A}"/><path d="${TB_B}"/><polygon points="${TB_PONTA_A}"/><polygon points="${TB_PONTA_B}"/></g>
          <g class="tb2-borda"><path d="${TB_A}"/><path d="${TB_B}"/><polygon points="${TB_PONTA_A}"/><polygon points="${TB_PONTA_B}"/></g>
          <g class="tb2-pista"><path d="${TB_A}"/><path d="${TB_B}"/><polygon points="${TB_PONTA_A}"/><polygon points="${TB_PONTA_B}"/></g>
          <path d="${TB_A}" class="tb2-faixa"/><path d="${TB_B}" class="tb2-faixa"/>
        </svg>
        ${cel}
        <div class="tb2-hud" id="tb-meio"></div>
        <div class="tb2-palco" id="tb-palco"></div>
        ${peoes}</div></div>
      <div class="tb-orar" id="tb-orar"></div>
      <div class="tb2-sec"><h4>PLACAR DAS CONEXÕES</h4><span>${timer(g.fimJogo, "⏱ ")}</span></div><div class="tb-jogs tb2-jogs" id="tb-jogs"></div>
      <details class="tb-leg tb2-leg"><summary>O que cada casa faz?</summary><div>${Object.entries(DESC_CASA).map(([k, d]) => `<span class="t-${k}"><b>${ICASA[k]}</b>${d}</span>`).join("")}</div></details>
      <div class="tb2-sec"><h4>DIÁRIO DA PARTIDA</h4></div><div class="tb-log tb2-log" id="tb-log"></div></div>`;
    ligarSair(); reposicionar(); this.atualizar(v, el, true);
  },
  atualizar(v, el, primeira) {
    const g = v.g, eu = EU(), minha = g.jog === eu, N = g.casas.length; if (!$("#tb-meio")) return;
    const ultimo = g.log[g.log.length - 1] || { txt: "" };
    const k0 = TB.ultTxt ? g.log.map(l => l.txt).lastIndexOf(TB.ultTxt) : g.log.length - 1;
    const novos = g.log.slice(k0 + 1).map(l => l.txt).join(" ");
    const rolando = !primeira && !!g.dado && /tirou/.test(novos);
    TB.ultTxt = ultimo.txt;
    // HUD no miolo do R: de quem é a vez + dado
    const quem = `<div class="tb2-vez" style="--cor:${corJ(g.jog)}"><small>${minha ? "É A SUA VEZ" : "AGORA JOGA"}</small><b>${minha ? "Você!" : esc(pr(nomeJ(g.jog)))}</b></div>`;
    let hud = quem;
    if (g.f === "rolar") hud += (minha ? `<button class="tb-dadobt tb2-dadobt" id="tb-rolar">${dadoHtml(g.dado || 5)}<small>TOQUE PARA ROLAR</small></button>` : `<div class="tb-espera">${dadoHtml(g.dado || 1)}</div><small>esperando rolar…</small>`) + `<span class="tb-t">${timer(g.ate)}</span>`;
    else hud += `<div class="tb-espera">${dadoHtml(g.dado || 1)}</div>` + (g.resp ? `<small class="${g.resp.ok ? "ok" : "no"}">${g.resp.ok ? "✅ acertou: ganhou a conexão!" : "❌ errou a pergunta"}</small>` : g.f === "escolher" && !minha ? `<small>${g.escolhaTipo === "agape" ? "💛 escolhendo quem abençoar…" : "🔄 escolhendo com quem trocar…"}</small>` : g.f === "pergunta" && !minha ? `<small>${esc(pr(nomeJ(g.jog)))} está respondendo…</small>` : "");
    const m = $("#tb-meio"); m.innerHTML = hud;
    // palco: pergunta ou escolha aparecem por cima do tabuleiro
    const palco = $("#tb-palco"); let pc = "";
    if (g.f === "pergunta") { const ck = Object.keys(CON).find(k => CON[k][1] === g.pergunta.con);
      pc = `<div class="tb2-carta"><div class="tb2-ctopo"><span class="tb2-selo">${CON[ck][0]}</span><div><small>CARTA DE CONEXÃO</small><b>${esc(g.pergunta.con).toUpperCase()}</b></div><span class="tb2-ct">${timer(g.ate)}</span></div>
        <p>${esc(g.pergunta.texto)}</p>${minha ? `<div class="tb-ops tb2-ops">${g.pergunta.opcoes.map((o, i) => `<button class="tb-op" data-op="${i}"><i>${"ABCD"[i]}</i>${esc(o)}</button>`).join("")}</div>` : `<div class="tb2-espia">${esc(pr(nomeJ(g.jog)))} está respondendo…</div>`}</div>`; }
    else if (g.f === "escolher" && minha) pc = `<div class="tb2-carta ${g.escolhaTipo}"><div class="tb2-ctopo"><span class="tb2-selo">${g.escolhaTipo === "agape" ? "💛" : "🔄"}</span><div><small>${g.escolhaTipo === "agape" ? "CARTA ÁGAPE" : "CARTA TROCA"}</small><b>${g.escolhaTipo === "agape" ? "QUEM AVANÇA 2 CASAS?" : "TROCAR COM QUEM?"}</b></div><span class="tb2-ct">${timer(g.ate)}</span></div>
        <div class="tb-ops tb2-ops">${g.alvos.map(id => `<button class="tb-op" data-alvo="${id}"><i class="tb-bola" style="background:${corJ(id)}"></i>${esc(pr(nomeJ(id)))}</button>`).join("")}</div></div>`;
    if (palco.dataset.k !== g.f + pc.length) { palco.dataset.k = g.f + pc.length; palco.innerHTML = pc; palco.classList.toggle("on", !!pc); }
    if (rolando) { const d = m.querySelector(".tb-dadof"); if (d) { const box = d.parentNode; box.classList.add("rolando"); let k = 0; const it = setInterval(() => { box.innerHTML = dadoHtml(1 + Math.floor(Math.random() * 6)); if (++k > 8) { clearInterval(it); box.innerHTML = dadoHtml(g.dado); box.classList.remove("rolando"); box.classList.add("caiu"); } }, 80); } }
    const r = $("#tb-rolar"); if (r) r.onclick = () => { r.disabled = true; r.classList.add("rolando"); agir("rolar"); };
    palco.querySelectorAll("[data-op]").forEach(b => b.onclick = () => { palco.querySelectorAll("[data-op]").forEach(x => x.disabled = true); b.classList.add("marcada"); agir("responder", { op: Number(b.dataset.op) }); });
    palco.querySelectorAll("[data-alvo]").forEach(b => b.onclick = () => agir("escolher", { alvo: b.dataset.alvo }));
    setTimeout(() => g.ordem.forEach(id => andar(id, g.pos[id])), rolando ? 850 : 0);
    document.querySelectorAll(".tb-peao[data-id]").forEach(p => p.classList.toggle("davez", p.dataset.id === g.jog));
    document.querySelectorAll(".tb2-c.vez").forEach(c => c.classList.remove("vez")); const cv = document.querySelector(`.tb2-c[data-i="${g.pos[g.jog]}"]`); if (cv) cv.classList.add("vez");
    const av = $("#tb-aviso"); if (av && ultimo.txt && av.dataset.t !== ultimo.txt) { av.dataset.t = ultimo.txt; av.textContent = ultimo.txt; av.classList.remove("mostra"); void av.offsetWidth; av.classList.add("mostra"); }
    const orar = g.semSinal.filter(id => id !== eu);
    $("#tb-orar").innerHTML = orar.map(id => `<button class="btn claro" data-orar="${id}">🙏 Orar por ${esc(pr(nomeJ(id)))} (ele não perde a vez)</button>`).join("");
    $$("[data-orar]").forEach(b => b.onclick = () => agir("orar", { alvo: b.dataset.orar }));
    const rank = g.ordem.slice().sort((a, b) => g.con[b].length - g.con[a].length);
    $("#tb-jogs").innerHTML = rank.map((id, i) => `<div class="tb-j tb2-j ${id === g.jog ? "vez" : ""}" style="--cor:${corJ(id)}"><span class="tb2-pos">${i + 1}º</span><div class="tb-peao tbmini" style="--cor:${corJ(id)}"><span>${esc(pr(nomeJ(id))[0])}</span></div>
      <div class="tb2-jn"><b>${esc(pr(nomeJ(id)))}${id === eu ? " <small>você</small>" : ""}</b><small>casa ${g.pos[id] || "🔥"} de ${N - 1}${g.semSinal.includes(id) ? " · 📵 sem sinal" : ""}</small></div>
      <span class="tb2-slots">${Object.keys(CON).map(k => `<i class="${g.con[id].includes(k) ? "on" : ""}" title="${CON[k][1]}">${CON[k][0]}</i>`).join("")}</span></div>`).join("");
    $("#tb-log").innerHTML = g.log.slice().reverse().map((l, i) => `<p class="${i ? "" : "novo"}">${esc(l.txt)}</p>`).join("");
    relogios();
  },
};
window.addEventListener("resize", reposicionar);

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
      ${k === "bomba" ? `<p class="gx-miud">Joga num celular só, sem prêmio.</p>` : `<label>Prêmio${k === "tabuleiro" ? " do vencedor" : k === "mimica" || k === "desconectados" || k === "infiltrado" ? " por vencedor" : k === "x1" ? "" : " máximo (1º lugar)"}${NIVTX[k] ? " no nível médio" : ""} (α$)</label><input type="number" min="0" data-pre="${k}" value="${d.jogos[k] ? d.jogos[k].premio : 0}">${NIVTX[k] ? `<p class="gx-miud">Fácil paga metade, difícil paga o dobro: <b data-nivp="${k}"></b></p>` : ""}`}</div>`).join("")}
    <button class="btn amarelo" id="gg-salvar">Salvar configurações</button>
    <h3 style="margin:16px 2px 6px">Salas abertas agora</h3>
    ${d.ativas.length ? d.ativas.map(a => `<div class="bloco gg-sala"><b>${INFO[a.jogo] ? INFO[a.jogo].ic : "🎮"} ${esc(NOMES[a.jogo] || a.jogo)} · sala ${a.codigo}</b><small>${a.status === "jogo" ? "em andamento" : "esperando"} · ${esc(a.nomes || "")}</small><button class="link" data-enc="${a.id}">Encerrar</button></div>`).join("") : `<div class="vazio">Nenhuma sala aberta.</div>`}
    <h3 style="margin:16px 2px 6px">Banco de perguntas (X1 e tabuleiro)</h3>
    <div class="gx-chips">${Object.entries(CATS).map(([k, t]) => `<button class="chip" data-pc="${k}">${t} (${(d.perguntas || {})[k] || 0})</button>`).join("")}</div><div id="gg-perg"></div>`;
  el.querySelectorAll("[data-nivp]").forEach(t => { const i = el.querySelector(`[data-pre="${t.dataset.nivp}"]`), m = () => { const p = Number(i.value) || 0; t.textContent = `α$ ${Math.round(p * .5)} · α$ ${p} · α$ ${p * 2}`; }; i.oninput = m; m(); });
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
    const form = (q = { pergunta: "", opcoes: ["", "", "", ""], correta: 0, nivel: 2, ativa: true }) => `<div class="bloco gg-form"><textarea id="pq-t" placeholder="Pergunta">${esc(q.pergunta)}</textarea>
      ${q.opcoes.map((o, i) => `<div class="gg-op"><input type="radio" name="pq-c" value="${i}" ${q.correta === i ? "checked" : ""}><input id="pq-o${i}" value="${esc(o)}" placeholder="Opção ${"ABCD"[i]}"></div>`).join("")}
      <p class="gx-miud">Marque a bolinha da resposta certa. As opções aparecem embaralhadas no jogo.</p>
      <label>Nível</label><select id="pq-n">${Object.values(NIVX1).map(n => `<option value="${n.n}" ${(q.nivel || 2) === n.n ? "selected" : ""}>${n.nome}</option>`).join("")}</select>
      ${q.id ? `<label class="rl-lig"><input type="checkbox" id="pq-a" ${q.ativa ? "checked" : ""}> Ativa</label>` : ""}
      <button class="btn amarelo" id="pq-s">${q.id ? "Salvar pergunta" : "Adicionar pergunta"}</button></div>`;
    box.innerHTML = form() + l.map(q => `<div class="bloco gg-q ${q.ativa ? "" : "off"}" data-q="${q.id}"><b>${esc(q.pergunta)}</b><small>${(Object.values(NIVX1).find(n => n.n === q.nivel) || NIVX1.medio).nome} · ✓ ${esc(q.opcoes[q.correta])}${q.ativa ? "" : " · desativada"}</small></div>`).join("");
    const ligar = (id) => { $("#pq-s").onclick = async () => { try { await rpc("ger_pergunta_salvar", { p_token: sessao.token, p_id: id || null, p_cat: cat, p_nivel: Number($("#pq-n").value), p_pergunta: $("#pq-t").value,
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
.gx-sairbt{flex:none;padding:9px 12px;border-radius:12px;border:2px solid #C8402E;background:#fff;color:#C8402E;font:inherit;font-weight:800;font-size:13px;cursor:pointer}html.noite .gx-sairbt{background:transparent}
html.noite .gx-sair{background:rgba(255,255,255,.1)}.gx-lock{font-size:14px;opacity:.6}
.gx-av{display:inline-grid;place-items:center;border-radius:50%;color:#fff;font-weight:900;flex:none;text-transform:uppercase}
.gx-lobby .gx-hero{display:flex;gap:12px;align-items:center;padding:16px;border-radius:20px;background:linear-gradient(135deg,#4A3024,#7A5641);color:#fff;margin:6px 0 8px}
.gx-hero>span{font-size:40px}.gx-hero b{display:block;font-size:20px;font-weight:900;color:var(--mostarda)}.gx-hero small b{display:inline;font-size:inherit}.gx-hero small{display:block;font-size:12.5px;color:#F1E5D6;margin-top:3px;line-height:1.4}
.gx-reg{margin:6px 0 12px 18px;padding:0;font-size:14px;line-height:1.45}.gx-reg li{margin:3px 0}
.gx-espera{text-align:center}.gx-cod{background:var(--cafe);color:#fff;border-radius:18px;padding:14px;margin-bottom:12px}
.gx-cod b{display:block;font-size:44px;letter-spacing:8px;color:var(--mostarda);font-weight:900}.gx-cod small{display:block;font-size:12.5px;color:#E9DCCF}
.gx-lista{display:flex;flex-direction:column;gap:6px;text-align:left;margin-bottom:10px}.gx-jog{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:var(--creme);border:1px solid var(--linha)}
html.noite .gx-jog{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}
.gx-jog>span:not(.gx-av){flex:1;font-weight:700}.gx-jog i{font-style:normal;font-size:12px;color:var(--cinza)}.gx-jog em{font-style:normal;font-weight:900}
.gx-aviso{color:var(--cinza);font-size:14px}.gx-miud{font-size:12.5px;color:var(--cinza);margin:6px 2px}.gx-centro{text-align:center}
.gx-regras{text-align:left;margin-top:12px}.gx-regras summary{font-weight:800;cursor:pointer}
.gx-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.gx-x1cfg{text-align:left}.gg-q small{display:block;margin-top:3px}
.nx{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 4px}
.nx-n{--n:#5BC27A;display:flex;flex-direction:column;align-items:center;gap:5px;min-height:96px;justify-content:center;padding:10px 4px;border-radius:16px;border:2px solid rgba(140,150,170,.35);background:rgba(140,150,170,.1);color:inherit;font-family:inherit;cursor:pointer;transition:transform .12s}
.nx-n.n2,.nx-ver.n2{--n:#F5C23F}.nx-n.n3,.nx-ver.n3{--n:#F0563F}.nx-n:active{transform:scale(.96)}
.nx-n b{font-size:16px}.nx-n em{font-style:normal;font-weight:800;font-size:13px;opacity:.85}
.nx-n.on{border-color:var(--n);background:var(--n);color:#1B130E}.nx-n.on em{opacity:1}
.nx-b{display:flex;align-items:flex-end;gap:3px;height:20px}.nx-b i{width:7px;border-radius:2px;background:currentColor;opacity:.22;height:8px}.nx-b i:nth-child(2){height:14px}.nx-b i:nth-child(3){height:20px}
.nx-b.n1 i:first-child,.nx-b.n2 i:nth-child(-n+2),.nx-b.n3 i{opacity:1;background:var(--n)}.nx-n.on .nx-b i{background:currentColor}
.nx-ver{--n:#5BC27A;display:flex;align-items:center;gap:10px;margin:4px 0 8px}.nx-ver em{font-style:normal;font-weight:800;margin-left:auto}.nx-tx{margin:2px 0 10px}.nx-tag{--n:#5BC27A;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;opacity:.9;margin-left:auto;margin-right:8px;white-space:nowrap}.nx-tag.n2{--n:#F5C23F}.nx-tag.n3{--n:#F0563F}.nx-tag .nx-b{transform:scale(.7);transform-origin:100% 60%}.gx-x1cfg h4{margin:0 0 6px}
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
@font-face{font-family:"Special Elite";font-weight:400;font-display:swap;src:url(fonts/special-elite-latin-400-normal.woff2) format("woff2")}
.sn{--papel:#F6EBD2;--tinta:#2B2118;font-family:var(--fonte)}
.sn-pasta{position:relative;background:linear-gradient(180deg,#D9B77A,#C9A263);color:#3B2A14;border-radius:6px 18px 14px 14px;padding:14px 14px 12px;box-shadow:0 6px 14px rgba(0,0,0,.25),inset 0 0 0 2px rgba(255,255,255,.2);overflow:hidden}
.sn-pasta:before{content:"";position:absolute;left:0;top:-10px;width:40%;height:18px;background:#D9B77A;border-radius:8px 8px 0 0}
.sn-pasta small{font-family:"Special Elite",monospace;font-size:12px;letter-spacing:1px}.sn-pasta>b{display:block;font-family:"Special Elite",monospace;font-size:28px;font-weight:400;margin:2px 0 6px}
.sn-carimbo{position:absolute;right:-6px;top:16px;transform:rotate(12deg);border:3px solid #B3261E;color:#B3261E;font-family:"Special Elite",monospace;font-size:14px;padding:3px 10px;border-radius:6px;opacity:.85;letter-spacing:2px}
.sn-info{display:flex;flex-wrap:wrap;gap:6px}.sn-info span{background:rgba(255,255,255,.45);padding:4px 8px;border-radius:8px;font-weight:800;font-size:13px}.sn-equipe{margin-top:6px;font-size:13px;font-weight:800}
.sn-quadro{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin:12px 0;padding:10px;border-radius:12px;background:#B07A4B radial-gradient(rgba(0,0,0,.12) 1px,transparent 1.5px) 0 0/7px 7px;box-shadow:inset 0 0 0 4px #7A5132}
.sn-slot{aspect-ratio:3/4;border-radius:4px;background:#5E3E2E;color:#E9DCCF;display:grid;place-items:center;font-weight:900;font-size:13px;box-shadow:0 2px 3px rgba(0,0,0,.35)}
.sn-slot.ok{background:var(--papel);color:#2E7D4F;transform:rotate(-3deg)}.sn-slot.atual{background:#FFF8E5;color:#2F1D14;animation:snPulsa 1.4s infinite}
@keyframes snPulsa{50%{box-shadow:0 0 0 3px #F5C23F}}
.sn-relato{background:var(--papel);color:var(--tinta);padding:10px 12px;border-left:4px solid #B3261E;border-radius:4px;box-shadow:0 2px 6px rgba(0,0,0,.15)}
.sn-relato small{font-family:"Special Elite",monospace;font-size:11.5px;letter-spacing:1px;color:#8A6A4A}.sn-relato p{margin:4px 0 0;font-family:"Special Elite",monospace;font-size:15px;line-height:1.45}
.sn-mesa{position:relative;margin:14px 0 6px;perspective:900px}
.sn-carta{position:relative;background:var(--papel) repeating-linear-gradient(0deg,transparent 0 25px,rgba(120,90,60,.09) 25px 26px);color:var(--tinta);border-radius:6px;padding:22px 14px 14px;margin-bottom:12px;transform:rotate(var(--r));box-shadow:0 10px 20px rgba(0,0,0,.22);transform-origin:top center}
.sn-carta.dep{background-color:#FFF3C4}
.sn-mesa.entra .sn-carta{animation:snVira .7s cubic-bezier(.2,.9,.3,1.2) both}.sn-mesa.entra .sn-carta:nth-child(2){animation-delay:.15s}
@keyframes snVira{0%{transform:rotateY(95deg) translateY(-30px);opacity:0}100%{transform:rotate(var(--r));opacity:1}}
.sn-mesa.treme .sn-carta{animation:snTreme .45s}@keyframes snTreme{20%,60%{transform:translateX(-8px) rotate(var(--r))}40%,80%{transform:translateX(8px) rotate(var(--r))}}
.sn-pino{position:absolute;top:-7px;left:50%;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FF7A70,#B3261E);box-shadow:0 3px 3px rgba(0,0,0,.35)}
.sn-ctopo{display:flex;justify-content:space-between;gap:8px;font-family:"Special Elite",monospace;font-size:11.5px;color:#8A6A4A;border-bottom:1px dashed #C4A882;padding-bottom:6px;margin-bottom:6px}
.sn-carta .gx-pista{background:none;border:0;padding:0;margin:0;box-shadow:none}.sn-carta .gx-pista h4{font-family:"Special Elite",monospace;font-weight:400;font-size:17px}
.sn-carta .gx-ptxt{font-family:"Special Elite",monospace}.sn-carta .gx-pista li{font-family:"Special Elite",monospace;font-size:14.5px}
.sn-carta .gx-leg span,.sn-carta .gx-alfa span{background:rgba(120,90,60,.12)}.sn-carta .gx-grade td,.sn-carta .gx-grade th{border-color:#C4A882;font-family:"Special Elite",monospace}
.sn-div{margin:10px 0 0;padding:8px;border-radius:8px;background:rgba(179,38,30,.1);color:#8E1F18;font-weight:800;font-size:13px}
.sn-stamp{font-family:"Special Elite",monospace;border:4px solid;border-radius:8px;padding:4px 14px;font-size:24px;letter-spacing:3px;display:inline-block;transform:rotate(-8deg)}
.sn-stamp.ok{color:#2E7D4F;border-color:#2E7D4F}.sn-stamp.no{color:#B3261E;border-color:#B3261E}
.sn-stamp.voa{position:absolute;left:50%;top:40%;background:rgba(246,235,210,.85);pointer-events:none;animation:snCarimba 1.6s forwards;z-index:3}
@keyframes snCarimba{0%{transform:translate(-50%,-50%) rotate(-8deg) scale(2.6);opacity:0}18%{transform:translate(-50%,-50%) rotate(-8deg) scale(1);opacity:1}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) rotate(-8deg) scale(1)}}
.sn-bilhete{background:#FFF3C4;color:#5B4636;padding:10px 12px;border-radius:4px;transform:rotate(.8deg);box-shadow:0 4px 8px rgba(0,0,0,.15);font-family:"Special Elite",monospace;margin-bottom:10px}
.sn-concl{background:var(--creme);border:1px solid var(--linha);border-radius:14px;padding:10px 12px}.sn-concl>small{font-weight:800;color:var(--cinza)}
html.noite .sn-concl{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}
.sn-concl .gx-resp input{font-family:"Special Elite",monospace;font-size:18px;letter-spacing:1px}
.sn-encerrado{text-align:center;padding:24px 0}.sn-encerrado .sn-stamp{font-size:30px;animation:snCarimba2 .6s}@keyframes snCarimba2{0%{transform:rotate(-8deg) scale(2.5);opacity:0}}
.sn-errou{animation:snTreme .45s}
.sn-rel{background:#2F1D14;color:#FFD05C;font-family:"Special Elite",monospace;padding:10px 12px;border-radius:6px;margin-top:10px;animation:rlPulsa 1s infinite}.sn-rel .gx-timer b{color:#fff}
.sn-dica{margin:8px 0;font-weight:800}.sn-concl .gx-pista{display:none}
.sn-corrida div{display:flex;align-items:center;gap:8px;font-size:13px;margin:3px 0}.sn-corrida span{width:80px}.sn-mini{flex:1;height:8px;border-radius:8px;background:rgba(0,0,0,.1);overflow:hidden}.sn-mini i{display:block;height:100%;background:#2E7D4F}
.sn-apagao{position:fixed;inset:0;z-index:250;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:24px;animation:snPisca 2.5s infinite}
.sn-apagao b{font-family:"Special Elite",monospace;font-size:28px;font-weight:400}.sn-apagao small{color:#bbb;font-size:14px;max-width:300px}
/* ===== X1 · noite de luta ===== */
.x1v2{--vm:#D62839;--az:#2563EB;--ouro:#F5C23F;background:#0B0809;color:#fff;border-radius:22px;padding:12px;margin:0 -4px;position:relative;overflow:hidden;font-family:var(--fonte)}
.x1v2.sala{padding:0;margin:0 0 14px;background:none}
.x1-poster{position:relative;border-radius:20px;overflow:hidden;padding:16px 12px 14px;background:linear-gradient(115deg,#3A0A10 0%,#12070A 48%,#12070A 52%,#0A1838 100%);isolation:isolate}
.x1-poster:before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(214,40,57,.55) 0 49.6%,transparent 49.6% 50.4%,rgba(37,99,235,.5) 50.4%);mix-blend-mode:screen;opacity:.55;z-index:-1}
.x1-raios{position:absolute;inset:-40%;background:repeating-conic-gradient(from 0deg at 50% 55%,rgba(255,255,255,.07) 0 4deg,transparent 4deg 14deg);z-index:-1;animation:x1Gira 40s linear infinite}
@keyframes x1Gira{to{transform:rotate(360deg)}}
.x1-fumaca{position:absolute;left:0;right:0;bottom:0;height:55%;background:radial-gradient(ellipse at 50% 100%,rgba(255,255,255,.16),transparent 65%);z-index:-1}
.x1-ptopo{display:flex;justify-content:space-between;font-family:var(--fonte-apoio);font-size:11px;letter-spacing:2px;color:var(--ouro);opacity:.9}
.x1-ptit{text-align:center;font-family:var(--fonte-apoio);font-size:74px;line-height:.9;letter-spacing:2px;margin:8px 0 2px;background:linear-gradient(180deg,#FFF6D8 0%,#F5C23F 45%,#A8741A 55%,#FFE28A 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #000) drop-shadow(0 0 18px rgba(245,194,63,.35));transform:skewX(-8deg)}
.x1-ptit small{display:block;font-size:12px;letter-spacing:4px;line-height:1.6;color:#fff;-webkit-text-fill-color:#fff;filter:none;transform:skewX(8deg)}
.x1-ring{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:4px;margin-top:10px}
.x1f{text-align:center;display:flex;flex-direction:column;align-items:center;gap:3px;animation:x1Entra .7s cubic-bezier(.2,.9,.3,1.2) both}.x1f.a{animation-name:x1EntraD}
@keyframes x1Entra{from{transform:translateX(-60px) scale(.8);opacity:0}}@keyframes x1EntraD{from{transform:translateX(60px) scale(.8);opacity:0}}
.x1f-av{width:96px;height:96px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.35),transparent 55%),var(--c,#555);border:5px solid var(--vm);box-shadow:0 0 0 3px #000,0 0 30px var(--vm);font-family:var(--fonte-apoio);font-size:48px;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.4)}
.x1f.a .x1f-av{border-color:var(--az);box-shadow:0 0 0 3px #000,0 0 30px var(--az)}.x1f.espera .x1f-av{background:#222;border-style:dashed;box-shadow:none;animation:x1Pisca 1.2s infinite}
@keyframes x1Pisca{50%{opacity:.45}}
.x1f-canto{font-size:9.5px;letter-spacing:1.5px;font-weight:900;color:var(--vm);margin-top:4px}.x1f.a .x1f-canto{color:#6EA0FF}
.x1f b{font-family:var(--fonte-apoio);font-size:26px;line-height:1;letter-spacing:1px;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 3px 0 #000}
.x1f em{font-style:normal;font-size:12px;font-weight:800;color:var(--ouro);background:rgba(0,0,0,.5);border-radius:20px;padding:2px 8px}
.x1-vsbig{font-family:var(--fonte-apoio);font-size:46px;line-height:1;margin-bottom:34px;color:#fff;text-shadow:0 0 14px #fff,0 0 30px var(--ouro),0 4px 0 #000;transform:skewX(-10deg);animation:x1Vs 1.6s ease-in-out infinite}
@keyframes x1Vs{50%{transform:skewX(-10deg) scale(1.12)}}
.x1-cint{margin:14px auto 0;max-width:290px;text-align:center;font-family:var(--fonte-apoio);letter-spacing:1px;font-size:14px;padding:8px 14px 9px;border-radius:40px;background:linear-gradient(180deg,#FFE28A,#C8901E);color:#2B1B05;box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 6px 18px rgba(245,194,63,.35)}
.x1-cint i{font-style:normal;margin-right:6px}.x1-cint b{font-size:18px}.x1-cint small{display:block;font-family:var(--fonte);font-size:11px;letter-spacing:0;font-weight:700}
.x1-luta{text-align:center;margin-top:14px;font-family:var(--fonte-apoio);letter-spacing:3px;font-size:13px;color:#ddd}.x1-luta b{display:block;font-size:64px;letter-spacing:0;color:#fff;text-shadow:0 0 24px var(--vm);animation:x1Bate 1s infinite}
@keyframes x1Bate{0%{transform:scale(1.25)}30%{transform:scale(1)}}
.x1v2.intro{padding:0;background:none}
.x1-campeao{display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:8px}.x1-campeao .x1f-av{width:120px;height:120px;font-size:60px;border-color:var(--ouro);box-shadow:0 0 0 4px #000,0 0 40px var(--ouro);animation:x1Golo .9s cubic-bezier(.2,.9,.3,1.3)}
.x1-coroa{font-size:40px;margin-bottom:-18px;z-index:1;animation:x1Vs 1.6s infinite}.x1-campeao b{font-family:var(--fonte-apoio);font-size:38px;line-height:1;margin-top:6px;text-shadow:0 3px 0 #000}.x1-campeao small{letter-spacing:3px;font-weight:900;font-size:11px;color:var(--ouro)}
.x1-placarf{display:flex;justify-content:center;align-items:center;gap:14px;margin:14px auto 0;background:#fff;color:#0B0809;border-radius:12px;width:max-content;padding:6px 18px}
.x1-placarf div{text-align:center}.x1-placarf b{display:block;font-family:var(--fonte-apoio);font-size:34px;line-height:1}.x1-placarf small{font-size:10px;font-weight:900;letter-spacing:1px;color:#666}.x1-placarf i{font-style:normal;font-weight:900;color:#999}
/* placar de TV */
.x1-tv{border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#1A1416,#0F0B0C);box-shadow:0 0 0 1px rgba(255,255,255,.08),0 10px 24px rgba(0,0,0,.5)}
.x1-tvtopo{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;background:#000;font-size:11px;font-weight:900;letter-spacing:1px}
.x1-aovivo{display:flex;align-items:center;gap:5px;background:var(--vm);padding:2px 8px;border-radius:4px}.x1-aovivo i{width:7px;height:7px;border-radius:50%;background:#fff;animation:x1Pisca 1s infinite}
.x1-camp{color:#bbb;flex:1;text-align:center}.x1-min{font-family:var(--fonte-apoio);font-size:15px;color:var(--ouro);background:#1F1A1C;padding:1px 8px;border-radius:4px}.x1-min small{font-size:11px;color:#999}
.x1-tvp{display:grid;grid-template-columns:1fr auto 1fr;align-items:stretch}
.x1-tm{display:flex;align-items:center;gap:8px;padding:10px 10px;min-width:0;position:relative}.x1-tm.v{background:linear-gradient(90deg,var(--vm),rgba(214,40,57,.25))}.x1-tm.a{background:linear-gradient(270deg,var(--az),rgba(37,99,235,.25));justify-content:flex-end}
.x1-tm b{font-family:var(--fonte-apoio);font-size:20px;letter-spacing:.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.x1-esc{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--c);border:3px solid #fff;font-family:var(--fonte-apoio);font-size:17px}
.x1-tm.lid:after{content:"▲";position:absolute;top:2px;font-size:9px;color:var(--ouro)}.x1-tm.v.lid:after{right:6px}.x1-tm.a.lid:after{left:6px}
.x1-tm.gol{animation:x1Gol 1s 2}@keyframes x1Gol{50%{filter:brightness(1.8)}}
.x1-pl{display:flex;align-items:center;gap:6px;padding:0 12px;background:#fff;color:#0B0809}
.x1-n{font-family:var(--fonte-apoio);font-size:38px;line-height:1;min-width:30px;text-align:center;display:inline-block}.x1-pl i{font-style:normal;font-weight:900;color:#999}
.x1-n.bump{animation:x1Bump .9s cubic-bezier(.2,.9,.3,1.4)}@keyframes x1Bump{0%{transform:scale(2.2);color:var(--vm)}}
.x1-relbar{height:5px;background:#2A2326}.x1-relbar i{display:block;height:100%;background:linear-gradient(90deg,var(--ouro),#FF7A2F);transition:width .25s linear}
.x1-potechip{margin:10px auto 0;width:max-content;max-width:100%;font-size:12.5px;font-weight:800;color:var(--ouro);background:rgba(245,194,63,.12);border:1px solid rgba(245,194,63,.4);border-radius:20px;padding:4px 12px}
.x1-round{text-align:center;padding:34px 0 30px}.x1-round small{display:block;letter-spacing:4px;font-size:11px;font-weight:900;color:#aaa}
.x1-round b{display:block;font-family:var(--fonte-apoio);font-size:44px;line-height:1.05;transform:skewX(-8deg);background:linear-gradient(180deg,#fff,#F5C23F);-webkit-background-clip:text;background-clip:text;color:transparent}
.x1-round span{display:inline-block;margin-top:8px;font-family:var(--fonte-apoio);font-size:34px;width:64px;height:64px;line-height:64px;border-radius:50%;border:3px solid var(--vm);animation:x1Bate 1s infinite}
.x1-q2{margin-top:12px}.x1-cat{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;background:var(--ouro);color:#1B1206;padding:3px 9px;border-radius:4px;transform:skewX(-8deg)}
.x1-q2 h3{font-size:21px;line-height:1.28;margin:8px 0 12px;color:#fff}
.x1-ops2{display:flex;flex-direction:column;gap:8px}
.x1-op2{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;border:0;background:#1C1719;color:#fff;font:inherit;font-weight:800;font-size:16px;text-align:left;box-shadow:inset 0 0 0 2px rgba(255,255,255,.08);transition:transform .1s}
.x1-op2:active{transform:scale(.97)}.x1-op2 i{flex:none;width:32px;height:32px;border-radius:8px;display:grid;place-items:center;font-style:normal;font-family:var(--fonte-apoio);font-size:17px;transform:skewX(-8deg)}
.x1-op2 .l0{background:var(--vm)}.x1-op2 .l1{background:var(--az)}.x1-op2 .l2{background:#D97706}.x1-op2 .l3{background:#15803D}
.x1-op2:disabled{opacity:.55}.x1-op2.certa{background:#15803D;opacity:1;box-shadow:0 0 0 3px #4ADE80,0 0 22px rgba(74,222,128,.5)}.x1-op2.errada{background:#7F1D1D;opacity:1;box-shadow:0 0 0 3px #F87171}
.x1-msg2{text-align:center;font-weight:800;min-height:20px;color:#F87171;margin:10px 0 0}
.x1-golo{margin:12px 0 0;text-align:center;border-radius:14px;padding:10px;background:#15803D}.x1-golo.dele{background:#3F1D24}.x1-golo.nada{background:#2A2326}
.x1-golo b{display:block;font-family:var(--fonte-apoio);font-size:34px;letter-spacing:2px;line-height:1.05;transform:skewX(-8deg)}.x1-golo span{font-weight:800;font-size:14px;color:#FDE68A}
.x1-golo.anima{animation:x1Golo .8s cubic-bezier(.2,.9,.3,1.3)}@keyframes x1Golo{0%{transform:scale(.3) rotate(-6deg);opacity:0}60%{transform:scale(1.08)}}
.x1-lances{margin-top:12px;border-top:1px solid rgba(255,255,255,.1);padding-top:8px}.x1-lances h5{margin:0 0 6px;font-size:10.5px;letter-spacing:2px;color:#999}
.x1-lances div{display:flex;align-items:center;gap:8px;font-size:13.5px;padding:3px 0}.x1-lmin{font-family:var(--fonte-apoio);color:var(--ouro);width:28px}
.x1-lbola{width:10px;height:10px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px #fff}.x1-lances em{margin-left:auto;font-style:normal;font-weight:900;color:#4ADE80}.x1-lnada{color:#777}

/* ===== Meia Pista · o bilhete rasgado ===== */
.mp2{--kraft:#E8D3A8;--tinta:#2B2118;font-family:var(--fonte)}
.mp2-topo{display:flex;gap:10px;align-items:stretch;margin-bottom:10px}
.mp2-dupla{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;padding:10px 8px;border-radius:18px;background:linear-gradient(135deg,#2A9D8F,#1E6F66);color:#fff;box-shadow:0 8px 18px -8px rgba(30,111,102,.7)}
.mp2-pes{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0}.mp2-pes small{font-weight:900;font-size:11px;letter-spacing:.5px;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mp2-junta{display:flex;margin:0 2px 14px}.mp2-junta svg{width:30px;height:30px;fill:#F5C23F;stroke:#1E1A24;stroke-width:2}.mp2-junta svg:last-child{margin-left:-9px;fill:#fff;transform:rotate(90deg);animation:mpEncaixa 1.8s ease-in-out infinite}
@keyframes mpEncaixa{50%{transform:rotate(90deg) translateX(-4px)}}
.mp2-crono{flex:none;width:118px;border-radius:18px;background:#1E1A24;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px}
.mp2-crono small{font-size:9.5px;letter-spacing:1.5px;font-weight:900;color:#aaa}.mp2-crono b{font-family:var(--fonte-apoio);font-size:32px;line-height:1.1}.mp2-crono em{font-style:normal;font-size:11px;font-weight:800;color:#F5C23F}
.mp2-trilha{display:flex;justify-content:center;gap:6px;margin:4px 0 10px}
.mp2-pc{position:relative;width:46px;height:46px}.mp2-pc svg{width:100%;height:100%;fill:rgba(0,0,0,.06);stroke:var(--linha);stroke-width:2;stroke-dasharray:4 3}
html.noite .mp2-pc svg{fill:rgba(255,255,255,.05);stroke:rgba(255,255,255,.2)}
.mp2-pc span{position:absolute;inset:0;display:grid;place-items:center;font-weight:900;font-size:13px;color:var(--cinza);padding-top:4px}
.mp2-pc.ok svg{fill:#2A9D8F;stroke:#1E1A24;stroke-dasharray:none;animation:mpPeca .5s cubic-bezier(.2,.9,.3,1.4)}.mp2-pc.ok span{color:#fff}
.mp2-pc.at svg{fill:#F5C23F;stroke:#1E1A24;stroke-dasharray:none}.mp2-pc.at{animation:mpPulsa 1.3s infinite}.mp2-pc.at span{color:#1E1A24}
@keyframes mpPeca{from{transform:scale(.3) rotate(-90deg)}}@keyframes mpPulsa{50%{transform:translateY(-4px)}}
.mp2-erro,.mp2-ok{text-align:center;font-weight:800;font-size:14px;border-radius:12px;padding:8px;margin-bottom:10px}.mp2-erro{background:rgba(200,64,46,.14);color:#C8402E;animation:snTreme .45s}.mp2-ok{background:rgba(42,157,143,.14);color:#1E6F66}
.mp2-mesa{display:grid;grid-template-columns:1fr 62px;gap:0;align-items:stretch}.mp2-mesa.dir{grid-template-columns:62px 1fr}.mp2-mesa.dir .mp2-outra{order:-1}
.mp2-papel{position:relative;background:var(--kraft) radial-gradient(rgba(120,80,30,.12) 1px,transparent 1.5px) 0 0/9px 9px;color:var(--tinta);padding:22px 30px 18px 16px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25));min-height:150px;animation:mpChega .55s cubic-bezier(.2,.9,.3,1.2)}
.mp2-mesa.dir .mp2-papel{padding:22px 16px 18px 30px;animation-name:mpChegaD}
@keyframes mpChega{from{transform:translateX(-30px) rotate(-3deg);opacity:0}}@keyframes mpChegaD{from{transform:translateX(30px) rotate(3deg);opacity:0}}
.mp2-fita{position:absolute;top:-2px;left:30%;width:70px;height:20px;background:rgba(255,236,170,.75);transform:rotate(-4deg);box-shadow:0 1px 2px rgba(0,0,0,.15)}
.mp2-meta{display:flex;justify-content:space-between;gap:6px;border-bottom:2px dashed rgba(43,33,24,.25);padding-bottom:6px;margin-bottom:8px}.mp2-meta b{font-family:var(--fonte-apoio);font-size:18px;letter-spacing:1px}.mp2-meta span{font-size:10px;font-weight:900;letter-spacing:1px;color:#8A6A4A;align-self:center}
.mp2-papel .gx-pista{background:none;border:0;padding:0;margin:0;box-shadow:none;color:var(--tinta)}.mp2-papel .gx-pista h4{font-family:var(--fonte-apoio);font-weight:400;font-size:17px;letter-spacing:.5px}
.mp2-papel .gx-leg span,.mp2-papel .gx-alfa span{background:rgba(120,80,30,.14)}.mp2-papel .gx-grade td,.mp2-papel .gx-grade th{border-color:rgba(120,80,30,.35)}.mp2-papel .gx-grade th{background:rgba(120,80,30,.12)}
.mp2-outra{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;border:3px dashed var(--linha);border-left:0;border-radius:0 16px 16px 0;padding:8px 4px;color:var(--cinza)}
.mp2-mesa.dir .mp2-outra{border-left:3px dashed var(--linha);border-right:0;border-radius:16px 0 0 16px}
html.noite .mp2-outra{border-color:rgba(255,255,255,.2)}
.mp2-outra svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2;opacity:.6}.mp2-outra small{font-size:10px;line-height:1.2;font-weight:700}.mp2-outra b{font-size:12.5px;color:var(--texto,inherit);word-break:break-word}
.mp2-resp{margin-top:14px;padding:12px;border-radius:16px;background:var(--creme);border:1px solid var(--linha)}.mp2-resp>small{display:block;font-weight:800;color:var(--cinza);margin-bottom:4px}
html.noite .mp2-resp{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}

/* ===== Sinal Perdido · a mesa do detetive ===== */
.snx{--papel:#F3E6C8;--tinta:#231A12;--sangue:#B3261E;position:relative;margin:0 -4px;padding:14px 12px 18px;border-radius:22px;color:#EDE3D1;overflow:hidden;isolation:isolate;
  background:repeating-linear-gradient(92deg,rgba(255,255,255,.025) 0 2px,transparent 2px 9px),linear-gradient(180deg,#2B1B12,#170E09 70%)}
.snx-luz{position:absolute;left:50%;top:-120px;width:520px;height:520px;margin-left:-260px;background:radial-gradient(circle,rgba(255,214,140,.28),rgba(255,214,140,.08) 40%,transparent 65%);z-index:-1;animation:snxLuz 6s ease-in-out infinite;pointer-events:none}
@keyframes rlPulsa{50%{opacity:.7}}
@keyframes snxLuz{50%{opacity:.75}52%{opacity:.4}54%{opacity:.8}}
.snx-ficha{position:relative;margin-top:14px;padding:16px 14px 12px;border-radius:4px 10px 10px 10px;color:#3B2A14;background:linear-gradient(170deg,#E2C287,#C9A263);box-shadow:0 14px 24px -10px #000,inset 0 0 0 1px rgba(255,255,255,.25);transform:rotate(-.8deg)}
.snx-aba{position:absolute;top:-18px;left:0;padding:3px 12px 2px;border-radius:8px 8px 0 0;background:#E2C287;font-family:"Special Elite",monospace;font-size:11px;letter-spacing:1px}
.snx-clip{position:absolute;top:-10px;right:118px;width:14px;height:44px;border:3px solid #9CA3AF;border-radius:8px;z-index:2}
.snx-pfoto{position:absolute;right:12px;top:10px;width:92px;padding:6px 6px 4px;background:#fff;color:#222;text-align:center;transform:rotate(5deg);box-shadow:0 6px 10px rgba(0,0,0,.35)}
.snx-silh{height:74px;background:radial-gradient(circle at 50% 36%,#2a2a2a 0 17px,transparent 18px),radial-gradient(ellipse at 50% 108%,#2a2a2a 0 36px,transparent 37px),repeating-linear-gradient(180deg,#9AA4AE 0 10px,#8B95A0 10px 11px)}
.snx-pfoto small{display:block;font-family:"Special Elite",monospace;font-size:9px;letter-spacing:1px;margin-top:3px}.snx-pfoto b{font-family:"Special Elite",monospace;font-weight:400;font-size:16px;color:var(--sangue)}
.snx-cab{padding-right:104px;min-height:128px}.snx-dep{display:block;font-family:"Special Elite",monospace;font-size:10px;letter-spacing:1px}
.snx-ficha h2{margin:6px 0 6px;font-family:"Special Elite",monospace;font-weight:400;font-size:34px;line-height:.95;letter-spacing:1px;color:#1E140A}
.snx-carimbo{display:inline-block;margin:0 0 4px 4px;font-family:"Special Elite",monospace;font-size:15px;letter-spacing:3px;color:var(--sangue);border:3px solid var(--sangue);padding:1px 8px;transform:rotate(-6deg);opacity:.85;mix-blend-mode:multiply}
.snx-dados{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px}
.snx-dados span{background:rgba(255,250,235,.55);border:1px dashed rgba(59,42,20,.35);border-radius:4px;padding:4px 2px;text-align:center}
.snx-dados small{display:block;font-family:"Special Elite",monospace;font-size:9px;letter-spacing:1px}.snx-dados b{font-family:"Special Elite",monospace;font-weight:400;font-size:17px;color:#1E140A}
.snx-equipe{margin-top:8px;font-family:"Special Elite",monospace;font-size:11px;letter-spacing:.5px}
.snx-cortica{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:12px 10px;margin:18px 0 6px;padding:16px 12px;border-radius:8px;
  background:#B07A4B radial-gradient(rgba(60,30,10,.35) 1px,transparent 1.6px) 0 0/7px 7px;box-shadow:inset 0 0 0 7px #5A3A24,inset 0 0 0 9px #3A2416,0 12px 20px -8px #000}
.snx-fio{position:absolute;inset:16px 12px;width:calc(100% - 24px);height:calc(100% - 32px);z-index:2;pointer-events:none;overflow:visible}
.snx-fio polyline{fill:none;stroke:#D7263D;stroke-width:2.4;vector-effect:non-scaling-stroke;stroke-linejoin:round;filter:drop-shadow(0 2px 1px rgba(0,0,0,.4));stroke-dasharray:1000;animation:snxFio 1.6s ease-out both}
@keyframes snxFio{from{stroke-dashoffset:1000}}
.snx-pola{position:relative;background:#FBF8F1;padding:4px 4px 3px;transform:rotate(var(--r));box-shadow:0 4px 6px rgba(0,0,0,.4);text-align:center;color:#3A2A1A;z-index:1}
.snx-foto{aspect-ratio:1;display:grid;place-items:center;background:#2A2522;color:#5D554F;font-family:"Special Elite",monospace;font-size:20px}
.snx-pola.ok .snx-foto{background:linear-gradient(135deg,#6B8F71,#3E5A44);color:#fff}.snx-pola.at .snx-foto{background:#F5C23F;color:#2A1A08;animation:snPulsa 1.4s infinite}
.snx-pola small{display:block;font-family:"Special Elite",monospace;font-size:8px;line-height:1.15;margin-top:3px;height:19px;overflow:hidden}
.snx-tacha{position:absolute;top:-6px;left:50%;width:13px;height:13px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FF8C82,#B3261E 60%,#6B120D);box-shadow:0 2px 2px rgba(0,0,0,.5);z-index:3}
.snx-tele{margin:14px 0 0;background:#F0E2B6;color:var(--tinta);padding:10px 12px 12px;box-shadow:0 8px 14px -6px #000;position:relative;transform:rotate(.6deg);
  -webkit-mask:radial-gradient(circle 5px at 6px 50%,transparent 98%,#000) -6px 0/100% 18px,linear-gradient(#000,#000);-webkit-mask-composite:source-in}
.snx-tcab{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid var(--tinta);padding-bottom:3px;margin-bottom:6px}
.snx-tcab b{font-family:var(--fonte-apoio);letter-spacing:4px;font-size:16px}.snx-tcab span{font-family:"Special Elite",monospace;font-size:10px;letter-spacing:1px;color:var(--sangue)}
.snx-tele p{margin:0;font-family:"Special Elite",monospace;font-size:14.5px;line-height:1.45}
.snx-rel{margin-top:10px;padding:9px 12px;border-radius:6px;background:#000;color:#FFD05C;font-family:"Special Elite",monospace;font-size:13px;border:1px dashed #FFD05C;animation:rlPulsa 1s infinite}
.snx-msg{margin:10px 0 0;padding:8px 10px;border-radius:6px;font-family:"Special Elite",monospace;font-size:13px}.snx-msg.no{background:rgba(179,38,30,.2);color:#FF9A90}.snx-msg.ok{background:rgba(74,222,128,.15);color:#A7F3C0}
.snx-mesa{position:relative;margin:16px 0 4px;perspective:900px;display:flex;flex-direction:column;gap:14px}
.snx-saco{position:relative;transform:rotate(var(--r));border-radius:10px;padding:0 10px 12px;background:linear-gradient(160deg,rgba(255,255,255,.24),rgba(255,255,255,.08) 45%,rgba(255,255,255,.18));
  border:1px solid rgba(255,255,255,.35);box-shadow:0 18px 26px -12px #000,inset 0 1px 0 rgba(255,255,255,.4);backdrop-filter:blur(2px)}
.snx-saco:after{content:"";position:absolute;inset:0;border-radius:10px;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.22) 38%,transparent 46%);pointer-events:none}
.snx-zip{margin:0 -10px 8px;padding:6px 10px;border-radius:10px 10px 0 0;background:repeating-linear-gradient(90deg,#B3261E 0 10px,#8E1F18 10px 12px);border-bottom:3px solid rgba(0,0,0,.35)}
.snx-zip span{font-family:var(--fonte-apoio);letter-spacing:3px;font-size:11px;color:#fff}
.snx-etq{display:grid;grid-template-columns:auto 1fr auto;gap:0;background:#fff;color:#1E1E1E;border:2px solid #1E1E1E;margin-bottom:10px}
.snx-etq div{padding:3px 7px;border-right:2px solid #1E1E1E}.snx-etq div:last-child{border-right:0}
.snx-etq small{display:block;font-size:8.5px;font-weight:900;letter-spacing:1px;color:#777}.snx-etq b{font-family:"Special Elite",monospace;font-weight:400;font-size:14px;white-space:nowrap}.snx-etq b i{font-style:normal;font-size:10px;color:#777}
.snx-doc{background:var(--papel) repeating-linear-gradient(0deg,transparent 0 25px,rgba(120,90,60,.12) 25px 26px);color:var(--tinta);padding:12px;border-radius:2px;box-shadow:0 2px 6px rgba(0,0,0,.3)}
.snx-saco.dep .snx-doc{background-color:#FFF3C4}
.snx-doc .gx-pista{background:none;border:0;padding:0;margin:0;box-shadow:none;color:var(--tinta)}.snx-doc .gx-pista h4{font-family:"Special Elite",monospace;font-weight:400;font-size:16px}
.snx-doc .gx-ptxt,.snx-doc .gx-pista li{font-family:"Special Elite",monospace}.snx-doc .gx-leg span,.snx-doc .gx-alfa span{background:rgba(120,90,60,.14)}
.snx-doc .gx-grade td,.snx-doc .gx-grade th{border-color:#C4A882;font-family:"Special Elite",monospace;font-weight:400}.snx-doc .gx-extra{font-family:"Special Elite",monospace;font-weight:400}
.snx-div{margin:10px 0 0;padding:8px;border:1px dashed var(--sangue);color:#8E1F18;font-weight:800;font-size:12.5px}
.snx-mesa.entra .snx-saco{animation:snxCai .7s cubic-bezier(.2,.9,.3,1.2) both}.snx-mesa.entra .snx-saco:nth-child(2){animation-delay:.15s}
@keyframes snxCai{from{transform:translateY(-60px) rotate(-12deg) scale(1.1);opacity:0}}
.snx-mesa.treme .snx-saco{animation:snTreme .45s}
.snx-post{position:relative;margin:14px 6px 0 auto;width:86%;background:#FFE867;color:#3A2E05;padding:16px 12px 12px;transform:rotate(-1.6deg);box-shadow:0 10px 14px -6px #000;font-family:"Special Elite",monospace;font-size:14px}
.snx-post small{display:block;font-size:10px;letter-spacing:1px;color:#7A6410;margin-bottom:3px}.snx-durex{position:absolute;top:-8px;left:40%;width:64px;height:18px;background:rgba(255,255,255,.55);transform:rotate(3deg)}
.snx-laudo{margin-top:16px;background:#FAF4E4;color:var(--tinta);padding:12px;border-radius:3px;box-shadow:0 12px 20px -10px #000;border-top:6px solid var(--sangue)}
.snx-lcab{display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:6px}.snx-lcab b{font-family:var(--fonte-apoio);letter-spacing:2px;font-size:15px}.snx-lcab span{font-size:10px;font-weight:800;color:#8A6A4A}
.snx-laudo>small{display:block;font-family:"Special Elite",monospace;font-size:12px;color:#6B5640;margin-bottom:6px}
.snx-laudo .gx-resp input{font-family:"Special Elite",monospace;font-size:19px;letter-spacing:1px;background:transparent;border:0;border-bottom:2px solid var(--tinta);border-radius:0;color:var(--tinta);padding-left:2px}
.snx-laudo .gx-resp .btn{background:var(--sangue);color:#fff;border-color:var(--sangue);font-family:var(--fonte-apoio);letter-spacing:2px;transform:rotate(-2deg)}
.snx-laudo .gx-op,.snx-laudo .gx-och{background:#fff;color:var(--tinta);border-color:#D6C7A6;font-family:"Special Elite",monospace}
.snx-fone{display:flex;align-items:center;gap:8px;margin:12px auto 0;background:#000;color:#F5C23F;border:1px solid #F5C23F;border-radius:30px;padding:9px 16px;font:inherit;font-weight:800;font-size:14px}.snx-fone small{color:#bbb;font-weight:600}
.snx-fim{text-align:center;padding:22px 0 8px}.snx-fim .sn-stamp{font-size:28px;background:#F3E6C8;animation:snCarimba2 .6s}.snx-fim p{font-family:"Special Elite",monospace;margin-top:10px}
.snx-rivais{margin-top:16px;border-top:1px dashed rgba(255,255,255,.2);padding-top:10px}.snx-rivais h5{margin:0 0 6px;font-family:"Special Elite",monospace;font-weight:400;letter-spacing:2px;font-size:11px;color:#C9B68F}
.snx-rivais div{display:flex;align-items:center;gap:8px;font-size:13px;margin:4px 0}.snx-rivais span{width:78px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.snx-rivais em{font-style:normal;font-size:11.5px;color:#C9B68F;width:66px;text-align:right}
.snx-rbar{flex:1;height:8px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden}.snx-rbar i{display:block;height:100%;background:#D7263D}
.snx-apagao{background:#000;overflow:hidden}.snx-apagao b{position:relative;z-index:1;font-family:"Special Elite",monospace;font-weight:400;font-size:30px;animation:snxPisca 2.2s infinite}.snx-apagao small{position:relative;z-index:1}
.snx-lanterna{position:absolute;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(255,236,180,.35),transparent 70%);animation:snxLanterna 5s ease-in-out infinite}
@keyframes snxLanterna{0%{transform:translate(-90px,-140px)}33%{transform:translate(80px,60px)}66%{transform:translate(-60px,120px)}100%{transform:translate(-90px,-140px)}}
@keyframes snxPisca{0%,18%,22%,60%,100%{opacity:1}20%,62%{opacity:.2}}

@keyframes snPisca{0%,92%,100%{background:#000}94%{background:#222}96%{background:#000}97%{background:#2a2a2a}}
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
.tb-grade{display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(7,1fr);gap:4px;aspect-ratio:1;position:relative;background:#3E2A1F;padding:6px;border-radius:18px;box-shadow:inset 0 0 0 3px #7A5641}
.tb-c{border-radius:10px;background:#F3E7D3;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden;box-shadow:inset 0 -3px 0 rgba(0,0,0,.12);transition:transform .2s}
.tb-c small{font-size:7.5px;font-weight:800;line-height:1;text-align:center;color:#5B4636}.tb-ic{font-size:19px;line-height:1.1}.tb-c em{position:absolute;top:2px;left:4px;font-style:normal;font-size:7px;font-weight:900;opacity:.45}
.t-fogueira{background:linear-gradient(135deg,#F4A261,#E63946)!important}.t-fogueira small{color:#fff}
.t-deus,.t-familia,.t-amigos,.t-proposito{background:#FFE3A3!important}.t-semsinal{background:#F6C9C1!important}.t-agape{background:#FFD6E0!important}.t-bencao{background:#E3F2D9!important}.t-trilha{background:#DCEBD0!important}.t-troca{background:#DDE6F5!important}
.tb-c.pousou{animation:tbPousa .7s}@keyframes tbPousa{30%{transform:scale(1.18);box-shadow:0 0 0 4px var(--mostarda)}}
.tb-meio{grid-column:2/7;grid-row:2/7;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8px;overflow:auto;gap:6px;background:radial-gradient(circle at 50% 40%,#5E3E2E,#3E2A1F);border-radius:14px;color:#fff}
.tb-vez{display:flex;align-items:center;gap:8px}.tb-vez b{font-family:var(--fonte-apoio);font-weight:400;font-size:20px;color:var(--mostarda)}
.tb-dadobt{border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:4px;color:#fff;font:inherit;font-weight:800;cursor:pointer}.tb-dadobt small{font-size:12px}
.tb-dadof{width:64px;height:64px;border-radius:14px;background:#fff;box-shadow:0 6px 0 #C9B79C,0 10px 18px rgba(0,0,0,.4);display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:9px;gap:2px}
.tb-dadof i{border-radius:50%}.tb-dadof i.on{background:#2F1D14}
.tb-dadobt .tb-dadof{animation:tbChama 1.2s ease-in-out infinite}@keyframes tbChama{50%{transform:translateY(-6px) rotate(-6deg)}}
.rolando .tb-dadof,.tb-espera.rolando .tb-dadof{animation:tbRola .16s linear infinite}@keyframes tbRola{0%{transform:rotate(0) scale(1)}50%{transform:rotate(180deg) scale(.85)}100%{transform:rotate(360deg) scale(1)}}
.caiu .tb-dadof{animation:tbCaiu .4s}@keyframes tbCaiu{0%{transform:scale(1.3)}100%{transform:scale(1)}}
.tb-espera{opacity:.9}.tb-meio>small{color:#E9DCCF;font-size:12px}.tb-t{font-size:13px}.tb-t .gx-timer b{color:#fff}
.tb-q{width:100%}.tb-q small{color:var(--mostarda);font-weight:800;font-size:12px}.tb-q b{display:block;font-size:14px;margin:6px 0;line-height:1.3}
.tb-ops{display:flex;flex-direction:column;gap:5px}.tb-op{padding:8px;border-radius:10px;border:0;background:#fff;color:#2F1D14;font:inherit;font-weight:800;font-size:13px;cursor:pointer;display:flex;align-items:center;gap:6px;justify-content:center}.tb-op:disabled{opacity:.5}
.tb-bola{width:14px;height:14px;border-radius:50%;display:inline-block}
.tb-peao{position:absolute;width:13.5%;aspect-ratio:1;transform:translate(-50%,-62%);transition:left .24s ease,top .24s ease;z-index:3;pointer-events:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))}
.tb-peao:before{content:"";position:absolute;left:18%;right:18%;bottom:0;height:30%;border-radius:50% 50% 40% 40%;background:var(--cor);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
.tb-peao span{position:absolute;left:24%;right:24%;top:4%;aspect-ratio:1;border-radius:50%;background:var(--cor);border:2px solid #fff;color:#fff;font-weight:900;font-size:clamp(8px,2.6vw,12px);display:grid;place-items:center;text-transform:uppercase;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}
.tb-peao.davez span{animation:tbBrilha 1s ease-in-out infinite}@keyframes tbBrilha{50%{box-shadow:0 0 0 4px rgba(245,194,63,.9)}}
.tb-peao.pula{animation:tbPula .26s ease-out}@keyframes tbPula{50%{transform:translate(-50%,-95%)}}
.tb-peao.tbmini{position:relative;width:30px;height:34px;transform:none;left:auto!important;top:auto!important;filter:none;flex:none}.tb-peao.tbmini span{font-size:11px}
.tb-aviso{min-height:40px;margin-bottom:8px;padding:10px 12px;border-radius:14px;background:var(--cafe);color:#fff;font-weight:800;font-size:14px;opacity:.95}
.tb-aviso.mostra{animation:tbAviso .5s}@keyframes tbAviso{0%{transform:translateY(-8px);opacity:0}}
.tb-leg{margin:8px 0}.tb-leg summary{font-weight:800;cursor:pointer}.tb-leg div{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin-top:6px;font-size:13px}.tb-leg b{margin-right:6px}
.tb-h{margin:12px 2px 4px}.tb-h small{font-weight:700;color:var(--cinza);font-size:12px;margin-left:6px}
.tb-jogs{display:flex;flex-direction:column;gap:4px}.tb-j{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;border:2px solid transparent}.tb-j.vez{background:rgba(245,194,63,.2);border-color:var(--mostarda)}
.tb-j b{flex:1}.tb-cons i{font-style:normal;opacity:.2;font-size:18px;margin-left:2px;filter:grayscale(1)}.tb-cons i.on{opacity:1;filter:none}.tb-j em{font-style:normal}
.tb-log{max-height:150px;overflow:auto;font-size:13px}.tb-log p{margin:3px 0;padding:4px 8px;border-radius:8px}.tb-log p.novo{background:rgba(245,194,63,.2);font-weight:800}

/* ===== Tabuleiro: as duas setas do logo ===== */
.tb2-aviso{position:relative;background:linear-gradient(90deg,#2F1D14,#4A3024);border-left:5px solid var(--mostarda);border-radius:12px;font-size:13.5px}
.tb2-mesa{margin:0 -14px;padding:0;border-radius:26px;position:relative;overflow:hidden;box-shadow:0 18px 34px -18px rgba(0,0,0,.7);
  background:linear-gradient(180deg,#0B1D33 0%,#123A5A 48%,#1C5A7A 78%,#1F6E86 100%)}
.tb2-tab{position:relative;width:100%;aspect-ratio:1000/1960}
.tb2-ceu{position:absolute;inset:0;pointer-events:none;background:radial-gradient(1.5px 1.5px at 12% 8%,#fff,transparent),radial-gradient(1px 1px at 30% 18%,#fff,transparent),radial-gradient(1.5px 1.5px at 52% 6%,#fff,transparent),
  radial-gradient(1px 1px at 66% 24%,#fff,transparent),radial-gradient(1.5px 1.5px at 44% 33%,#fff,transparent),radial-gradient(1px 1px at 58% 45%,#fff,transparent),radial-gradient(1px 1px at 40% 52%,#fff,transparent),radial-gradient(1.5px 1.5px at 62% 60%,#fff,transparent);opacity:.8;animation:tb2Brilho 4s ease-in-out infinite}
@keyframes tb2Brilho{50%{opacity:.45}}
.tb2-lua{position:absolute;left:50%;top:52%;width:15%;aspect-ratio:1;margin-left:-7.5%;border-radius:50%;background:radial-gradient(circle at 38% 36%,#FFF8E1,#F6E7B8 60%,#E7D08A);box-shadow:0 0 40px 12px rgba(255,240,190,.25);opacity:.9;pointer-events:none}
.tb2-mar{position:absolute;left:0;right:0;bottom:0;height:16%;pointer-events:none;background:linear-gradient(180deg,rgba(63,167,201,0),rgba(27,94,134,.55) 40%,#14506F);
  -webkit-mask:radial-gradient(28px 10px at 28px 0,transparent 98%,#000) 0 0/56px 100% repeat-x}
.tb2-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.tb2-sombra path{fill:none;stroke:rgba(0,0,0,.35);stroke-width:230}.tb2-sombra polygon{fill:rgba(0,0,0,.35);stroke:rgba(0,0,0,.35);stroke-width:24;stroke-linejoin:round}.tb2-sombra{transform:translate(0,22px);filter:blur(6px)}
.tb2-pulo{fill:none;stroke:rgba(255,255,255,.45);stroke-width:7;stroke-dasharray:2 18;stroke-linecap:round}
.tb2-borda path{fill:none;stroke:#3A2414;stroke-width:226}.tb2-borda polygon{fill:#3A2414;stroke:#3A2414;stroke-width:26;stroke-linejoin:round}
.tb2-pista path{fill:none;stroke:url(#tb2g);stroke-width:204}.tb2-pista polygon{fill:url(#tb2g);stroke:url(#tb2g);stroke-width:4;stroke-linejoin:round}
.tb2-faixa{fill:none;stroke:rgba(255,255,255,.35);stroke-width:150;stroke-linecap:butt;opacity:.25}
.tb2-c{position:absolute;width:8.6%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;z-index:2;display:grid;place-items:center;
  background:radial-gradient(circle at 35% 28%,#fff 0,#FFF6E2 35%,#EAD5AE 100%);box-shadow:0 0 0 2.5px #3A2414,0 5px 0 2.5px #3A2414,0 10px 14px rgba(0,0,0,.25);transition:transform .2s}
.tb2-ic{font-size:clamp(13px,4.3vw,20px);line-height:1}
.tb2-c.t-deus{background:radial-gradient(circle at 35% 28%,#fff,#FFE9A8 40%,#F5C23F)}.tb2-c.t-familia{background:radial-gradient(circle at 35% 28%,#fff,#FFD3B8 40%,#F4A261)}
.tb2-c.t-amigos{background:radial-gradient(circle at 35% 28%,#fff,#BFE9E2 40%,#2A9D8F)}.tb2-c.t-proposito{background:radial-gradient(circle at 35% 28%,#fff,#C9D8F5 40%,#5B8FD6)}
.tb2-c.t-semsinal{background:radial-gradient(circle at 35% 28%,#fff,#F7C2BB 40%,#E85D5D)}.tb2-c.t-agape{background:radial-gradient(circle at 35% 28%,#fff,#FFD1E1 40%,#F27BB5)}
.tb2-c.t-bencao{background:radial-gradient(circle at 35% 28%,#fff,#E6F7D5 40%,#9BD04A)}.tb2-c.t-trilha{background:radial-gradient(circle at 35% 28%,#fff,#EDE2CE 40%,#B98A5E)}.tb2-c.t-troca{background:radial-gradient(circle at 35% 28%,#fff,#E2D6F7 40%,#A77BE8)}
.tb2-c.largada{width:13%;border-radius:50%;background:radial-gradient(circle at 40% 30%,#FFD38A,#FF8A3D 40%,#D62839 80%);box-shadow:0 0 0 3px #3A2414,0 6px 0 3px #3A2414,0 0 34px rgba(255,140,60,.8);grid-template-rows:auto auto;align-content:center;gap:0}
.tb2-c.largada .tb2-ic{font-size:clamp(20px,6.5vw,30px);animation:tb2Chama 1.2s ease-in-out infinite}.tb2-c.largada b{position:absolute;bottom:-20px;left:50%;transform:translateX(-50%);font-family:var(--fonte-apoio);font-weight:400;font-size:11px;letter-spacing:1.5px;color:#FFE3A3;text-shadow:0 2px 0 #000;white-space:nowrap}
@keyframes tb2Chama{50%{transform:scale(1.15) rotate(-4deg)}}
.tb2-c.vez{box-shadow:0 0 0 2.5px #3A2414,0 5px 0 2.5px #3A2414,0 0 0 9px rgba(255,255,255,.85),0 0 26px #fff}
.tb2-c.pousou{animation:tb2Pousa .8s}@keyframes tb2Pousa{25%{transform:translate(-50%,-50%) scale(1.35)}}
.tb2-peao{width:7.4%}.tb2-peao span{font-size:clamp(9px,2.6vw,12px)}
.tb2-hud{position:absolute;left:35%;top:17%;width:30%;z-index:3;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;color:#fff;padding:12px 8px 10px;border-radius:22px;
  background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 14px 28px -14px rgba(0,0,0,.6)}
.tb2-hud>small{font-size:11px;font-weight:800;color:#E9DCCF;line-height:1.25}.tb2-hud>small.ok{color:#8AF0A8}.tb2-hud>small.no{color:#FF9A90}
.tb2-vez{display:flex;flex-direction:column;align-items:center;gap:0;border-bottom:2px solid var(--cor);padding-bottom:4px;width:100%}
.tb2-vez small{font-size:9px;letter-spacing:2px;font-weight:900;color:#F5C23F}.tb2-vez b{font-family:var(--fonte-apoio);font-weight:400;font-size:clamp(17px,5.4vw,24px);line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tb2-hud .tb-dadof{width:clamp(44px,13vw,60px);height:clamp(44px,13vw,60px)}.tb2-dadobt small{font-size:9.5px;letter-spacing:1px;color:#F5C23F}
.tb2-hud .tb-t{font-size:11px}.tb2-hud .tb-t .gx-timer b{color:#fff}
.tb2-palco{position:fixed;inset:0;z-index:300;display:none;align-items:center;justify-content:center;padding:6%;background:rgba(6,18,24,.6);backdrop-filter:blur(3px)}
.tb2-palco.on{display:flex;animation:tbAviso .3s}
.tb2-carta{width:100%;max-width:360px;background:#FFFBF2;color:#2F1D14;border-radius:22px;padding:16px;box-shadow:0 0 0 4px #3A2414,0 24px 48px rgba(0,0,0,.55);animation:tb2Carta .5s cubic-bezier(.2,.9,.3,1.2)}
@keyframes tb2Carta{from{transform:rotateY(80deg) scale(.7);opacity:0}}
.tb2-ctopo{display:flex;align-items:center;gap:10px;margin-bottom:8px}.tb2-ctopo>div{flex:1;min-width:0}.tb2-ctopo small{display:block;font-size:9.5px;letter-spacing:1.5px;font-weight:900;color:#8A6A4A}.tb2-ctopo b{font-family:var(--fonte-apoio);font-weight:400;font-size:20px;line-height:1.1}
.tb2-selo{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:24px;background:radial-gradient(circle at 35% 28%,#fff,#FFE9A8 35%,#F5C23F);box-shadow:0 0 0 3px #3A2414}
.tb2-ct{font-weight:900;font-size:13px}
.tb2-carta p{font-weight:800;font-size:16.5px;line-height:1.35;margin:6px 0 12px}
.tb2-ops{gap:8px}.tb2-ops .tb-op{display:flex;align-items:center;justify-content:flex-start;gap:10px;text-align:left;background:#F5EBDA;border:2px solid #E6D4B6;padding:11px 12px;font-size:15px;border-radius:14px}
.tb2-ops .tb-op i{font-style:normal;width:26px;height:26px;flex:none;border-radius:8px;background:#3A2414;color:#F5C23F;display:grid;place-items:center;font-size:12px;font-weight:900}
.tb2-ops .tb-op.marcada{background:#F5C23F;border-color:#3A2414}.tb2-espia{text-align:center;font-weight:800;color:#8A6A4A;padding:8px}
.tb2-sec{display:flex;justify-content:space-between;align-items:center;margin:16px 2px 6px}.tb2-sec h4{margin:0;font-family:var(--fonte-apoio);font-weight:400;letter-spacing:2px;font-size:15px}.tb2-sec span{font-size:12.5px;font-weight:800}
.tb2-jogs{gap:6px}.tb2-j{background:var(--creme);border:1px solid var(--linha)!important;border-left:6px solid var(--cor)!important;border-radius:14px;padding:8px 10px}
html.noite .tb2-j{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)!important}
.tb2-j.vez{box-shadow:0 0 0 2px var(--mostarda);background:rgba(245,194,63,.14)}
.tb2-pos{font-family:var(--fonte-apoio);font-size:18px;width:26px;color:var(--cinza)}.tb2-jn{flex:1;min-width:0}.tb2-jn b{display:block;font-size:14.5px}.tb2-jn b small{font-size:10px;background:var(--mostarda);color:#2F1D14;border-radius:6px;padding:1px 5px;margin-left:3px}.tb2-jn>small{font-size:11.5px;color:var(--cinza)}
.tb2-slots{display:flex;gap:3px}.tb2-slots i{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:15px;border:2px dashed var(--linha);filter:grayscale(1);opacity:.45}
.tb2-slots i.on{border:2px solid #2F1D14;background:radial-gradient(circle at 35% 28%,#fff,#FFE9A8 35%,#F5C23F);filter:none;opacity:1;animation:tb2Ganha .5s}@keyframes tb2Ganha{from{transform:scale(1.6)}}
.tb2-leg div span{display:flex;align-items:center;gap:6px}.tb2-leg div b{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;border:2px solid #2F1D14;background:#FFF6E2;font-size:13px}
.tb2-log{max-height:170px;border-left:3px solid var(--linha);padding-left:8px;margin-left:4px}.tb2-log p{position:relative}.tb2-log p:before{content:"";position:absolute;left:-14.5px;top:9px;width:9px;height:9px;border-radius:50%;background:var(--linha)}.tb2-log p.novo:before{background:var(--mostarda)}
`;
document.head.appendChild(css);
}
