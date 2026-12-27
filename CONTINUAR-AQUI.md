# Continuar daqui (handoff entre sessões do Claude)

## Como retomar
1. Leia, nesta ordem: `CLAUDE.md`, `.claude/rules/`, `PROMPT-REFORMULACAO.md` e este arquivo.
2. Trabalhe na branch `melhorias-reformulacao` (`git fetch origin && git switch melhorias-reformulacao`).
3. Ao fim de cada etapa: commit pequeno, atualize este arquivo e faça push na mesma branch.

## Regras combinadas com o dono
- Falar em português do Brasil, simples e direto. Ele usa iPad.
- Nunca enviar para `main` nem publicar em produção sem o OK explícito dele
  (o que entra na `main` já vai para o site).
- Decisão do dono (27/12): fazer TUDO na branch `melhorias-reformulacao` e publicar de uma vez no final.
- Toda mudança em JS/HTML/CSS: subir `CACHE_VERSION` em `service-worker.js`.
- Não dizer que algo foi testado se não foi.

## Já feito
- [x] (na `main`) "Finalizar Semestre" voltou a salvar: `saveAllData` não envia os campos
      exclusivos do servidor. O dono confirmou que funciona.

## Próximos passos (ordem sugerida; um por vez, em fatias pequenas)
1. [x] (só na branch, falta o OK do dono) "Limpar todos os dados" preserva os campos do servidor.
       Testado com banco simulado; NÃO testado no Firestore nem no navegador.
2. [ ] (parcial) Auditoria (seção 2 do pedido): anotar abaixo os achados por gravidade.
3. [ ] Navegação mobile e dashboard de prioridades (seção 3).
4. [ ] Lembretes pelo Telegram e central de notificações (seção 5), aproveitando o que existe.
5. [ ] Onboarding curto e importação de documento sem escolher o tipo (seções 4.4 e 7).
6. [ ] Integração com o portal da universidade (seção 4.1). O dono é da UFOB (SIGAA), mas o
       site é para o Brasil todo: arquitetura com um conector por portal, SIGAA primeiro. Não inventar API.
7. [ ] Redesign visual e organização do CSS (seção 6).

## Achados da auditoria (em andamento)
Corrigido na branch (testado em Chromium 390px com Firebase FALSO):
- Datas `AAAA-MM-DD` lidas como UTC: no Brasil ficavam 1 dia antes (`exam-study-popup.js`,
  `dashboard-prioritario.js`, `ai-assistant.js`). Usar sempre `parseDateSafe`.
- Aviso de prova empilhava sobre o tutorial e o aviso de cookies.

- Tutorial no celular abria SEM TEXTO (barra inferior escondida por `modal-scroll-fix.js`); e o
  aviso de cookies cobria a barra durante o tutorial.

- **Login preso na landing** (já acontece na `main`): `window.app` era o `<div id="app">` quando o
  Auth respondia antes do `app.js`. Corrigido com `esperarApp()` em `auth.js`. No teste: 2 a 3 de 6
  aberturas antes, 12 de 12 depois. Prioridade para publicar.
- Início: bloco "Próximos 7 dias" (`views.js` → `renderProximosPrazos`, usado em `launch-polish.js`,
  que é o dashboard REAL; `views.js#renderDashboard` é substituído em tempo de execução).
- Seletor de semestre só aparece com semestres arquivados; Feedback no celular foi para o menu Mais.

A fazer (visto na tela, ainda não mexido):
- (feito) Barra inferior agora é Início/Agenda/Atividades/Mentor/Mais; Estudar e Foco em Mais.
  Falta o dono aprovar.
- (feito; testado só o trecho isolado, não no app) O "+" some ao rolar para baixo e volta ao rolar para cima.
- (feito, não testado no navegador) Tarefa sem data não mostra mais "• até" solto.
- (feito, não testado no navegador) Card "Primeiros passos" agora segue o tema.
- (conferido por leitura) `telegram-webhook.js` usa America/Sao_Paulo; não achei o erro de fuso ali.

Testado no navegador falso: criar tarefa e prova; editar, concluir e excluir tarefa (ok).
Lembretes do `api/send-reminders.js` já usam fuso de Brasília (-03:00 fixo; Acre/Amazonas diferem).

Ainda não testado: importação, IA, Telegram, desktop, cadastro.

Como testar: Playwright (Python) + servidor local; interceptar os scripts do Firebase (gstatic) com um
stub em memória, remover `integrity` do `index.html` servido e usar `timezone_id='America/Bahia'`.

## Limitações do ambiente da sessão anterior
- Sem acesso à produção, ao Firebase ou às variáveis da Vercel.
- O emulador do Firestore não baixou (rede bloqueada).

## Auditoria por gravidade (27/12, parcial: leitura do código e buscas automáticas)

**Alta**
- Login preso na landing continua na `main` (corrigido só na branch). Publicar quando o dono aprovar.

**Média**
- `loadView` é envolvido por 16 arquivos: a ordem dos scripts muda o resultado e um ajuste pode
  quebrar outro (ex.: o dashboard real está em `launch-polish.js`). Unificar aos poucos.
- Peso: cerca de 1,8 MB de JS na raiz (sem compressão) e muitos scripts no `index.html`.
  Falta medir o carregamento num celular.

**Baixa**
- 23 linhas com `alert`/`confirm`/`prompt` nativos (13 em `app.js`): trocar por avisos do app.
- `ai-core.js` e `slc-modern.js` não são carregados pelo `index.html`: confirmar antes de remover.

