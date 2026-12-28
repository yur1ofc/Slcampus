// Caixas de confirmação do próprio site, no lugar de confirm() e prompt().
// <dialog> já prende o foco, fecha com Esc e é anunciado por leitor de tela.
(function () {
  'use strict';
  let contador = 0;

  function abrir({ mensagem, titulo = 'Confirmar', ok = 'Confirmar', perigo = false, pedirTexto = false }) {
    return new Promise(resolve => {
      const id = 'slc-dialogo-' + (++contador);
      const caixa = document.createElement('dialog');
      caixa.className = 'slc-dialogo';
      caixa.setAttribute('aria-labelledby', id + '-t');
      caixa.setAttribute('aria-describedby', id + '-m');
      caixa.innerHTML = `<form method="dialog">
        <h3 id="${id}-t"></h3><p id="${id}-m"></p>
        ${pedirTexto ? `<input type="text" autocapitalize="characters" autocomplete="off" aria-labelledby="${id}-m">` : ''}
        <div><button value="nao" class="slc-nao">Cancelar</button><button value="sim" class="slc-sim"></button></div></form>`;
      caixa.querySelector('h3').textContent = titulo;
      caixa.querySelector('p').textContent = mensagem;
      const sim = caixa.querySelector('.slc-sim');
      sim.textContent = ok;
      if (perigo) sim.classList.add('slc-perigo');
      const antes = document.activeElement;
      caixa.addEventListener('click', e => { if (e.target === caixa) caixa.close('nao'); });
      caixa.addEventListener('close', () => {
        const confirmou = caixa.returnValue === 'sim';
        const campo = caixa.querySelector('input');
        caixa.remove();
        antes?.focus?.();
        resolve(pedirTexto ? (confirmou ? campo.value : null) : confirmou);
      });
      document.body.appendChild(caixa);
      caixa.showModal();
      // O foco começa no campo ou em Cancelar: Enter sem querer não apaga nada.
      (caixa.querySelector('input') || caixa.querySelector('.slc-nao')).focus();
    });
  }

  const estilo = document.createElement('style');
  estilo.textContent = `
    .slc-dialogo{width:min(400px,calc(100vw - 32px));padding:22px;border:1px solid var(--border,#334155);border-radius:16px;background:var(--bg-secondary,#1e293b);color:var(--text-primary,#f8fafc)}
    .slc-dialogo::backdrop{background:rgba(0,0,0,.6)}
    .slc-dialogo h3{margin:0 0 8px;font-size:18px}
    .slc-dialogo p{margin:0 0 18px;font-size:15px;line-height:1.5;color:var(--text-secondary,#cbd5e1)}
    .slc-dialogo input{width:100%;box-sizing:border-box;margin-bottom:16px;padding:10px;font-size:16px;border-radius:8px;border:1px solid var(--border,#334155);background:var(--bg-primary,#0f172a);color:inherit}
    .slc-dialogo div{display:flex;gap:10px;justify-content:flex-end}
    .slc-dialogo button{min-height:44px;padding:0 18px;border-radius:10px;font:inherit;cursor:pointer;border:1px solid var(--border,#334155);background:transparent;color:inherit}
    .slc-dialogo .slc-sim{background:#2563eb;border-color:#2563eb;color:#fff}
    .slc-dialogo .slc-sim.slc-perigo{background:#dc2626;border-color:#dc2626}`;
  document.head.appendChild(estilo);

  window.SLCConfirm = {
    show(mensagem, opcoes) {
      const perigo = /exclu|apag|perdid|remov|trancar|substitu|desvincul|permanente/i.test(mensagem);
      return abrir({ mensagem, perigo, ...opcoes });
    },
    perguntar(mensagem, opcoes) { return abrir({ mensagem, pedirTexto: true, ...opcoes }); }
  };
})();
