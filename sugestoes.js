/* AgaBank · Caixa de sugestões: ideias para fazer ainda durante o retiro (no lugar das enquetes).
   A avaliação do retiro continua em Que bom, Que pena, Que tal. */
(() => {
const TIPOS = [["programacao", "Programação"], ["louvor", "Louvor"], ["gincana", "Gincana e jogos"], ["comida", "Comida"], ["outra", "Outra ideia"]];
const nomeT = k => (TIPOS.find(t => t[0] === k) || TIPOS[4])[1];
const ST = { nova: ["Enviada", ""], vamos: ["Vamos fazer", "am"], feita: ["Já fizemos", "ve"], nao: ["Não vai dar desta vez", ""] };
const quando = d => new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const etq = s => `<span class="etq ${ST[s][1]}">${ST[s][0]}</span>`;
let tipo = "programacao";
window.sugestoesCliente = async function(alvo){
  const el = typeof alvo === "string" ? $(alvo) : alvo; if (!el) return;
  let l; try { l = await rpc("sugestoes_minhas", { p_token: sessao.token }); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  el.innerHTML = `<div class="bloco"><h4>O que a gente ainda pode fazer neste retiro?</h4><p>Mande sua ideia. A direção lê todas e responde aqui.</p>
      <div class="sg-tipos" role="group" aria-label="Sobre o quê">${TIPOS.map(([k, t]) => `<button type="button" class="chip ${k === tipo ? "on" : ""}" data-t="${k}">${t}</button>`).join("")}</div>
      <textarea id="sg-t" rows="4" maxlength="400" placeholder="Ex.: um louvor em volta da fogueira na segunda à noite" aria-label="Sua sugestão"></textarea>
      <label class="lembrar"><input type="checkbox" id="sg-a"><span class="chave"></span>Enviar sem mostrar meu nome</label>
      <button class="btn amarelo" id="sg-ok">Enviar sugestão</button></div>
    ${l.length ? `<h2>Minhas sugestões</h2>${l.map(s => `<div class="bloco sg-i"><div class="sg-cab"><small>${nomeT(s.tipo)} · ${quando(s.criado_em)}</small>${etq(s.status)}</div><p>${esc(s.texto)}</p>${s.resposta ? `<div class="sg-r"><b>Resposta da direção</b><p>${esc(s.resposta)}</p></div>` : ""}</div>`).join("")}` : ""}`;
  el.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tipo = b.dataset.t; el.querySelectorAll("[data-t]").forEach(o => o.classList.toggle("on", o === b)); });
  $("#sg-ok").onclick = async () => { const t = $("#sg-t").value.trim(); if (t.length < 8) { toast("Conte um pouco mais da sua ideia."); return $("#sg-t").focus(); }
    const b = $("#sg-ok"); b.disabled = true;
    try { await rpc("sugestao_enviar", { p_token: sessao.token, p_tipo: tipo, p_texto: t, p_anonimo: $("#sg-a").checked }); toast("Sugestão enviada. Obrigado!"); window.sugestoesCliente(el); }
    catch (e) { b.disabled = false; toast(e.message); } };
};
let filtro = "nova";
window.gSugestoes = async function(){
  const el = $("#r-c"); if (!el) return;
  let l; try { l = await rpc("ger_sugestoes", { p_token: sessao.token }); } catch (e) { el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; return; }
  const n = k => l.filter(s => s.status === k).length, F = [["nova", "Novas"], ["vamos", "Vamos fazer"], ["feita", "Feitas"], ["nao", "Não vai dar"]];
  const v = l.filter(s => s.status === filtro);
  el.innerHTML = `<div class="sg-tipos">${F.map(([k, t]) => `<button type="button" class="chip ${k === filtro ? "on" : ""}" data-f="${k}">${t} · ${n(k)}</button>`).join("")}</div>
    ${v.length ? v.map(s => `<div class="bloco sg-i"><div class="sg-cab"><small>${nomeT(s.tipo)} · ${quando(s.criado_em)}</small></div><p class="sg-tx">${esc(s.texto)}</p><small class="sg-q">${s.nome ? esc(s.nome) + (s.grupo ? " · " + esc(s.grupo) : "") : "Sem nome"}</small>
      ${s.resposta ? `<div class="sg-r"><b>Sua resposta</b><p>${esc(s.resposta)}</p></div>` : ""}
      <button class="mini" data-r="${s.id}">Responder</button></div>`).join("") : `<div class="vazio">${filtro === "nova" ? "Nenhuma sugestão nova." : "Nada por aqui ainda."}</div>`}`;
  el.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filtro = b.dataset.f; gSugestoes(); });
  el.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { const s = l.find(x => String(x.id) === b.dataset.r); let st = s.status === "nova" ? "vamos" : s.status;
    abrirModal(`<h3>Responder sugestão</h3><p>${esc(s.texto)}</p><div class="sg-tipos" id="sg-st">${["vamos", "feita", "nao"].map(k => `<button type="button" class="chip ${k === st ? "on" : ""}" data-s="${k}">${ST[k][0]}</button>`).join("")}</div>
      <label for="sg-re">Recado para a pessoa (opcional)</label><textarea id="sg-re" rows="3" maxlength="300">${esc(s.resposta || "")}</textarea>
      <div id="t-erro" class="erro hidden"></div><button class="btn amarelo" id="sg-sv">Salvar e avisar</button><button class="btn claro" onclick="fecharModal()">Cancelar</button>`);
    $$("#sg-st [data-s]").forEach(o => o.onclick = () => { st = o.dataset.s; $$("#sg-st [data-s]").forEach(z => z.classList.toggle("on", z === o)); });
    $("#sg-sv").onclick = async () => { try { await rpc("ger_sugestao_responder", { p_token: sessao.token, p_id: s.id, p_status: st, p_resposta: $("#sg-re").value.trim() }); fecharModal(); toast("Resposta enviada"); filtro = st; gSugestoes(); } catch (e) { mostrarErro(e.message); } }; });
};
if (typeof ICONES_NOTIF !== "undefined") ICONES_NOTIF.sugestao = icone("lightbulb");
const cs = document.createElement("style"); cs.textContent = `
.sg-tipos{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.sg-tipos .chip{width:auto;margin:0}
.sg-cab{display:flex;justify-content:space-between;align-items:center;gap:8px}.sg-cab small,.sg-q{color:var(--marrom);font-weight:600;font-size:13px}
.sg-i p{white-space:pre-line;overflow-wrap:anywhere;margin:8px 0;font-size:15.5px;line-height:1.45}.sg-q{display:block;margin-bottom:10px}
.sg-r{background:rgba(245,194,63,.16);border-radius:12px;padding:10px 12px;margin:10px 0}.sg-r b{font-size:13px}.sg-r p{margin:2px 0 0}
.am-falta{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.am-falta span{border:1px solid var(--linha);border-radius:99px;padding:6px 12px;font-size:13.5px;font-weight:600}
.am-pc{height:12px;border-radius:12px;background:rgba(140,120,100,.25);overflow:hidden;margin:10px 0}.am-pc i{display:block;height:100%;background:var(--mostarda);border-radius:12px}`; document.head.append(cs);
})();
