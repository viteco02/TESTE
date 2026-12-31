// AgaBank — conteúdo dos games por nível: 1 fácil, 2 médio, 3 difícil
const l = s => s.split("|").map(x => x.trim());

/* Quem é o Infiltrado?: no difícil as palavras são parecidas entre si, então a dica precisa ser muito boa */
export const INFILTRADO = {
  1: { "Personagem bíblico": l("Moisés|Davi|Noé|Daniel|Jonas|Pedro|Paulo|Maria|Ester|Sansão|José do Egito|Abraão|Zaqueu|Golias|Salomão|Adão"),
    "Lugar bíblico": l("Belém|Jericó|Egito|Jerusalém|Mar Vermelho|Monte Sinai|Nazaré|Babilônia|Jardim do Éden|Rio Jordão|Nínive|Galileia"),
    "Objeto bíblico": l("Arca de Noé|Funda de Davi|Tábuas da Lei|Sarça ardente|Cajado de Moisés|Cinco pães e dois peixes|Túnica colorida|Harpa|Trombeta|Rede de pesca"),
    "Coisa do retiro": l("Refeitório|Barraca|Lanterna|Violão|Crachá|Repelente|Rede de dormir|Bíblia|Colchonete|Garrafinha|Mochila|Piscina") },
  2: { "História da Bíblia": l("Torre de Babel|Dilúvio|Cova dos leões|Fornalha ardente|Travessia do Mar Vermelho|Queda de Jericó|Batismo de Jesus|Última ceia|Pentecostes|Pesca maravilhosa|Sonhos do faraó|Bezerro de ouro"),
    "Parábola de Jesus": l("O filho pródigo|O bom samaritano|O semeador|A ovelha perdida|Os talentos|As dez virgens|O grão de mostarda|O tesouro escondido|A casa sobre a rocha|O joio e o trigo|A dracma perdida|A figueira estéril"),
    "Personagem do Antigo Testamento": l("Josué|Samuel|Saul|Jacó|Gideão|Elias|Eliseu|Rute|Jó|Neemias|Arão|Isaque|Miriã|Calebe"),
    "Coisa do culto": l("Louvor|Oferta|Oração|Sermão|Apelo|Batismo|Santa Ceia|Escola Sabatina|Testemunho|Hinário|Coral|Sonoplastia") },
  3: { "Fruto do Espírito": l("Amor|Gozo|Paz|Longanimidade|Benignidade|Bondade|Fé|Mansidão|Temperança"),
    "Palavra da fé": l("Graça|Misericórdia|Perdão|Salvação|Justificação|Santificação|Arrependimento|Esperança|Redenção|Aliança|Reconciliação|Providência"),
    "Profeta": l("Isaías|Jeremias|Ezequiel|Daniel|Oseias|Joel|Amós|Miqueias|Habacuque|Ageu|Zacarias|Malaquias"),
    "Peça do santuário": l("Arca da aliança|Candelabro|Mesa dos pães|Altar de incenso|Pia de bronze|Altar do holocausto|Véu|Propiciatório|Peitoral do sacerdote|Óleo da unção"),
    "Cidade das viagens de Paulo": l("Éfeso|Corinto|Filipos|Tessalônica|Atenas|Antioquia|Damasco|Roma|Bereia|Listra|Trôade|Mileto") },
};

