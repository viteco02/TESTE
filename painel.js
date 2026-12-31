/* AgaBank · Painel do gerente: todas as funções numa tela só, com busca, atalhos escolhidos e pendências no Início */
(() => {
const { G, souGerente, souSub, irPara, nome1 } = window.__gHelpers;
const ic = n => window.icone ? icone(n) : "", norm = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const tok = () => ({ p_token: sessao.token });
const ferr = k => () => abrirRetiro(k), modal = f => () => { const x = window[f]; x ? x() : toast("Não consegui abrir agora."); };
const pagar = m => () => { irPara("enviar"); const b = $(`#g-modo [data-modo="${m}"]`); if (b) b.click(); };

/* [chave, ícone, nome, para que serve, outras palavras que a pessoa pode digitar, o que faz, subgerente também?] */
const GRUPOS = [
  ["vivo", "Telão e avisos", [
    ["telao", "television", "Telão", "Escolher o que aparece no data show", "projetor tv datashow projetar ranking tela", () => irPara("telao"), 1],
    ["oracao", "hands-praying", "Momento de oração", "Sirene em todos os celulares", "emergencia chamado alerta sirene", modal("chamadoOracao"), 1],
    ["chamar", "siren", "Chamar para a programação", "Sirene com o seu recado", "emergencia alerta culto reunir sirene", modal("gChamarProgramacao"), 1],
    ["aviso", "megaphone", "Escrever um aviso", "Notificação para todos ou uma equipe", "mensagem notificacao recado comunicado", modal("gAviso"), 1],
    ["chuva", "umbrella", "Chuva de Agapix", "Quem estiver no app ganha", "dinheiro distribuir premio", () => { irPara("aovivo"); setTimeout(() => { const c = $("#gv-chuva"); if (c) scrollTo({ top: c.getBoundingClientRect().top + scrollY - 130, behavior: "smooth" }); }, 200); }],
    ["bloq", "lock", "Bloquear o app", "Trava os celulares por um tempo", "travar parar liberar desbloquear", () => G.painel && G.painel.bloqueio && G.painel.bloqueio.ativo ? irPara("aovivo") : gAbrirBloqueio()]]],
  ["prog", "Programação", [
    ["programacao", "calendar-dots", "Cronograma e check-in", "Horários, QR e presenças", "agenda atividade horario presenca chamada qr code", ferr("programacao"), 1],
    ["cardapio", "fork-knife", "Cardápio", "Refeições de cada dia", "comida almoco cafe jantar", ferr("cardapio")],
    ["meditacoes", "book-open-text", "Meditações", "Texto de cada dia", "devocional versiculo biblia", ferr("meditacoes")],
    ["videos", "video-camera", "Vídeos para meditar", "Pastores e convidados", "pregacao youtube", ferr("videos")]]],
  ["din", "Dinheiro", [
    ["dar", "hand-coins", "Dar Agapix", "Prêmio, presença, gincana", "pagar enviar premio pagamento dinheiro", pagar("enviar"), 1],
    ["tirar", "minus-circle", "Tirar Agapix", "Leilão, multa, correção", "retirar cobrar descontar multa", pagar("retirar")],
    ["qr", "camera", "Escanear o QR", "Pagar lendo o cartão ou crachá", "ler codigo camera pagar", () => { irPara("enviar"); setTimeout(() => gEscanearPagar(), 200); }, 1],
    ["historico", "receipt", "Histórico", "Tudo o que entrou e saiu", "extrato movimentacao estorno desfazer transferencia", () => irPara("extrato")],
    ["resumo", "file-text", "Resumo do dia em PDF", "Para o grupo da liderança", "relatorio imprimir compartilhar", modal("gResumoDoDia"), 1],
    ["leilao", "gavel", "Leilão", "Itens com foto e lance", "arrematar lance catalogo", ferr("leilao")],
    ["metas", "target", "Metas das equipes", "Valor para bater e prêmio", "alvo objetivo", modal("abrirMetas")],
    ["regras", "clipboard-text", "Regras e limites", "Limite por dia e do subgerente", "configuracao maximo transferencia teto", modal("abrirRegras")]]],
  ["pes", "Pessoas e contas", [
    ["pessoas", "users-three", "Ver todas as pessoas", "Saldo, PIN, congelar, encerrar", "cliente acampante senha pin conta congelar saldo editar equipe", () => irPara("clientes")],
    ["novo", "user", "Cadastrar uma pessoa", "Conta nova com usuário e PIN", "criar conta adicionar nova", () => { irPara("clientes"); setTimeout(() => $("#g-novo").click(), 120); }],
    ["lote", "notebook", "Cadastrar várias", "Cole a lista de nomes", "lote criar contas lista planilha importar", modal("abrirCadastroLote")],
    ["quit", "check-circle", "Contas dos quitados", "Quem já pagou no financeiro", "financeiro confirmados inscricao criar contas pagos", modal("contasQuitados")],
    ["cartoes", "identification-card", "Crachás e cartões", "QR, usuário e PIN para imprimir", "imprimir cracha folha qr code", () => cartoesImprimir()],
    ["sub", "handshake", "Criar subgerente", "Um ajudante com limite", "auxiliar ajudante acesso", modal("criarSubgerente")],
    ["radiolog", "microphone", "Equipe da rádio", "Login de quem cuida da rádio", "locutor radialista acesso", modal("equipeRadio")]]],
  ["gin", "Gincana e jogos", [
    ["gincana", "trophy", "Gincana e pontos", "Provas e pontos das equipes", "prova placar lancar pontuacao", ferr("gincana")],
    ["placar", "chart-bar", "Placar no telão", "Com QR para ver cada prova", "ranking equipes projetar", ferr("placar")],
    ["sorteio", "dice-five", "Sorteio", "Sortear um nome da galera", "sortear roleta", ferr("sorteio")],
    ["desafios", "medal", "Desafios", "Criar e analisar respostas", "missao tarefa aprovar foto", ferr("desafios")],
    ["quiz", "question", "Quiz bíblico", "Rodadas relâmpago", "pergunta", ferr("quiz")],
    ["games", "game-controller", "Games", "Ligar jogos, prêmios e perguntas", "x1 desconectados tabuleiro stop mimica jogo premio teto", ferr("games")],
    ["forca", "puzzle-piece", "Forca", "Liberar, prêmio e limite", "jogo palavra letra", ferr("forca")],
    ["memoria", "cards", "Jogo da memória", "Liberar, prêmio e limite", "jogo pares cartas tema ja logo", ferr("memoria")]]],
  ["com", "Rádio, oração e fotos", [
    ["radio", "radio", "Rádio", "Recados, músicas e roteiro", "musica recado estudio locutor fala", ferr("radio")],
    ["mural", "hands-praying", "Mural de oração", "Editar e excluir pedidos", "pedido oracao", ferr("oracao")],
    ["amigos", "heart", "Amigo de oração", "Revelar e lembrar quem falta", "sorteio dupla secreto", ferr("amigos")],
    ["concurso", "image", "Reconeclicado", "Concurso da foto criativa", "foto votacao concurso", ferr("concurso")],
    ["memorias", "film-strip", "Memórias do retiro", "Fotos e vídeos enviados", "galeria google drive album", ferr("memorias")]]],
  ["voz", "Pedidos e sugestões", [
    ["chamados", "ticket", "Chamados", "Pedidos de Agapix e reclamações", "suporte ajuda reclamacao problema", () => irPara("chamados"), 1],
    ["sugestoes", "lightbulb", "Caixa de sugestões", "Ideias dos acampantes", "ideia opiniao", ferr("sugestoes")],
    ["avaliacao", "chat-circle-dots", "Que bom, que pena, que tal", "Avaliação do retiro", "avaliar opiniao pesquisa resposta 200", ferr("avaliacao")]]],
  ["lib", "Mostrar ou esconder da galera", [
    ["placarlib", "eyes", "Placar das equipes", "Pontos da gincana", "liberar esconder ligar desligar", null, 0, "placar", "placar_liberado"],
    ["ranking", "crown", "Ranking dos mais ricos", "Os maiores saldos", "liberar esconder ligar desligar", null, 0, "ranking", "ranking_publico"],
    ["retro", "sparkle", "Retrospectiva", "O resumo de cada um no fim", "liberar esconder ligar desligar final", null, 0, "retrospectiva", "retrospectiva_liberada"]]],
  ["eu", "Meu acesso e o app", [
    ["conta", "fingerprint", "Minha conta", "PIN, digital e sair", "senha biometria rosto logout", () => irPara("conta"), 1],
    ["aparencia", "palette", "Aparência", "Tema, som e letras", "cor noite escuro preferencia", modal("abrirPreferencias"), 1],
    ["backup", "download-simple", "Baixar planilhas", "Contas, movimentações, presenças", "backup exportar excel csv copia seguranca", modal("baixarBackup")],
    ["atualiza", "arrows-clockwise", "Procurar atualização", "Ver se há versão nova", "versao atualizar", modal("procurarAtualizacoes"), 1],
    ["participar", "smiley-wink", "Participar também", "Games, rádio, scrapbook…", "pra mim jogar foto moldura", () => irPara("eu")]]]
];
/* cada assunto tem uma cor, usada no Menu, nos atalhos e na tela do assunto */
const TEMA = { vivo: ["#E5484D", "broadcast", "Telão, avisos, chamar todo mundo, chuva, bloquear"], prog: ["#2F7DE1", "calendar-dots", "Cronograma, check-in, cardápio, meditações"], din: ["#1F9D55", "hand-coins", "Dar e tirar Agapix, histórico, leilão, regras"], pes: ["#8B5CF6", "users-three", "Saldos, PIN, cadastrar, crachás, subgerente"], gin: ["#EA6C12", "trophy", "Provas, placar, sorteio, desafios, quiz, games"], com: ["#D6409F", "radio", "Rádio, orações, fotos e memórias"], voz: ["#0E9AA7", "chat-circle-dots", "Chamados, sugestões e avaliação"], lib: ["#5B6CE0", "eyes", "Placar, ranking e retrospectiva"], eu: ["#6B7488", "user", "Meu PIN, aparência, planilhas, atualização"] };
const corDe = g => `style="--c:${TEMA[g][0]}"`, larga = matchMedia("(min-width:1000px) and (min-height:520px)");
const TODAS = GRUPOS.flatMap(([g, gt, l]) => l.map(([k, i, t, s, q, f, sub, item, cfg]) => ({ k, i, t, s, q: norm([t, s, q, gt].join(" ")), nt: norm(t), f, sub, item, cfg, g, gt }))), POR = Object.fromEntries(TODAS.map(f => [f.k, f]));
const visiveis = () => TODAS.filter(f => !souSub() || f.sub);

/* ---------------- abrir uma função e voltar para o mesmo ponto da lista ---------------- */
let pend = null, rolagem = 0, cfg = null, conta = {}, busca = "", escolhendo = false, veio = "mais", cat = null;
const abaAtiva = () => { const b = $("#abas-g button.ativa"); return b ? b.dataset.aba : ""; };
function abrir(k){ const f = POR[k]; if (!f) return; if (f.item) return alternar(f); const a = abaAtiva(); if (a === "mais") rolagem = scrollY; if (a === "mais" || a === "inicio") veio = a; f.f(); }
const voltar = () => { const p = veio === "inicio" ? 0 : rolagem, c = cat; irPara(veio); if (veio === "mais" && c) { cat = c; pintar(); } requestAnimationFrame(() => scrollTo(0, p)); };
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-fn]"); if (!b || !souGerente()) return; if (escolhendo && b.closest("#aba-mais")) return favoritar(b.dataset.fn); abrir(b.dataset.fn); });

const _ab = window.abrirRetiro;
window.abrirRetiro = function(sub){
  if (!souGerente()) return _ab(sub);
  if (!sub && pend) { sub = pend; pend = null; }
  if (!sub) { if (souSub()) sub = "programacao"; else return irPara("mais"); }
  if ($("#aba-retiro").classList.contains("hidden")) { pend = sub; return irPara("retiro"); }
  const r = _ab(sub), v = $("#r-voltar"), f = POR[sub === "oracao" ? "mural" : sub];
  if (v) { v.onclick = voltar; const s = v.parentNode.querySelector("small"), n = v.parentNode.querySelector("div b"); if (f) { if (s) s.textContent = f.gt; if (n) n.textContent = f.t; } }
  return r;
};
/* barra de voltar nas telas que não têm uma própria */
const TITULO = { aovivo: "Ao vivo", telao: "Telão", chamados: "Chamados", conta: "Minha conta", eu: "Participar também" };
const barra = document.createElement("div"); barra.id = "fn-barra"; barra.className = "hidden"; $("#aba-inicio").before(barra);
$$("#abas-g button").forEach(b => b.addEventListener("click", () => { const a = b.dataset.aba, t = TITULO[a]; barra.classList.toggle("hidden", !t); if (t) { barra.innerHTML = `<button type="button">‹ <span>${veio === "inicio" ? "Início" : cat ? GRUPOS.find(g => g[0] === cat)[1] : "Menu"}</span></button>`; barra.firstChild.onclick = voltar; } if (a === "mais" || a === "inicio") veio = a; }));

/* ---------------- ligar e desligar o que a galera vê ---------------- */
function alternar(f){
  if (!cfg) return carregar();
  const lig = !!cfg[f.cfg];
  abrirModal(`<h3>${lig ? "Esconder" : "Mostrar"}: ${f.t}?</h3><p>${lig ? "A galera deixa de ver na hora. Você pode mostrar de novo quando quiser." : "Todos os acampantes passam a ver na hora e recebem um aviso."}</p><div id="t-erro" class="erro hidden"></div>
    <button class="btn ${lig ? "" : "amarelo"}" id="fn-ok">Sim, ${lig ? "esconder" : "mostrar"}</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
  $("#fn-ok").onclick = async () => { try { const r = await rpc("ger_liberar", { ...tok(), p_item: f.item, p_valor: !lig }); cfg = r && f.cfg in r ? r : { ...cfg, [f.cfg]: !lig }; fecharModal(); toast(lig ? "Escondido da galera" : "A galera já está vendo"); pintar(); } catch (e) { mostrarErro(e.message); } };
}

/* ---------------- atalhos do Início ---------------- */
const CH = () => "agabank_atalhos_" + (sessao && sessao.nome || ""), PADRAO = ["qr", "telao", "aviso", "chamar", "chuva", "programacao", "gincana", "radio"], MAXF = 8;
const favs = () => { let l; try { l = JSON.parse(localStorage.getItem(CH())); } catch (e) {} return (Array.isArray(l) ? l : PADRAO).filter(k => POR[k] && !POR[k].item && (!souSub() || POR[k].sub)); };
function favoritar(k){ if (POR[k].item) return toast("Os botões de mostrar e esconder ficam só aqui."); let l = favs(); if (l.includes(k)) l = l.filter(x => x !== k); else { if (l.length >= MAXF) return toast(`Cabem ${MAXF} atalhos. Tire um para pôr este.`); l.push(k); } try { localStorage.setItem(CH(), JSON.stringify(l)); } catch (e) {} pintar(); }
window.gAtalhosInicio = () => `<button class="fn-procura" type="button" id="fn-ir">${ic("magnifying-glass")}<span>Procurar uma função${souSub() ? "" : " ou pessoa"}</span></button>
  <div id="fn-pend">${pendencias()}</div>
  <div class="gi-sec"><h3>Meus atalhos</h3><button class="fn-ed" id="fn-ed" type="button">Escolher</button></div>
  <div class="fn-atalhos">${favs().map(k => `<button type="button" data-fn="${k}" ${corDe(POR[k].g)}><i>${ic(POR[k].i)}</i>${POR[k].t}</button>`).join("") || `<p>Toque em Escolher e marque as funções que você mais usa.</p>`}</div>`;
window.gLigarInicio = () => { const a = $("#fn-ir"), b = $("#fn-ed"); if (a) a.onclick = () => { irPara("mais"); const q = $("#fn-q"); if (q) q.focus(); }; if (b) b.onclick = () => { irPara("mais"); escolhendo = true; pintar(); scrollTo(0, 0); }; carregar(); };

/* ---------------- o que está esperando o gerente ---------------- */
const plural = (n, a, b) => n === 1 ? `1 ${a}` : `${n} ${b}`;
function pendencias(){
  const l = [["chamados", conta.chamados, "chamado esperando resposta", "chamados esperando resposta"], ["desafios", conta.desafios, "desafio para analisar", "desafios para analisar"], ["sugestoes", conta.sugestoes, "sugestão nova", "sugestões novas"], ["quit", conta.quit, "pessoa quitou e está sem conta", "pessoas quitaram e estão sem conta"]].filter(x => x[1] && (!souSub() || POR[x[0]].sub));
  return l.length ? `<div class="gi-sec"><h3>Esperando você</h3></div><div class="fn-pend">${l.map(([k, n, a, b]) => `<button type="button" data-fn="${k}"><i>${ic(POR[k].i)}</i><span>${plural(n, a, b)}</span>${ic("caret-left")}</button>`).join("")}</div>` : "";
}
let ultima = 0;
async function carregar(forca){
  if (!souGerente() || (!forca && Date.now() - ultima < 8000)) return; ultima = Date.now(); const p = (f, a) => rpc(f, { ...tok(), ...a }).catch(() => null), sub = souSub();
  const [c, ch, d, s, q] = await Promise.all([sub ? null : p("ger_config"), p("ger_chamados", { p_filtro: "abertos" }), sub ? null : p("ger_desafios"), sub ? null : p("ger_sugestoes"), sub ? null : p("ger_financeiro")]);
  if (!sessao) return; if (c) cfg = c.config;
  conta = { chamados: ch && ch.contagem ? ch.contagem.abertos : 0, desafios: d && d.pendentes ? d.pendentes.length : 0, sugestoes: Array.isArray(s) ? s.filter(x => x.status === "nova").length : 0, quit: q && q.pessoas ? q.pessoas.filter(x => !x.conta_id).length : 0 };
  const e = $("#fn-pend"); if (e) e.innerHTML = pendencias(); if (abaAtiva() === "mais" && !busca) pintar();
}

/* ---------------- tela Funções ---------------- */
const cartao = f => { const n = conta[f.k], fav = favs().includes(f.k);
  if (f.item && !escolhendo) { const lig = cfg && cfg[f.cfg]; return `<button type="button" class="fn-c larga" data-fn="${f.k}" ${corDe(f.g)} role="switch" aria-checked="${!!lig}"><i>${ic(f.i)}</i><span><b>${f.t}</b><small>${cfg ? (lig ? "A galera está vendo" : "Escondido da galera") : f.s}</small></span><u class="${lig ? "on" : ""}"></u></button>`; }
  return `<button type="button" class="fn-c ${cat && !escolhendo && !larga.matches && !busca.trim() ? "larga" : ""} ${escolhendo && fav ? "fav" : ""}" data-fn="${f.k}" ${corDe(f.g)}><i>${ic(f.i)}</i><span><b>${f.t}</b><small>${f.s}</small></span>${escolhendo ? `<em class="est">${fav ? ic("star-f") : ic("star")}</em>` : n ? `<em>${n}</em>` : ""}</button>`; };
function achar(q){ const ps = norm(q).split(/\s+/).filter(Boolean); return visiveis().filter(f => ps.every(p => f.q.split(/[^a-z0-9]+/).some(w => w.startsWith(p)))).sort((a, b) => (b.nt.startsWith(ps[0]) - a.nt.startsWith(ps[0])) || (b.nt.includes(ps[0]) - a.nt.includes(ps[0]))); }
function pintar(){
  const el = $("#fn-lista"); if (!el || abaAtiva() !== "mais") return; const q = busca.trim(), vis = visiveis().filter(f => !escolhendo || !f.item);
  const porAssunto = !q && !escolhendo && !larga.matches, topoM = $("#aba-mais .fn-topo"); topoM.classList.toggle("em-cat", porAssunto && !!cat); $("#fn-chips").classList.toggle("hidden", !!q || porAssunto); $("#fn-esc").classList.toggle("hidden", !escolhendo); if (escolhendo) $("#fn-n").textContent = `${favs().length} de ${MAXF} atalhos no Início`;
  if (q) { const l = achar(q), gente = souSub() || escolhendo ? [] : contas.filter(c => c.papel === "cliente" && bate(c, q)).slice(0, 5);
    el.innerHTML = (l.length ? `<div class="fn-g">${l.map(cartao).join("")}</div>` : "") + (gente.length ? `<h2>Pessoas</h2><div class="fn-g">${gente.map(c => `<button type="button" class="fn-c larga" data-gente="${c.id}"><i class="ini">${esc(iniciais(c.nome))}</i><span><b>${esc(c.nome)}</b><small>${esc(c.grupo || "Sem equipe")} · α$ ${fmt(c.saldo)}</small></span></button>`).join("")}</div>` : "") || `<div class="fn-nada"><b>Nada com “${esc(q)}”</b><p>Tente outra palavra, como “aviso”, “ponto”, “imprimir” ou o nome da pessoa.</p></div>`;
    el.querySelectorAll("[data-gente]").forEach(b => b.onclick = () => gFichaPessoa(contas.find(c => String(c.id) === b.dataset.gente))); return; }
  if (porAssunto) { const lista = g => vis.filter(f => f.g === g);
    if (cat) { const g = GRUPOS.find(x => x[0] === cat); el.innerHTML = `<div class="fn-cab" ${corDe(cat)}><button type="button" id="fn-volta">‹ Menu</button><h2>${ic(TEMA[cat][1])}${g[1]}</h2></div>${cat === "lib" ? "<p class='fn-exp'>Ligado aparece para todos os acampantes. Toque para mudar.</p>" : ""}<div class="fn-g">${lista(cat).map(cartao).join("")}</div>`;
      $("#fn-volta").onclick = () => { cat = null; pintar(); scrollTo(0, 0); }; return; }
    el.innerHTML = `<div class="fn-cats">${GRUPOS.map(([g, t]) => { const l = lista(g); if (!l.length) return ""; const n = l.reduce((s, f) => s + (conta[f.k] || 0), 0); return `<button type="button" data-cat="${g}" ${corDe(g)}><i>${ic(TEMA[g][1])}</i><span><b>${t}</b><small>${souSub() ? l.slice(0, 4).map(f => f.t).join(", ") : TEMA[g][2]}</small></span>${n ? `<em>${n}</em>` : ""}<s>›</s></button>`; }).join("")}</div>`;
    el.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { cat = b.dataset.cat; pintar(); scrollTo(0, 0); }); return; }
  el.innerHTML = GRUPOS.map(([g, t]) => { const l = vis.filter(f => f.g === g); return l.length ? `<section id="fn-s-${g}" ${corDe(g)}><h2>${t}</h2>${g === "lib" ? "<p>Toque para ligar ou desligar.</p>" : ""}<div class="fn-g">${l.map(cartao).join("")}</div></section>` : ""; }).join("");
}
window.gFuncoes = function(){
  busca = ""; escolhendo = false; cat = null; const vis = visiveis();
  $("#aba-mais").innerHTML = `<div class="fn-topo"><h1>Menu</h1><label class="fn-busca">${ic("magnifying-glass")}<input id="fn-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="O que você quer fazer?" aria-label="Procurar função ou pessoa"><button type="button" id="fn-x" class="hidden" aria-label="Limpar busca">${ic("x")}</button></label>
    <div class="fn-esc hidden" id="fn-esc"><span id="fn-n"></span><button type="button" id="fn-pronto">Pronto</button></div>
    <nav class="fn-chips" id="fn-chips" aria-label="Assuntos">${GRUPOS.filter(([g]) => vis.some(f => f.g === g)).map(([g, t]) => `<button type="button" data-ir="${g}">${{ vivo: "Telão e avisos", pes: "Pessoas", gin: "Gincana", com: "Rádio", voz: "Recebidos", lib: "Mostrar", eu: "Meu acesso" }[g] || t}</button>`).join("")}</nav></div><div id="fn-lista"></div>`;
  const q = $("#fn-q"), x = $("#fn-x"); q.oninput = () => { busca = q.value; x.classList.toggle("hidden", !busca); pintar(); }; x.onclick = () => { q.value = busca = ""; x.classList.add("hidden"); pintar(); q.focus(); };
  $("#fn-pronto").onclick = () => { escolhendo = false; toast("Atalhos salvos"); irPara("inicio"); };
  const chips = $$("#fn-chips button"), topo = $("#aba-mais .fn-topo"); let trava = 0;
  chips.forEach(b => b.onclick = () => { trava = Date.now() + 700; marcar(b); const s = $("#fn-s-" + b.dataset.ir); scrollTo({ top: s.getBoundingClientRect().top + scrollY - topo.getBoundingClientRect().bottom - 2, behavior: "smooth" }); });
  const marcar = b => { if (b.classList.contains("on")) return; chips.forEach(c => c.classList.toggle("on", c === b)); b.parentNode.scrollTo({ left: b.offsetLeft - 60, behavior: "smooth" }); };
  G.fnRolar = () => { if (Date.now() < trava || busca || larga.matches || !escolhendo) return; const lim = topo.getBoundingClientRect().bottom + 40; let at = chips[0]; for (const c of chips) { const s = $("#fn-s-" + c.dataset.ir); if (s && s.getBoundingClientRect().top <= lim) at = c; } if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) at = chips[chips.length - 1]; if (at) marcar(at); }; larga.onchange = () => pintar();
  pintar(); G.fnRolar(); carregar(true);
};
addEventListener("scroll", () => { if (G.fnRolar && souGerente() && abaAtiva() === "mais") G.fnRolar(); }, { passive: true });

const cs = document.createElement("style"); cs.textContent = `
#fn-barra{max-width:var(--larg,520px);margin:0 auto;padding:12px 16px 0;box-sizing:border-box}#fn-barra button{border:1px solid #454C5C;background:#21252F;color:#F6F7F9;font:inherit;font-weight:800;font-size:15px;border-radius:14px;height:44px;padding:0 16px 0 12px;cursor:pointer}#fn-barra+.wrap{padding-top:10px}
#abas-g button.mais-on,#abas-g button.mais-on .mb-t{color:#12141A!important}
.fn-topo{position:sticky;top:var(--fn-top,70px);z-index:5;margin:0 -16px;padding:12px 16px 8px;background:#12141A}.fn-topo h1{margin:0 0 10px;font:400 30px/1 var(--fonte-apoio)}
.fn-busca{display:flex;align-items:center;gap:10px;margin:0;height:52px;border-radius:16px;background:#F6F7F9;color:#363C4A;padding:0 6px 0 14px;font-size:20px}.fn-busca input,html.gtema .fn-busca input{flex:1;min-width:0;height:100%;border:0!important;background:none!important;color:#12141A!important;font-size:17px;padding:0;margin:0;outline:0;box-shadow:none!important;-webkit-appearance:none}.fn-busca input::placeholder{color:#596175}.fn-busca input::-webkit-search-cancel-button{display:none}.fn-busca:focus-within{box-shadow:0 0 0 3px #F5C23F}.fn-busca button{width:42px;height:42px;border:0;background:none;color:#363C4A;font-size:18px;display:grid;place-items:center;cursor:pointer}.fn-busca .hidden{display:none}
.fn-chips{display:flex;gap:7px;overflow-x:auto;margin:10px -16px 0;padding:0 16px 4px;scrollbar-width:none;position:relative}.fn-chips::-webkit-scrollbar{display:none}.fn-chips.hidden,.fn-esc.hidden{display:none}.fn-chips button{flex:none;height:40px;padding:0 15px;border-radius:20px;border:1px solid #454C5C;background:#21252F;color:#DFE3EA;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.fn-chips button.on{background:#F5C23F;border-color:#F5C23F;color:#12141A}
.fn-esc{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding:8px 8px 8px 14px;border-radius:14px;background:#F5C23F;color:#2F1D14;font-weight:800;font-size:14.5px}.fn-esc button{border:0;border-radius:10px;background:#2F1D14;color:#fff;font:inherit;padding:10px 16px;cursor:pointer}
#fn-lista h2{margin:22px 2px 9px;font:400 21px/1.1 var(--fonte-apoio);color:#F6F7F9;text-transform:none;letter-spacing:.2px}#fn-lista section:first-child h2{margin-top:10px}#fn-lista section>p{margin:-4px 2px 9px;font-size:13.5px;color:#BCC3D0}
.fn-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fn-c{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:0;min-height:112px;padding:12px;border-radius:18px;border:1px solid #3B4150;background:#21252F;color:#F6F7F9;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .1s,background .15s}.fn-c:active{transform:scale(.975);background:#363C4A}
.fn-c i{font-style:normal;flex:none;width:44px;height:44px;border-radius:13px;background:var(--c,#363C4A);color:#fff;display:grid;place-items:center;font-size:20px}.fn-c i.ini{font-size:13px;font-weight:900;border-radius:50%}.fn-c span{min-width:0}.fn-c b{display:block;font-size:15.5px;line-height:1.2;font-weight:800;text-wrap:balance}.fn-c small{display:block;margin-top:3px;font-size:12.5px;line-height:1.3;color:#BCC3D0}
.fn-c em{position:absolute;right:12px;top:12px;min-width:26px;height:26px;box-sizing:border-box;padding:0 7px;border-radius:13px;background:#F5C23F;color:#2F1D14;font-style:normal;font-weight:900;font-size:14px;display:grid;place-items:center}.fn-c em.est{background:none;color:#A0A8B8;font-size:23px;padding:0}.fn-c.fav{border-color:#F5C23F;background:#1B2B45}.fn-c.fav em.est{color:#F5C23F}
.fn-c.larga{grid-column:1/-1;flex-direction:row;align-items:center;gap:12px;min-height:64px}.fn-c.larga span{flex:1}.fn-c u{flex:none;width:52px;height:30px;border-radius:15px;background:#596175;position:relative;transition:background .2s}.fn-c u:after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s}.fn-c u.on{background:#3FBF6A}.fn-c u.on:after{transform:translateX(22px)}
.fn-nada{text-align:center;padding:44px 20px;color:#BCC3D0}.fn-nada b{color:#F6F7F9;font-size:18px}.fn-nada p{font-size:14.5px;line-height:1.45}
.fn-procura{display:flex;align-items:center;gap:11px;width:100%;height:50px;padding:0 15px;border-radius:16px;border:1px solid #565E70;background:#21252F;color:#CDD2DC;font:inherit;font-size:16px;text-align:left;cursor:pointer}.fn-procura svg{font-size:20px;color:#F5C23F}
.fn-ed{border:0;background:none;color:#F5C23F;font:inherit;font-weight:800;font-size:14.5px;padding:10px 2px 10px 14px;margin:-8px 0;cursor:pointer}
.fn-atalhos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}.fn-atalhos p{grid-column:1/-1;font-size:14px;color:#BCC3D0;margin:4px 2px}.fn-atalhos button{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0;padding:11px 3px 9px;border-radius:18px;border:1px solid #3B4150;background:#21252F;color:#F6F7F9;font:inherit;font-size:12.5px;line-height:1.15;font-weight:700;text-align:center;cursor:pointer;text-wrap:balance;overflow-wrap:break-word}.fn-atalhos i{width:46px;height:46px;border-radius:14px;background:var(--c,#363C4A);color:#fff;display:grid;place-items:center;font-size:22px;font-style:normal}.fn-atalhos button:active{transform:scale(.96)}
.fn-pend{border-radius:18px;overflow:hidden;border:1px solid #5E4B1D;background:#241F17}.fn-pend button{display:flex;align-items:center;gap:11px;width:100%;min-height:54px;padding:7px 14px 7px 10px;border:0;border-top:1px solid #45381A;background:none;color:#FFF1D2;font:inherit;font-size:15.5px;font-weight:700;text-align:left;cursor:pointer}.fn-pend button:first-child{border-top:0}.fn-pend i{font-style:normal;width:36px;height:36px;border-radius:11px;background:#F5C23F;color:#2F1D14;display:grid;place-items:center;font-size:19px;flex:none}.fn-pend span{flex:1}.fn-pend button>svg{transform:rotate(180deg);opacity:.7;font-size:15px}
.fn-c i svg .b,.fn-atalhos i svg .b,.fn-cats i svg .b,.fn-cab svg .b{fill:#fff!important;opacity:.38!important}
.fn-cats{display:grid;gap:9px;margin-top:4px}.fn-cats button{position:relative;display:flex;align-items:center;gap:14px;min-height:78px;padding:10px 14px 10px 12px;border:1px solid #454C5C;border-left:6px solid var(--c);border-radius:18px;background:#21252F;color:#fff;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}.fn-cats button:active{background:#363C4A}.fn-cats i{flex:none;width:52px;height:52px;border-radius:15px;background:var(--c);color:#fff;display:grid;place-items:center;font-size:27px;font-style:normal}.fn-cats span{flex:1;min-width:0}.fn-cats b{display:block;font-size:18px;line-height:1.15;font-weight:800}.fn-cats small{display:block;margin-top:4px;font-size:13.5px;line-height:1.3;color:#CDD2DC}.fn-cats em{min-width:28px;height:28px;box-sizing:border-box;padding:0 8px;border-radius:14px;background:#F5C23F;color:#12141A;font-style:normal;font-weight:900;font-size:15px;display:grid;place-items:center}.fn-cats s{text-decoration:none;font-size:26px;line-height:1;color:#AEB6C5}
.fn-topo.em-cat{position:static}.fn-topo.em-cat h1{display:none}.fn-cab{display:block;margin:4px 0 12px;padding:12px 14px 16px;border-radius:20px;background:var(--c);color:#fff}.fn-cab button{border:0;border-radius:20px;background:rgba(0,0,0,.28);color:#fff;font:inherit;font-weight:800;font-size:15px;height:42px;padding:0 17px 0 13px;cursor:pointer}#fn-lista .fn-cab h2{display:flex;align-items:center;gap:10px;margin:14px 2px 0;font-size:27px;color:#fff}.fn-cab h2 svg{font-size:28px}.fn-exp{margin:0 2px 10px;font-size:14.5px;color:#DFE3EA}
#fn-lista section>h2{padding-left:11px;border-left:5px solid var(--c)}
#aba-inicio .gi-atalhos{display:none}#fn-pend+.gi-sec{margin-top:16px}
@media (min-width:620px){.fn-cats{grid-template-columns:1fr 1fr}.fn-g{grid-template-columns:repeat(3,1fr)}.fn-atalhos{grid-template-columns:repeat(8,1fr)}}
@media (max-width:350px){.fn-c b{font-size:14.5px}.fn-atalhos button{font-size:11.5px}}

/* busca sempre aberta e no alto; enquanto procura, só aparece o resultado */
#tela-gerente input.tz-busca{width:100%!important;height:52px;border-radius:16px;cursor:text;font-size:16.5px;border:2px solid #6B7488}#tela-gerente input.tz-busca::placeholder{color:#BCC3D0!important}
#aba-clientes:not(.hidden){display:flex;flex-direction:column}#aba-clientes>*{order:8}#aba-clientes>.pg-tit{order:0}#aba-clientes>#g-busca2{order:1;margin:2px 0 12px!important}#aba-clientes>#g-novo{order:2}#aba-clientes>#gp-bts{order:3}#aba-clientes>#gp-quit{order:4}#aba-clientes>.resumo{order:5}#aba-clientes>h2{order:6}#aba-clientes>#gp-filtros{order:7}
#aba-clientes.buscando>:not(#g-busca2):not(#g-clientes){display:none}
.fn-c.larga em{position:static}.gc-f{row-gap:8px}.gc-f .chip{padding-left:12px;padding-right:12px}.gc-sep{flex-basis:100%;height:0!important;width:0!important;margin:0!important}
`; document.head.append(cs);
document.addEventListener("input", e => { if (e.target.id === "g-busca2") $("#aba-clientes").classList.toggle("buscando", !!e.target.value.trim()); });
const medir = () => { const t = $("#tela-gerente .topo"); if (t && t.offsetHeight) document.documentElement.style.setProperty("--fn-top", (getComputedStyle(t).position === "sticky" || getComputedStyle(t).position === "fixed" ? t.offsetHeight : 0) + "px"); };
addEventListener("resize", medir); $$("#abas-g button").forEach(b => b.addEventListener("click", medir));
window.__painelFn = { GRUPOS, TODAS, abrir };
})();
