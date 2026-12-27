# Continuar daqui (handoff entre sessões do Claude)

## Como retomar
1. Leia, nesta ordem: `CLAUDE.md`, `.claude/rules/`, `PROMPT-REFORMULACAO.md` e este arquivo.
2. Trabalhe na branch `melhorias-reformulacao` (`git fetch origin && git switch melhorias-reformulacao`).
3. Ao fim de cada etapa: commit pequeno, atualize este arquivo e faça push na mesma branch.

## Regras combinadas com o dono
- Falar em português do Brasil, simples e direto. Ele usa iPad.
- Nunca enviar para `main` nem publicar em produção sem o OK explícito dele
  (o que entra na `main` já vai para o site).
- Toda mudança em JS/HTML/CSS: subir `CACHE_VERSION` em `service-worker.js`.
- Não dizer que algo foi testado se não foi.

## Já feito
- [x] (na `main`) "Finalizar Semestre" voltou a salvar: `saveAllData` não envia os campos
      exclusivos do servidor. O dono confirmou que funciona.

## Próximos passos (ordem sugerida; um por vez, em fatias pequenas)
1. [ ] "Limpar todos os dados" (`database.js` → `clearAllData`): usa `set` sem merge, o que
       apaga campos do servidor e provavelmente é recusado pelas regras. Não testado.
2. [ ] Auditoria (seção 2 do pedido): anotar abaixo os achados por gravidade.
3. [ ] Navegação mobile e dashboard de prioridades (seção 3).
4. [ ] Lembretes pelo Telegram e central de notificações (seção 5), aproveitando o que existe.
5. [ ] Onboarding curto e importação de documento sem escolher o tipo (seções 4.4 e 7).
6. [ ] Integração com o portal da universidade (seção 4.1). Antes, PERGUNTAR ao dono qual é a
       universidade e qual portal/AVA ela usa. Não inventar API.
7. [ ] Redesign visual e organização do CSS (seção 6).

## Achados da auditoria
(ainda não iniciada)

## Limitações do ambiente da sessão anterior
- Sem acesso à produção, ao Firebase ou às variáveis da Vercel.
- O emulador do Firestore não baixou (rede bloqueada).
