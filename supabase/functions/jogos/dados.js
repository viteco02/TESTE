// Banco Ágape — conteúdo dos games (perguntas, palavras, personagens, mapa)
// Versículos citados na Almeida Revista e Corrigida (ARC).

export const CATEGORIAS = {
  at: "Antigo Testamento",
  nt: "Novo Testamento",
  pers: "Personagens bíblicos",
  vers: "Complete o versículo",
  geral: "Conhecimentos gerais",
};

// [pergunta, [opções], índice da correta]
export const PERGUNTAS = {
  at: [
    ["Quem construiu a arca?", ["Noé", "Abraão", "Moisés", "Davi"], 0],
    ["Quantos dias e noites choveu no dilúvio?", ["7", "12", "40", "100"], 2],
    ["Quem recebeu as tábuas da lei no monte Sinai?", ["Arão", "Moisés", "Josué", "Elias"], 1],
    ["Quem foi lançado na cova dos leões?", ["Jonas", "José", "Daniel", "Samuel"], 2],
    ["Qual gigante Davi derrotou?", ["Golias", "Sansão", "Faraó", "Hamã"], 0],
    ["Quem passou três dias dentro de um grande peixe?", ["Elias", "Jonas", "Pedro", "Jeremias"], 1],
    ["Qual é o primeiro livro da Bíblia?", ["Êxodo", "Salmos", "Gênesis", "Mateus"], 2],
    ["Quem foi vendido pelos irmãos e virou governador do Egito?", ["José", "Benjamim", "Jacó", "Moisés"], 0],
    ["Como se chamava a esposa de Abraão?", ["Raquel", "Rebeca", "Lia", "Sara"], 3],
    ["De quem era a força ligada ao cabelo?", ["Gideão", "Sansão", "Saul", "Davi"], 1],
    ["Qual rei pediu sabedoria a Deus?", ["Saul", "Davi", "Salomão", "Ezequias"], 2],
    ["Quem subiu ao céu num redemoinho, com um carro de fogo?", ["Eliseu", "Enoque", "Moisés", "Elias"], 3],
    ["As muralhas de qual cidade caíram depois das voltas do povo?", ["Jericó", "Babilônia", "Nínive", "Jerusalém"], 0],
    ["Quem era a sogra de Rute?", ["Ana", "Noemi", "Débora", "Miriã"], 1],
    ["Quantas eram as tribos de Israel?", ["7", "10", "12", "40"], 2],
    ["Quem foi o primeiro rei de Israel?", ["Davi", "Saul", "Salomão", "Samuel"], 1],
    ["Qual mar se abriu para o povo de Israel passar?", ["Mar Morto", "Mar da Galileia", "Mar Mediterrâneo", "Mar Vermelho"], 3],
    ["Quantos livros tem o Antigo Testamento?", ["27", "39", "46", "66"], 1],
    ["Qual rainha arriscou a vida para salvar seu povo na Pérsia?", ["Ester", "Jezabel", "Vasti", "Rainha de Sabá"], 0],
    ["Quem enganou o pai, Isaque, para receber a bênção?", ["Esaú", "Jacó", "Ismael", "Labão"], 1],
    ["Quem viu uma sarça que ardia sem se consumir?", ["Abraão", "Moisés", "Josué", "Gideão"], 1],
    ["Quantas pessoas se salvaram dentro da arca?", ["2", "6", "8", "12"], 2],
  ],
  nt: [
    ["Em que cidade Jesus nasceu?", ["Nazaré", "Jerusalém", "Belém", "Cafarnaum"], 2],
    ["Quantos discípulos Jesus escolheu?", ["7", "10", "12", "70"], 2],
    ["Quem negou Jesus três vezes?", ["Judas", "Pedro", "Tomé", "João"], 1],
    ["Qual foi o primeiro milagre de Jesus, em Caná?", ["Curar um cego", "Andar sobre as águas", "Transformar água em vinho", "Multiplicar os pães"], 2],
    ["Quem batizou Jesus?", ["João Batista", "Pedro", "André", "Paulo"], 0],
    ["Em qual rio Jesus foi batizado?", ["Nilo", "Jordão", "Eufrates", "Tigre"], 1],
    ["Quantos pães havia na multiplicação para cinco mil pessoas?", ["2", "5", "7", "12"], 1],
    ["Qual cobrador de impostos subiu numa árvore para ver Jesus?", ["Mateus", "Zaqueu", "Nicodemos", "Bartimeu"], 1],
    ["Quem escreveu a maior parte das cartas do Novo Testamento?", ["Pedro", "João", "Tiago", "Paulo"], 3],
    ["Qual era o nome de Paulo antes da conversão?", ["Simão", "Saulo", "Silas", "Barnabé"], 1],
    ["Qual é o último livro da Bíblia?", ["Judas", "Apocalipse", "Atos", "Hebreus"], 1],
    ["Quantos livros tem o Novo Testamento?", ["27", "39", "21", "12"], 0],
    ["Em qual festa o Espírito Santo desceu sobre os discípulos?", ["Páscoa", "Tabernáculos", "Pentecostes", "Purim"], 2],
    ["Quem Jesus ressuscitou depois de quatro dias no túmulo?", ["Jairo", "Lázaro", "Estêvão", "Dorcas"], 1],
    ["Qual discípulo só acreditou na ressurreição depois de ver?", ["Tomé", "Filipe", "André", "Mateus"], 0],
    ["Em que ilha João estava quando escreveu o Apocalipse?", ["Malta", "Chipre", "Creta", "Patmos"], 3],
    ["Qual era a profissão de Pedro antes de seguir Jesus?", ["Carpinteiro", "Pescador", "Cobrador de impostos", "Pastor"], 1],
    ["Qual parábola fala de um filho que volta para a casa do pai?", ["O bom samaritano", "O semeador", "O filho pródigo", "Os talentos"], 2],
    ["Quantos leprosos Jesus curou quando só um voltou para agradecer?", ["3", "7", "10", "12"], 2],
    ["Quem traiu Jesus por trinta moedas de prata?", ["Pedro", "Judas Iscariotes", "Pilatos", "Barrabás"], 1],
    ["Quem andou sobre as águas em direção a Jesus?", ["Pedro", "João", "Tiago", "André"], 0],
    ["Como se chamava a mãe de Jesus?", ["Marta", "Isabel", "Maria", "Ana"], 2],
  ],
  pers: [
    ["Pastor que virou rei e escreveu muitos salmos:", ["Saul", "Davi", "Salomão", "Samuel"], 1],
    ["Mulher que escondeu os espias em Jericó:", ["Raabe", "Rute", "Débora", "Abigail"], 0],
    ["Juíza e profetisa que liderou Israel:", ["Ester", "Ana", "Débora", "Miriã"], 2],
    ["Homem que perdeu tudo, permaneceu fiel e foi restaurado:", ["Jó", "Jeremias", "Ló", "Neemias"], 0],
    ["Profeta que ungiu Saul e Davi:", ["Natã", "Samuel", "Elias", "Isaías"], 1],
    ["Médico que escreveu um evangelho e o livro de Atos:", ["Marcos", "Lucas", "João", "Tito"], 1],
    ["Primeiro mártir cristão, apedrejado:", ["Tiago", "Estêvão", "Filipe", "Barnabé"], 1],
    ["Mãe de Samuel, que orou pedindo um filho:", ["Sara", "Ana", "Raquel", "Isabel"], 1],
    ["Irmão de Moisés e primeiro sumo sacerdote:", ["Arão", "Josué", "Calebe", "Levi"], 0],
    ["Homem que viveu mais anos segundo a Bíblia (969):", ["Adão", "Noé", "Matusalém", "Enoque"], 2],
    ["Líder que reconstruiu os muros de Jerusalém:", ["Esdras", "Neemias", "Zorobabel", "Ageu"], 1],
    ["Primeiro homem criado por Deus:", ["Abel", "Sete", "Adão", "Noé"], 2],
    ["Sucessor de Moisés que levou o povo a Canaã:", ["Josué", "Calebe", "Gideão", "Arão"], 0],
    ["Jovem que Paulo chamava de filho na fé:", ["Timóteo", "Silas", "Lucas", "Marcos"], 0],
    ["Vendedora de púrpura que se converteu em Filipos:", ["Priscila", "Lídia", "Febe", "Dorcas"], 1],
    ["Juiz que venceu com apenas trezentos homens:", ["Sansão", "Gideão", "Jefté", "Eúde"], 1],
    ["Profeta que viu o vale de ossos secos:", ["Ezequiel", "Daniel", "Isaías", "Amós"], 0],
    ["Moabita que disse: o teu Deus é o meu Deus:", ["Orfa", "Rute", "Noemi", "Raabe"], 1],
    ["Irmão que matou Abel:", ["Sete", "Caim", "Esaú", "Lameque"], 1],
    ["Fariseu que visitou Jesus de noite:", ["Nicodemos", "Gamaliel", "Zaqueu", "José de Arimateia"], 0],
  ],
  vers: [
    ["“Porque Deus amou o mundo de tal maneira que deu o seu Filho ___” (João 3:16)", ["amado", "unigênito", "primogênito", "eterno"], 1],
    ["“O Senhor é o meu ___; nada me faltará” (Salmos 23:1)", ["rei", "pastor", "escudo", "refúgio"], 1],
    ["“Posso todas as coisas naquele que me ___” (Filipenses 4:13)", ["sustenta", "fortalece", "guarda", "ama"], 1],
    ["“No princípio, criou Deus os céus e a ___” (Gênesis 1:1)", ["luz", "terra", "vida", "água"], 1],
    ["“Eu sou o caminho, e a verdade, e a ___” (João 14:6)", ["luz", "porta", "vida", "paz"], 2],
    ["“Lâmpada para os meus pés é tua ___” (Salmos 119:105)", ["palavra", "lei", "luz", "graça"], 0],
    ["“Chegai-vos a Deus, e ele se chegará a ___” (Tiago 4:8)", ["nós", "vós", "todos", "ti"], 1],
    ["“Aquietai-vos e sabei que eu sou ___” (Salmos 46:10)", ["Senhor", "Deus", "fiel", "santo"], 1],
    ["“Vinde a mim, todos os que estais cansados e ___” (Mateus 11:28)", ["tristes", "oprimidos", "perdidos", "sozinhos"], 1],
    ["“O amor é sofredor, é ___” (1 Coríntios 13:4)", ["paciente", "benigno", "bondoso", "fiel"], 1],
    ["“Eu sou a videira, vós, as ___” (João 15:5)", ["folhas", "uvas", "varas", "raízes"], 2],
    ["“Buscai primeiro o Reino de Deus, e a sua ___” (Mateus 6:33)", ["glória", "justiça", "paz", "graça"], 1],
    ["“Eis que estou à porta e ___” (Apocalipse 3:20)", ["chamo", "espero", "bato", "entro"], 2],
    ["“Confia no Senhor de todo o teu coração e não te estribes no teu próprio ___” (Provérbios 3:5)", ["entendimento", "caminho", "saber", "coração"], 0],
    ["“Lançando sobre ele toda a vossa ___, porque ele tem cuidado de vós” (1 Pedro 5:7)", ["dor", "tristeza", "solicitude", "culpa"], 2],
    ["“O choro pode durar uma noite, mas a alegria vem pela ___” (Salmos 30:5)", ["tarde", "manhã", "fé", "graça"], 1],
    ["“Nisto todos conhecerão que sois meus discípulos, se vos amardes uns aos ___” (João 13:35)", ["irmãos", "outros", "próximos", "amigos"], 1],
    ["“Porque o Senhor, teu Deus, é contigo, por onde quer que ___” (Josué 1:9)", ["fores", "andares", "estiveres", "olhares"], 1],
  ],
  geral: [
    ["Qual é a capital do Brasil?", ["Rio de Janeiro", "São Paulo", "Brasília", "Salvador"], 2],
    ["Qual é a capital do Maranhão?", ["Teresina", "São Luís", "Belém", "Fortaleza"], 1],
    ["Qual é o maior planeta do sistema solar?", ["Saturno", "Terra", "Júpiter", "Netuno"], 2],
    ["Qual é o maior oceano do mundo?", ["Atlântico", "Índico", "Pacífico", "Ártico"], 2],
    ["Que gás respiramos para viver?", ["Oxigênio", "Hidrogênio", "Gás carbônico", "Nitrogênio"], 0],
    ["Quantos lados tem um hexágono?", ["5", "6", "7", "8"], 1],
    ["Qual é o planeta mais próximo do Sol?", ["Vênus", "Marte", "Mercúrio", "Terra"], 2],
    ["Em que ano os portugueses chegaram ao Brasil?", ["1492", "1500", "1822", "1889"], 1],
    ["Qual é a maior floresta tropical do mundo?", ["Mata Atlântica", "Amazônia", "Cerrado", "Congo"], 1],
    ["Quantos ossos tem, em média, o corpo de um adulto?", ["106", "206", "306", "406"], 1],
    ["Qual é o maior país da América do Sul?", ["Argentina", "Peru", "Brasil", "Colômbia"], 2],
    ["Quanto é 7 × 8?", ["54", "56", "58", "64"], 1],
    ["Em que continente fica o Egito?", ["Ásia", "Europa", "África", "Oceania"], 2],
    ["Azul misturado com amarelo dá que cor?", ["Roxo", "Laranja", "Verde", "Marrom"], 2],
    ["Quantos jogadores de cada time ficam em campo no futebol?", ["9", "10", "11", "12"], 2],
    ["Qual é a estrela do nosso sistema solar?", ["Lua", "Sol", "Sírius", "Polar"], 1],
    ["Quantos estados tem o Brasil (sem contar o Distrito Federal)?", ["24", "25", "26", "27"], 2],
    ["Qual é a língua oficial do Brasil?", ["Espanhol", "Português", "Inglês", "Tupi"], 1],
    ["Quantas horas tem um dia?", ["12", "24", "36", "48"], 1],
    ["Qual animal é conhecido como o rei da selva?", ["Tigre", "Elefante", "Leão", "Gorila"], 2],
  ],
};