**Verificado sem problema aparente**
- `node --check` passou nos JS; scripts do `index.html` estão no cache offline.
- APIs de PDF (`blob-*`) exigem login e validam o caminho do usuário.

**Ainda não auditado:** regras do Firestore, acessibilidade, importação, IA, Telegram, desktop, cadastro.

## Depois da publicação (27/12)
- A branch foi publicada (PR #1). O dono testou login, conta nova e uso geral: ok.
- Corrigido na branch, falta publicar: tarefas e provas salvam em segundo plano (`database.js`);
  janelas no celular sem deslize lateral (`style.css`). Testado só com simulação, não no app real.
- Publicado: salvar rápido e janelas sem deslize (dono confirmou). Falta confirmar no iPhone:
  topo embaçado no app instalado, janela cortada à direita e campo de data baixo (`style.css`).
- Topo no iPhone ficou com faixa preta dupla na v123; corrigido (falta publicar e confirmar).
- Visual: o dono pediu opinião. Sugestão feita: uma identidade só (azul/roxo do logo, claro e escuro).
  Esperando o OK dele antes de mudar.
- Página inicial e login agora usam azul e roxo do logo e seguem o tema claro/escuro (`landing.css`).
  Topo do iPhone confirmado pelo dono. Falta publicar e ele aprovar o visual.

## Auditoria: regras de acesso e catálogo (27/12)
- `firestore.rules` e `storage.rules` lidas: cada um só acessa os próprios dados; contadores e presença
  só no servidor. Não confirmado se a versão publicada no Firebase é a mesma do repositório.
- Corrigido (falta publicar): o catálogo compartilhado levava as observações pessoais; texto e id
  vindos do catálogo agora são filtrados. Contribuições antigas continuam como estão no banco.
- Baixa: qualquer conta logada cria o primeiro catálogo de um curso; sem limite de envios de
  feedback/contribuições.
- Visual e topo publicados e aprovados pelo dono.

## Primeiro acesso e importação (27/12)
- Novo `smart-import.js`: um só "Enviar documento" (menu "+" e card "Primeiros passos"). Usa 1 uso
  de IA a mais da cota diária para identificar. Testado com IA e importadores SIMULADOS.
- Falta: encurtar o assistente de cadastro (`setup-wizard.js`) e ler calendário/plano de ensino.
- O dono envia os arquivos pelo site do GitHub direto na `main` (publica na hora).
- Corrigido: botões brancos com texto branco em temas de destaque claro (usar `--btn-text` sobre `--accent-*`).
- Histórico: opção "Já terminei o período" (marcada sozinha se o período é anterior ao semestre do perfil).
- Corrigido: importar período encerrado atualiza a grade (aprovadas concluídas, sem "cursando"
  antigo); vão preto na grade vinha da animação de entrada em blocos altos (`scroll-motion.js`).
- Matérias a mais vieram da primeira confirmação do histórico (versão antiga); o dono precisa
  confirmar de novo na v129+. Mentor no iPad e indicador de carregamento corrigidos (v130).
- Corrigido (v131): `saveData` recusava qualquer lista menor (excluir semestre do histórico falhava;
  remoções de matérias podiam não ficar salvas). Feedback escondido no Mentor.
- Próximo: a resposta do Mentor mostra markdown cru (tabelas, ** e ###).
- (v132, branch `mentor-ia-formatacao`, falta o OK do dono) Respostas da IA formatadas com `mdSafe`
  (`utils.js`): chat do Mentor, chat flutuante, "o que fazer agora" e histórico. Histórico do Mentor
  aparecia em ordem invertida; corrigido. Testado em Chromium 390px com resposta simulada.
- A branch `melhorias-reformulacao` ficou para trás da `main`; partir sempre de `origin/main`.
- (branch `lembretes-telegram`, inclui o ajuste do Mentor; falta o OK do dono) Aviso de prova/tarefa
  era descartado se o aluno estivesse em aula na única execução diária (9h). Agora só respeita o sono,
  leva a data e o link no Telegram. Testado chamando `findDueReminders` com dados falsos; NÃO testado
  com envio real. Perguntar se existe cron externo (cron-job.org) além do diário da Vercel.
- Depois: controle por tipo/matéria e resumo semanal; cadastro inicial mais curto.
- (branch `cadastro-curto`, v133, inclui Mentor e lembretes; falta o OK do dono) Cadastro: botão
  "Começar agora e completar depois" (só o passo "quem" obrigatório). Testado no perfil faculdade com
  Firebase falso. O dono confirmou que existe cron externo no cron-job.org.
- A seguir: resto da auditoria (computador, acessibilidade, carregamento), depois SIGAA e visual.
- 27/12 16:57: o dono mandou publicar; Mentor, lembretes e cadastro curto foram para a `main` (f269bc0, v133). Falta ele testar no site.
- 27/12 17:06: branch `cadastro-curto` tem a v134 (histórico antigo do Mentor deixa de aparecer), ainda NÃO publicada. O dono confirmou cadastro curto e semestre OK; Telegram sem teste.
- 27/12 17:08: o dono autorizou publicar direto na `main` depois de testar (regras do Firebase e dados de usuários continuam pedindo aprovação).
- 27/12: v135 — Mentor reabre na última mensagem; ícones 512/maskable saíram do pré-cache. Telas testadas em 1080 e 1440 px sem estouro lateral.
