/* =====================================================================
   AgaBank · Painel do gerente (v13)
   Visual azul-marinho + branco gelo, boas-vindas com resumo, entrar com
   digital/rosto, Início com números do dia, Ao vivo (telão, chuva de
   Agapix, avisos, bloqueio do app), Pessoas com ficha, Histórico novo,
   Pagar com QR/modelos/deslizar. No celular do cliente: presença no app,
   tela de bloqueio e a chuva de Agapix.
   ===================================================================== */
(() => {
const G = { painel: null, pessoas: [], filtro: "todos", hist: { tipo: "tudo", q: "" }, timer: null };
const souGerente = () => typeof sessao !== "undefined" && sessao && sessao.papel === "gerente";
const souSub = () => souGerente() && sessao.nivel === "sub";
const nome1 = n => String(n || "").split(" ")[0];
const hojeTxt = () => new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
const saudacao = () => { const h = new Date().getHours(); return h < 5 ? "Boa madrugada" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };
const relTempo = d => { if (!d) return "nunca"; const s = (Date.now() - new Date(d)) / 1000; return s < 90 ? "agora" : s < 3600 ? `há ${Math.round(s / 60)} min` : s < 86400 ? `há ${Math.round(s / 3600)} h` : `há ${Math.round(s / 86400)} dia(s)`; };
const AN = () => (typeof alertaNativo === "function" && alertaNativo()) || null;

/* ---------------------------------------------------------------- tema */
const CORES = { "#1e1612": "#071226", "#2a201a": "#0e1e3a", "#3d3028": "#22385e", "#2f1d14": "#0b1a33", "#4a3024": "#16305a", "#3a2c1f": "#14305c",
  "#3a2a1e": "#14305c", "#4a3322": "#16305a", "#120c09": "#030912", "#f3e9dc": "#eaf2fa", "#d9c8b4": "#c7d6ea", "#c9b59e": "#9db2cf", "#a8968a": "#8da3c0",
  "#e9dccf": "#c7d6ea", "#e9d6be": "#c7d6ea", "#fff6e8": "#ffffff", "#24362a": "#123a2c", "#3d2a22": "#3a1f2a", "#5e3e2e": "#c7d6ea", "#7a5641": "#9db2cf" };
const rgbDe = h => `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`;
function montarTema(){
  if (document.getElementById("gtema-css")) return;
  let out = "";
  const trocar = t => { for (const [a, b] of Object.entries(CORES)) { t = t.split(a).join(b).split(a.toUpperCase()).join(b).split(rgbDe(a)).join(b); } return t; };
  for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; }
    for (const r of rs) if (r.selectorText && r.selectorText.includes("html.noite")) out += trocar(r.cssText.replace(/html\.noite/g, "html.gtema")) + "\n"; }
  const st = document.createElement("style"); st.id = "gtema-css"; st.textContent = out + CSS_TEMA; document.head.appendChild(st);
}
const CSS_TEMA = `
html.gtema{--papel:#071226;--creme:#0E1E3A;--linha:#22385E;--cafe:#EAF2FA;--marrom:#C7D6EA;--marrom2:#9DB2CF;--cinza:#8DA3C0;--verde:#4ADE80;--mostarda:#EAF2FA;--mostarda2:#FFFFFF;--gceu:#7CC4FF;--gouro:#F5C23F}
html.gtema body{background:#071226 radial-gradient(120% 60% at 50% -10%,#173563 0%,#071226 60%) fixed;color:#EAF2FA}
html.gtema #tela-gerente .topo{background:rgba(7,18,38,.88);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid #1B2F52;color:#EAF2FA}
html.gtema #tela-gerente .marca small{color:#7CC4FF;margin-top:6px;line-height:1.3}
html.gtema #tela-gerente .wm b{color:#EAF2FA}html.gtema #tela-gerente .wm i{color:#7CC4FF}
html.gtema .g-selo{display:inline-block;margin-left:6px;font:900 9px/1 var(--fonte);letter-spacing:1.5px;padding:3px 6px;border-radius:6px;background:#7CC4FF;color:#071226;vertical-align:middle}
html.gtema .btn{background:#16305A;color:#EAF2FA;box-shadow:0 3px 0 #030912}
html.gtema .btn.amarelo{background:#EAF2FA;color:#071226;box-shadow:0 3px 0 #7F95B2}
html.gtema .btn.claro{background:transparent;color:#EAF2FA;border-color:#22385E;box-shadow:none}
html.gtema input,html.gtema select,html.gtema textarea{background:#0A1A33;color:#EAF2FA;border-color:#22385E}
html.gtema .chip{background:#0E1E3A;color:#C7D6EA;border-color:#22385E}
html.gtema .chip.on{background:#EAF2FA!important;color:#071226!important;border-color:#EAF2FA!important}
html.gtema #modal .caixa,html.gtema .modal .caixa,html.gtema #modal-corpo{background:#0E1E3A;color:#EAF2FA}
html.gtema .ag i{color:#F5C23F}
html.gtema .pg-passo,html.gtema .pg-resumo,html.gtema .lista .item,html.gtema .pessoa{background:#0E1E3A;border-color:#1B2F52}
html.gtema .pg-n{background:#7CC4FF;color:#071226}
.gp-p .ini,.gi-top .ini,.gf-top .ini{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;flex:none;font-weight:900;font-size:13px;background:#16305A;color:#EAF2FA;border:1px solid #22385E}
.gf-top .ini{width:56px;height:56px;font-size:18px}.gi-top .ini{width:34px;height:34px;font-size:12px}
html.gtema .marca .selo{background:#16305A!important}
html.gtema .pg-valor .vl-cent{font-size:28px;opacity:.5}
.gp-bts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.gp-bts .btn{margin:0;font-size:13.5px;padding:11px 8px}
/* barra de baixo com o Pagar no meio */
html.gtema #abas-g{background:rgba(7,18,38,.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-top:1px solid #1B2F52}
#abas-g .g-oculta{display:none!important}
#abas-g button{color:#7F95B2!important}#abas-g button.ativa,#abas-g button.mais-on{color:#7CC4FF!important}#abas-g .g-pagar{color:#EAF2FA!important}
#abas-g .g-pagar{position:relative;color:#EAF2FA}
#abas-g .g-pagar-bola{width:58px;height:58px;margin-top:-30px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(160deg,#FFFFFF,#BFD7F2);color:#071226;
  box-shadow:0 0 0 5px #071226,0 10px 24px rgba(124,196,255,.45);transition:transform .15s}
#abas-g .g-pagar-bola svg{width:28px;height:28px}
#abas-g .g-pagar:active .g-pagar-bola{transform:scale(.93)}
#abas-g .g-pagar.ativa .g-pagar-bola{background:linear-gradient(160deg,#7CC4FF,#3D8FE0);color:#fff}
/* entrada: digital e boas-vindas */
#g-bio,#g-boas{position:fixed;inset:0;z-index:4800;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px;text-align:center;color:#EAF2FA;
  background:radial-gradient(110% 70% at 50% 25%,#1B3E73 0%,#0A1B38 55%,#050D1E 100%)}
#g-bio .gb-icone{width:120px;height:120px;border-radius:50%;display:grid;place-items:center;margin-bottom:22px;background:rgba(124,196,255,.12);box-shadow:0 0 0 1px rgba(124,196,255,.35),0 0 50px rgba(124,196,255,.25);animation:gbPulsa 2s ease-in-out infinite}
#g-bio .gb-icone svg{width:62px;height:62px;color:#7CC4FF}
@keyframes gbPulsa{50%{box-shadow:0 0 0 1px rgba(124,196,255,.6),0 0 80px rgba(124,196,255,.45)}}
#g-bio h2,#g-boas h2{font:400 30px/1.1 var(--fonte-apoio);margin:0 0 6px}
#g-bio p{color:#9DB2CF;margin:0 0 26px;max-width:300px}
#g-bio .btn,#g-boas .btn{max-width:320px}
#g-bio .gb-link{background:none;border:0;color:#9DB2CF;text-decoration:underline;margin-top:14px;font-weight:700}
#g-boas{justify-content:flex-start;padding-top:calc(60px + env(safe-area-inset-top));animation:gbEntra .5s ease-out}
@keyframes gbEntra{from{opacity:0;transform:scale(1.03)}}
#g-boas.sai{animation:gbSai .45s ease-in forwards}@keyframes gbSai{to{opacity:0;transform:translateY(-20px)}}
#g-boas .gbo-data{font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#7CC4FF;font-weight:900}
#g-boas h2{font-size:38px;margin:6px 0 2px}#g-boas .gbo-sub{color:#9DB2CF;margin:0 0 24px}
#g-boas .gbo-cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:380px;margin-bottom:24px}
#g-boas .gbo-c{background:rgba(255,255,255,.06);border:1px solid rgba(124,196,255,.18);border-radius:18px;padding:14px 12px;text-align:left;opacity:0;animation:gbCard .5s ease-out forwards}
#g-boas .gbo-c.larga{grid-column:1/3}
#g-boas .gbo-c small{display:block;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#9DB2CF;font-weight:800}
#g-boas .gbo-c b{display:block;font:400 30px/1.15 var(--fonte-apoio);margin-top:4px}#g-boas .gbo-c b i{font-style:normal;color:#F5C23F;font-size:.7em}
#g-boas .gbo-c span{font-size:12px;color:#9DB2CF}
@keyframes gbCard{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
#g-boas .gbo-alerta{width:100%;max-width:380px;text-align:left;border-radius:16px;padding:12px 14px;margin-bottom:18px;background:rgba(255,122,122,.1);border:1px solid rgba(255,122,122,.35);font-size:13.5px}
/* início */
.gi-topo{display:flex;align-items:flex-end;justify-content:space-between;margin:4px 0 14px}
.gi-topo small{display:block;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#7CC4FF;font-weight:900}
.gi-topo h1{margin:2px 0 0;font:400 28px/1.1 var(--fonte-apoio)}
.gi-vivo{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;color:#9DB2CF;background:#0E1E3A;border:1px solid #1B2F52;padding:5px 10px;border-radius:20px}
.gi-vivo i{width:8px;height:8px;border-radius:50%;background:#4ADE80;box-shadow:0 0 0 0 rgba(74,222,128,.6);animation:giPing 1.6s infinite}
@keyframes giPing{70%{box-shadow:0 0 0 8px rgba(74,222,128,0)}100%{box-shadow:0 0 0 0 rgba(74,222,128,0)}}
.gi-hero{position:relative;overflow:hidden;border-radius:24px;padding:18px 18px 16px;background:linear-gradient(150deg,#1D4B8F 0%,#12305C 55%,#0B1E3D 100%);box-shadow:0 18px 40px -20px rgba(29,75,143,.9)}
.gi-hero:after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(124,196,255,.35),transparent 65%)}
.gi-hero small{font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#BFD7F2;font-weight:900}
.gi-hero .gi-num{font:400 52px/1.05 var(--fonte-apoio);margin:4px 0 2px}.gi-hero .gi-num i{font-style:normal;color:#F5C23F;font-size:.55em;margin-right:4px}
.gi-hero p{margin:0;color:#BFD7F2;font-size:13px}
.gi-kpis{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
.gi-k{background:#0E1E3A;border:1px solid #1B2F52;border-radius:18px;padding:12px 14px;position:relative;overflow:hidden}
.gi-k small{display:block;font-size:11px;letter-spacing:.8px;text-transform:uppercase;color:#8DA3C0;font-weight:800}
.gi-k b{display:block;font:400 28px/1.15 var(--fonte-apoio);margin-top:2px}.gi-k b i{font-style:normal;color:#F5C23F;font-size:.6em;margin-right:3px}
.gi-k span{font-size:12px;color:#8DA3C0}
.gi-k.ok b{color:#4ADE80}.gi-k.neg b{color:#FF9A9A}
.gi-atalhos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 16px}
.gi-at{background:#0E1E3A;border:1px solid #1B2F52;border-radius:18px;padding:12px 4px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;color:#EAF2FA;font-size:11.5px;font-weight:800}
.gi-at i{font-style:normal;width:40px;height:40px;border-radius:14px;display:grid;place-items:center;font-size:20px;background:rgba(124,196,255,.12)}
.gi-at:active{transform:scale(.96)}
.gi-sec{display:flex;align-items:center;justify-content:space-between;margin:20px 2px 8px}
.gi-sec h3{margin:0;font:400 18px var(--fonte-apoio);letter-spacing:.5px}.gi-sec span{font-size:12px;color:#8DA3C0;font-weight:700}
.gi-card{background:#0E1E3A;border:1px solid #1B2F52;border-radius:20px;padding:14px}
.gi-graf svg{width:100%;height:150px;display:block}
.gi-leg{display:flex;gap:14px;font-size:12px;color:#9DB2CF;margin-top:6px}.gi-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.gi-term{display:flex;align-items:center;gap:14px}
.gi-term svg{width:130px;flex:none}
.gi-term b{display:block;font:400 22px var(--fonte-apoio)}.gi-term p{margin:4px 0 0;font-size:13px;color:#9DB2CF;line-height:1.35}
.gi-eq{display:flex;align-items:center;gap:10px;padding:8px 0}
.gi-eq .gp{font:400 20px var(--fonte-apoio);width:28px;color:#8DA3C0}.gi-eq:first-child .gp{color:#F5C23F}
.gi-eq .gm{flex:1;min-width:0}.gi-eq .gm b{display:block;font-size:14.5px}.gi-eq .gm small{font-size:11.5px;color:#8DA3C0}
.gi-eq .gb{height:8px;border-radius:8px;background:#16305A;margin-top:5px;overflow:hidden}.gi-eq .gb i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#3D8FE0,#7CC4FF);transition:width .6s}
.gi-eq .gv{font:400 18px var(--fonte-apoio);white-space:nowrap}
.gi-al{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #16305A}.gi-al:last-child{border-bottom:0}
.gi-al i{font-style:normal;width:34px;height:34px;flex:none;border-radius:12px;display:grid;place-items:center;background:rgba(255,122,122,.12)}
.gi-al.info i{background:rgba(124,196,255,.12)}
.gi-al b{display:block;font-size:13.5px}.gi-al small{font-size:12px;color:#8DA3C0}
.gi-al button{margin-left:auto;align-self:center;background:#16305A;border:0;color:#EAF2FA;border-radius:10px;padding:6px 10px;font-weight:800;font-size:12px}
.gi-top{display:flex;align-items:center;gap:10px;padding:7px 0}.gi-top .ini{width:34px;height:34px;font-size:12px}
.gi-top b{flex:1;font-size:14px}.gi-top span{font:400 17px var(--fonte-apoio)}
/* ao vivo e mais */
.gv-bloco{background:#0E1E3A;border:1px solid #1B2F52;border-radius:22px;padding:16px;margin-bottom:12px}
.gv-bloco h3{margin:0 0 4px;font:400 20px var(--fonte-apoio)}.gv-bloco>p{margin:0 0 12px;color:#9DB2CF;font-size:13px}
.gv-tres{display:grid;gap:8px}
.gv-bt{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border-radius:16px;padding:12px 14px;border:1px solid #22385E;background:#0A1A33;color:#EAF2FA;font-weight:800;font-size:15px}
.gv-bt i{font-style:normal;width:42px;height:42px;flex:none;border-radius:14px;display:grid;place-items:center;font-size:22px}
.gv-bt small{display:block;font-weight:600;font-size:12px;color:#8DA3C0}
.gv-bt.or i{background:rgba(245,194,63,.15)}.gv-bt.pr i{background:rgba(124,196,255,.15)}.gv-bt.cu i{background:rgba(74,222,128,.13)}.gv-bt.bl i{background:rgba(255,122,122,.15)}
.gv-emerg{border-radius:22px;padding:16px;margin-bottom:12px;background:linear-gradient(160deg,#5A1620,#2E0B12);border:1px solid #FF5A5A}
.gv-em-t{font:400 20px var(--fonte-apoio);color:#FFD9D9}.gv-emerg p{margin:4px 0 12px;color:#FFB9B9;font-size:13px}
.gv-em-bts{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.gv-em{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px;border-radius:20px;border:0;color:#fff;font-weight:900;font-size:14.5px;line-height:1.2;
  background:radial-gradient(circle at 50% 30%,#FF6B6B,#D7263D 60%,#9D0F1F);box-shadow:0 6px 0 #5E0A14,0 0 0 0 rgba(255,90,90,.6);animation:gvPulso 1.8s infinite}
.gv-em.chama{background:radial-gradient(circle at 50% 30%,#FFB35C,#F07B1A 60%,#B4520A);box-shadow:0 6px 0 #6B3005}
.gv-em i{font-style:normal;font-size:34px;width:62px;height:62px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.18)}
.gv-em:active{transform:translateY(4px);box-shadow:0 2px 0 #5E0A14}
@keyframes gvPulso{0%{box-shadow:0 6px 0 #5E0A14,0 0 0 0 rgba(255,90,90,.55)}70%{box-shadow:0 6px 0 #5E0A14,0 0 0 14px rgba(255,90,90,0)}100%{box-shadow:0 6px 0 #5E0A14,0 0 0 0 rgba(255,90,90,0)}}
.gv-oi{margin:6px 2px 0!important;font-size:14px;color:#BFD7F2}.gv-oi.ruim{color:#FFB4A8}#gv-ov{margin:8px 0 0;font-size:20px}
.gv-chuva{position:relative;overflow:hidden;background:linear-gradient(160deg,#123A6B,#0B2348)}
.gv-ops{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}
.gv-ativo{border:1px solid #FF7A7A;background:rgba(255,122,122,.08)}
.gm-grade{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.gm-linha{display:flex;align-items:center;gap:12px;width:100%;margin-top:18px;padding:12px 14px;border-radius:16px;border:1px solid #1B2F52;background:transparent;color:#C7D6EA;text-align:left;font-weight:800;font-size:14px}
.gm-linha i{font-style:normal;font-size:18px;opacity:.8}.gm-linha span{flex:1}.gm-linha small{display:block;font-size:11.5px;color:#8DA3C0;font-weight:600;margin-top:2px}.gm-linha b{font-size:20px;color:#8DA3C0}
.gm-it{display:flex;flex-direction:column;gap:8px;padding:16px 14px;border-radius:20px;background:#0E1E3A;border:1px solid #1B2F52;color:#EAF2FA;text-align:left;font-weight:800;font-size:15px}
.gm-it i{font-style:normal;font-size:26px}.gm-it small{font-weight:600;font-size:12px;color:#8DA3C0}
/* telão (paisagem) */
#gtelao{position:fixed;inset:0;z-index:5200;background:#050D1E;color:#EAF2FA;overflow:hidden}
#gtelao .gt-in{position:absolute;left:50%;top:50%;width:100vw;height:100vh;transform:translate(-50%,-50%);display:grid;grid-template-columns:1.15fr 1fr;grid-template-rows:auto 1fr auto;gap:2.2vh 2.2vw;padding:3.2vh 3vw;
  background:radial-gradient(90% 90% at 20% 0%,#1B3E73 0%,#0A1B38 50%,#050D1E 100%)}
#gtelao.gira .gt-in{width:100vh;height:100vw;transform:translate(-50%,-50%) rotate(90deg)}
#gtelao .gt-cab{grid-column:1/3;display:flex;align-items:center;justify-content:space-between}
#gtelao .gt-cab .wm{font-size:5.2vmin}#gtelao .gt-cab .wm b{color:#EAF2FA}#gtelao .gt-cab .wm i{color:#7CC4FF}
#gtelao .gt-rel{font:400 6vmin var(--fonte-apoio);color:#BFD7F2}
#gtelao .gt-card{background:rgba(255,255,255,.05);border:1px solid rgba(124,196,255,.18);border-radius:2.4vmin;padding:2.4vmin 2.8vmin;min-height:0;overflow:hidden}
#gtelao h4{margin:0 0 1.6vmin;font:400 3.4vmin var(--fonte-apoio);letter-spacing:.3vmin;color:#7CC4FF;text-transform:uppercase}
#gtelao .gt-eq{display:flex;align-items:center;gap:1.6vmin;margin:1.5vmin 0}
#gtelao .gt-eq .p{font:400 4.4vmin var(--fonte-apoio);width:5vmin;color:#8DA3C0}#gtelao .gt-eq:first-of-type .p{color:#F5C23F}
#gtelao .gt-eq .n{flex:1;min-width:0}#gtelao .gt-eq .n b{display:block;font-size:3.2vmin}
#gtelao .gt-eq .b{height:1.5vmin;border-radius:2vmin;background:rgba(255,255,255,.08);margin-top:.8vmin;overflow:hidden}#gtelao .gt-eq .b i{display:block;height:100%;background:linear-gradient(90deg,#3D8FE0,#7CC4FF);transition:width 1s}
#gtelao .gt-eq .v{font:400 4.4vmin var(--fonte-apoio)}
#gtelao .gt-big{font:400 10vmin/1 var(--fonte-apoio)}#gtelao .gt-big i{font-style:normal;color:#F5C23F;font-size:.5em;margin-right:1vmin}
#gtelao .gt-sub{font-size:2.4vmin;color:#9DB2CF}
#gtelao .gt-top{display:flex;align-items:center;gap:1.4vmin;margin:1.1vmin 0;font-size:3vmin}#gtelao .gt-top b{flex:1}#gtelao .gt-top span{font:400 3.4vmin var(--fonte-apoio)}
#gtelao .gt-rodape{grid-column:1/3;height:7vmin;border-radius:2vmin;background:rgba(255,255,255,.05);overflow:hidden;display:flex;align-items:center}
#gtelao .gt-ticker{display:flex;gap:6vmin;white-space:nowrap;font-size:3vmin;animation:gtRola 40s linear infinite;padding-left:100%}
#gtelao .gt-ticker b{color:#4ADE80}
@keyframes gtRola{to{transform:translateX(-100%)}}
#gtelao .gt-x{position:absolute;right:2vmin;top:2vmin;z-index:2;width:6vmin;height:6vmin;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:3vmin}
#gtelao .gt-chuva{position:absolute;inset:0;pointer-events:none;display:grid;place-items:center;font:400 9vmin var(--fonte-apoio);color:#F5C23F;text-shadow:0 0 4vmin rgba(245,194,63,.6)}
/* pessoas */
.gp-filtros{display:flex;gap:6px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}.gp-filtros::-webkit-scrollbar{display:none}
.gp-filtros .chip{white-space:nowrap;flex:none}
.gp-p{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:#0E1E3A;border:1px solid #1B2F52;margin-bottom:8px}
.gp-p .ini{position:relative;flex:none}
.gp-p .ini:after{content:"";position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:#4A5D7C;border:2px solid #0E1E3A}
.gp-p.on .ini:after{background:#4ADE80}.gp-p.hj .ini:after{background:#7CC4FF}
.gp-p .gm{flex:1;min-width:0}.gp-p .gm b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gp-p .gm small{font-size:12px;color:#8DA3C0}
.gp-p .gs{font:400 18px var(--fonte-apoio);white-space:nowrap}
.gp-tags{display:flex;gap:4px;margin-top:3px;flex-wrap:wrap}.gp-tags em{font-style:normal;font-size:10.5px;font-weight:800;padding:2px 6px;border-radius:6px;background:#16305A;color:#C7D6EA}
.gp-tags em.r{background:rgba(255,122,122,.15);color:#FF9A9A}.gp-tags em.a{background:rgba(124,196,255,.15);color:#7CC4FF}
.gf-top{display:flex;align-items:center;gap:12px;margin-bottom:12px}.gf-top .ini{width:56px;height:56px;font-size:18px}
.gf-top b{display:block;font-size:19px}.gf-top small{color:#8DA3C0;font-size:12.5px}
.gf-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
.gf-kpis div{background:#0A1A33;border:1px solid #1B2F52;border-radius:14px;padding:9px 10px}.gf-kpis small{display:block;font-size:10.5px;color:#8DA3C0;font-weight:800;text-transform:uppercase}
.gf-kpis b{font:400 19px var(--fonte-apoio)}
.gf-perm{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0 12px}.gf-perm span{font-size:12.5px;padding:7px 9px;border-radius:10px;background:#0A1A33}
.gf-acoes{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.gf-acoes .btn{margin:0;padding:11px 8px;font-size:13.5px}
.gf-ab{display:flex;gap:6px;margin:10px 0}.gf-ab button{flex:1;padding:8px;border-radius:12px;border:1px solid #22385E;background:none;color:#9DB2CF;font-weight:800}
.gf-ab button.on{background:#EAF2FA;color:#071226;border-color:#EAF2FA}
.gf-lista{max-height:42vh;overflow:auto}
/* histórico */
.gh-dia{font-size:12px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:#7CC4FF;margin:16px 4px 6px}
.gh-it{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;background:#0E1E3A;border:1px solid #1B2F52;margin-bottom:6px}
.gh-it i{font-style:normal;width:36px;height:36px;flex:none;border-radius:12px;display:grid;place-items:center;font-size:17px;background:#16305A}
.gh-it .gm{flex:1;min-width:0}.gh-it .gm b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gh-it .gm small{font-size:11.5px;color:#8DA3C0}
.gh-it .gv{font:400 17px var(--fonte-apoio);white-space:nowrap}.gh-it .gv.mais{color:#4ADE80}.gh-it .gv.menos{color:#FF9A9A}
.gh-it.est{opacity:.5}.gh-it.est .gv{text-decoration:line-through}
.gh-acoes{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0 12px}.gh-acoes .btn{margin:0;font-size:13.5px;padding:11px 8px}
/* pagar */
.gpg-modelos{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;margin-bottom:10px}.gpg-modelos .chip{white-space:nowrap;flex:none}
.gpg-qr{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:8px 0;padding:11px;border-radius:14px;border:1px dashed #3D5F92;background:rgba(124,196,255,.06);color:#EAF2FA;font-weight:800}
/* deslizar para confirmar (gerente) */
.cf-desliza.g{background:linear-gradient(90deg,rgba(124,196,255,calc(.25 + var(--p) * .75)) calc(var(--p) * 100%),#16305A 0)}
.cf-desliza.g .cf-bola{background:radial-gradient(circle at 35% 30%,#FFFFFF,#BFD7F2 60%,#7CC4FF);color:#071226}
.cf-desliza.g.ret{background:linear-gradient(90deg,rgba(255,122,122,calc(.25 + var(--p) * .75)) calc(var(--p) * 100%),#3A1F2A 0)}
`;