export const LIVROS = ["Gênesis","Êxodo","Levítico","Números","Deuteronômio","Josué","Juízes","Rute","1 Samuel","2 Samuel","1 Reis","2 Reis","1 Crônicas","2 Crônicas","Esdras","Neemias","Ester","Jó","Salmos","Provérbios","Eclesiastes","Cantares","Isaías","Jeremias","Lamentações","Ezequiel","Daniel","Oseias","Joel","Amós","Obadias","Jonas","Miqueias","Naum","Habacuque","Sofonias","Ageu","Zacarias","Malaquias",
  "Mateus","Marcos","Lucas","João","Atos","Romanos","1 Coríntios","2 Coríntios","Gálatas","Efésios","Filipenses","Colossenses","1 Tessalonicenses","2 Tessalonicenses","1 Timóteo","2 Timóteo","Tito","Filemom","Hebreus","Tiago","1 Pedro","2 Pedro","1 João","2 João","3 João","Judas","Apocalipse"];

// Quem é o Infiltrado: palavra secreta por categoria
export const INFILTRADO = {
  "Personagem bíblico": ["Moisés","Davi","Noé","Daniel","Jonas","Pedro","Paulo","Maria","Ester","Sansão","Elias","José do Egito","Abraão","Zaqueu","Golias","Rute","Salomão","Adão"],
  "Lugar bíblico": ["Belém","Jericó","Egito","Jerusalém","Mar Vermelho","Monte Sinai","Nazaré","Babilônia","Jardim do Éden","Rio Jordão","Nínive","Galileia"],
  "Objeto bíblico": ["Arca de Noé","Funda de Davi","Tábuas da Lei","Sarça ardente","Cajado de Moisés","Cinco pães e dois peixes","Escada de Jacó","Túnica colorida","Harpa","Trombeta","Rede de pesca","Lâmpada"],
  "Coisa do retiro": ["Fogueira","Refeitório","Barraca","Lanterna","Violão","Crachá","Repelente","Rede de dormir","Bíblia","Colchonete","Garrafinha","Mochila"],
};