/* [nome, 6 dicas, nível] — Quem sou eu?, Meia Pista e Sinal Perdido */
const P = (n, nome, d) => [nome, l(d), n];
export const PERSONAGENS = [
  P(1, "Noé", "Construiu uma grande embarcação|Levou animais aos pares|Soltou uma pomba e um corvo|Teve três filhos: Sem, Cam e Jafé|Viu o arco-íris como sinal da aliança|Viveu no tempo do dilúvio"),
  P(1, "Moisés", "Foi colocado num cesto no rio|Cresceu no palácio do faraó|Viu uma sarça que ardia sem se consumir|Levou o povo para fora do Egito|Recebeu as tábuas da lei|Seu irmão se chamava Arão"),
  P(1, "Davi", "Era pastor de ovelhas|Tocava harpa|Venceu um gigante|Usou uma funda e pedras|Foi ungido por Samuel|Virou rei de Israel"),
  P(1, "Daniel", "Foi levado cativo para a Babilônia|Não quis comer as iguarias do rei|Interpretava sonhos|Orava três vezes ao dia|Passou a noite com leões|Os leões não o machucaram"),
  P(1, "Jonas", "Recebeu a ordem de ir a Nínive|Fugiu de navio para Társis|Enfrentou uma grande tempestade no mar|Foi jogado ao mar|Ficou três dias dentro de um grande peixe|Ficou bravo quando Deus perdoou a cidade"),
  P(1, "Pedro", "Era pescador|Era irmão de André|Andou sobre as águas|Negou Jesus três vezes|Ouviu o galo cantar|Pregou no dia de Pentecostes"),
  P(1, "Paulo", "Antes se chamava Saulo|Perseguia os cristãos|Ficou cego no caminho de Damasco|Fez viagens missionárias|Escreveu muitas cartas|Naufragou e foi picado por uma víbora em Malta"),
  P(1, "Ester", "Foi criada pelo primo Mardoqueu|Virou rainha na Pérsia|Era casada com o rei Assuero|Pediu que o povo jejuasse|Entrou na presença do rei sem ser chamada|Salvou seu povo do plano de Hamã"),
  P(1, "Sansão", "Era nazireu|Tinha uma força extraordinária|Matou um leão com as mãos|Seu segredo estava no cabelo|Foi traído por Dalila|Derrubou as colunas do templo dos filisteus"),
  P(1, "Zaqueu", "Era cobrador de impostos|Morava em Jericó|Era rico|Era baixinho|Subiu numa árvore para ver Jesus|Prometeu devolver quatro vezes o que tinha tirado"),
  P(1, "José do Egito", "Era o filho preferido de Jacó|Ganhou uma túnica especial|Sonhou com estrelas e feixes de trigo|Foi vendido pelos irmãos|Foi preso injustamente|Virou governador do Egito"),
  P(1, "Maria", "Recebeu a visita do anjo Gabriel|Era noiva de José|Morava em Nazaré|Visitou a prima Isabel|Deu à luz em Belém|Guardava tudo no coração"),
  P(1, "Abraão", "Saiu de Ur dos caldeus|É chamado de pai da fé|Contou as estrelas do céu|Teve um filho na velhice|Seu filho se chamava Isaque|Era casado com Sara"),
  P(1, "Golias", "Era um gigante|Era filisteu|Desafiava o exército de Israel|Usava uma armadura enorme|Era de Gate|Caiu com uma pedra na testa"),
  P(1, "Salomão", "Era filho de Davi|Pediu sabedoria a Deus|Construiu o templo de Jerusalém|Recebeu a visita da rainha de Sabá|Escreveu muitos provérbios|Julgou o caso de duas mães e um bebê"),
  P(1, "Adão", "Foi o primeiro homem|Foi feito do pó da terra|Deu nome aos animais|Morava no jardim do Éden|Sua esposa era Eva|Comeu do fruto proibido"),

  P(2, "Elias", "Era profeta no tempo do rei Acabe|Foi alimentado por corvos|Desafiou os profetas de Baal|Viu fogo descer do céu no monte Carmelo|Ouviu Deus numa voz mansa e delicada|Subiu ao céu num redemoinho"),
  P(2, "Rute", "Era moabita|Ficou viúva|Não abandonou a sogra Noemi|Disse: o teu Deus é o meu Deus|Colhia espigas no campo|Casou com Boaz"),
  P(2, "Lázaro", "Morava em Betânia|Era irmão de Marta e Maria|Era amigo de Jesus|Ficou doente e morreu|Passou quatro dias no túmulo|Saiu do túmulo quando Jesus chamou"),
  P(2, "Gideão", "Estava malhando trigo escondido|Pediu sinais com uma lã|Venceu com trezentos homens|Usou trombetas e tochas|Escondeu as tochas em cântaros|Venceu os midianitas"),
  P(2, "Josué", "Foi ajudante de Moisés|Espiou a terra prometida|Atravessou o Jordão com o povo|Rodeou uma cidade murada|Pediu que o sol parasse|Disse: eu e a minha casa serviremos ao Senhor"),
  P(2, "Samuel", "Sua mãe orou muito para ele nascer|Cresceu no templo com Eli|Ouviu Deus chamar de noite|Foi profeta e juiz|Ungiu o primeiro rei de Israel|Ungiu também o rei seguinte, na casa de Jessé"),
  P(2, "Saul", "Era da tribo de Benjamim|Era mais alto que todo o povo|Procurava as jumentas do pai|Foi o primeiro rei de Israel|Teve inveja de um jovem harpista|Era pai de Jônatas"),
  P(2, "Jacó", "Nasceu segurando o calcanhar do irmão|Comprou um direito com um prato de comida|Enganou o pai para receber a bênção|Sonhou com uma escada|Lutou com um anjo|Teve doze filhos"),
  P(2, "João Batista", "Era filho de Zacarias e Isabel|Vivia no deserto|Comia gafanhotos e mel silvestre|Usava roupa de pelo de camelo|Batizava no Jordão|Batizou Jesus"),
  P(2, "Judas Iscariotes", "Era um dos doze|Cuidava da bolsa de dinheiro|Combinou um preço com os sacerdotes|Recebeu trinta moedas de prata|Deu um sinal com um beijo|Devolveu o dinheiro, arrependido"),
  P(2, "Tomé", "Era um dos doze|Seu nome significa gêmeo|Não estava com os outros no primeiro encontro|Disse que só acreditaria se visse|Foi convidado a tocar nas marcas dos cravos|Disse: Senhor meu e Deus meu"),
  P(2, "Jó", "Morava na terra de Uz|Era muito rico|Perdeu bens e filhos no mesmo dia|Três amigos vieram conversar com ele|Raspava as feridas com um caco|Recebeu de Deus o dobro do que tinha"),
  P(2, "Neemias", "Vivia na Pérsia|Era copeiro do rei|Chorou ao saber da sua cidade|Pediu licença para viajar|Trabalhou com gente armada por perto|Reconstruiu os muros de Jerusalém"),
  P(2, "Eva", "Seu marido foi criado antes dela|Morava num jardim|Conversou com uma serpente|Comeu do fruto proibido|Foi mãe de Caim e Abel|É chamada de mãe de todos os viventes"),
  P(2, "Nicodemos", "Era fariseu|Era um líder dos judeus|Visitou Jesus de noite|Perguntou como alguém velho pode nascer|Ouviu falar em nascer da água e do Espírito|Levou mirra e aloés para o sepultamento"),
  P(2, "Isaque", "Seu nome lembra riso|Nasceu quando os pais já eram velhos|Carregou lenha até o monte Moriá|Um carneiro ficou no lugar dele|Casou com Rebeca|Foi pai de gêmeos"),

  P(3, "Raabe", "Morava em cima de um muro|Escondeu dois homens no telhado|Enganou os guardas do rei|Pendurou um cordão vermelho na janela|Sua família foi salva em Jericó|Aparece na genealogia de Jesus"),
  P(3, "Débora", "Julgava o povo debaixo de uma palmeira|Era profetisa|Era casada com Lapidote|Mandou chamar Baraque|Foi com o exército ao monte Tabor|Cantou uma canção de vitória"),
  P(3, "Eliseu", "Estava arando com bois quando foi chamado|Pediu porção dobrada do espírito do seu mestre|Fez um machado flutuar|Ficou com uma capa que caiu|Multiplicou o azeite de uma viúva|Mandou um general mergulhar no Jordão"),
  P(3, "Estêvão", "Foi escolhido para servir às mesas|Era cheio de fé e de poder|Seu rosto parecia o de um anjo|Fez um longo discurso no conselho|Viu os céus abertos|Foi o primeiro mártir cristão"),
  P(3, "Boaz", "Era dono de campos em Belém|Mandou deixar espigas de propósito|Dormiu ao lado de um monte de cevada|Resolveu um assunto na porta da cidade|Foi o parente resgatador|Foi bisavô de Davi"),
  P(3, "Mardoqueu", "Era da tribo de Benjamim|Criou uma prima órfã|Sentava-se à porta do rei|Descobriu um plano contra o rei|Não se inclinou diante de Hamã|Foi honrado num cavalo do rei"),
  P(3, "Ezequias", "Foi rei de Judá|Fez um túnel para levar água à cidade|Colocou uma carta diante de Deus no templo|Viu Deus livrar Jerusalém dos assírios|Ganhou mais quinze anos de vida|Viu a sombra voltar dez graus"),
  P(3, "Naamã", "Era comandante do exército da Síria|Tinha lepra|Ouviu o conselho de uma menina cativa|Ficou bravo com uma ordem simples|Mergulhou sete vezes no Jordão|Voltou para agradecer a Eliseu"),
  P(3, "Mefibosete", "Era neto de Saul|Caiu do colo da ama quando era criança|Tinha os dois pés aleijados|Morava em Lo-Debar|Comia sempre à mesa do rei|Era filho de Jônatas"),
  P(3, "Barnabé", "Era levita, natural de Chipre|Vendeu um campo e deu o dinheiro|Seu apelido significa filho da consolação|Apresentou Saulo aos apóstolos|Viajou com Paulo|Discordou de Paulo por causa de João Marcos"),
  P(3, "Timóteo", "Tinha mãe judia e pai grego|Sua avó se chamava Loide|Conhecia as Escrituras desde criança|Viajou com Paulo|Ouviu: ninguém despreze a tua mocidade|Recebeu duas cartas do Novo Testamento"),
  P(3, "Lídia", "Era da cidade de Tiatira|Vendia púrpura|Ouviu Paulo à beira de um rio|Foi batizada com a sua casa|Hospedou os missionários|Morava em Filipos"),
  P(3, "Cornélio", "Morava em Cesareia|Era centurião|Dava muitas esmolas|Teve a visão de um anjo à tarde|Mandou buscar Pedro em Jope|Foi batizado, mesmo não sendo judeu"),
  P(3, "Jeremias", "Foi chamado por Deus ainda jovem|Disse que não sabia falar|Visitou a casa do oleiro|Usou um jugo no pescoço|Foi jogado numa cisterna de lama|Baruque escrevia o que ele ditava"),
  P(3, "Absalão", "Era filho de um rei|Era famoso pela beleza|Tinha muito cabelo|Conquistava o povo na porta da cidade|Fez uma revolta contra o próprio pai|Ficou preso nos galhos de um carvalho"),
  P(3, "Melquisedeque", "Era rei de Salém|Era sacerdote do Deus Altíssimo|Trouxe pão e vinho|Abençoou Abraão|Recebeu o dízimo de tudo|É citado na carta aos Hebreus"),
];