/* ---------------------------------------------------- navegação */
const MAIS_ABAS = ["aovivo", "retiro", "eu", "conta", "mais", "telao", "chamados"];
function marcarMais(){ const at = $("#abas-g button.ativa"); $('#abas-g [data-aba="mais"]').classList.toggle("mais-on", !!at && MAIS_ABAS.includes(at.dataset.aba) && at.dataset.aba !== "mais"); }
$$("#abas-g button").forEach(b => b.addEventListener("click", () => {
  marcarMais();
  const a = b.dataset.aba;
  if (a === "inicio") carregarPainel();
  if (a === "aovivo") desenharAoVivo();
  if (a === "mais") desenharMais();
  if (a === "clientes") carregarPessoas();
  if (a === "telao" && window.gDesenharSala) gDesenharSala();
  if (a === "chamados" && window.gDesenharChamados) gDesenharChamados();
  clearInterval(G.timer); G.timer = setInterval(() => { if (document.hidden || !souGerente()) return; const at = $("#abas-g button.ativa");
    if (at && at.dataset.aba === "inicio") carregarPainel(true); if (at && at.dataset.aba === "aovivo") desenharAoVivo(true); }, 15000);
}));
const irPara = a => { const b = $(`#abas-g [data-aba="${a}"]`); if (b) b.click(); };
window.gIrPara = irPara;

