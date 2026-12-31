/* AgaBank · Contas dos quitados: cria a conta de quem está "Quitado" no painel FINANCEIRO RETIRO.
   Do financeiro chegam só o código da pessoa, o nome e a hora do envio: nada de CPF nem de valores. */
(() => {
const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const MIN = new Set(["da", "de", "do", "das", "dos", "e"]);
const bonito = s => String(s || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR").split(" ").map((p, i) => i && MIN.has(p) ? p : p.charAt(0).toLocaleUpperCase("pt-BR") + p.slice(1)).join(" ");
const pinNovo = () => String(1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
const quando = d => { const m = Math.round((Date.now() - new Date(d)) / 60000); return m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dia${m >= 2880 ? "s" : ""}`; };
/* mesma pessoa? nome igual, ou primeiro e último nome iguais */
const pontas = n => { const p = norm(n).split(" ").filter(x => !MIN.has(x)); return p.length > 1 ? p[0] + " " + p[p.length - 1] : null; };
const achar = (nome, l) => { const n = norm(nome), k = pontas(nome); return l.find(c => norm(c.nome) === n) || (k && l.find(c => pontas(c.nome) === k)) || null; };

window.contasQuitados = async function(){
  let d; try { d = await rpc("ger_financeiro", { p_token: sessao.token }); } catch (e) { return toast(e.message); }
  const cli = contas.filter(c => c.papel === "cliente"), ligadas = new Set(d.pessoas.filter(p => p.conta_id).map(p => p.conta_id));
  const novos = [], dupla = [], prontos = d.pessoas.filter(p => p.conta_id);
  d.pessoas.filter(p => !p.conta_id).forEach(p => { const c = achar(p.nome, cli.filter(x => !ligadas.has(x.id))); (c ? dupla : novos).push({ ...p, nome: bonito(p.nome), igual: c }); });
  const grupos = [...new Set(cli.map(c => c.grupo).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const topo = `<h3>Contas dos quitados</h3><p>${d.atualizado ? `Lista do financeiro recebida ${quando(d.atualizado)}: ${d.pessoas.length} ${d.pessoas.length === 1 ? "pessoa quitada" : "pessoas quitadas"}${prontos.length ? `, ${prontos.length} já com conta` : ""}.` : "O financeiro ainda não mandou nenhuma lista."}</p>`;
  abrirModal(topo
    + (novos.length ? `<div class="lista qt-l">${novos.map((p, i) => `<div class="qt-i"><label class="lembrar"><input type="checkbox" data-i="${i}" checked><span class="chave"></span><b>${esc(p.nome)}</b></label>${sexoCampo(sexoDoNome(p.nome), "qt-sx" + i)}
        <select data-g="${i}" aria-label="Equipe de ${esc(p.nome)}"><option value="">Sem equipe</option>${grupos.map(g => `<option>${esc(g)}</option>`).join("")}</select></div>`).join("")}</div>`
      : `<div class="vazio">${d.pessoas.length ? "Todos os quitados já têm conta." : "Nenhum quitado por enquanto."}</div>`)
    + (dupla.length ? `<h2>Parecem já ter conta</h2><div class="lista qt-l">${dupla.map((p, i) => `<div class="qt-i qt-d"><div><b>${esc(p.nome)}</b><small>Conta parecida: ${esc(p.igual.nome)} · @${esc(p.igual.usuario)}</small></div><div class="qt-b"><button type="button" class="mini" data-lig="${i}">É a mesma</button><button type="button" class="mini cl" data-nova="${i}">Criar outra</button></div></div>`).join("")}</div>` : "")
    + `<div id="t-erro" class="erro hidden"></div>${novos.length ? `<button class="btn amarelo" id="qt-ok"></button>` : ""}<button class="btn claro" onclick="fecharModal()">Fechar</button>`);
  const marcados = () => $$("#modal-corpo [data-i]").filter(c => c.checked).map(c => ({ ...novos[c.dataset.i], grupo: $(`#modal-corpo [data-g="${c.dataset.i}"]`).value || null, sexo: $("#qt-sx" + c.dataset.i).dataset.sx || null }));
  const rot = () => { const n = marcados().length, sem = marcados().filter(p => !p.sexo).length, b = $("#qt-ok"); if (b) { b.disabled = !n || sem > 0; b.textContent = sem ? "Falta dizer homem ou mulher" : n ? `Criar ${n} ${n === 1 ? "conta" : "contas"}` : "Escolha pelo menos uma pessoa"; } };
  $$("#modal-corpo [data-i]").forEach(c => c.onchange = rot); $$("#modal-corpo .sx-c").forEach(c => c.addEventListener("mudou", rot)); rot();
  const criar = async (l, b) => {
    const us = new Set(contas.map(c => c.usuario)), pessoas = l.map(p => ({ key: p.key, nome: p.nome, grupo: p.grupo || null, usuario: usuarioPara(p.nome, us), pin: pinNovo(), sexo: p.sexo || sexoDoNome(p.nome) })); b.disabled = true; b.textContent = "Criando…";
    try { const r = await rpc("ger_criar_quitados", { p_token: sessao.token, p_pessoas: pessoas });
      const ok = pessoas.map(p => ({ ...p, r: r.find(x => x.key === p.key) || {} })).filter(p => p.r.ok).map(p => ({ ...p, numero: p.r.numero })), ruim = r.filter(x => !x.ok); await carregarGerente();
      abrirModal(`<h3>${ok.length} ${ok.length === 1 ? "conta criada" : "contas criadas"}</h3>${ruim.length ? `<div class="erro">Não deu certo para: ${ruim.map(x => esc(x.nome + " (" + x.erro + ")")).join(", ")}</div>` : ""}
        <div class="lista qt-l">${ok.map(p => `<div class="qt-i"><b>${esc(p.nome)}</b><small>@${esc(p.usuario)} · PIN <b>${p.pin}</b></small></div>`).join("")}</div>
        <p><b>Os PINs só aparecem agora.</b> Gere os cartões para imprimir ou mandar para cada pessoa.</p>${ok.length ? `<button class="btn amarelo" id="qt-cart">Gerar cartões com PIN</button>` : ""}<button class="btn claro" onclick="fecharModal()">Fechar</button>`);
      if ($("#qt-cart")) $("#qt-cart").onclick = () => cartoesImprimir(ok); etiqueta();
    } catch (e) { mostrarErro(e.message); rot(); } };
  if ($("#qt-ok")) $("#qt-ok").onclick = () => criar(marcados(), $("#qt-ok"));
  $$("#modal-corpo [data-nova]").forEach(b => b.onclick = () => criar([dupla[b.dataset.nova]], b));
  $$("#modal-corpo [data-lig]").forEach(b => b.onclick = async () => { const p = dupla[b.dataset.lig]; try { await rpc("ger_quitado_ligar", { p_token: sessao.token, p_key: p.key, p_conta: p.igual.id }); toast("Combinado: " + p.igual.nome + " já tem conta"); etiqueta(); contasQuitados(); } catch (e) { mostrarErro(e.message); } });
};
/* botão na aba Pessoas, com quantos faltam */
async function etiqueta(){ const b = $("#gp-quit"); if (!b || !sessao || sessao.papel !== "gerente") return; try { const d = await rpc("ger_financeiro", { p_token: sessao.token }), n = d.pessoas.filter(p => !p.conta_id).length, e = b.querySelector("em"); e.textContent = n; e.classList.toggle("hidden", !n); } catch (e) {} }
const por = () => { const c = $("#gp-bts"); if (!c || $("#gp-quit")) return; const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.id = "gp-quit"; b.innerHTML = `${icone("check-circle", "ic-ok")} Contas dos quitados<em class="hidden"></em>`; b.onclick = contasQuitados; c.after(b); etiqueta(); };
new MutationObserver(por).observe(document.body, { childList: true, subtree: true }); por();
const _ini = iniciar; iniciar = function(){ const r = _ini.apply(this, arguments); if (sessao && sessao.papel === "gerente") setTimeout(() => { por(); const b = $("#gp-quit"); if (b) b.classList.toggle("hidden", sessao.nivel === "sub"); etiqueta(); }, 800); return r; };
const cs = document.createElement("style"); cs.textContent = `
#gp-quit{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:8px}#gp-quit em{font-style:normal;background:#4ADE80;color:#06210F;border-radius:99px;min-width:26px;padding:3px 8px;font-size:13px;line-height:1.3}
.qt-l{margin:12px 0}.qt-i{padding:12px 14px;border-bottom:1px solid var(--linha);display:grid;gap:8px}.qt-i:last-child{border-bottom:0}.qt-i .lembrar{margin:0}.qt-i select{margin:0;padding:10px 12px}.qt-i small{display:block;color:var(--marrom);font-size:13.5px;margin-top:2px;overflow-wrap:anywhere}.qt-b{display:flex;gap:8px}.qt-b .mini{margin:0}`; document.head.append(cs);
})();
