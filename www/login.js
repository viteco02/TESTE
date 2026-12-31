/* AgaBank · Entrada: cena 3D em cima, botões embaixo (perto do dedão), formulário só depois do toque, etiqueta do último acesso, privacidade e termos */
(() => {
const tela = $("#tela-login"), arte = tela && tela.querySelector(".lg-arte"); if (!arte) return;
/* ---------- cena 3D (cena3d.js): Bíblia aberta, setas do Reconectados e pessoas conectadas ---------- */
let cena = null, pedida = false;
const foto = () => { if (!arte.querySelector("img")) { arte.innerHTML = '<img src="img/entrada.webp" alt="">'; requestAnimationFrame(() => arte.classList.add("ok")); } cena = null; };
function ligar(){
  if (tela.classList.contains("hidden") || document.hidden) return; if (cena) return cena.seguir(); if (pedida) return; pedida = true;
  const ab = document.getElementById("abertura"); if (ab) { pedida = false; return setTimeout(ligar, 120); }
  const s = document.createElement("script"); s.src = "cena3d.js"; s.onerror = foto;
  s.onload = () => { try { cena = cena3d(arte, { calmo: matchMedia("(prefers-reduced-motion: reduce)").matches, falhou: foto }); requestAnimationFrame(() => arte.classList.add("ok")); if (tela.classList.contains("hidden")) cena.parar(); } catch (e) { foto(); } }; document.head.append(s); }
const desligar = () => cena && cena.parar();
document.addEventListener("visibilitychange", () => document.hidden ? desligar() : ligar());

/* ---------- fluxo ---------- */
const NOMES = { cliente: "Participante", gerente: "Gerente", radio: "Rádio" };
const ler = () => { try { return JSON.parse(localStorage.getItem("agape_ultimo")) || null; } catch (e) { return null; } };
let mem = null; const ultimo = () => ler() || mem;
const etiqueta = () => { const u = ultimo(); tela.querySelectorAll(".lg-op").forEach(b => { const s = b.querySelector("em"), eu = u && u.tipo === b.dataset.tipo; s.classList.toggle("hidden", !eu); s.textContent = eu ? "Último acesso" : ""; }); };
const inicio = () => { tela.classList.remove("form"); $("#l-erro").classList.add("hidden"); $("#l-pin").value = ""; etiqueta(); };
/* PIN lembrado: fica só neste aparelho, some se a pessoa desligar a opção, trocar de conta ou se o PIN não valer mais */
const KP = "agape_pin", lerPin = () => { try { return JSON.parse(localStorage.getItem(KP)); } catch (e) { return null; } };
const pinGuardado = u => { const p = lerPin(); return p && p.u === u ? p.p : ""; }, guardaPin = (u, p) => { try { p ? localStorage.setItem(KP, JSON.stringify({ u, p })) : localStorage.removeItem(KP); } catch (e) {} };
window.pinTrocado = novo => { const p = lerPin(); if (p && mem && p.u !== mem.usuario) return; if (p) guardaPin(p.u, novo); };
$("#l-lembra-pin").onchange = e => { if (!e.target.checked) guardaPin("", ""); };
{ const _r = rpc; rpc = async function(f, a){ const r = await _r.apply(this, arguments); if (f === "entrar" && r && /PIN incorreto/.test(r.erro || "") && lerPin()) { guardaPin("", ""); $("#l-pin").value = ""; } return r; }; }
function abrir(tipo){
  escolherTipo(tipo); const u = ultimo(), eu = u && u.tipo === tipo ? u : null; tela.classList.add("form");
  $("#lg-tit").textContent = eu ? `Oi, ${eu.nome}!` : NOMES[tipo]; $("#l-usuario").value = eu ? eu.usuario : ""; $("#lg-troca").classList.toggle("hidden", !eu);
  const pn = eu ? pinGuardado(eu.usuario) : ""; $("#l-pin").value = pn; $("#l-lembra-pin").checked = !!pn;
  if (!pn) setTimeout(() => $(eu ? "#l-pin" : "#l-usuario").focus({ preventScroll: true }), 260); }
tela.querySelectorAll(".lg-op").forEach(b => b.onclick = () => abrir(b.dataset.tipo));
$("#lg-volta").onclick = inicio;
$("#lg-troca").onclick = () => { guardaPin("", ""); $("#l-lembra-pin").checked = false; $("#l-usuario").value = ""; $("#l-pin").value = ""; $("#lg-tit").textContent = NOMES[tipoLogin]; $("#lg-troca").classList.add("hidden"); $("#l-usuario").focus(); };
const _g = guardarSessao; guardarSessao = function(r){ if (r && r.token) { mem = { tipo: r.papel === "gerente" ? "gerente" : r.papel === "radio" ? "radio" : "cliente", usuario: $("#l-usuario").value.trim().toLowerCase() || (ultimo() || {}).usuario || "", nome: String(r.nome || "").split(" ")[0] }; guardaPin(mem.usuario, $("#l-lembra-pin").checked && $("#l-pin").value ? $("#l-pin").value : ""); try { if (mem.usuario) localStorage.setItem("agape_ultimo", JSON.stringify(mem)); } catch (e) {} } return _g.apply(this, arguments); };
const _m = mostrar; mostrar = function(q){ if (q === "login") inicio(); return _m.apply(this, arguments); };
/* botão voltar do Android sai do formulário antes de sair do app */
window.loginVoltar = () => { if (!tela.classList.contains("hidden") && tela.classList.contains("form")) { inicio(); return true; } return false; };

/* ---------- privacidade e termos ---------- */
const bloco = l => l.map(([t, x]) => `<h4>${t}</h4><p>${x}</p>`).join("");
$("#lg-priv").onclick = () => abrirModal(`<h3>Política de privacidade</h3><div class="lg-doc">${bloco([
  ["O que guardamos", "Seu nome, usuário, equipe, se é homem ou mulher e o PIN, que fica embaralhado no banco. Também ficam o saldo, as movimentações, os check-ins e o que você enviar: fotos, vídeos, pedidos de oração, recados da rádio, chamados, sugestões e avaliações."],
  ["Para que serve", "Só para o AgaBank funcionar durante o retiro e na avaliação dele. Seus dados não são vendidos nem usados para propaganda."],
  ["Quem vê", "O gerente e a equipe da direção veem o que precisam para cuidar do banco e da programação. No mural, um pedido de oração anônimo aparece sem o seu nome."],
  ["O que fica só com você", "O diário é salvo no seu celular e não vai para o banco. Se você apagar o app, ele se perde. O PIN também fica no aparelho, só se você ligar “Lembrar meu PIN”."],
  ["Permissões do celular", "Notificações e segundo plano avisam quando chega Agapix. O alerta em tela cheia é usado nos chamados de oração. A câmera lê QR Codes e tira as fotos que você escolher enviar."],
  ["Onde fica", "Em serviços de internet contratados para o app: Supabase (banco de dados), Google Firebase (notificações) e Google Drive (cópia das fotos e vídeos do retiro)."],
  ["Ver, corrigir ou apagar", "É só pedir ao gerente, Victor Lima."]])}</div><button class="btn amarelo" onclick="fecharModal()">Entendi</button>`);
$("#lg-term").onclick = () => abrirModal(`<h3>Termos de uso</h3><div class="lg-doc">${bloco([
  ["O que é o AgaBank", "Um banco de brincadeira, feito para o retiro Reconectados 2027. Não é uma instituição financeira."],
  ["Agapix não é dinheiro", "O Agapix (α$) só vale dentro do retiro. Não pode ser comprado, vendido nem trocado por dinheiro de verdade."],
  ["Sua conta", "É pessoal e criada pela direção. Não conte seu PIN para ninguém e só ligue “Lembrar meu PIN” em um aparelho seu. Se esquecer ou desconfiar que alguém descobriu, procure o gerente."],
  ["Use com respeito", "Fotos, recados, desenhos e mensagens devem combinar com o ambiente do retiro. A direção pode tirar do ar o que for ofensivo."],
  ["Correções", "O gerente pode estornar pagamentos feitos por engano e congelar uma conta usada de forma errada."],
  ["Quem ainda não tem 18 anos", "Use o app com o conhecimento do seu responsável."]])}</div><button class="btn amarelo" onclick="fecharModal()">Entendi</button>`);
etiqueta();
/* a arte termina logo acima do nome (ou do formulário), em qualquer tamanho de tela */
const medir = () => { if (tela.classList.contains("hidden")) return; const alvo = tela.querySelector(tela.classList.contains("form") ? ".lg-cab" : ".lg-marca"), y = tela.querySelector(".lg-baixo").offsetTop + (alvo.offsetParent === tela.querySelector("#form-login") ? alvo.offsetTop : 0); if (y > 60) arte.style.height = Math.min(y - 10, 620) + "px"; };
if (window.ResizeObserver) new ResizeObserver(medir).observe(tela); new MutationObserver(() => { medir(); tela.classList.contains("hidden") ? desligar() : ligar(); }).observe(tela, { attributes: true, attributeFilter: ["class"] }); medir(); ligar();

const cs = document.createElement("style"); cs.textContent = `
#tela-login{position:relative;padding:0;min-height:100vh;min-height:100dvh;justify-content:flex-end;padding-top:max(150px,24vh);overflow:hidden;isolation:isolate}
.lg-arte{position:absolute;left:0;right:0;top:0;height:60vh;z-index:-1;transition:height .45s cubic-bezier(.22,1,.36,1);}
.lg-arte canvas,.lg-arte img{width:100%;height:100%;display:block;object-fit:contain;opacity:0;transition:opacity .5s}.lg-arte.ok canvas,.lg-arte.ok img{opacity:1}
.lg-baixo{width:100%;max-width:440px;margin:0 auto;padding:0 24px calc(26px + env(safe-area-inset-bottom))}
.lg-marca{text-align:center;margin-bottom:22px}.lg-marca .wm{font-size:44px;justify-content:center}.lg-marca .wm b,.lg-marca .wm i{display:inline}.lg-marca small{display:block;margin-top:4px;font-size:15px;letter-spacing:.5px;color:rgba(251,243,228,.85)}
.lg-ops{display:grid;gap:11px}.lg-op{position:relative;display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:10px 16px;border:0;border-radius:16px;font:inherit;font-weight:700;font-size:17px;cursor:pointer;background:rgba(255,246,232,.13);color:#FFF6E8}
.lg-op:first-child{background:#F5C23F;color:#3A2414}.lg-op:active{transform:scale(.985)}.lg-op svg{width:22px;height:22px;flex:none}.lg-op:focus-visible,.lg-pe button:focus-visible,#lg-volta:focus-visible{outline:3px solid #FFF6E8;outline-offset:2px}
.lg-op em{position:absolute;right:12px;top:-10px;padding:3px 10px 4px;border-radius:99px;background:#FFF6E8;color:#4A3024;font-style:normal;font-size:12.5px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.lg-pe{display:flex;justify-content:center;gap:26px;margin-top:16px}.lg-pe button{border:0;background:none;color:rgba(251,243,228,.8);font:inherit;font-size:14px;padding:8px 2px;cursor:pointer}
#form-login{display:none}#tela-login.form .lg-ops,#tela-login.form .lg-marca{display:none}#tela-login.form #form-login{display:block;animation:lgSobe .35s cubic-bezier(.22,1,.36,1)}@keyframes lgSobe{from{opacity:0;transform:translateY(24px)}}
.lg-cab{display:flex;align-items:center;gap:12px;margin-bottom:14px}#lg-volta{width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,246,232,.16);color:#FFF6E8;display:grid;place-items:center;cursor:pointer;flex:none}#lg-volta svg{width:22px;height:22px}#lg-tit{font-size:26px;font-weight:700;line-height:1.1}
#form-login label:not(.lembrar){color:#FFF6E8;font-size:14.5px}#form-login .campo input,html.noite #form-login .campo input{background:#FFF8EC;color:#3A2414;border-color:#FFF8EC;font-size:17px;min-height:54px}#form-login .campo svg{color:#7A5641}#form-login .campo input::placeholder{color:#8F7A6A}
#form-login .campo input:focus{border-color:#F5C23F;outline:none}#form-login .lembrar{color:#FFF6E8}#form-login .lembrar input:checked+.chave{background:#F5C23F}#form-login .lembrar input:checked+.chave:after{background:#4A3024}#form-login .ajuda-login{color:rgba(251,243,228,.8);font-size:14px}
#lg-troca{border:0;background:none;color:#F5C23F;font:inherit;font-size:14.5px;font-weight:700;padding:8px 0 0;cursor:pointer}
.lg-doc{max-height:56vh;overflow:auto;margin:4px 0 14px}.lg-doc h4{margin:14px 0 2px;font-size:16px}.lg-doc p{margin:0;font-size:15px;line-height:1.45}
.lg-demo{margin-top:8px;color:#E9DCCF;font-size:13.5px;text-align:center}.lg-demo summary{cursor:pointer;opacity:.75;padding:6px;list-style:none}.lg-demo summary::-webkit-details-marker{display:none}.lg-demo .btn{margin-top:8px;padding:11px;font-size:14px;color:#fff;border-color:rgba(255,255,255,.25)}
@media (min-width:700px){.lg-arte{width:640px;left:50%;right:auto;margin-left:-320px;}}
@media (max-height:640px){.lg-marca{margin-bottom:14px}.lg-op{min-height:50px}}
@media (prefers-reduced-motion:reduce){#tela-login.form #form-login{animation:none}}`; document.head.append(cs);
})();