/* cifras, símbolos e grade: o tamanho da palavra e a chave crescem com o nível */
export const PALAVRAS = {
  1: l("AMOR|VIDA|LUZ|PAZ|JESUS|AGAPE|SINAL|GRACA|CEU|IRMAO|AMIGO|NOE|ARCA|REI|DAVI|FILHO|PAO|CRER"),
  2: l("ORACAO|PERDAO|ALEGRIA|CAMINHO|VERDADE|BIBLIA|RETIRO|ANTENA|PASTOR|OVELHA|CONEXAO|MOISES|DANIEL|PROFETA|JORDAO|TEMPLO|LOUVOR|JEJUM"),
  3: l("ESPERANCA|SANTUARIO|EVANGELHO|PROMESSA|DISCIPULO|TROMBETA|PARABOLA|SABEDORIA|HUMILDADE|REDENCAO|MANSIDAO|SACERDOTE|JERUSALEM|TESTEMUNHO|PENTECOSTES|PACIENCIA|OBEDIENCIA|MARDOQUEU").filter(w => w.length <= 9),
};
export const FATOS = {
  1: [[0, "quantas vezes os leões feriram Daniel na cova"], [1, "quantas ovelhas o pastor da parábola saiu para procurar"], [2, "quantos peixes havia na multiplicação dos pães para cinco mil"], [3, "quantos dias Jonas ficou dentro do grande peixe"], [4, "quantos evangelhos existem no Novo Testamento"], [5, "quantos pães havia na multiplicação para cinco mil"], [6, "em quantos dias Deus criou o mundo, antes de descansar"], [7, "quantas voltas o povo deu em Jericó no último dia"], [8, "quantas pessoas se salvaram dentro da arca"], [9, "quantos leprosos curados não voltaram para agradecer"]],
  2: [[1, "quantos leprosos curados voltaram para agradecer"], [2, "quantas tábuas da lei Moisés recebeu no Sinai"], [3, "quantos filhos Noé levou na arca"], [3, "quantos amigos de Daniel foram jogados na fornalha"], [4, "quantos dias Lázaro ficou no túmulo"], [5, "quantas pedras Davi pegou no ribeiro"], [5, "quantos livros de Moisés abrem a Bíblia"], [6, "quantas talhas de água havia nas bodas de Caná"], [7, "quantas vezes Naamã mergulhou no Jordão"], [7, "quantas igrejas da Ásia receberam cartas no Apocalipse"], [9, "quantos aspectos do fruto do Espírito aparecem em Gálatas 5"]],
  3: [[1, "quantos capítulos tem o livro de Obadias"], [2, "quantos espias Josué mandou a Jericó"], [3, "quantas filhas Jó tinha"], [3, "quantos dias Paulo ficou cego em Damasco"], [4, "quantos homens carregaram o paralítico até Jesus"], [4, "quantas filhas profetisas tinha Filipe, o evangelista"], [5, "quantos maridos a mulher samaritana já tinha tido"], [5, "quantos reis amorreus se uniram contra Gibeão"], [6, "quantas cidades de refúgio havia em Israel"], [7, "quantos homens foram escolhidos em Atos 6 para servir às mesas"], [8, "com quantos anos Josias começou a reinar"], [8, "em que dia de vida os meninos hebreus eram circuncidados"], [9, "o número da hora em que Jesus clamou na cruz, segundo Mateus 27:46"]],
};
export const ORDENS = [
  ["História da Bíblia", l("Criação|Dilúvio|Chamado de Abraão|Saída do Egito|Reinado de Davi|Nascimento de Jesus"), 1],
  ["Vida de Jesus", l("Nascimento em Belém|Batismo no Jordão|Água em vinho em Caná|Multiplicação dos pães|Crucificação|Ressurreição"), 1],
  ["Vida de José", l("Ganha a túnica colorida|É vendido pelos irmãos|É preso no Egito|Interpreta o sonho do faraó|Vira governador|Reencontra os irmãos"), 1],
  ["Vida de Moisés", l("Cesto no rio|Sarça ardente|Pragas do Egito|Travessia do Mar Vermelho|Tábuas da lei no Sinai"), 1],
  ["Vida de Davi", l("Pastor de ovelhas|Ungido por Samuel|Vence Golias|Foge de Saul|Torna-se rei"), 1],
  ["Primeiros livros", l("Gênesis|Êxodo|Levítico|Números|Deuteronômio|Josué"), 2],
  ["Dias da criação", l("Luz|Firmamento|Terra seca e plantas|Sol, lua e estrelas|Peixes e aves|Animais da terra e ser humano"), 2],
  ["Semana da crucificação", l("Entrada em Jerusalém|Última ceia|Oração no Getsêmani|Negação de Pedro|Julgamento de Pilatos|Crucificação"), 2],
  ["Vida de Paulo", l("Persegue os cristãos|Vê a luz no caminho de Damasco|Faz a primeira viagem missionária|É preso em Jerusalém|Naufraga em Malta|Chega a Roma"), 2],
  ["Vida de Abraão", l("Sai de Ur|Separa-se de Ló|Nasce Ismael|Nasce Isaque|Sobe o monte Moriá"), 2],
  ["Juízes de Israel", l("Otniel|Eúde|Débora|Gideão|Jefté|Sansão"), 3],
  ["Pragas do Egito", l("Água em sangue|Rãs|Piolhos|Moscas|Peste nos animais|Úlceras"), 3],
  ["Reis, do mais antigo ao mais novo", l("Saul|Davi|Salomão|Roboão|Josafá|Ezequias"), 3],
  ["Profetas menores, na ordem da Bíblia", l("Oseias|Joel|Amós|Obadias|Jonas|Miqueias"), 3],
  ["Cartas de Paulo, na ordem da Bíblia", l("Romanos|1 Coríntios|Gálatas|Efésios|Filipenses|Colossenses"), 3],
  ["Antepassados de Davi", l("Judá|Perez|Boaz|Obede|Jessé|Davi"), 3],
];

