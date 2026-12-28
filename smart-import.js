// Um único "Enviar documento": a IA descobre o tipo e abre o importador certo.
// A prévia e a confirmação continuam sendo as de cada importador.
(function () {
  'use strict';

  const PROMPT = `Classifique o documento universitário. Responda SOMENTE com JSON: {"tipo":"..."}.
"horario": horário de aulas, com dias da semana e horas.
"historico": histórico escolar, com notas ou situação de disciplinas já cursadas.
"grade": matriz ou fluxograma do curso, disciplinas por período sem notas.
"calendario": calendário acadêmico da universidade, com prazos e feriados.
"outro": qualquer outra coisa.`;

  const DESTINOS = {
    grade:     { nome: 'grade curricular', abrir: () => window.GradeIAImport.openModal('grade'), campo: 'slc-gim-file-input', ler: 'slc-gim-run' },
    calendario: { nome: 'calendário acadêmico', direto: arquivo => window.SLCCalendarioAcademico.importar(arquivo) },
    horario:   { nome: 'horário de aulas', abrir: () => window.ScheduleIAImport.openModal(), campo: 'slc-sim-file-input', ler: 'slc-sim-run' },
    historico: { nome: 'histórico escolar', abrir: () => window.SLCHistorico.importar(), campo: 'sigaa-file', ler: 'sigaa-ai-analyze' }
  };

  // Entrega o arquivo ao importador como se o aluno o tivesse escolhido nele.
  function encaminhar(destino, arquivo) {
    if (destino.direto) return destino.direto(arquivo);
    destino.abrir();
    const campo = document.getElementById(destino.campo);
    const dados = new DataTransfer();
    dados.items.add(arquivo);
    campo.files = dados.files;
    campo.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById(destino.ler)?.click();
  }

  function abrir() {
    document.getElementById('slc-doc')?.remove();
    const fundo = document.createElement('div');
    fundo.id = 'slc-doc';
    fundo.style.cssText = 'position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;';
    fundo.innerHTML = `
      <div role="dialog" aria-modal="true" aria-label="Enviar documento" style="background:var(--bg-secondary);color:var(--text-primary);border:1px solid var(--border);border-radius:14px;padding:20px;width:100%;max-width:420px;">
        <h3 style="margin:0 0 6px;">Enviar documento</h3>
        <p style="margin:0 0 14px;color:var(--text-secondary);font-size:14px;">Grade do curso, horário de aulas, histórico ou calendário acadêmico. Mande o PDF ou uma foto, que o app descobre o que é.</p>
        <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" style="width:100%;">
        <p data-status aria-live="polite" style="min-height:20px;font-size:14px;"></p>
        <button type="button" data-fechar class="btn-secondary" style="width:100%;">Cancelar</button>
      </div>`;
    document.body.appendChild(fundo);
    const status = fundo.querySelector('[data-status]');
    const campo = fundo.querySelector('input');
    fundo.querySelector('[data-fechar]').onclick = () => fundo.remove();

    campo.onchange = async () => {
      const arquivo = campo.files[0];
      if (!arquivo) return;
      campo.disabled = true;
      status.textContent = 'Identificando o documento…';
      try {
        const resposta = await window.GradeIAImport.analyzeFile(arquivo, PROMPT);
        if (!fundo.isConnected) return; // cancelado
        const destino = DESTINOS[resposta?.tipo];
        if (!destino) {
          status.textContent = 'Não reconheci este documento. Por enquanto leio grade do curso, horário, histórico e calendário.';
        } else if (resposta.tipo === 'historico' && !/pdf$/i.test(arquivo.type || arquivo.name)) {
          status.textContent = 'Parece um histórico. Para ele, envie o PDF oficial.';
        } else {
          fundo.remove();
          encaminhar(destino, arquivo);
          window.showToast?.(`Identificado como ${destino.nome}. Confira antes de salvar.`, 'success');
        }
      } catch (erro) {
        status.textContent = erro?.message || 'Não foi possível ler o arquivo. Tente de novo.';
      }
      campo.disabled = false;
      campo.value = '';
    };
  }

  window.SLCDocumento = { abrir };
})();