// Quem Sou Eu? e charadas: personagem + dicas
export const PERSONAGENS = [
  ["Noé", ["Construiu uma grande embarcação", "Levou animais aos pares", "Soltou uma pomba e um corvo", "Teve três filhos: Sem, Cam e Jafé", "Viu o arco-íris como sinal da aliança", "Viveu no tempo do dilúvio"]],
  ["Moisés", ["Foi colocado num cesto no rio", "Cresceu no palácio do faraó", "Viu uma sarça que ardia sem se consumir", "Levou o povo para fora do Egito", "Recebeu as tábuas da lei", "Seu irmão se chamava Arão"]],
  ["Davi", ["Era pastor de ovelhas", "Tocava harpa", "Venceu um gigante", "Usou uma funda e pedras", "Foi ungido por Samuel", "Virou rei de Israel"]],
  ["Daniel", ["Foi levado cativo para a Babilônia", "Não quis comer as iguarias do rei", "Interpretava sonhos", "Orava três vezes ao dia", "Passou a noite com leões", "Os leões não o machucaram"]],
  ["Jonas", ["Recebeu a ordem de ir a Nínive", "Fugiu de navio para Társis", "Enfrentou uma grande tempestade no mar", "Foi jogado ao mar", "Ficou três dias dentro de um grande peixe", "Ficou bravo quando Deus perdoou a cidade"]],
  ["Pedro", ["Era pescador", "Era irmão de André", "Andou sobre as águas", "Negou Jesus três vezes", "Ouviu o galo cantar", "Pregou no dia de Pentecostes"]],
  ["Paulo", ["Antes se chamava Saulo", "Perseguia os cristãos", "Ficou cego no caminho de Damasco", "Fez viagens missionárias", "Escreveu muitas cartas", "Naufragou e foi picado por uma víbora em Malta"]],
  ["Ester", ["Foi criada pelo primo Mardoqueu", "Virou rainha na Pérsia", "Era casada com o rei Assuero", "Pediu que o povo jejuasse", "Entrou na presença do rei sem ser chamada", "Salvou seu povo do plano de Hamã"]],
  ["Sansão", ["Era nazireu", "Tinha uma força extraordinária", "Matou um leão com as mãos", "Seu segredo estava no cabelo", "Foi traído por Dalila", "Derrubou as colunas do templo dos filisteus"]],
  ["Zaqueu", ["Era cobrador de impostos", "Morava em Jericó", "Era rico", "Era baixinho", "Subiu numa árvore para ver Jesus", "Prometeu devolver quatro vezes o que tinha tirado"]],
  ["José do Egito", ["Era o filho preferido de Jacó", "Ganhou uma túnica especial", "Sonhou com estrelas e feixes de trigo", "Foi vendido pelos irmãos", "Foi preso injustamente", "Virou governador do Egito"]],
  ["Elias", ["Era profeta no tempo do rei Acabe", "Foi alimentado por corvos", "Desafiou os profetas de Baal", "Viu fogo descer do céu no monte Carmelo", "Ouviu Deus numa voz mansa e delicada", "Subiu ao céu num redemoinho"]],
  ["Maria", ["Recebeu a visita do anjo Gabriel", "Era noiva de José", "Morava em Nazaré", "Visitou a prima Isabel", "Deu à luz em Belém", "Guardava tudo no coração"]],
  ["Rute", ["Era moabita", "Ficou viúva", "Não abandonou a sogra Noemi", "Disse: o teu Deus é o meu Deus", "Colhia espigas no campo", "Casou com Boaz"]],
  ["Abraão", ["Saiu de Ur dos caldeus", "É chamado de pai da fé", "Contou as estrelas do céu", "Teve um filho na velhice", "Seu filho se chamava Isaque", "Era casado com Sara"]],
  ["Golias", ["Era um gigante", "Era filisteu", "Desafiava o exército de Israel", "Usava uma armadura enorme", "Era de Gate", "Caiu com uma pedra na testa"]],
  ["Salomão", ["Era filho de Davi", "Pediu sabedoria a Deus", "Construiu o templo de Jerusalém", "Recebeu a visita da rainha de Sabá", "Escreveu muitos provérbios", "Julgou o caso de duas mães e um bebê"]],
  ["Lázaro", ["Morava em Betânia", "Era irmão de Marta e Maria", "Era amigo de Jesus", "Ficou doente e morreu", "Passou quatro dias no túmulo", "Saiu do túmulo quando Jesus chamou"]],
  ["Gideão", ["Estava malhando trigo escondido", "Pediu sinais com uma lã", "Venceu com trezentos homens", "Usou trombetas e tochas", "Escondeu as tochas em cântaros", "Venceu os midianitas"]],
  ["Adão", ["Foi o primeiro homem", "Foi feito do pó da terra", "Deu nome aos animais", "Morava no jardim do Éden", "Sua esposa era Eva", "Comeu do fruto proibido"]],
];