export const MIMICA = {
  1: l("Davi e Golias|Noé construindo a arca|Tocar violão|Dormir na rede|Leão|Nadar|Pescar|Tocar harpa|Orar de joelhos|Montar a barraca|Banho gelado|Fugir de um mosquito|Tirar uma selfie|Escovar os dentes|Fila do refeitório|Jogar bola|Elefante|O galo cantando|Carregar mala pesada|Tocar trombeta|Remar um barco|Comer cuscuz|Acordar com o despertador|Ler a Bíblia|Chutar pênalti|Andar de cavalo"),
  2: l("Jonas e o grande peixe|Daniel na cova dos leões|Moisés abrindo o mar|A multiplicação dos pães|Pedro andando sobre as águas|Sansão derrubando as colunas|A torre de Babel|Zaqueu subindo na árvore|Jesus acalmando a tempestade|O bom samaritano|As muralhas de Jericó caindo|José ganhando a túnica colorida|O pastor achando a ovelha perdida|Abraão contando as estrelas|Os animais entrando na arca|A pesca maravilhosa|Lavar os pés dos discípulos|O filho pródigo voltando|Procurar o crachá perdido|Acordar atrasado para o culto|Cantar desafinado no louvor|Celular sem bateria|Dividir o quarto com quem ronca|Puxar o cabo de guerra"),
  3: l("Elias subindo ao céu|Naamã mergulhando sete vezes|Jacó lutando com o anjo|O machado flutuando|Paulo no naufrágio|Êutico caindo da janela|O paralítico descendo pelo telhado|Balaão e a jumenta que fala|Neemias reconstruindo o muro|Gideão e a lã molhada|A escada de Jacó|Pedro sendo solto da prisão|Raabe escondendo os espias|O semeador|As dez virgens|O bezerro de ouro|Paulo e Silas cantando na prisão|Salomão e as duas mães|A viúva e o azeite|O sol parado de Josué|Perdão|Esperança|Saudade|Paciência|Reconexão|Tentação"),
};
export const DESENHO = {
  1: l("Arca|Peixe|Leão|Coroa|Estrela|Escada|Pomba|Ovelha|Pão|Barco|Montanha|Árvore|Sol|Lua|Serpente|Camelo|Torre|Barraca|Violão|Bíblia|Coração|Arco-íris|Baleia|Uva|Chave|Porta|Sandália|Pedra|Nuvem|Coelho|Galo|Maçã|Casa|Piscina|Bola"),
  2: l("Harpa|Trombeta|Funda|Muralha|Jumento|Rede de pesca|Lâmpada|Cajado|Tenda|Poço|Anjo|Deserto|Gigante|Manjedoura|Pastor|Tempestade|Cova dos leões|Fornalha|Túnica|Cesto|Gafanhoto|Pirâmide|Mar Vermelho|Moedas de prata|Espada|Púlpito|Mochila|Refeitório|Beliche|Celular sem sinal|Semente|Colheita|Escudo|Navio|Batismo"),
  3: l("Torre de Babel|Sarça ardente|Escada de Jacó|Filho pródigo|Bom samaritano|Ovelha perdida|Pesca maravilhosa|Santa ceia|Jardim do Éden|Bezerro de ouro|Arca da aliança|Tábuas da lei|Cinco pães e dois peixes|Queda de Jericó|Terra prometida|Vale de ossos secos|Grão de mostarda|Casa sobre a rocha|Lava-pés|Carro de fogo|Oração|Perdão|Amizade|Esperança|Milagre|Conselho|Sabedoria|Coragem|Família|Silêncio|Promessa|Reconexão|Eternidade"),
};

