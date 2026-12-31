/* ================= BOMBA-RELÓGIO (um celular só) ================= */
{
const $ = s => document.querySelector(s);
/* ================= BOMBA-RELÓGIO (offline, um celular passando de mão em mão) ================= */
const TEMAS = {
  facil: ["Personagens da Bíblia", "Animais", "Coisas que a gente leva para o retiro", "Frutas", "Cores", "Coisas que tem no refeitório", "Comidas de São Luís", "Países", "Instrumentos musicais", "Coisas que tem na natureza", "Pessoas da sua equipe", "Brincadeiras de criança", "Coisas que tem na igreja", "Profissões", "Times de futebol"],
  medio: ["Livros da Bíblia", "Discípulos de Jesus", "Milagres de Jesus", "Mulheres da Bíblia", "Cidades bíblicas", "Louvores que você sabe cantar", "Profissões que aparecem na Bíblia", "Parábolas de Jesus", "Animais que aparecem na Bíblia", "Histórias do Antigo Testamento", "Reis da Bíblia", "Coisas que Deus criou", "Pessoas que oraram na Bíblia", "Comidas que aparecem na Bíblia", "Cidades do Maranhão"],
  dificil: ["Livros do Novo Testamento", "Profetas da Bíblia", "Juízes de Israel", "Cidades por onde Paulo passou", "Peças do santuário", "Frutos do Espírito", "Pragas do Egito", "Montes da Bíblia", "Rios, mares e lagos da Bíblia", "Pais e filhos da Bíblia (fale os dois)", "Nomes e títulos de Jesus", "Personagens com a letra J", "Livros da Bíblia com menos de seis letras", "Tribos de Israel", "Casais da Bíblia", "Pedaços do Pai-Nosso"] };
const TEMPO = { facil: [22000, 38000], medio: [18000, 37000], dificil: [20000, 30000] };
const PRENDAS = ["Imite um animal da arca 🦁", "Cante o refrão de um louvor 🎵", "Faça um elogio sincero para quem está à sua direita 💛", "Fale um versículo de cor 📖", "Dance por 10 segundos 💃", "Conte uma coisa engraçada que aconteceu no retiro 😂", "Faça a pose de um personagem bíblico 🗿", "Ore em uma frase pela pessoa à sua esquerda 🙏"];
let BB = { t: null, som: null };
window.bombaRelogio = function(el){
  const U = window._nivUI; let nivel = BB.nivel || "medio", temas = [], k = 0;
  const embaralha = () => { temas = TEMAS[nivel].slice().sort(() => Math.random() - .5); k = 0; }; embaralha();
  const tela = () => { clearTimeout(BB.t); el.innerHTML = `<div class="gx-cab"><button class="gx-sair" id="bb-x">✕</button><b>💣 Bomba-relógio</b></div>
    <div class="bb"><p class="gx-miud gx-centro">Um celular só. Formem uma roda!</p><div class="bb-bomba">💣</div>
    <ol class="gx-reg">${["Leia o tema em voz alta.", "Fale uma resposta e passe o celular para quem está do lado.", "Não vale repetir nem demorar!", "Quem estiver com o celular quando explodir paga uma prenda."].map(r => `<li>${r}</li>`).join("")}</ol>
    <div class="gx-x1cfg"><h4>Nível dos temas</h4>${U.pickNivel(nivel, 0)}</div>
    <button class="btn amarelo bb-go" id="bb-go">Acender o pavio 🔥</button></div>`;
    $("#bb-x").onclick = () => { clearTimeout(BB.t); window.voltarGames(); }; $("#bb-go").onclick = rodada; el.querySelectorAll("[data-niv]").forEach(b => b.onclick = () => { nivel = BB.nivel = b.dataset.niv; embaralha(); tela(); }); };
  const rodada = () => {
    const tema = temas[k++ % temas.length], dur = TEMPO[nivel][0] + Math.random() * TEMPO[nivel][1], ini = Date.now();
    el.innerHTML = `<div class="gx-cab"><button class="gx-sair" id="bb-x">✕</button><b>💣 Bomba-relógio</b></div><div class="bb ativa"><small>Tema</small><h2 class="bb-tema">${esc(tema)}</h2>
      <div class="bb-bomba pulsa" id="bb-b">💣</div><p class="bb-passa">Fale uma resposta e PASSE O CELULAR! 👉</p><button class="btn claro" id="bb-novo">Trocar tema</button></div>`;
    $("#bb-x").onclick = () => { clearTimeout(BB.t); window.voltarGames(); }; $("#bb-novo").onclick = rodada;
    const ac = window.AudioContext || window.webkitAudioContext; let au = null; try { au = new ac(); } catch (e) {}
    const tic = () => { const f = (Date.now() - ini) / dur; if (f >= 1) return boom(); const b = $("#bb-b"); if (b) b.style.animationDuration = Math.max(.15, 1 - f * .85) + "s";
      if (au) { const o = au.createOscillator(), gn = au.createGain(); o.frequency.value = 900 + f * 500; gn.gain.value = .08; o.connect(gn); gn.connect(au.destination); o.start(); o.stop(au.currentTime + .05); }
      BB.t = setTimeout(tic, Math.max(120, 700 - f * 580)); };
    const boom = () => { if (navigator.vibrate) navigator.vibrate([300, 100, 500]);
      if (au) { const n = au.createBufferSource(), buf = au.createBuffer(1, au.sampleRate * .8, au.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); n.buffer = buf; n.connect(au.destination); n.start(); }
      el.innerHTML = `<div class="gx-cab"><button class="gx-sair" id="bb-x">✕</button><b>💣 Bomba-relógio</b></div><div class="bb boom"><div class="bb-bum">💥 BUM!</div><p>Quem está com o celular paga a prenda:</p><h3>${PRENDAS[Math.floor(Math.random() * PRENDAS.length)]}</h3>
        <button class="btn amarelo" id="bb-de">Próxima rodada</button><button class="btn claro" id="bb-nv">Trocar nível</button></div>`;
      $("#bb-x").onclick = () => window.voltarGames(); $("#bb-de").onclick = rodada; $("#bb-nv").onclick = tela; };
    BB.t = setTimeout(tic, 400);
  };
  tela();
};

/* ---------------- estilos ---------------- */
const css = document.createElement("style");
css.textContent = `
.treme{animation:treme .3s}@keyframes treme{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.bb{text-align:center}.bb-bomba{font-size:110px;margin:10px 0}.bb-bomba.pulsa{animation:bbPul 1s infinite}@keyframes bbPul{50%{transform:scale(1.12) rotate(-4deg)}}
.bb-tema{font-size:26px;margin:4px 0;color:var(--cafe)}html.noite .bb-tema{color:var(--mostarda)}.bb-passa{font-weight:900;font-size:18px}.bb-go{font-size:20px;padding:16px}
.bb.boom{animation:bbBoom .5s}@keyframes bbBoom{0%{background:#E63946}100%{background:transparent}}.bb-bum{font-size:64px;font-weight:900;color:#E63946;margin:16px 0}
`;
document.head.appendChild(css);
}