export const MIMICA = ["Davi e Golias","Jonas e o grande peixe","Noé construindo a arca","Daniel na cova dos leões","Moisés abrindo o mar","A multiplicação dos pães","Pedro andando sobre as águas","Sansão derrubando as colunas","O filho pródigo voltando","A torre de Babel","Zaqueu subindo na árvore","Jesus acalmando a tempestade","O bom samaritano","As muralhas de Jericó caindo","Elias subindo ao céu","José ganhando a túnica colorida","O pastor achando a ovelha perdida","Abraão contando as estrelas","Os animais entrando na arca","Gideão tocando a trombeta","Davi tocando harpa","A pesca maravilhosa","Lavar os pés dos discípulos","O galo cantando para Pedro",
  "Montar a barraca","Acender a fogueira","Fila do refeitório","Acordar atrasado para o culto","Tocar violão no luau","Banho gelado","Fugir de um mosquito","Procurar o crachá perdido","Chegar no retiro com mala pesada","Dormir na rede"];

export const DESENHO = ["Arca","Peixe","Leão","Coroa","Estrela","Escada","Pomba","Ovelha","Pão","Barco","Montanha","Árvore","Sol","Lua","Harpa","Trombeta","Funda","Muralha","Serpente","Camelo","Jumento","Torre","Rede de pesca","Lâmpada","Fogueira","Barraca","Violão","Bíblia","Coração","Arco-íris","Baleia","Uva","Chave","Porta","Sandália","Pedra","Rio","Nuvem","Anjo","Coelho","Galo","Maçã","Cajado","Tenda","Poço"];