/* Stop: só letras em que existe resposta para todas as colunas daquele nível */
const PB = "Personagem bíblico", LB = "Livro da Bíblia";
export const STOP = {
  1: { letras: [..."ACEGJMRSLD"], cats: [PB, LB, "Nome de pessoa", "Animal", "Fruta ou comida"], seg: 100 },
  2: { letras: [..."ACDEFGHIJLMNOPRST"], cats: [PB, LB, "Lugar bíblico", "Animal", "Fruta ou comida"], seg: 90 },
  3: { letras: [..."ADEHJLMNPRST"], cats: ["Mulher da Bíblia", "Homem da Bíblia", LB, "Lugar bíblico", "Coisa citada na Bíblia", "Palavra de um louvor"], seg: 90 },
};

/* Forca: [palavra, dica]; no difícil a dica é mais vaga e o boneco completa mais cedo */
const f = s => l(s).map(x => x.split("=").map(y => y.trim()));
export const FORCA = {
  1: { max: 8, lista: f("MOISÉS=Abriu o mar|DAVI=Venceu um gigante|BELÉM=Cidade onde Jesus nasceu|ZAQUEU=Subiu numa árvore|SANSÃO=Tinha muita força|PASTOR=Cuida das ovelhas|VIOLÃO=Instrumento do louvor|BARRACA=Coisa do retiro|LANTERNA=Ajuda no escuro do retiro|DANIEL=Passou a noite com leões|ESPERANÇA=Palavra da fé|ARCO-ÍRIS=Sinal depois do dilúvio|PESCADOR=Profissão de Pedro|GÊNESIS=Primeiro livro da Bíblia|TROMBETA=Instrumento da Bíblia|MOCHILA=Coisa do retiro|DILÚVIO=Choveu quarenta dias") },
  2: { max: 7, lista: f("JERUSALÉM=Cidade da Bíblia|APOCALIPSE=Livro da Bíblia|MAR VERMELHO=Lugar da Bíblia|PENTECOSTES=Festa da Bíblia|BABILÔNIA=Reino da Bíblia|ARCA DA ALIANÇA=Objeto da Bíblia|TORRE DE BABEL=História da Bíblia|FILHO PRÓDIGO=Parábola|BOM SAMARITANO=Parábola|LEVÍTICO=Livro da Bíblia|JOÃO BATISTA=Personagem bíblico|MARDOQUEU=Personagem bíblico|SARÇA ARDENTE=Apareceu a um pastor|NABUCODONOSOR=Rei da Bíblia|SANTUÁRIO=Lugar de adoração|DISCÍPULO=Quem aprende e segue|TERRA PROMETIDA=Destino de um povo|COLCHONETE=Coisa do retiro") },
  3: { max: 6, lista: f("MELQUISEDEQUE=Personagem|MEFIBOSETE=Personagem|HABACUQUE=Livro|ECLESIASTES=Livro|LONGANIMIDADE=Virtude|JUSTIFICAÇÃO=Palavra da fé|TESSALÔNICA=Cidade|ARIMATEIA=Cidade|GETSÊMANI=Lugar|BARTIMEU=Personagem|PROPICIATÓRIO=Santuário|AREÓPAGO=Lugar|BEZALEL=Personagem|FILEMOM=Livro|MISERICÓRDIA=Palavra da fé|RECONCILIAÇÃO=Palavra da fé|SINÉDRIO=Conselho|TIATIRA=Cidade|VALE DE OSSOS SECOS=Visão|NINRODE=Personagem|SUNAMITA=Personagem") },
};