/* ---------------------------------------------------- entrada: digital/rosto + boas-vindas */
const BIO_K = () => "agabank_bio_" + (sessao && sessao.nome || "");
async function bioDisponivel(){ const a = AN(); if (a && a.biometriaDisponivel) { try { return (await a.biometriaDisponivel()).ok; } catch (e) { return false; } } return !!window.__bioDemo; }
async function bioPedir(){ const a = AN(); if (a && a.biometria) { try { return (await a.biometria({ titulo: "Entrar no AgaBank", subtitulo: "Painel do gerente" })).ok; } catch (e) { return false; } }
  return window.__bioDemo ? window.__bioDemo() : false; }
const ICO_DIGITAL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 11v3a8 8 0 0 1-1.5 4.5M8.5 7.5A5 5 0 0 1 17 11v2.5a12 12 0 0 1-.7 4M7 11a5 5 0 0 1 .3-1.7M6.2 17a12 12 0 0 0 .8-4.5V11M12 3a8 8 0 0 1 8 8v1.5M4 15.5V11a8 8 0 0 1 3-6.2M14.5 15a14 14 0 0 1-1.6 6M9.5 21a14 14 0 0 0 1-3"/></svg>`;
async function portaoBio(){
  if (!souGerente() || sessionStorage.getItem("agabank_bio_ok")) return true;
  if (localStorage.getItem(BIO_K()) !== "1" || !(await bioDisponivel())) return true;
  return new Promise(res => {
    const el = document.createElement("div"); el.id = "g-bio";
    el.innerHTML = `<div class="gb-icone">${ICO_DIGITAL}</div><h2>${saudacao()}, ${esc(nome1(sessao.nome))}</h2><p>Use a sua digital ou o rosto para abrir o painel do gerente.</p>
      <button class="btn amarelo" id="gb-ok">Entrar com a digital</button><button class="gb-link" id="gb-pin">Entrar com usuário e PIN</button>`;
    document.body.appendChild(el);
    const tenta = async () => { if (await bioPedir()) { sessionStorage.setItem("agabank_bio_ok", "1"); el.remove(); res(true); } };
    $("#gb-ok").onclick = tenta; $("#gb-pin").onclick = () => { el.remove(); sair(true); res(false); };
    setTimeout(tenta, 450);
  });
}
async function oferecerBio(){
  if (!souGerente() || localStorage.getItem(BIO_K()) || !(await bioDisponivel())) return;
  abrirModal(`<div style="text-align:center"><div style="width:84px;height:84px;margin:4px auto 12px;border-radius:50%;display:grid;place-items:center;background:rgba(124,196,255,.14);color:#7CC4FF">${ICO_DIGITAL.replace("<svg", '<svg style="width:46px;height:46px"')}</div>
    <h3>Entrar com a digital?</h3><p>Da próxima vez, o painel abre com a sua digital ou o rosto, sem digitar o PIN.</p></div>
    <button class="btn amarelo" id="gbo-sim">Usar a digital</button><button class="btn claro" id="gbo-nao">Agora não</button>`);
  $("#gbo-sim").onclick = async () => { if (await bioPedir()) { localStorage.setItem(BIO_K(), "1"); sessionStorage.setItem("agabank_bio_ok", "1"); fecharModal(); toast("Pronto! Da próxima vez, é só a digital ✋"); } };
  $("#gbo-nao").onclick = () => { localStorage.setItem(BIO_K(), "0"); fecharModal(); };
}
window.gOferecerBio = oferecerBio;