export const STOP_CATS = ["Personagem bíblico", "Livro da Bíblia", "Lugar bíblico", "Animal", "Fruta ou comida"];
export const STOP_LETRAS = "ABCDEFGHIJLMNOPRSTV".split("");

export const BOMBA_TEMAS = ["Personagens do Antigo Testamento","Livros da Bíblia","Animais da arca","Coisas que a gente leva para o retiro","Cidades bíblicas","Frutas","Louvores que você sabe cantar","Discípulos de Jesus","Milagres de Jesus","Pessoas da sua equipe","Mulheres da Bíblia","Coisas que tem no refeitório","Cores","Profissões que aparecem na Bíblia","Países","Comidas de São Luís"];

// Meia Pista / Sinal Perdido
export const PALAVRAS_CIFRA = ["AGAPE","GRACA","AMOR","ORACAO","ESPERANCA","PERDAO","ALEGRIA","CAMINHO","VERDADE","BIBLIA","FOGUEIRA","RETIRO","SINAL","ANTENA","PASTOR","OVELHA","JESUS","VIDA","LUZ","PAZ","CONEXAO","FE"];
export const FATOS_DIGITO = [
  [0, "quantas vezes os leões feriram Daniel na cova"],
  [1, "quantas ovelhas o pastor da parábola saiu para procurar"],
  [2, "quantos peixes havia na multiplicação dos pães"],
  [3, "quantos dias Jonas ficou dentro do grande peixe"],
  [4, "quantos evangelhos existem no Novo Testamento"],
  [5, "quantos pães havia na multiplicação para cinco mil"],
  [6, "em quantos dias Deus criou o mundo"],
  [7, "quantas voltas o povo deu em Jericó no último dia"],
  [8, "quantas pessoas se salvaram dentro da arca"],
  [9, "quantos leprosos curados não voltaram para agradecer"],
];
export const ORDENS = [
  ["História da Bíblia", ["Criação", "Dilúvio", "Chamado de Abraão", "Saída do Egito", "Reinado de Davi", "Nascimento de Jesus"]],
  ["Vida de Jesus", ["Nascimento em Belém", "Batismo no Jordão", "Água em vinho em Caná", "Multiplicação dos pães", "Crucificação", "Ressurreição"]],
  ["Vida de José", ["Ganha a túnica colorida", "É vendido pelos irmãos", "É preso no Egito", "Interpreta o sonho do faraó", "Vira governador", "Reencontra os irmãos"]],
  ["Vida de Davi", ["Pastor de ovelhas", "Ungido por Samuel", "Vence Golias", "Foge de Saul", "Torna-se rei"]],
  ["Primeiros livros", ["Gênesis", "Êxodo", "Levítico", "Números", "Deuteronômio", "Josué"]],
  ["Vida de Moisés", ["Cesto no rio", "Sarça ardente", "Pragas do Egito", "Travessia do Mar Vermelho", "Tábuas da lei no Sinai"]],
];
export const SIMBOLOS = ["▲","●","■","★","♦","☀","☾","♥","✚","⬢","◆","✦","☁","⚑","✿","♣","♠","⬟","⬤","✱","⌘","☂","⚓","✈","☘","⬣"];

