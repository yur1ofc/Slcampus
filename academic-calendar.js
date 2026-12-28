// Calendário acadêmico: importa do PDF, guarda em data.academicEvents e mostra
// as próximas datas no Início e no Calendário.
(function () {
  'use strict';
  const PROMPT = `Leia o calendário acadêmico e responda SOMENTE com JSON:
{"eventos":[{"data":"AAAA-MM-DD","fim":"AAAA-MM-DD ou vazio","titulo":"curto","tipo":"evento ou feriado"}]}
Inclua só o que interessa ao estudante. Não invente datas.`;
  const esc = t => window.escapeHtml(String(t ?? ''));
  const br = d => d.split('-').reverse().join('/');
  const hoje = () => new Date().toLocaleDateString('sv-SE');
  const eventos = () => window.app?.data?.academicEvents || [];

  async function importar(arquivo) {
    const caixa = document.createElement('dialog');
    caixa.className = 'slc-dialogo slc-calendario';
    caixa.setAttribute('aria-label', 'Importar calendário acadêmico');
    caixa.innerHTML = '<h3>Calendário acadêmico</h3><p role="status">Lendo o documento…</p><div><button type="button" class="slc-nao">Cancelar</button></div>';
    document.body.appendChild(caixa);
    caixa.showModal();
    const fechar = () => { caixa.close(); caixa.remove(); };
    caixa.querySelector('button').onclick = fechar;
    caixa.addEventListener('cancel', () => caixa.remove());
    try {
      const resposta = await window.GradeIAImport.analyzeFile(arquivo, PROMPT);
      if (!caixa.isConnected) return;
      const lista = (resposta?.eventos || []).filter(e => /^\d{4}-\d{2}-\d{2}$/.test(e?.data) && e.titulo)
        .sort((a, b) => a.data.localeCompare(b.data));
      if (!lista.length) throw new Error('Não encontrei datas neste documento.');
      caixa.innerHTML = `<h3>Confira as datas</h3><p>Desmarque o que não quiser. Feriados municipais vêm desmarcados.</p>
        <ul style="list-style:none;padding:0;max-height:50vh;overflow:auto">${lista.map((e, i) => `<li><label style="display:flex;gap:10px;padding:6px 0">
          <input type="checkbox" value="${i}" ${e.tipo === 'feriado' ? '' : 'checked'}><span><strong>${br(e.data)}</strong> ${esc(e.titulo)}</span></label></li>`).join('')}</ul>
        <div><button type="button" class="slc-nao">Cancelar</button><button type="button" class="slc-sim">Salvar</button></div>`;
      caixa.querySelector('.slc-nao').onclick = fechar;
      caixa.querySelector('.slc-sim').onclick = async () => {
        const escolhidos = [...caixa.querySelectorAll('input:checked')].map(c => lista[Number(c.value)]);
        const mapa = new Map(eventos().map(e => [e.data + e.titulo, e]));
        escolhidos.forEach(e => mapa.set(e.data + e.titulo, { data: e.data, fim: e.fim || '', titulo: String(e.titulo).slice(0, 160), tipo: e.tipo || 'evento' }));
        const novos = [...mapa.values()].sort((a, b) => a.data.localeCompare(b.data));
        if (!await window.dbService.saveData('academicEvents', novos)) return;
        fechar();
        window.showToast?.(`${escolhidos.length} data(s) salva(s).`, 'success');
        window.app.loadView?.(window.app.currentView);
      };
    } catch (erro) {
      const status = caixa.querySelector('p');
      if (status) status.textContent = erro?.message || 'Não foi possível ler o arquivo.';
    }
  }

  function mostrar() {
    const tela = document.getElementById('view-container');
    const atual = window.app?.currentView;
    if (!tela || !['dashboard', 'calendario'].includes(atual) || tela.querySelector('#slc-datas')) return;
    const proximas = eventos().filter(e => (e.fim || e.data) >= hoje()).slice(0, atual === 'dashboard' ? 4 : 100);
    if (!proximas.length) return;
    const cartao = document.createElement('section');
    cartao.id = 'slc-datas';
    cartao.style.cssText = 'margin:16px 0;padding:16px;border:1px solid var(--border);border-radius:14px;background:var(--bg-secondary)';
    cartao.innerHTML = `<h3 style="margin:0 0 8px">Datas da faculdade</h3><ul style="list-style:none;margin:0;padding:0">${proximas.map(e =>
      `<li style="padding:5px 0"><strong>${br(e.data)}</strong> ${esc(e.titulo)}</li>`).join('')}</ul>`;
    tela.appendChild(cartao);
  }
  new MutationObserver(mostrar).observe(document.body, { childList: true, subtree: true });

  window.SLCCalendarioAcademico = { importar };
})();