async function boasVindas(){
  if (!souGerente() || sessionStorage.getItem("agabank_gboas")) return; sessionStorage.setItem("agabank_gboas", "1");
  const el = document.createElement("div"); el.id = "g-boas";
  el.innerHTML = `<div class="gbo-data">${hojeTxt()}</div><h2>${saudacao()}, ${esc(nome1(sessao.nome))}!</h2><p class="gbo-sub">Aqui está o resumo do AgaBank agora.</p>
    <div class="gbo-cards" id="gbo-cards"><div class="gbo-c larga" style="opacity:1"><small>Carregando…</small><b>—</b></div></div><div id="gbo-al"></div>
    <button class="btn amarelo" id="gbo-ok">Entrar no painel</button>`;
  document.body.appendChild(el);
  const fecha = () => { el.classList.add("sai"); setTimeout(() => { el.remove(); oferecerBio(); }, 420); };
  $("#gbo-ok").onclick = fecha;
  try { const p = G.painel || await rpc("ger_painel", { p_token: sessao.token }); G.painel = p; const ac = p.acesso || {};
    const c = (t, v, s, larga, d) => `<div class="gbo-c ${larga ? "larga" : ""}" style="animation-delay:${d}s"><small>${t}</small><b>${v}</b>${s ? `<span>${s}</span>` : ""}</div>`;
    $("#gbo-cards").innerHTML = c("Em circulação", `<i>α$</i> ${fmt(p.circulacao)}`, `${p.clientes} acampantes · média α$ ${fmt(Math.round(p.circulacao / Math.max(1, p.clientes)))} por pessoa`, true, .05)
      + c("Pago hoje", `<i>α$</i> ${fmt(p.pago_hoje)}`, `${p.n_pag_hoje} pagamento(s)`, false, .15) + c("Transferências", fmt(p.n_transf_hoje), `α$ ${fmt(p.transf_hoje)} hoje`, false, .25)
      + c("No app agora", fmt(ac.agora || 0), `${ac.hoje || 0} abriram hoje`, false, .35) + c("Mais rico", p.mais_rico ? esc(nome1(p.mais_rico.nome)) : "—", p.mais_rico ? `α$ ${fmt(p.mais_rico.saldo)}` : "", false, .45);
    const n = (p.alertas || []).length + (ac.sem_perm || 0) + (ac.nunca || 0);
    if (n) $("#gbo-al").innerHTML = `<div class="gbo-alerta">⚠️ <b>${n} ponto(s) de atenção</b> no painel: ${[(p.alertas || []).length ? (p.alertas.length + " alerta(s)") : "", ac.nunca ? ac.nunca + " nunca entraram" : "", ac.sem_perm ? ac.sem_perm + " com permissão faltando" : ""].filter(Boolean).join(" · ")}.</div>`;
  } catch (e) { $("#gbo-cards").innerHTML = ""; }
}