// Os Desconectados: mapa do retiro (unidades do mundo)
export const MAPA = {
  w: 1800, h: 1100,
  salas: [
    { id: "refeitorio", nome: "Refeitório", x: 80, y: 80, w: 420, h: 300, cor: "#E9C46A" },
    { id: "cozinha", nome: "Cozinha", x: 80, y: 440, w: 300, h: 240, cor: "#F4A261" },
    { id: "dormitorios", nome: "Dormitórios", x: 640, y: 80, w: 520, h: 220, cor: "#90BE6D" },
    { id: "fogueira", nome: "Fogueira", x: 760, y: 420, w: 280, h: 260, cor: "#E76F51" },
    { id: "auditorio", nome: "Auditório", x: 1300, y: 80, w: 420, h: 320, cor: "#8AB6D6" },
    { id: "estudio", nome: "Estúdio da Rádio", x: 1360, y: 470, w: 300, h: 220, cor: "#B5838D" },
    { id: "quadra", nome: "Quadra", x: 1250, y: 760, w: 470, h: 280, cor: "#2A9D8F" },
    { id: "lago", nome: "Lago", x: 80, y: 760, w: 460, h: 280, cor: "#4EA8DE" },
  ],
  corredores: [
    { x: 500, y: 170, w: 140, h: 90 }, { x: 860, y: 300, w: 80, h: 120 }, { x: 380, y: 520, w: 380, h: 80 },
    { x: 1040, y: 520, w: 320, h: 80 }, { x: 1440, y: 400, w: 80, h: 70 }, { x: 1160, y: 180, w: 140, h: 80 },
    { x: 860, y: 680, w: 80, h: 170 }, { x: 540, y: 850, w: 710, h: 80 }, { x: 180, y: 380, w: 100, h: 60 }, { x: 200, y: 680, w: 100, h: 80 },
  ],
  tarefas: [
    { id: "t1", sala: "refeitorio", x: 190, y: 170, tipo: "louca", nome: "Lavar a louça" },
    { id: "t2", sala: "cozinha", x: 220, y: 610, tipo: "ordenar", nome: "Organizar a despensa" },
    { id: "t3", sala: "dormitorios", x: 1040, y: 170, tipo: "disjuntor", nome: "Ligar a luz dos dormitórios" },
    { id: "t4", sala: "auditorio", x: 1600, y: 170, tipo: "fios", nome: "Consertar o som do auditório" },
    { id: "t5", sala: "auditorio", x: 1400, y: 330, tipo: "versiculo", nome: "Preparar o versículo do telão" },
    { id: "t6", sala: "estudio", x: 1560, y: 600, tipo: "radio", nome: "Sintonizar a rádio" },
    { id: "t7", sala: "fogueira", x: 980, y: 640, tipo: "fogo", nome: "Acender a fogueira" },
    { id: "t8", sala: "lago", x: 200, y: 980, tipo: "encher", nome: "Encher as garrafas" },
    { id: "t9", sala: "quadra", x: 1500, y: 960, tipo: "disjuntor", nome: "Ligar os refletores da quadra" },
    { id: "t10", sala: "quadra", x: 1320, y: 820, tipo: "ordenar", nome: "Guardar as bolas" },
    { id: "t11", sala: "dormitorios", x: 700, y: 140, tipo: "fios", nome: "Consertar o ventilador" },
    { id: "t12", sala: "lago", x: 440, y: 800, tipo: "fogo", nome: "Puxar a canoa" },
  ],
  atalhos: [
    [{ x: 330, y: 640 }, { x: 480, y: 810 }],
    [{ x: 700, y: 260 }, { x: 450, y: 330 }],
    [{ x: 1410, y: 650 }, { x: 1680, y: 800 }],
    [{ x: 1680, y: 350 }, { x: 1120, y: 260 }],
  ],
  botao: { x: 900, y: 550 },
  consertos: [{ x: 1420, y: 520, sala: "estudio" }, { x: 1350, y: 120, sala: "auditorio" }],
  inicio: { x: 900, y: 550, r: 90 },
};
