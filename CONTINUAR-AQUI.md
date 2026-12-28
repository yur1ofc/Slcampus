# Continuar daqui (handoff entre chats do Claude)

Atualizado em 27/12/2026 17h. Leia: `CLAUDE.md`, `.claude/rules/`, `PROMPT-REFORMULACAO.md` e este arquivo.

## Projeto e dono
- SLCampus: organizador de estudos com lembretes, para todo o Brasil. https://slcampus.vercel.app
- O dono usa iPad, estuda na UFOB (SIGAA). Falar português do Brasil, simples e direto.

## Regras combinadas
- Partir sempre de `origin/main` (`git fetch`); o dono também sobe arquivos direto pelo site do GitHub.
  A branch `melhorias-reformulacao` está velha: não usar.
- 27/12: o dono autorizou publicar direto na `main` depois de testar (a `main` vai para o site).
  Regras do Firebase, dados de usuários e ações destrutivas continuam pedindo aprovação.
- Toda mudança em JS/HTML/CSS: subir `CACHE_VERSION` em `service-worker.js`.
- Não dizer que algo foi testado ou está no ar sem conferir. Sem inventar API ou dados.
- Nunca commitar segredos; não pedir nem guardar senha do portal acadêmico.

## Estado atual (`main`, v135)
- Confirmado pelo dono: finalizar e apagar semestre, cadastro "Começar agora e completar depois",
  visual azul/roxo e topo no iPhone.
- Publicado, falta o dono confirmar:
  - Mentor IA: respostas formatadas, ordem certa, abre na última mensagem. O histórico salvo no
    formato antigo (sem quebras de linha) deixou de aparecer (`slc-ia-history-v2`).
  - Lembretes de prova/tarefa não se perdem quando o aluno está em aula (há cron externo no
    cron-job.org além do diário da Vercel). Nunca testado com envio real no Telegram.
  - Importação única "Enviar documento" (`smart-import.js`): testada só com IA simulada.
- Telas principais testadas em 1080 e 1440 px: sem estouro lateral.

## Próximos passos (um por vez)
1. **SIGAA/UFOB por documento**: pedi ao dono o atestado de matrícula e o histórico em PDF, com CPF e
   dados pessoais cobertos. Ver o que a importação atual erra (matérias, horários, códigos, notas).
   Arquitetura com um conector por portal, SIGAA primeiro.
2. Lentidão: não medida no site real. Perguntar ao dono em que momento demora. Cerca de 500 KB
   comprimidos de JS/CSS; `loadView` é envolvido por muitos scripts (cuidado).
3. Controle de notificações por tipo/matéria e resumo semanal.
4. Acessibilidade; ler calendário acadêmico e plano de ensino; trocar `alert`/`confirm` nativos.

## Pendências de segurança (auditoria parcial)
- Não confirmado se as regras publicadas no Firebase são as do repositório.
- Qualquer conta logada cria o primeiro catálogo de um curso; sem limite de envio de feedback.
- Contribuições antigas ao catálogo podem conter observações pessoais (não mexi no banco).

## Como testar
Playwright (Python) + `python -m http.server 4173`; interceptar os scripts do Firebase (gstatic) com um
stub em memória, remover `integrity` do `index.html` servido, `timezone_id='America/Bahia'`.
Sem acesso à produção, ao Firebase nem às variáveis da Vercel. O stub não fica no repositório: recriar.
- v136: rótulos para leitor de tela nos campos e no botão de enviar do Mentor (verificado nas telas e modais principais; não é uma auditoria completa de acessibilidade).
- v137: atestado de matrícula e histórico do SIGAA/UFOB em PDF são lidos sem IA (`api/_lib/ai-core.js`). Testado com documentos reais, no Chromium, com login e banco simulados. Falta conferir no site. Não testado: outras universidades, Telegram, foto/print. A lista de obrigatórias pendentes do histórico ainda não é importada.
- v138: todas as listas salvam na hora (fila em database.js) e loading-indicator.js mostra carregamento em gravações e chamadas /api. Testado no Chromium com banco simulado; falta conferir no site. Não mudou: abertura do site e excluir matéria (ainda tela de carregamento). Pedidos pendentes: acessibilidade, calendário/plano de ensino, trocar alert/confirm, comparar regras do Firebase.
- v139: confirm()/prompt() trocados por caixas próprias (dialogs.js). Regras do Firestore publicadas, coladas pelo dono em 28/12, conferidas por leitura: iguais às do repositório (não usa Storage).
- v140: calendário acadêmico (academic-calendar.js, data.academicEvents). Leitura sem IA só no formato UFOB; outros dependem da IA (não testado). Sem lembrete no Telegram ainda.
