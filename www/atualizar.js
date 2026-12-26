/* AgaBank · Atualização do app sem loja
   - Botão "Procurar atualizações" no perfil do cliente, em Minha conta (gerente) e em Eu (rádio).
   - Procura sozinho ao abrir, ao voltar para o app e a cada 10 minutos. Achou: trava até baixar e instalar.
   - Não trava no meio de partida, telão no ar, leitura da rádio ou chamado de emergência: espera terminar. */
(() => {
const P = window.AgaAtualizaDemo || (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.AtualizaAga);
if (!P) return;   // versão aberta no navegador já é sempre a mais nova
const demo = !!window.AgaAtualizaDemo, atual = () => Number(window.AGA_VERSAO) || 0;
const mb = n => (n / 1048576).toFixed(1).replace(".", ",") + " MB";
let achou = null, fase = "nova", pct = 0, falhas = 0, liberadoAte = 0, vigia = null;
const ocupado = () => !!document.querySelector("#alerta-oracao,#app-bloq,#gtv,#gtelao,.telao:not(.hidden),#gx-sair,#rt-ler,#est-leitura,#av-env:disabled");
if (P.addListener) P.addListener("progresso", e => { pct = e.p; document.querySelectorAll(".at-barra i").forEach(i => i.style.width = pct + "%"); document.querySelectorAll(".at-pct").forEach(b => b.textContent = pct + "%"); });

function corpo(trava){
  const apk = achou.tipo === "apk";
  if (fase === "baixando") return `<h2>Baixando a atualização</h2><div class="at-barra"><i style="width:${pct}%"></i></div><p><b class="at-pct">${pct}%</b> de ${mb(achou.tamanho)}. Deixe o app aberto.</p>`;
  if (fase === "pronta") return apk
    ? `<h2>Falta só instalar</h2><p>O Android vai perguntar se você quer atualizar o AgaBank. Toque em <b>Atualizar</b> e depois em <b>Abrir</b>. Sua conta e seu saldo continuam iguais.</p><button class="btn amarelo" data-at="instalar">Instalar</button>`
    : `<h2>Atualização instalada</h2><p>Reinicie o aplicativo para aplicar a atualização.</p><button class="btn amarelo" data-at="reiniciar">Reiniciar o aplicativo</button>`;
  if (fase === "permitir") return `<h2>Permita a instalação</h2><p>Na tela que abriu, ligue <b>Permitir desta fonte</b> para o AgaBank. Depois volte aqui.</p><button class="btn amarelo" data-at="instalar">Já permiti, instalar</button>`;
  if (fase === "erro") return `<h2>O download não terminou</h2><p>Confira a internet e tente de novo.</p><button class="btn amarelo" data-at="baixar">Tentar de novo</button>${trava && falhas > 1 ? '<button class="btn claro" data-at="depois">Continuar sem atualizar agora</button>' : ""}`;
  return trava ? `<h2>Existem atualizações disponíveis</h2><p>Para continuar usando o aplicativo, clique em baixar e instalar.</p><button class="btn amarelo" data-at="baixar">Baixar e instalar</button><small>${mb(achou.tamanho)}. Sua conta e seu saldo continuam iguais.</small>`
    : `<h2>Tem uma atualização mais recente</h2><p>Você usa a versão ${atual()}. A versão ${achou.versao} já está disponível.</p><button class="btn amarelo" data-at="baixar">Baixar</button><small>${mb(achou.tamanho)}</small>`;
}
function pintar(){
  const t = document.querySelector("#atualiza .cartao-papel"), m = document.querySelector("#at-m");
  if (t) t.innerHTML = corpo(true); if (m) m.innerHTML = corpo(false);
  [t, m].forEach(c => c && c.querySelectorAll("[data-at]").forEach(b => b.onclick = () => agir[b.dataset.at](b)));
}
const agir = {
  async baixar(){ if (fase === "baixando") return; fase = "baixando"; pct = 0; pintar();
    try { const r = await P.baixar(); achou.tipo = r.tipo; achou.versao = r.versao; fase = "pronta"; falhas = 0; } catch (e) { fase = "erro"; falhas++; }
    if (!document.querySelector("#at-m") && !document.querySelector("#atualiza")) travar(); else pintar(); },
  async reiniciar(b){ b.disabled = true; b.textContent = "Reiniciando…"; try { await P.reiniciar(); } catch (e) { fase = "erro"; pintar(); } },
  async instalar(){ try { const r = await P.instalar(); if (!r.permissao) { fase = "permitir"; pintar(); } } catch (e) { fase = "erro"; pintar(); } },
  depois(){ liberadoAte = Date.now() + 30 * 60000; const e = document.querySelector("#atualiza"); if (e) e.remove(); fase = "nova"; }
};
function travar(){
  if (!achou || document.querySelector("#atualiza") || Date.now() < liberadoAte) return;
  if (document.querySelector("#at-m")) return;   // a pessoa já está atualizando pelo botão
  if (ocupado()) { clearTimeout(vigia); vigia = setTimeout(travar, 5000); return; }
  const el = document.createElement("div"); el.id = "atualiza"; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-label", "Atualização do aplicativo");
  el.innerHTML = '<div class="at-in"><img src="img/reconectados.png" alt="Reconectados" width="692" height="336"><div class="cartao-papel"></div></div>';
  if (typeof fecharModal === "function") fecharModal(); document.body.append(el); pintar();
}
async function procurar(){
  const r = await P.procurar({ versao: atual() }); if (!r.tem) { if (fase !== "baixando" && fase !== "pronta") achou = null; return null; }
  if (!achou || achou.versao !== r.versao) { achou = r; if (fase !== "baixando") fase = "nova"; } return achou;
}
let ultima = 0;
async function sozinho(){ if (document.hidden || Date.now() - ultima < 60000) return; ultima = Date.now(); try { if (await procurar()) travar(); } catch (e) {} }

window.procurarAtualizacoes = async function(){
  abrirModal('<div id="at-m"><h2>Procurando atualizações…</h2></div>');
  const m = () => document.querySelector("#at-m"), fim = h => { if (m()) m().innerHTML = h + '<button class="btn claro" onclick="fecharModal()">Fechar</button>'; };
  try { if (await procurar()) pintar(); else fim(`<h2>Seu AgaBank está atualizado</h2><p>Você já usa a versão mais recente${atual() ? ` (${atual()})` : ""}.</p>`); }
  catch (e) { fim("<h2>Não deu para procurar</h2><p>Confira a internet e tente de novo.</p>"); }
};
const linha = () => { const b = document.createElement("button"); b.type = "button"; b.className = "btn claro at-bt"; b.innerHTML = `Procurar atualizações${atual() ? `<small>Versão ${atual()}</small>` : ""}`; b.onclick = window.procurarAtualizacoes; return b; };
const $id = s => document.querySelector(s);
$id("#c-menu").addEventListener("click", () => setTimeout(() => { const s = $id('#modal button[onclick="sair()"]'); if (s && !$id("#modal .at-bt")) s.before(linha()); }, 0));
if ($id("#g-sair")) $id("#g-sair").before(linha());
new MutationObserver(() => { const s = $id("#r-sair"); if (s && !s.parentNode.querySelector(".at-bt")) s.before(linha()); }).observe(document.body, { childList: true, subtree: true });

const cs = document.createElement("style"); cs.textContent = `
#atualiza{position:fixed;inset:0;z-index:5800;background:#483A3A;overflow:auto;display:grid;place-items:center;padding:calc(22px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))}
#atualiza .at-in{width:100%;max-width:420px}#atualiza img{display:block;width:78%;max-width:300px;height:auto;margin:0 auto 22px}
#atualiza .cartao-papel{background:#FCF6EC;color:#4A3024;border-color:transparent;text-align:center;padding:24px 18px}
#atualiza h2,#at-m h2{font-size:24px;margin:0 0 8px;color:inherit;text-align:center}#atualiza p{color:#5E3E2E;font-size:15.5px;line-height:1.45;margin:0 0 16px}
#at-m{text-align:center}#at-m p{line-height:1.45}#atualiza small,#at-m>small{display:block;margin-top:10px;font-size:13px;color:#6B5040}#at-m>small{color:var(--marrom)}
#atualiza .btn.claro{color:#4A3024;border-color:#E3D5C0}#atualiza .btn.amarelo{background:#F5C23F;color:#3A251B}
.at-barra{height:12px;border-radius:12px;background:#E9DDCB;overflow:hidden;margin:14px 0 12px}.at-barra i{display:block;height:100%;background:#2E7D4F;border-radius:12px;transition:width .25s}
.at-bt small{display:block;font-size:12.5px;font-weight:600;opacity:.75;margin-top:2px}`; document.head.append(cs);

window.AgaAtualiza = { sozinho: () => { ultima = 0; return sozinho(); } };
if (P.abriuBem) setTimeout(() => P.abriuBem().catch(() => {}), 4000);   // as telas abriram: aprova esta versão
if (!demo) { setTimeout(sozinho, 5000); setInterval(sozinho, 10 * 60000); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && !demo) sozinho(); });
})();
