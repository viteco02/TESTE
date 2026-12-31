/* AgaBank · Roteiro da Rádio
   Biblioteca de falas prontas para o locutor, montadas com os dados ao vivo do retiro
   (programação, gincana, cardápio, palavra do dia, fila do estúdio). Cada fala tem várias versões. */
(() => {
const ST = { cat: "agora", vi: {}, nome: "", dados: null, em: 0 };
const L = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
const S = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const hojeK = () => new Date().toISOString().slice(0, 10);
const faladas = () => { const f = L("agabank_rt_faladas") || {}; return f.dia === hojeK() ? f : { dia: hojeK(), ids: {} }; };
const hm = d => { const t = new Date(d); return String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0"); };
const horaFalada = d => { const t = new Date(d), h = t.getHours(), m = t.getMinutes(); return m ? `${h}h${String(m).padStart(2, "0")}` : `${h} horas`; };
const falta = d => { const m = Math.round((new Date(d) - Date.now()) / 60000); return m <= 1 ? "agora mesmo" : m < 60 ? `${m} minutos` : `${Math.floor(m / 60)} hora${m >= 120 ? "s" : ""}${m % 60 ? " e " + (m % 60) + " minutos" : ""}`; };
const B = s => `<b>${esc(String(s))}</b>`;
const RC = () => window.REC ? REC() : "Reconectados";
const REF = { cafe: "café da manhã", almoco: "almoço", lanche: "lanche", jantar: "jantar", ceia: "ceia" };
const um = l => l[Math.floor(Math.random() * l.length)];

/* ---------------- dados ao vivo ---------------- */
async function carregar(extra){
  const tk = { p_token: sessao.token }, d = { prog: [], gin: null, card: [], dev: null };
  await Promise.all([rpc("programacao", tk).then(r => d.prog = r || []).catch(() => {}), rpc("placar_gincana", tk).then(r => d.gin = r).catch(() => {}),
    rpc("cardapio", tk).then(r => d.card = r || []).catch(() => {}), rpc("devocionais", tk).then(r => d.dev = r).catch(() => {})]);
  const t = Date.now(), agora = new Date(), h = agora.getHours();
  const atual = d.prog.filter(a => new Date(a.inicio) <= t && (!a.fim || new Date(a.fim) > t)).pop();
  const prox = d.prog.filter(a => new Date(a.inicio) > t);
  const hojeISO = agora.toISOString().slice(0, 10), hmA = hm(agora);
  const ref = d.card.find(x => x.dia === hojeISO && (x.hora || "99:99") >= hmA) || d.card.find(x => x.dia > hojeISO);
  const eq = (d.gin && d.gin.equipes) || [], provas = (d.gin && d.gin.provas) || [];
  const dv = d.dev && (d.dev.itens.find(x => x.dia === d.dev.hoje && x.aberta) || d.dev.itens.filter(x => x.aberta).pop());
  const dow = agora.getDay();
  ST.dados = { atual, prox, p1: prox[0], p2: prox[1], ref, eq, provas, dv, h, dow, agora,
    sauda: h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite", periodo: h < 12 ? "manhã" : h < 18 ? "tarde" : "noite",
    sexta: dow === 5 && h >= 15, sabado: dow === 6, locutor: (sessao.nome || "").split(" ")[0],
    rec: extra.rec || 0, mus: extra.mus || 0, avisos: extra.avisos || 0,
    itensRef: ref ? String(ref.itens || "").split(/\n|;|,/).map(x => x.trim()).filter(Boolean) : [] };
  ST.em = Date.now();
}

/* ---------------- biblioteca de falas ----------------
   cada fala: [id, título, [versões]]; cada versão é uma função (dados) => texto, ou null se faltar dado */
const CATS = [
  ["agora", "⚡ No ar agora", "Bloco pronto com o que está acontecendo"],
  ["abertura", "👋 Abertura", "Para começar a transmissão"],
  ["prog", "🕐 Programação", "Chamadas, contagens e lembretes"],
  ["gincana", "🏆 Gincana", "Placar, provas e torcida"],
  ["refeicao", "🍽️ Refeições", "Cardápio e fila"],
  ["palavra", "📖 Palavra e oração", "Versículos e convites"],
  ["convite", "📻 Mande pra rádio", "Chamar recados e músicas"],
  ["musica", "🎵 Entre músicas", "Passagens rápidas"],
  ["avisos", "📢 Avisos gerais", "Cuidados e organização"],
  ["app", "📱 AgaBank e Agapix", "Como usar o app"],
  ["homenagem", "💛 Homenagens", "Com o nome da pessoa"],
  ["sabado", "🌅 Sábado", "Recepção e despedida"],
  ["noite", "🌙 Boa noite", "Encerramento do dia"],
  ["minhas", "✍️ Minhas falas", "Escreva e guarde as suas"]
];
const F = {
agora: [
  ["ag-abre", "Abertura", [
    d => `“${d.sauda}, acampamento! Está no ar a Rádio ${RC()}${d.locutor ? `, comigo, ${B(d.locutor)}` : ""}. Agora são ${B(horaFalada(d.agora))}.”`,
    d => `“Alô, alô, galera do retiro! ${d.sauda}! Aqui é a Rádio ${RC()} e o relógio marca ${B(horaFalada(d.agora))}. Bora pras notícias?”`,
    d => `“Liga o som aí que a Rádio ${RC()} chegou! ${d.sauda} pra você que está no quarto, na quadra ou na fila da comida. São ${B(horaFalada(d.agora))}.”`]],
  ["ag-agora", "Acontecendo agora", [
    d => d.atual && `“Neste exato momento está rolando ${B(d.atual.titulo)}${d.atual.local ? `, lá no ${B(d.atual.local)}` : ""}. Se você ainda não foi, corre que ainda dá tempo!”`,
    d => d.atual && `“Quem está lá no ${B(d.atual.local || "local da programação")} já está curtindo ${B(d.atual.titulo)}. Quem não está… o que você está esperando?”`]],
  ["ag-prox", "A seguir", [
    d => d.p1 && `“Fiquem ligados: às ${B(horaFalada(d.p1.inicio))} tem ${B(d.p1.titulo)}${d.p1.local ? `, no ${B(d.p1.local)}` : ""}. ${falta(d.p1.inicio) === "agora mesmo" ? "Está começando agora mesmo!" : "Faltam " + falta(d.p1.inicio) + "."}”`,
    d => d.p1 && `“Anota aí: a próxima parada é ${B(d.p1.titulo)}, às ${B(horaFalada(d.p1.inicio))}.${d.p2 ? ` E depois tem ${B(d.p2.titulo)}, às ${B(horaFalada(d.p2.inicio))}.` : ""}”`,
    d => d.p1 && `“Atenção, galera: em ${falta(d.p1.inicio)} começa ${B(d.p1.titulo)}. Chegar no horário conta pontos e conta Agapix!”`]],
  ["ag-gin", "Gincana", [
    d => d.eq.length >= 2 && `“No placar da gincana, quem lidera é a ${B(d.eq[0].grupo)}, com ${B(d.eq[0].total)} pontos${d.eq[0].total > d.eq[1].total ? `, ${d.eq[0].total - d.eq[1].total} à frente da ${B(d.eq[1].grupo)}` : `, empatada com a ${B(d.eq[1].grupo)}`}. Ainda dá tempo de virar!”`,
    d => d.eq.length >= 3 && `“Pódio da gincana até agora: em primeiro, ${B(d.eq[0].grupo)}; em segundo, ${B(d.eq[1].grupo)}; e em terceiro, ${B(d.eq[2].grupo)}. A briga está boa!”`,
    d => d.eq.length >= 2 && `“Recado pra ${B(d.eq[d.eq.length - 1].grupo)}: o jogo não acabou! A diferença pra liderança é de ${d.eq[0].total - d.eq[d.eq.length - 1].total} pontos. Bora!”`]],
  ["ag-ref", "Próxima refeição", [
    d => d.ref && `“Barriga roncando? O ${B(REF[d.ref.refeicao] || d.ref.refeicao)} é às ${B(String(d.ref.hora || "").slice(0, 5))}${d.itensRef.length ? ` e hoje tem ${d.itensRef.slice(0, 3).map(B).join(", ")}` : ""}. Lava a mão e bora!”`,
    d => d.ref && `“Notícia boa direto da cozinha: ${B(REF[d.ref.refeicao] || d.ref.refeicao)} às ${B(String(d.ref.hora || "").slice(0, 5))}. Fila organizada que todo mundo come!”`]],
  ["ag-pal", "Palavra do dia", [
    d => d.dv && `“A palavra de hoje está em ${B(d.dv.referencia || "")}: ${esc(d.dv.texto_biblico || d.dv.titulo || "")} Leva isso no coração hoje.”`,
    d => d.dv && `“Pra pensar: ${B(d.dv.titulo || d.dv.referencia || "")}. A meditação completa está no app, na aba Espiritual.”`]],
  ["ag-fila", "Convite para a rádio", [
    d => `“Quer mandar um recado, uma declaração de amizade ou pedir aquela música? É pelo app: aba Retiro, depois Rádio. Já ${d.rec + d.mus ? `tem ${B(d.rec)} recado(s) e ${B(d.mus)} música(s) na fila` : "pode mandar o primeiro"}!”`,
    d => `“O estúdio está esperando o seu recado! Pode ser com seu nome ou anônimo. Retiro, Rádio, escreve e manda.”`]],
  ["ag-pass", "Passagem para música", [
    d => `“E agora, uma música pra embalar essa ${d.periodo}. Fica com a gente!”`,
    d => `“Segura aí que vem música boa. Daqui a pouco tem mais Rádio ${RC()}.”`,
    d => `“Respira, sorri e curte essa próxima. Já já eu volto!”`]]
],
abertura: [
  ["ab-1", "Primeira do dia (manhã)", [d => `“Bom dia, acampamento! Acorda, levanta e agradece: Deus te deu mais um dia aqui no ${RC()}. É a Rádio ${RC()} dando o primeiro alô do dia!”`, d => `“Alô, dorminhocos! O sol já levantou e a Rádio ${RC()} também. Bom dia, galera! Água no rosto e bora que o dia promete.”`]],
  ["ab-2", "Volta do intervalo", [d => `“Voltamos! A Rádio ${RC()} está de novo no ar pra te fazer companhia nessa ${d.periodo}.”`, d => `“E estamos de volta! Se você chegou agora, seja bem-vindo à Rádio ${RC()}, a voz oficial do retiro.”`]],
  ["ab-3", "Apresentação do locutor", [d => `“Aqui quem fala é ${B(d.locutor || "a equipe da rádio")}, e eu vou te acompanhar pelos próximos minutos com avisos, recados e música boa.”`, d => `“Comigo, ${B(d.locutor || "a equipe da rádio")}, no comando do estúdio. Manda seu recado que a gente lê no ar!”`]],
  ["ab-4", "Tarde", [d => `“Boa tarde, retiro! Depois do almoço bate aquela preguiça, né? Mas a Rádio ${RC()} está aqui pra animar.”`]],
  ["ab-5", "Noite", [d => `“Boa noite, galera! A noite está só começando aqui na Rádio ${RC()}. Fica ligado que tem muito recado pra ler.”`]],
  ["ab-6", "Vinheta curta", [d => `“Rádio ${RC()}: conectando você com Deus, com a galera e com tudo o que está rolando no retiro.”`, d => `“Você está ouvindo a Rádio ${RC()}. A voz do retiro, direto do estúdio pra você.”`, d => `“Rádio ${RC()}. Desconecta do mundo, reconecta com o que importa.”`]],
  ["ab-7", "Hora certa", [d => `“Hora certa na Rádio ${RC()}: ${B(horaFalada(d.agora))}.”`, d => `“Olha o relógio: são ${B(horaFalada(d.agora))}. Quem está atrasado, já sabe…”`]]
],
prog: [
  ["pg-1", "Chamada para a próxima", [d => d.p1 && `“Atenção, acampamento! Às ${B(horaFalada(d.p1.inicio))} começa ${B(d.p1.titulo)}${d.p1.local ? ` no ${B(d.p1.local)}` : ""}. Vai se arrumando!”`]],
  ["pg-2", "Faltam 10 minutos", [d => d.p1 && `“Faltam só ${B("10 minutos")} pra ${B(d.p1.titulo)}! Larga o celular, pega a Bíblia e vem.”`, d => d.p1 && `“Dez minutinhos pra ${B(d.p1.titulo)}. Quem chegar no horário faz o check-in no app e garante os Agapix da pontualidade!”`]],
  ["pg-3", "Faltam 5 minutos", [d => d.p1 && `“Corre, corre! Em ${B("5 minutos")} começa ${B(d.p1.titulo)}${d.p1.local ? ` no ${B(d.p1.local)}` : ""}. Quem chegar depois vai entrar de fininho!”`]],
  ["pg-4", "Começou", [d => d.atual && `“Já começou ${B(d.atual.titulo)}! Se você está ouvindo isso fora do ${B(d.atual.local || "local")}, está atrasado. Vai rápido e em silêncio!”`]],
  ["pg-5", "Agenda do resto do dia", [d => d.prox.length && `“O que ainda vem por aí hoje: ${d.prox.filter(a => new Date(a.inicio).toDateString() === new Date().toDateString()).slice(0, 4).map(a => `às ${B(horaFalada(a.inicio))}, ${B(a.titulo)}`).join("; ") || "por hoje, a programação acabou"}.”`]],
  ["pg-6", "Atraso", [d => d.p1 && `“Aviso importante: ${B(d.p1.titulo)} vai atrasar alguns minutinhos. Fiquem por perto que a gente avisa aqui na rádio quando for começar.”`]],
  ["pg-7", "Bíblia na mão", [d => `“Lembrete de ouro: culto com Bíblia na mão é outra coisa! Leva a sua (ou abre no celular, mas sem rede social, hein).”`]],
  ["pg-8", "Celular no silencioso", [d => `“Galera, no culto e nas palestras: celular no silencioso. Ninguém quer ouvir o seu toque no meio da oração.”`]],
  ["pg-9", "Pontualidade vale Agapix", [d => `“Sabia que chegar no horário rende Agapix? Faz o check-in pelo app assim que chegar na programação. Pontual ganha!”`]],
  ["pg-10", "Mudança de local", [d => d.p1 && `“Atenção pra mudança: ${B(d.p1.titulo)} vai acontecer em outro lugar. Fiquem atentos aos líderes e aqui na rádio.”`]],
  ["pg-11", "Ponto de encontro", [d => `“Equipes, se reúnam com seus líderes no ponto de encontro. A contagem de pessoas vai começar!”`]]
],
gincana: [
  ["gi-1", "Placar geral", [d => d.eq.length && `“Placar da gincana: ${d.eq.map((e, i) => `${i + 1}º lugar, ${B(e.grupo)}, com ${B(e.total)} pontos`).join("; ")}.”`]],
  ["gi-2", "Quem lidera", [d => d.eq.length >= 2 && `“A ${B(d.eq[0].grupo)} está na frente com ${B(d.eq[0].total)} pontos. Mas cuidado: a ${B(d.eq[1].grupo)} está logo atrás!”`, d => d.eq.length && `“Quem está mandando na gincana é a ${B(d.eq[0].grupo)}! Será que alguém segura?”`]],
  ["gi-3", "Disputa apertada", [d => d.eq.length >= 2 && (d.eq[0].total - d.eq[1].total) <= 30 && `“Que disputa! Só ${B(d.eq[0].total - d.eq[1].total)} pontos separam ${B(d.eq[0].grupo)} e ${B(d.eq[1].grupo)}. Qualquer prova pode virar o jogo.”`]],
  ["gi-4", "Força pra quem está atrás", [d => d.eq.length >= 2 && `“${B(d.eq[d.eq.length - 1].grupo)}, a rádio está com vocês! Gincana não se ganha só na força: tem união, alegria e espírito de equipe.”`]],
  ["gi-5", "Última prova", [d => { const p = d.provas.filter(x => Object.values(x.pontos || {}).some(v => v)).pop(); if (!p) return null; const v = Object.entries(p.pontos).sort((a, b) => b[1] - a[1]); return `“Resultado da prova ${B(p.nome)}: ${v.map(([g, n]) => `${B(g)} fez ${n}`).join(", ")}. Parabéns a todos!”`; }]],
  ["gi-6", "Convocação para prova", [d => `“Atenção, equipes! A próxima prova da gincana vai começar. Capitães, reúnam o time e venham pro local da prova!”`]],
  ["gi-7", "Grito de guerra", [d => `“Quero ouvir o grito de guerra das equipes! A equipe mais animada pode ganhar uma lembrança especial da rádio…”`]],
  ["gi-8", "Espírito esportivo", [d => `“Lembrando: na gincana a gente compete, mas ninguém é inimigo. Respeito, cuidado com o outro e muita alegria. Ganhar sem amor não vale nada.”`]],
  ["gi-9", "Torcida", [d => `“Quem não está na prova, vai pra torcida! Equipe com torcida forte rende muito mais.”`]],
  ["gi-10", "Virada", [d => d.eq.length >= 2 && `“Ainda tem muita prova pela frente e muita coisa pode mudar. A ${B(d.eq[0].grupo)} que se cuide!”`]]
],
refeicao: [
  ["rf-1", "Cardápio", [d => d.ref && `“O ${B(REF[d.ref.refeicao] || d.ref.refeicao)} de hoje${d.ref.hora ? `, às ${B(String(d.ref.hora).slice(0, 5))}` : ""}: ${d.itensRef.length ? d.itensRef.map(B).join(", ") : "surpresa da cozinha"}. Hummm!”`]],
  ["rf-2", "Chamada para comer", [d => d.ref && `“O ${B(REF[d.ref.refeicao] || d.ref.refeicao)} está servido! Fila organizada, sem furar, e todo mundo come.”`, d => `“Atenção: o refeitório está aberto! Bora comer, galera.”`]],
  ["rf-3", "Obrigado, cozinha", [d => `“Um salve especial pra equipe da cozinha, que acorda antes de todo mundo pra cuidar da gente. Quando passar por lá, agradece!”`, d => `“Comida boa tem nome: equipe da cozinha! Muito obrigado por tanto carinho em cada prato.”`]],
  ["rf-4", "Mãos limpas", [d => `“Antes de comer: lava as mãos! Saúde em primeiro lugar aqui no retiro.”`]],
  ["rf-5", "Sem desperdício", [d => `“Pega só o que vai comer, tá? Se quiser mais, pode voltar. Comida no lixo, não!”`]],
  ["rf-6", "Últimos minutos", [d => `“Últimos minutos de refeição! Quem ainda não comeu, corre pro refeitório.”`]],
  ["rf-7", "Gratidão", [d => `“Antes de comer, um minutinho de gratidão: nem todo mundo tem um prato na mesa hoje. Agradeça a Deus pelo alimento.”`]]
],
palavra: [
  ["pl-1", "Palavra do dia", [d => d.dv && `“A palavra de hoje está em ${B(d.dv.referencia || "")}: ${esc(d.dv.texto_biblico || "")} ”`]],
  ["pl-2", "Meditação no app", [d => `“A meditação de hoje já está liberada no app, na aba Espiritual. Separa cinco minutinhos só seus com Deus.”`]],
  ["pl-3", "Este é o dia", [d => `“Salmo 118, verso 24, na Almeida: ${B("“Este é o dia que fez o Senhor; regozijemo-nos e alegremo-nos nele.”")} Então bora viver esse dia com alegria!”`]],
  ["pl-4", "Cansados", [d => `“Se você está cansado, escuta isso, Mateus 11:28, na Almeida: ${B("“Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.”")}”`]],
  ["pl-5", "Misericórdias", [d => `“Lamentações 3, na Almeida, diz que as misericórdias do Senhor ${B("“renovam-se cada manhã”")}. Hoje é um recomeço.”`]],
  ["pl-6", "Chegai-vos", [d => `“Tiago 4:8, na Almeida: ${B("“Chegai-vos a Deus, e ele se chegará a vós.”")} É esse o convite do ${RC()}.”`]],
  ["pl-7", "Amor primeiro", [d => `“Primeira de João 4:19, na Almeida: ${B("“Nós o amamos a ele porque ele nos amou primeiro.”")}”`]],
  ["pl-8", "Mural de oração", [d => `“Tem algum pedido de oração? Coloca no mural de oração do app, na aba Espiritual. A galera toda vai orar com você.”`]],
  ["pl-9", "Amigo de oração", [d => `“Já orou hoje pelo seu amigo de oração? Manda uma mensagem pra ele pelo app. Ele não sabe quem é você… ainda!”`]],
  ["pl-10", "Momento de silêncio", [d => `“Vamos fazer um minuto de silêncio aqui na rádio. Onde você estiver, fecha os olhos e conversa com Deus.”`]],
  ["pl-11", "Forças renovadas", [d => `“Isaías 40:31, na Almeida: ${B("“os que esperam no Senhor renovarão as suas forças”")}. Força pra hoje, galera!”`]]
],
convite: [
  ["cv-1", "Mande seu recado", [d => `“A rádio quer ouvir você! Manda seu recado pelo app: aba Retiro, depois Rádio. A gente lê no ar!”`, d => `“Tem alguém especial aqui no retiro? Manda um recado pra essa pessoa pela Rádio ${RC()}!”`]],
  ["cv-2", "Peça sua música", [d => `“Quer ouvir aquela música? Pede pelo app com o link do YouTube que a gente toca aqui no estúdio!”`]],
  ["cv-3", "Recado anônimo", [d => `“Tímido? Pode mandar o recado anônimo! A gente lê sem dizer seu nome. O mistério fica no ar…”`]],
  ["cv-4", "Fila do estúdio", [d => d.rec + d.mus ? `“Na fila do estúdio agora: ${B(d.rec)} recado(s) e ${B(d.mus)} música(s). Calma que vai todo mundo pro ar!”` : `“A fila do estúdio está vazia! O primeiro recado que chegar vai direto pro ar.”`]],
  ["cv-5", "Recado pra equipe", [d => `“Que tal mandar um recado pra uma equipe inteira? Pra cozinha, pra limpeza, pra música… Quem trabalha nos bastidores merece ouvir um obrigado.”`]],
  ["cv-6", "Regras dos recados", [d => `“Lembrando: recado com carinho e respeito. Brincadeira que machuca não vai ao ar.”`]]
],
musica: [
  ["mu-1", "Antes da música", [d => `“Agora vem uma música especial pra você que está aí de boa nessa ${d.periodo}.”`, d => `“Aumenta o volume que vem coisa boa!”`, d => `“Essa próxima é pra ouvir com o coração aberto.”`]],
  ["mu-2", "Música pedida", [d => `“Essa foi pedida por um ouvinte especial e vai com muito carinho pra todo o retiro.”`, d => `“Pedido atendido! Essa vai pra quem pediu e pra todo mundo que está ouvindo.”`]],
  ["mu-3", "Depois da música", [d => `“Que música, hein? Essa é a Rádio ${RC()}, e são ${B(horaFalada(d.agora))}.”`, d => `“Linda demais! E seguimos aqui na Rádio ${RC()}.”`]],
  ["mu-4", "Louvor", [d => `“Agora um louvor pra gente cantar junto. Onde você estiver, canta também!”`]],
  ["mu-5", "Sequência", [d => `“Agora vem uma sequência sem parar. Relaxa e curte!”`]]
],
avisos: [
  ["av-1", "Hidratação", [d => `“Bebe água, galera! Com essa programação toda, o corpo precisa. Garrafinha sempre cheia!”`]],
  ["av-2", "Protetor solar", [d => d.h >= 9 && d.h < 16 && `“O sol está forte! Protetor solar, boné e água. Ninguém quer voltar pra casa parecendo um camarão.”`]],
  ["av-3", "Achados e perdidos", [d => `“Perdeu alguma coisa? Os achados e perdidos ficam com a organização. Passa lá e confere!”`]],
  ["av-4", "Silêncio no alojamento", [d => `“Depois do horário, silêncio nos quartos. Tem gente que precisa descansar, tá? Respeito é tudo.”`]],
  ["av-5", "Quartos organizados", [d => `“Quarto arrumado também é testemunho! Cama feita, mala fechada e lixo no lixo.”`]],
  ["av-6", "Não ande sozinho", [d => `“Por segurança: ninguém sai sozinho pra áreas afastadas. Sempre em dupla ou em grupo, e avisando o líder.”`]],
  ["av-7", "Bateria", [d => `“Celular com pouca bateria? Coloca pra carregar nos horários livres, assim você não perde nenhum aviso do app.”`]],
  ["av-8", "Frio da noite", [d => d.h >= 16 && `“A noite promete esfriar! Leva um casaco pra programação da noite.”`]],
  ["av-9", "Lixo", [d => `“Viu lixo no chão? Recolhe! O lugar que nos recebe merece ser devolvido melhor do que encontramos.”`]],
  ["av-10", "Remédios e saúde", [d => `“Se não estiver se sentindo bem, procure a equipe de saúde ou um líder. Não precisa ficar sozinho com isso.”`]],
  ["av-11", "Respeito", [d => `“Aqui no retiro todo mundo é família. Cuida do outro, inclui quem está sozinho e respeita o espaço de cada um.”`]]
],
app: [
  ["ap-1", "Notificações ligadas", [d => `“Deixa as notificações do AgaBank ligadas! É por ali que chegam os avisos, os chamados da programação e os Agapix que você ganha.”`]],
  ["ap-2", "Confira seu saldo", [d => `“Já conferiu seus Agapix hoje? Abre o AgaBank e vê quanto você tem. Cada participação conta!”`]],
  ["ap-3", "Transferir", [d => `“Sabia que dá pra transferir Agapix pra um amigo? Ajudou alguém? Agradece com Agapix pelo app!”`]],
  ["ap-4", "Pagamento não caiu", [d => `“Foi pontual ou participou de uma atividade e os Agapix não caíram? Lá no rodapé do Início do app tem o “Abrir chamado”. Manda com foto que o gerente confere.”`]],
  ["ap-5", "Check-in", [d => `“Chegou na programação? Faz o check-in pelo app! É assim que o banco sabe que você foi pontual.”`]],
  ["ap-6", "Games e Espiritual", [d => `“No app tem muito mais: meditações, mural de oração, games e gincana. Explora as abas aí!”`]]
],
homenagem: [
  ["hm-1", "Aniversário", [d => d.nome && `“Hoje é dia de festa! Parabéns, ${B(d.nome)}! Que Deus te abençoe muito nesse novo ano de vida. Quando encontrar ${B(d.nome.split(" ")[0])} por aí, dá um abraço!”`, d => d.nome && `“Atenção, retiro: temos aniversariante! ${B(d.nome)}, a Rádio ${RC()} canta parabéns pra você! Que o seu novo ano seja de reconexão com Deus.”`]],
  ["hm-2", "Destaque do dia", [d => d.nome && `“O destaque do dia vai para ${B(d.nome)}! Obrigado pela dedicação e pelo exemplo. Você faz diferença aqui!”`]],
  ["hm-3", "Obrigado, voluntário", [d => d.nome && `“Um obrigado enorme pra ${B(d.nome)}, que está servindo nos bastidores pra que tudo dê certo. Deus vê cada detalhe!”`]],
  ["hm-4", "Boas-vindas", [d => d.nome && `“Chegou mais gente! Seja muito bem-vindo, ${B(d.nome)}, ao ${RC()}. Galera, recebam com carinho!”`]],
  ["hm-5", "Parabéns pela prova", [d => d.nome && `“Parabéns, ${B(d.nome)}, pela vitória na prova! Que garra!”`]],
  ["hm-6", "Melhoras", [d => d.nome && `“Um abraço especial pra ${B(d.nome)}, que não está se sentindo muito bem. Estamos orando por você!”`]]
],
sabado: [
  ["sb-1", "Recepção do sábado", [d => `“O sol está se pondo e com ele chega o sábado. Vamos deixar as preocupações de lado e receber esse tempo especial com Deus. Feliz sábado, acampamento!”`]],
  ["sb-2", "Bom dia de sábado", [d => `“Feliz sábado, galera! Hoje é dia de descanso, comunhão e alegria. Que esse sábado seja inesquecível.”`]],
  ["sb-3", "Despedida do sábado", [d => `“O sábado está terminando. Que a paz desse dia vá com a gente pela semana toda.”`]],
  ["sb-4", "Sábado sem correria", [d => `“Hoje o ritmo é outro: sem correria, com mais conversa, mais louvor e mais tempo com Deus. Aproveita!”`]]
],
noite: [
  ["nt-1", "Boa noite", [d => `“O dia foi incrível, mas acabou! Hora de descansar. Boa noite, acampamento, e até amanhã na Rádio ${RC()}.”`, d => `“Luzes apagando, coração em paz. Boa noite, galera!”`]],
  ["nt-2", "Oração da noite", [d => `“Antes de dormir, Salmo 4:8, na Almeida: ${B("“Em paz também me deitarei e dormirei, porque só tu, Senhor, me fazes habitar em segurança.”")} Boa noite!”`]],
  ["nt-3", "Amanhã cedo", [d => { const a = d.prox.find(x => new Date(x.inicio).toDateString() !== new Date().toDateString()); return a ? `“Amanhã cedo, às ${B(horaFalada(a.inicio))}, tem ${B(a.titulo)}. Programa o despertador!”` : `“Amanhã tem mais! Dorme cedo pra aproveitar.”`; }]],
  ["nt-4", "Silêncio", [d => `“A partir de agora, silêncio nos quartos. Quem ainda está acordado, conversa baixinho.”`]],
  ["nt-5", "Resumo do dia", [d => d.eq.length && `“Pra fechar o dia: na gincana, ${B(d.eq[0].grupo)} terminou na frente. Amanhã tem mais disputa!”`]],
  ["nt-6", "Fim do retiro", [d => `“Nosso retiro está chegando ao fim, mas o que Deus começou aqui continua. Obrigado por ouvir a Rádio ${RC()}. Vocês fizeram parte dessa história!”`]]
]
};

/* ---------------- tela ---------------- */
function textoDe(item){
  const d = { ...ST.dados, nome: ST.nome.trim() }, vs = item[2].map(f => { try { return f(d) || null; } catch (e) { return null; } });
  const ok = vs.map((v, i) => v ? i : -1).filter(i => i >= 0); if (!ok.length) return { txt: null, n: 0 };
  const k = ST.vi[item[0]] || 0, i = ok[k % ok.length]; return { txt: vs[i], n: ok.length };
}
function itensDe(cat){
  if (cat === "minhas") return (L("agabank_rt_minhas") || []).map((t, i) => ["mi-" + i, "Minha fala", [() => esc(t).replace(/\n/g, "<br>")]]);
  let l = F[cat] || [];
  if (cat === "agora" && ST.dados && (ST.dados.sexta || ST.dados.sabado)) l = l.concat([F.sabado[ST.dados.sexta ? 0 : 1]]);
  if (cat === "agora" && ST.dados && ST.dados.h >= 21) l = l.concat([F.noite[0]]);
  return l;
}
function desenhar(el){
  const cat = ST.cat, its = itensDe(cat).map(it => ({ it, ...textoDe(it) })).filter(x => x.txt), fl = faladas().ids;
  const info = CATS.find(c => c[0] === cat);
  el.innerHTML = `<div class="rt2-cats">${CATS.map(([k, t]) => `<button class="${k === cat ? "on" : ""}" data-cat="${k}">${t}</button>`).join("")}</div>
    <div class="rt2-cab"><div><b>${info[1]}</b><small>${info[2]}${ST.dados ? ` · dados de ${hm(ST.em)}` : ""}</small></div><button class="rt2-at" id="rt2-at" aria-label="Atualizar">↻</button></div>
    ${cat === "homenagem" ? `<input class="rt2-nome" id="rt2-nome" placeholder="Nome da pessoa (ex.: Ana Clara, da Equipe Café)" value="${esc(ST.nome)}">` : ""}
    ${cat === "minhas" ? `<div class="rt2-nova"><textarea id="rt2-txt" maxlength="600" placeholder="Escreva uma fala sua para usar depois (fica guardada neste celular)"></textarea><button class="btn amarelo" id="rt2-add">Guardar fala</button></div>` : ""}
    ${its.length ? `<button class="btn amarelo rt2-seq" id="rt2-seq">🎙️ Ler ${cat === "agora" ? "o bloco inteiro" : "em sequência"} em tela cheia (${its.length})</button>` : ""}
    <div class="rt2-lista">${its.map(({ it, txt, n }) => `<div class="rt2-f ${fl[it[0]] ? "falada" : ""}" data-id="${it[0]}">
      <div class="rt2-t"><span>${esc(it[1])}</span>${fl[it[0]] ? `<em>✓ falado às ${fl[it[0]]}</em>` : ""}</div>
      <p>${txt}</p>
      <div class="rt2-ac">${n > 1 ? `<button data-outra="${it[0]}">🔀 Outra versão <small>${(ST.vi[it[0]] || 0) % n + 1}/${n}</small></button>` : ""}<button data-ler="${it[0]}">🎙️ Tela cheia</button>
        ${cat === "minhas" ? `<button data-apaga="${it[0].slice(3)}">🗑️</button>` : `<button data-falei="${it[0]}">${fl[it[0]] ? "↺ Desmarcar" : "✓ Falei"}</button>`}</div></div>`).join("")
      || `<div class="vazio">${cat === "homenagem" ? "Escreva o nome da pessoa acima para montar as falas." : cat === "minhas" ? "Você ainda não guardou nenhuma fala." : "Nada para falar aqui agora (faltam dados da programação ou da gincana)."}</div>`}</div>`;
  [...el.querySelectorAll(".rt2-cats [data-cat]")].forEach(b => b.onclick = () => { ST.cat = b.dataset.cat; desenhar(el); });
  const cs = el.querySelector(".rt2-cats"), on = cs.querySelector(".on"); cs.scrollLeft = Math.max(0, on.offsetLeft - cs.clientWidth / 2 + on.offsetWidth / 2);
  el.querySelector("#rt2-at").onclick = async () => { el.querySelector("#rt2-at").classList.add("gira"); await carregar(ST.extra || {}); desenhar(el); };
  const nm = el.querySelector("#rt2-nome"); if (nm) nm.oninput = () => { ST.nome = nm.value; clearTimeout(nm._t); nm._t = setTimeout(() => { const p = nm.selectionStart; desenhar(el); const n2 = el.querySelector("#rt2-nome"); n2.focus(); n2.setSelectionRange(p, p); }, 450); };
  const add = el.querySelector("#rt2-add"); if (add) add.onclick = () => { const t = el.querySelector("#rt2-txt").value.trim(); if (!t) return toast("Escreva a fala."); S("agabank_rt_minhas", [t, ...(L("agabank_rt_minhas") || [])].slice(0, 60)); toast("Fala guardada ✓"); desenhar(el); };
  [...el.querySelectorAll("[data-apaga]")].forEach(b => b.onclick = () => { const l = L("agabank_rt_minhas") || []; l.splice(+b.dataset.apaga, 1); S("agabank_rt_minhas", l); desenhar(el); });
  [...el.querySelectorAll("[data-outra]")].forEach(b => b.onclick = () => { ST.vi[b.dataset.outra] = (ST.vi[b.dataset.outra] || 0) + 1; desenhar(el); });
  [...el.querySelectorAll("[data-falei]")].forEach(b => b.onclick = () => marcar(b.dataset.falei, el));
  [...el.querySelectorAll("[data-ler]")].forEach(b => b.onclick = () => ler(its, its.findIndex(x => x.it[0] === b.dataset.ler), el));
  const sq = el.querySelector("#rt2-seq"); if (sq) sq.onclick = () => ler(its, 0, el);
}
function marcar(id, el, forcar){
  const f = faladas(); if (f.ids[id] && !forcar) delete f.ids[id]; else f.ids[id] = hm(new Date()); S("agabank_rt_faladas", f); if (el) desenhar(el);
}
function ler(its, i, el){
  if (i < 0 || i >= its.length) { const o = $("#rt-ler"); if (o) o.remove(); desenhar(el); if (i >= its.length) toast("Fim do roteiro 🎙️"); return; }
  let ov = $("#rt-ler"); if (!ov) { ov = document.createElement("div"); ov.id = "rt-ler"; document.body.appendChild(ov); }
  const x = its[i];
  ov.innerHTML = `<div class="lt-top"><span>🎙️ ${esc(x.it[1])} · ${i + 1} de ${its.length}</span><button id="rl-x">✕</button></div>
    <div class="lt-corpo"><div class="lt-txt rl-txt">${x.txt}</div></div>
    <div class="lt-acoes"><button class="btn amarelo" id="rl-ok">✓ Falei · próxima</button><div class="rl-2"><button class="btn claro" id="rl-ant">‹ Anterior</button><button class="btn claro" id="rl-pul">Pular ›</button></div></div>`;
  $("#rl-x").onclick = () => ler(its, -1, el);
  $("#rl-ok").onclick = () => { marcar(x.it[0], null, true); ler(its, i + 1, el); };
  $("#rl-pul").onclick = () => ler(its, i + 1, el);
  $("#rl-ant").onclick = () => i > 0 && ler(its, i - 1, el);
}

window.roteiroRadio = async function(el, extra){
  if (!el) return; ST.extra = extra || {};
  if (!ST.dados || Date.now() - ST.em > 60000) { el.innerHTML = `<div class="vazio">Montando o roteiro com os dados do retiro…</div>`; await carregar(ST.extra); }
  else Object.assign(ST.dados, { rec: ST.extra.rec || 0, mus: ST.extra.mus || 0, avisos: ST.extra.avisos || 0 });
  desenhar(el);
};
window.rtCategoria = c => { if (CATS.some(x => x[0] === c)) ST.cat = c; };
window.roteiroTotalFalas = () => Object.values(F).reduce((s, l) => s + l.reduce((a, it) => a + it[2].length, 0), 0);

const css = document.createElement("style"); css.textContent = `
.rt2-cats{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 10px;margin:0 -2px;scrollbar-width:none}.rt2-cats::-webkit-scrollbar{display:none}
.rt2-cats button{flex:none;border:1px solid var(--linha);background:var(--creme);color:var(--cafe);border-radius:999px;padding:8px 13px;font:800 13px var(--fonte);white-space:nowrap}
.rt2-cats button.on{background:var(--cafe);color:var(--mostarda);border-color:var(--cafe)}
.rt2-cab{display:flex;align-items:center;justify-content:space-between;margin:4px 2px 10px}.rt2-cab b{display:block;font:400 20px var(--fonte-apoio)}.rt2-cab small{font-size:12px;color:var(--cinza);font-weight:700}
#tela-radio .rt2-cab b{color:#FBF3E4}
.rt2-at{width:40px;height:40px;border-radius:50%;border:1px solid var(--linha);background:var(--creme);color:var(--cafe);font-size:20px;font-weight:900}.rt2-at.gira{animation:rt2g .8s linear infinite}@keyframes rt2g{to{transform:rotate(360deg)}}
.rt2-seq{margin:0 0 10px!important}
.rt2-nome,.rt2-nova textarea{width:100%;box-sizing:border-box;border:2px solid var(--mostarda);border-radius:14px;padding:12px;font:700 15.5px var(--fonte);background:#fff;color:var(--cafe);margin-bottom:10px}
.rt2-nova textarea{min-height:90px;border-color:var(--linha)}.rt2-nova .btn{margin:0 0 12px}
.rt2-f{background:linear-gradient(150deg,#2F1D14,#4A3024);color:#F3E9DC;border-radius:18px;padding:14px 14px 10px;margin-bottom:10px;box-shadow:0 8px 18px -12px rgba(0,0,0,.6)}
.rt2-f.falada{opacity:.55}
.rt2-t{display:flex;justify-content:space-between;align-items:center;gap:8px}.rt2-t span{font:400 12.5px var(--fonte-apoio);letter-spacing:1.5px;text-transform:uppercase;color:var(--mostarda)}.rt2-t em{font-style:normal;font-size:11.5px;font-weight:800;color:#9FD8A9}
.rt2-f p{margin:8px 0 10px;font-size:17px;line-height:1.5}.rt2-f p b{color:var(--mostarda)}.rt2-f p img.rec,.rl-txt img.rec{height:.82em;vertical-align:-.05em}
.rt2-ac{display:flex;gap:6px;flex-wrap:wrap}.rt2-ac button{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#F3E9DC;border-radius:10px;padding:7px 10px;font:800 12.5px var(--fonte)}
.rt2-ac button small{opacity:.6;font-weight:700}
#rt-ler{position:fixed;inset:0;z-index:3000;background:#160C08;color:#fff;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 14px) 20px calc(env(safe-area-inset-bottom) + 18px)}
#rt-ler .lt-top{display:flex;justify-content:space-between;align-items:center;color:var(--mostarda);font-weight:800;font-size:14px}#rt-ler .lt-top button{width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:18px}
#rt-ler .lt-corpo{flex:1;display:flex;align-items:center;overflow:auto}
.rl-txt b{color:var(--mostarda)}
#rt-ler .lt-acoes .btn{margin:6px 0}.rl-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#rt-ler .btn.claro{background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.2)}
`; document.head.appendChild(css);
})();