/* ---------------------------------------------------- INÍCIO */
async function carregarPainel(silencioso){
  const el = $("#aba-inicio"); if (!el || !souGerente()) return;
  if (!G.painel && !silencioso) el.innerHTML = `<div class="vazio">Carregando o painel…</div>`;
  try { G.painel = await rpc("ger_painel", { p_token: sessao.token }); desenharPainelG(); } catch (e) { if (!silencioso) el.innerHTML = `<div class="vazio">${esc(e.message)}</div>`; }
}
window.gCarregarPainel = carregarPainel;
function grafHoras(ph){
  const h0 = 6, hs = ph.filter(x => x.h >= h0), max = Math.max(5, ...hs.map(x => x.ganho + x.transf)), W = 340, H = 140, bw = W / hs.length, agora = new Date().getHours();
  let bars = "", lbl = "";
  hs.forEach((x, i) => { const hg = x.ganho / max * (H - 22), ht = x.transf / max * (H - 22), X = i * bw + 2, w = bw - 4;
    bars += `<rect x="${X}" y="${H - 18 - hg}" width="${w}" height="${Math.max(0, hg)}" rx="3" fill="#7CC4FF"/><rect x="${X}" y="${H - 18 - hg - ht}" width="${w}" height="${Math.max(0, ht)}" rx="3" fill="#F5C23F" opacity=".9"/>`;
    if (x.h === agora) bars += `<rect x="${X - 1}" y="2" width="${w + 2}" height="${H - 20}" rx="4" fill="rgba(255,255,255,.06)"/>`;
    if (x.h % 3 === 0) lbl += `<text x="${X + w / 2}" y="${H - 4}" fill="#8DA3C0" font-size="9" text-anchor="middle">${x.h}h</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${bars}${lbl}</svg>`;
}
function termometro(p){
  const media = p.circulacao / Math.max(1, p.clientes), vel = p.transf_hoje / Math.max(1, p.circulacao);
  const niveis = [[15, "Seca", "#7CC4FF", "Pouco Agapix por pessoa. Bom momento para soltar prêmios e animar a economia."],
    [60, "Saudável", "#4ADE80", "Quantidade boa de Agapix circulando. Mantenha o ritmo dos pagamentos."],
    [150, "Aquecida", "#F5C23F", "Bastante dinheiro na mão da galera. Leilão e lojinha vão render bem."],
    [1e9, "Inflação", "#FF7A7A", "Agapix demais circulando. Segure os prêmios e capriche no leilão para tirar dinheiro de circulação."]];
  const n = niveis.find(x => media < x[0]), frac = Math.min(1, media / 200), ang = Math.PI * (1 - frac), cx = 65, cy = 64, r = 52;
  const px = cx + Math.cos(ang) * r, py = cy - Math.sin(ang) * r;
  const arco = (a1, a2, cor) => { const x1 = cx + Math.cos(Math.PI * (1 - a1)) * r, y1 = cy - Math.sin(Math.PI * (1 - a1)) * r, x2 = cx + Math.cos(Math.PI * (1 - a2)) * r, y2 = cy - Math.sin(Math.PI * (1 - a2)) * r;
    return `<path d="M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}" stroke="${cor}" stroke-width="12" fill="none" stroke-linecap="round"/>`; };
  return `<div class="gi-term"><svg viewBox="0 0 130 74">${arco(0, .075, "#7CC4FF")}${arco(.1, .3, "#4ADE80")}${arco(.325, .75, "#F5C23F")}${arco(.775, 1, "#FF7A7A")}
    <line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#EAF2FA" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="7" fill="#EAF2FA"/></svg>
    <div><small style="font-size:11px;letter-spacing:1px;color:#8DA3C0;font-weight:800;text-transform:uppercase">Economia</small><b style="color:${n[2]}">${n[1]}</b>
    <p>Média de α$ ${fmt(Math.round(media))} por pessoa · ${Math.round(vel * 100)}% do dinheiro trocou de mão hoje. ${n[3]}</p></div></div>`;
}
function alertasG(p){
  const ac = p.acesso || {}, l = [];
  (p.alertas || []).forEach(a => l.push(["⚠️", a.titulo, relTempo(a.criado_em), ""]));
  if (ac.nunca) l.push(["🚪", `${ac.nunca} acampante(s) nunca entraram no app`, "Vale ir atrás e ajudar a entrar", "nunca"]);
  if (ac.sem_perm) l.push(["🔕", `${ac.sem_perm} com permissão faltando`, "Podem não receber os avisos", "perm"]);
  if (p.zerados) l.push(["🫙", `${p.zerados} com saldo zerado`, "Uma ajuda pode animar", "zerado"]);
  if (ac.congeladas) l.push(["❄️", `${ac.congeladas} conta(s) congelada(s)`, "Não transferem até você liberar", "cong"]);
  if (p.bloqueio && p.bloqueio.ativo) l.push(["🔒", "O app dos acampantes está bloqueado", esc(p.bloqueio.motivo || ""), "bloq"]);
  return l.length ? l.map(([i, t, s, f]) => `<div class="gi-al ${f && f !== "bloq" ? "info" : ""}"><i>${i}</i><div><b>${esc(t)}</b><small>${s}</small></div>${f ? `<button data-al="${f}">Ver</button>` : ""}</div>`).join("")
    : `<div class="gi-al info"><i>✅</i><div><b>Tudo tranquilo</b><small>Nenhum sinal fora do normal nas últimas 24 h.</small></div></div>`;
}
function desenharPainelG(){
  const p = G.painel, el = $("#aba-inicio"); if (!p || !el) return;
  const ac = p.acesso || {}, maxEq = Math.max(1, ...(p.equipes || []).map(e => e.saldo));
  el.innerHTML = `<div class="gi-topo"><div><small>${hojeTxt()}</small><h1>${saudacao()}, ${esc(nome1(sessao.nome))}</h1></div><span class="gi-vivo"><i></i>${ac.agora || 0} no app</span></div>
    ${window.gAtalhosInicio ? gAtalhosInicio() : ""}
    <div class="gi-sec"><h3>O banco agora</h3></div>
    <div class="gi-hero"><small>Agapix em circulação</small><div class="gi-num"><i>α$</i>${fmt(p.circulacao)}</div><p>${p.clientes} acampantes · média de α$ ${fmt(Math.round(p.circulacao / Math.max(1, p.clientes)))} por pessoa</p></div>
    <div class="gi-kpis">
      <div class="gi-k ok"><small>Pago hoje</small><b><i>α$</i>${fmt(p.pago_hoje)}</b><span>${p.n_pag_hoje} pagamento(s)</span></div>
      <div class="gi-k neg"><small>Retirado hoje</small><b><i>α$</i>${fmt(p.retirado_hoje)}</b><span>leilão, lojinha e multas</span></div>
      <div class="gi-k"><small>Transferências</small><b>${fmt(p.n_transf_hoje)}</b><span>α$ ${fmt(p.transf_hoje)} entre a galera</span></div>
      <div class="gi-k"><small>Mais rico agora</small><b style="font-size:21px">${p.mais_rico ? esc(nome1(p.mais_rico.nome)) : "—"}</b><span>${p.mais_rico ? "α$ " + fmt(p.mais_rico.saldo) + (p.mais_rico.grupo ? " · " + esc(p.mais_rico.grupo) : "") : ""}</span></div>
    </div>
    <div class="gi-sec"><h3>O dia hora a hora</h3><span>Agapix que entrou</span></div>
    <div class="gi-card gi-graf">${grafHoras(p.por_hora || [])}<div class="gi-leg"><span><i style="background:#7CC4FF"></i>Prêmios e pagamentos</span><span><i style="background:#F5C23F"></i>Transferências</span></div></div>
    <div class="gi-sec"><h3>Termômetro</h3></div><div class="gi-card">${termometro(p)}</div>
    <div class="gi-sec"><h3>Ranking das equipes</h3><span>saldo somado</span></div>
    <div class="gi-card">${(p.equipes || []).map((e, i) => `<div class="gi-eq"><span class="gp">${i + 1}º</span><div class="gm"><b>${esc(e.grupo)}</b><small>${e.membros} pessoa(s) · média α$ ${fmt(Math.round(e.saldo / Math.max(1, e.membros)))}</small><div class="gb"><i style="width:${e.saldo / maxEq * 100}%"></i></div></div><span class="gv">α$ ${fmt(e.saldo)}</span></div>`).join("") || `<div class="vazio">Sem equipes ainda.</div>`}</div>
    <div class="gi-sec"><h3>Atenção</h3><span>últimas 24 h</span></div><div class="gi-card">${alertasG(p)}</div>
    <div class="gi-sec"><h3>Maiores saldos</h3></div>
    <div class="gi-card">${(p.top || []).map((t, i) => `<div class="gi-top"><div class="ini">${esc(iniciais(t.nome))}</div><b>${i + 1}. ${esc(t.nome)}</b><span>α$ ${fmt(t.saldo)}</span></div>`).join("") || `<div class="vazio">—</div>`}</div>
    <p style="text-align:center;color:#8DA3C0;font-size:12px;margin-top:16px">Atualiza sozinho a cada 15 s · ${new Date(p.atualizado).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p>`;
  $$("#aba-inicio [data-at]").forEach(b => b.onclick = () => atalho(b.dataset.at));
  $$("#aba-inicio [data-al]").forEach(b => b.onclick = () => { const f = b.dataset.al; if (f === "bloq") { irPara("aovivo"); return; } G.filtro = f; irPara("clientes"); });
  if (window.gLigarInicio) gLigarInicio(); if (window.gAposPainel) gAposPainel();
}
function atalho(a){
  if (a === "pagar") irPara("enviar");
  else if (a === "qr") { irPara("enviar"); setTimeout(escanearPagar, 200); }
  else if (a === "pessoas") irPara("clientes");
  else if (a === "telao") abrirTelao();
  else if (a === "chuva") { irPara("aovivo"); setTimeout(() => { const c = $("#gv-chuva"); if (c) c.scrollIntoView({ behavior: "smooth" }); }, 250); }
  else if (a === "avisos") { irPara("aovivo"); }
  else if (a === "bloq") abrirBloqueio();
  else if (a === "resumo") resumoDoDia();
}
window.gAtalho = atalho;

/* resumo do dia para mandar no grupo da liderança */
async function resumoDoDia(){ if (window.gRelatorioPDF) return gRelatorioPDF();
  return resumoTexto(); }
async function resumoTexto(){
  let p = G.painel; try { p = await rpc("ger_painel", { p_token: sessao.token }); G.painel = p; } catch (e) {}
  if (!p) return toast("Não consegui montar o resumo agora.");
  const eq = (p.equipes || []).slice(0, 5).map((e, i) => `${i + 1}º ${e.grupo}: α$ ${fmt(e.saldo)}`).join("\n");
  const txt = `📊 *Resumo do AgaBank* · ${hojeTxt()}\n\n💰 Em circulação: α$ ${fmt(p.circulacao)} (${p.clientes} acampantes)\n✅ Pago hoje: α$ ${fmt(p.pago_hoje)} em ${p.n_pag_hoje} pagamento(s)\n➖ Retirado hoje: α$ ${fmt(p.retirado_hoje)}\n🔁 Transferências: ${p.n_transf_hoje} (α$ ${fmt(p.transf_hoje)})\n📱 Abriram o app hoje: ${(p.acesso || {}).hoje || 0}\n🏆 Mais rico: ${p.mais_rico ? p.mais_rico.nome + " (α$ " + fmt(p.mais_rico.saldo) + ")" : "—"}\n\n*Equipes*\n${eq}\n\n_Reconectados 2027_`;
  abrirModal(`<h3>Resumo do dia</h3><p>Pronto para mandar no grupo da liderança.</p><textarea id="rd-t" style="min-height:260px;font-size:13px">${esc(semEmoji(txt))}</textarea>
    <button class="btn amarelo" id="rd-env">Compartilhar</button><button class="btn claro" id="rd-cp">Copiar</button><button class="btn claro" onclick="fecharModal()">Fechar</button>`);
  $("#rd-env").onclick = async () => { const t = $("#rd-t").value; try { if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Share) await Capacitor.Plugins.Share.share({ text: t }); else if (navigator.share) await navigator.share({ text: t }); else throw 0; } catch (e) { copiar(t); } };
  $("#rd-cp").onclick = () => copiar($("#rd-t").value);
}
function copiar(t){ try { navigator.clipboard.writeText(t); toast("Copiado!"); } catch (e) { toast("Não deu para copiar."); } }
window.gResumoDoDia = resumoDoDia; window.gResumoTexto = resumoTexto;

/* ---------------------------------------------------- MAIS */
function desenharMais(){ window.gFuncoes && gFuncoes(); if (window.gAposPainel) gAposPainel(); }   // a tela Funções fica em painel.js

/* ---------------------------------------------------- ganchos de entrada do gerente */
const _ini = iniciar;
iniciar = async function(){
  if (sessao && sessao.papel === "gerente") { montarTema(); document.documentElement.classList.add("gtema"); }
  else document.documentElement.classList.remove("gtema");
  _ini();
  if (souGerente()) {
    const sel = $("#tela-gerente .marca small"); if (sel && !sel.querySelector(".g-selo")) sel.insertAdjacentHTML("beforeend", '<span class="g-selo">GERENTE</span>');
    if (await portaoBio()) { boasVindas(); carregarPainel(); }
  }
};
// na conta: ligar/desligar a digital
const contaBt = $('#abas-g [data-aba="conta"]');
if (contaBt) contaBt.addEventListener("click", async () => {
  const box = $("#aba-conta .cartao-papel"); if (!box || $("#g-bio-sw") || !(await bioDisponivel())) return;
  box.insertAdjacentHTML("beforeend", `<label class="lembrar" style="margin-top:12px"><input type="checkbox" id="g-bio-sw" ${localStorage.getItem(BIO_K()) === "1" ? "checked" : ""}><span class="chave"></span>Entrar com a digital ou o rosto</label>`);
  $("#g-bio-sw").onchange = async e => { if (e.target.checked) { if (await bioPedir()) { localStorage.setItem(BIO_K(), "1"); toast("Digital ligada ✋"); } else e.target.checked = false; } else { localStorage.setItem(BIO_K(), "0"); toast("Digital desligada"); } };
});
// sair: limpa o tema e a liberação da digital
const _sair = sair;
sair = function(...a){ document.documentElement.classList.remove("gtema"); sessionStorage.removeItem("agabank_bio_ok"); sessionStorage.removeItem("agabank_gboas"); G.painel = null; return _sair(...a); };

window.__G = G;
window.gDesenharPainel = desenharPainelG;
// as outras partes (Ao vivo, Pessoas, Histórico, Pagar, cliente) ficam em gerente2.js
window.__gHelpers = { G, souGerente, souSub, nome1, relTempo, AN, irPara, hojeTxt, saudacao, copiar };
function desenharAoVivo(s){ window.gDesenharAoVivo && gDesenharAoVivo(s); }
function carregarPessoas(){ window.gCarregarPessoas && gCarregarPessoas(); }
function abrirTelao(){ window.gSalaTelao ? gSalaTelao() : window.gAbrirTelao && gAbrirTelao(); }
function abrirBloqueio(){ window.gAbrirBloqueio && gAbrirBloqueio(); }
function escanearPagar(){ window.gEscanearPagar && gEscanearPagar(); }
})();
