/* ================= COMPUTADOR: entrada em duas colunas e painel do gerente com menu lateral =================
   Só muda telas largas (1000 px ou mais); no celular nada disso vale. */
(() => {
const cs = document.createElement("style"); cs.textContent = `
@media (min-width:1000px) and (min-height:520px){
/* entrada: a Bíblia de um lado, os botões do outro */
#tela-login:not(.hidden){display:grid!important;grid-template-columns:minmax(0,1.25fr) minmax(420px,1fr);align-items:center;padding:0 5vw 0 0;min-height:100vh}
#tela-login .lg-arte{position:relative;grid-column:1;grid-row:1;width:100%;height:min(86vh,820px)!important;left:auto;margin:0}
#tela-login .lg-baixo{grid-column:2;grid-row:1;max-width:460px;margin:0;padding:24px}
#tela-login .lg-marca{text-align:left}#tela-login .lg-marca .wm{font-size:64px;justify-content:flex-start}#tela-login .lg-marca small{font-size:19px}
#tela-login .lg-pe{justify-content:flex-start}#tela-login .ajuda-login{text-align:left}
#tela-login button{transition:filter .15s,transform .15s}#tela-login .lg-op:hover,#tela-login .btn:hover{filter:brightness(1.09)}

/* painel do gerente */
html.gtema #tela-gerente:not(.hidden){--larg:1160px;--lado:236px;padding-left:var(--lado);box-sizing:border-box;min-height:100vh}
html.gtema #tela-gerente .topo{margin-left:calc(-1*var(--lado));z-index:31}html.gtema #tela-gerente .topo .in{max-width:none;padding-left:24px;padding-right:32px}
html.gtema #tela-gerente .wrap{max-width:var(--larg);padding:26px 36px 60px!important;box-sizing:border-box}
html.gtema #tela-gerente .wrap:not(.hidden){margin:0 auto}
html.gtema #fn-barra{padding:22px 36px 0}

html.gtema #abas-g{position:fixed;left:0;right:auto;top:0;bottom:0;width:var(--lado);padding:92px 14px 20px!important;z-index:30;pointer-events:auto;border-right:1px solid #383E4C!important;background:#191C24!important;overflow:auto;box-sizing:border-box;transform:none!important}
#abas-g:before,#abas-g .tz-pil,#abas-g .mb-f{display:none!important}
html.gtema #abas-g .in,html.gtema.mb-mini #abas-g .in,.mb-mini html.gtema #abas-g .in,.mb-mini #abas-g .in{display:flex!important;flex-direction:column;align-items:stretch;gap:4px;max-width:none!important;height:auto!important;padding:0;border-radius:0;background:none!important;box-shadow:none!important}
#abas-g .in button,.mb-mini #abas-g .in button{flex:none;flex-direction:row!important;justify-content:flex-start!important;gap:13px!important;height:48px!important;padding:0 14px!important;border-radius:13px;font-size:16px!important;transform:none!important}
#abas-g .in button .mb-t,.mb-mini #abas-g .in button .mb-t{height:auto!important;opacity:1!important;line-height:1.2}
#abas-g .in button svg{width:22px;height:22px;transform:none!important}
#abas-g .in button:hover{background:#2A2F3B}#abas-g .in button.ativa,#abas-g .in button.ativa:hover{background:#F5C23F}
html.gtema #tela-gerente #abas-g .in button:not(.ativa),html.gtema #tela-gerente #abas-g .in button:not(.ativa) :is(svg,.mb-t){color:#C6CCD8!important}
html.gtema #tela-gerente #abas-g .in button.ativa,html.gtema #tela-gerente #abas-g .in button.ativa :is(svg,.mb-t){color:#12141A!important}
#abas-g .in button .mb-t{display:flex!important;align-items:center;gap:13px}#abas-g .in button .mb-t svg,#abas-g .in button .mb-t .ic{margin:0!important}
#tela-gerente .tz-busca{width:100%!important;max-width:none!important;cursor:text}#tela-gerente .tz-busca::placeholder{color:#AEB6C5!important}
#abas-g .in .g-pagar-bola,.mb-mini #abas-g .in .g-pagar-bola{width:22px!important;height:22px!important;margin:0!important;background:none!important;box-shadow:none!important;border-radius:0}
body:not(.sub) #abas-g .g-oculta:is([data-aba=aovivo],[data-aba=telao],[data-aba=chamados],[data-aba=conta]){display:flex!important}
#abas-g [data-aba=inicio]{order:1}#abas-g [data-aba=enviar]{order:2}#abas-g [data-aba=clientes]{order:3}#abas-g [data-aba=extrato]{order:4}#abas-g [data-aba=chamados]{order:5}#abas-g [data-aba=aovivo]{order:6}#abas-g [data-aba=telao]{order:7}#abas-g [data-aba=mais]{order:8}#abas-g [data-aba=conta]{order:9}

/* início: blocos em duas colunas */
#aba-inicio:not(.hidden){columns:2;column-gap:28px}
#aba-inicio>*{break-inside:avoid}#aba-inicio>.gi-topo,#aba-inicio>.fn-procura,#aba-inicio>.vazio{column-span:all}
#aba-inicio>.gi-sec{break-after:avoid}#aba-inicio>.fn-procura{margin-bottom:20px}
#aba-inicio .fn-atalhos{grid-template-columns:repeat(4,1fr)!important}
#aba-aovivo:not(.hidden){columns:2;column-gap:22px}#aba-aovivo>*{break-inside:avoid}#aba-aovivo>.gi-topo{column-span:all}
/* pessoas */
#aba-clientes:not(.hidden){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 14px;align-items:center}
#aba-clientes>*{grid-column:1/-1}#aba-clientes>#g-novo{grid-column:1}#aba-clientes>#gp-bts{grid-column:2}#aba-clientes>#gp-quit{grid-column:3}
#aba-clientes>:is(#g-novo,#gp-bts,#gp-quit){margin:14px 0!important}#aba-clientes>#g-novo,#aba-clientes>#gp-quit{min-height:52px}#aba-clientes>#gp-bts .btn{min-height:52px}
#g-clientes{display:grid;grid-template-columns:1fr 1fr;column-gap:0}#g-clientes>.gp-p:nth-child(odd){border-right:1px solid #383E4C}#g-clientes>:not(.gp-p){grid-column:1/-1}
#aba-clientes #gp-filtros{flex-wrap:wrap;overflow:visible}
/* pagar: quem recebe de um lado, valor e motivo do outro */
#aba-enviar:not(.hidden){display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:0 26px;align-items:start;grid-auto-flow:dense}
#aba-enviar>*{grid-column:1/-1}#aba-enviar>.pg-passo:nth-of-type(3),#aba-enviar>.pg-passo:nth-of-type(4){grid-column:1}#aba-enviar>.pg-passo:nth-of-type(5),#aba-enviar>.pg-passo:nth-of-type(6),#aba-enviar>.pg-resumo{grid-column:2}
#aba-enviar>.pg-passo:nth-of-type(3){grid-row:3}#aba-enviar>.pg-passo:nth-of-type(4){grid-row:4/span 3}#aba-enviar>.pg-passo:nth-of-type(5){grid-row:3}#aba-enviar>.pg-passo:nth-of-type(6){grid-row:4}
#aba-enviar>.pg-resumo{grid-row:5;position:sticky!important;top:auto;bottom:24px!important;left:auto!important;right:auto!important;width:auto!important;max-width:none!important;margin:14px 0 0!important;transform:none!important}
/* histórico, telão, chamados, funções, conta */
#tela-gerente #aba-extrato,#tela-gerente #aba-conta{--larg:860px}
#aba-telao:not(.hidden){display:grid;grid-template-columns:minmax(0,430px) minmax(0,1fr);gap:0 28px;align-items:start}#aba-telao>*{grid-column:1/-1}#aba-telao>.gs-noar{grid-column:1;grid-row:3/span 8;position:sticky;top:96px}#aba-telao>.gs-noar~*{grid-column:2}#aba-telao>.gs-dica~.gs-noar{grid-row:4/span 8}
#aba-telao .gs-cenas{grid-template-columns:repeat(3,1fr)}
#aba-chamados .gc-lista{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}#aba-chamados .gc-lista>*{margin:0!important}
#fn-lista{columns:2;column-gap:28px}#fn-lista>section{break-inside:avoid}#aba-mais .fn-chips{flex-wrap:wrap;overflow:visible}
#aba-eu .cards-retiro{grid-template-columns:repeat(4,1fr)}
html.gtema #tela-gerente :is(.gi-k,.gh-it,.gp-p,.gc-card,.gs-cena,.fn-g button,.fn-atalhos button,.fn-pend button):hover{filter:brightness(1.18)}
/* janelas no centro da tela, em vez de subir do rodapé */
html.gtema #modal{align-items:center!important;padding:24px}html.gtema #modal .folha{max-width:600px;border-radius:24px!important;max-height:88vh;padding-bottom:24px}
}
@media (min-width:1700px) and (min-height:800px){html.gtema #tela-gerente:not(.hidden){--larg:1440px;--lado:270px}#g-clientes{grid-template-columns:repeat(3,1fr)}#aba-telao .gs-cenas{grid-template-columns:repeat(4,1fr)}}`; document.head.append(cs);
})();
