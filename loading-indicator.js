// Aviso de "trabalhando" para o site todo: aparece em gravações e chamadas à IA.
(function () {
  'use strict';
  const ativos = [];
  let caixa;

  function desenhar() {
    if (!caixa) {
      const estilo = document.createElement('style');
      estilo.textContent = `
        #slc-ocupado{position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top,0px));z-index:30000;display:none;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:#1e293b;color:#fff;font-size:14px;box-shadow:0 6px 20px rgba(0,0,0,.35);pointer-events:none}
        #slc-ocupado::before,.slc-girando::after{content:"";width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:slc-gira .7s linear infinite}
        .slc-girando::after{display:inline-block;margin-left:8px;vertical-align:middle}
        @keyframes slc-gira{to{transform:rotate(360deg)}}
        @media (prefers-reduced-motion:reduce){#slc-ocupado::before,.slc-girando::after{animation-duration:2s}}`;
      document.head.appendChild(estilo);
      caixa = document.createElement('div');
      caixa.id = 'slc-ocupado';
      caixa.setAttribute('role', 'status');
      document.body.appendChild(caixa);
    }
    const atual = ativos[ativos.length - 1];
    caixa.textContent = atual ? atual.texto : '';
    caixa.style.display = atual ? 'flex' : 'none';
  }

  // Devolve a função que encerra o aviso. Operações muito rápidas não piscam nada.
  window.slcOcupado = function (texto) {
    const item = { texto };
    const espera = setTimeout(() => { ativos.push(item); desenhar(); }, 250);
    return () => {
      clearTimeout(espera);
      const i = ativos.indexOf(item);
      if (i >= 0) { ativos.splice(i, 1); desenhar(); }
    };
  };

  let ultimoBotao = null, quando = 0;
  document.addEventListener('click', e => {
    const botao = e.target.closest?.('button');
    if (botao) { ultimoBotao = botao; quando = Date.now(); }
  }, true);

  const original = window.fetch.bind(window);
  window.fetch = function (entrada, opcoes) {
    const url = typeof entrada === 'string' ? entrada : entrada?.url || String(entrada);
    const metodo = (opcoes?.method || entrada?.method || 'GET').toUpperCase();
    const nossa = new URL(url, location.href);
    if (metodo !== 'POST' || nossa.origin !== location.origin || !nossa.pathname.startsWith('/api/')) return original(entrada, opcoes);
    // Só marca o botão se o pedido veio logo depois do toque nele.
    const botao = Date.now() - quando < 3000 ? ultimoBotao : null;
    botao?.classList.add('slc-girando');
    const fim = window.slcOcupado('Processando… pode levar um pouco');
    return original(entrada, opcoes).finally(() => { fim(); botao?.classList.remove('slc-girando'); });
  };
})();
