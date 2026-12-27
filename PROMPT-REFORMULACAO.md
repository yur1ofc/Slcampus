# Pedido original do dono do projeto (reformulação do SLCampus)

SLCAMPUS — REFORMULAÇÃO COMPLETA DO PRODUTO, UX/UI, AUTOMAÇÃO ACADÊMICA E CORREÇÃO DE BUGS

Você está trabalhando no projeto SLCampus.

Repositório: https://github.com/yur1ofc/Slcampus
Site em produção: https://slcampus.vercel.app

Quero que você faça uma transformação significativa nesse projeto. Não quero apenas uma atualização visual, algumas correções pontuais ou a criação de novas funcionalidades isoladas.

Quero que você analise o projeto inteiro, identifique tudo que está prejudicando a experiência do usuário, corrija os problemas e transforme o SLCampus em um produto realmente útil, moderno, intuitivo e capaz de atrair estudantes universitários.

1. CONTEXTO E PROBLEMA PRINCIPAL

Atualmente, o SLCampus possui diversas funcionalidades, mas existe um problema muito sério: praticamente ninguém utiliza o sistema regularmente, inclusive eu, que sou o próprio desenvolvedor e deveria ser um dos usuários mais frequentes.

O motivo é simples: apesar de possuir muitos recursos, a experiência não é suficientemente intuitiva. Algumas coisas são complicadas, outras exigem configurações ou cadastros manuais demais e o usuário precisa gastar tempo organizando o sistema em vez de simplesmente utilizá-lo.

O objetivo original do projeto era ser um assistente de vida acadêmica.

Eu quero que o estudante consiga abrir o SLCampus e encontrar tudo que precisa saber sobre sua faculdade, sem precisar ficar entrando em várias páginas, procurando datas, cadastrando atividades e organizando manualmente cada informação.

O maior objetivo do produto deve ser automatizar a organização acadêmica e entregar informações importantes diretamente ao estudante.

Imagine um aluno que entra no site, configura sua faculdade e suas matérias e, depois disso, recebe automaticamente:

* Avisos de novas provas.
* Avisos de novos trabalhos.
* Datas de entrega.
* Alterações de prazos.
* Comunicados importantes.
* Mudanças no calendário acadêmico.
* Lembretes de atividades próximas.
* Resumos da sua situação acadêmica.

Ele não deveria precisar cadastrar tudo manualmente.

Quero que o SLCampus trabalhe para o aluno, e não que o aluno tenha que trabalhar para o SLCampus.

⸻

2. PRIMEIRA ETAPA: AUDITORIA COMPLETA DO PROJETO

Antes de modificar qualquer coisa, faça uma análise profunda do repositório.

Não quero que você analise apenas o index.html ou a tela inicial.

Examine:

* Todos os arquivos HTML.
* Todas as folhas CSS.
* Os arquivos JavaScript.
* Os módulos de autenticação.
* A estrutura do Firebase e Firestore.
* Todas as APIs serverless.
* O sistema de notificações.
* O bot do Telegram.
* O Service Worker.
* O sistema PWA.
* Os recursos de inteligência artificial.
* O calendário.
* As funcionalidades administrativas.
* Os documentos e relatórios de auditorias anteriores.
* As integrações existentes.
* Os arquivos antigos e módulos duplicados.

Leia especialmente o CLAUDE.md e respeite todas as regras documentadas nele.

Identifique:

1. Funcionalidades que não funcionam corretamente.
2. Botões que não executam suas ações.
3. Telas com problemas de layout.
4. Problemas de responsividade.
5. Recursos difíceis de encontrar.
6. Funcionalidades redundantes.
7. Fluxos desnecessariamente complicados.
8. Problemas de carregamento.
9. Falhas de persistência e sincronização.
10. Problemas de autenticação.
11. Problemas de notificações.
12. Problemas de desempenho.
13. Problemas de acessibilidade.
14. Problemas de segurança.
15. Recursos que existem no código, mas não estão efetivamente integrados à interface.

Consulte também os relatórios de auditorias anteriores. Não repita trabalhos já concluídos sem necessidade. Verifique se as correções anteriores continuam funcionando.

Crie uma lista de prioridades, classificando os problemas por gravidade e impacto na experiência.

IMPORTANTE: depois da auditoria, não pare para entregar somente um relatório. Quero que você execute as correções e melhorias.

⸻

3. REFORMULAÇÃO COMPLETA DA EXPERIÊNCIA DO USUÁRIO

Essa é uma das partes mais importantes.

O SLCampus precisa deixar de parecer um sistema acadêmico complexo e passar a funcionar como um aplicativo moderno que qualquer universitário consegue utilizar sem precisar aprender a mexer nele.

Quero uma experiência simples, organizada, agradável e muito intuitiva.

3.1. Repensar a navegação

Analise toda a navegação atual.

Identifique quais opções são realmente importantes, quais estão escondidas e quais poderiam ser agrupadas.

O estudante não deveria precisar abrir cinco menus para encontrar uma prova ou cadastrar uma atividade.

Priorize uma navegação com poucas opções principais:

* Início.
* Agenda.
* Atividades.
* Matérias.
* Assistente IA.
* Mais opções.

Adapte essa estrutura ao que já existe no projeto, sem remover funcionalidades importantes.

No celular, a navegação deve ser especialmente simples, com uma barra inferior bem organizada e acessível.

3.2. Dashboard inteligente

A página inicial deve ser uma das melhores partes do produto.

Quero que ela mostre automaticamente as informações mais importantes do estudante.

Por exemplo:

Bom dia! Aqui está sua situação acadêmica.

* Próxima aula.
* Próxima prova.
* Trabalhos pendentes.
* Atividades que vencem em breve.
* Avisos recentes da faculdade.
* Compromissos de hoje.
* Resumo da semana.

Crie uma seção de prioridades que identifique o que merece atenção primeiro.

Exemplo:

* Entrega de trabalho amanhã.
* Prova daqui a três dias.
* Atividade ainda não iniciada.
* Comunicado novo da universidade.

O dashboard deve se adaptar à situação do usuário.

Se não houver nenhuma prova cadastrada, não deixe um card vazio ocupando espaço. Apresente uma orientação útil.

Se o estudante estiver começando a utilizar o sistema, mostre um onboarding simples.

3.3. Simplificação de todas as funcionalidades

Faça uma revisão de cada tela.

Quero que você observe quantos cliques são necessários para realizar tarefas comuns e reduza essa quantidade sempre que possível.

Exemplos:

* Adicionar uma atividade deve ser rápido.
* Concluir uma tarefa deve exigir apenas uma ação.
* Encontrar uma prova deve ser fácil.
* Consultar o calendário deve ser simples.
* Alterar uma matéria não deve exigir navegar por diversos menus.

Evite formulários enormes e excesso de informações simultâneas.

Use informações progressivas: apresente primeiro o essencial e deixe configurações avançadas disponíveis quando necessárias.

⸻

4. PRIORIDADE MÁXIMA: AUTOMAÇÃO ACADÊMICA

Essa é a funcionalidade que pode realmente diferenciar o SLCampus de outros organizadores.

Atualmente, o sistema depende muito de cadastramento manual ou da importação de informações por PDFs, imagens e inteligência artificial.

Quero que você investigue como tornar esse processo automático.

4.1. Integração com o portal acadêmico da universidade

Investigue profundamente como o SLCampus pode identificar automaticamente as atividades acadêmicas publicadas no ambiente virtual da instituição.

Não assuma que existe uma API. Descubra quais integrações são realmente possíveis.

Analise:

* Se existe API oficial.
* Se existe alguma documentação de integração.
* Se o portal disponibiliza calendário ou feeds.
* Se existem notificações por e-mail.
* Se existe algum mecanismo autorizado de exportação.
* Se o ambiente utiliza alguma plataforma acadêmica conhecida.
* Se é possível realizar sincronização autenticada e autorizada pelo próprio estudante.

Não quero depender de uma solução improvisada que funcione apenas em condições específicas.

O comportamento desejado:

O estudante conecta sua conta acadêmica ao SLCampus, mediante autorização, e o sistema passa a identificar automaticamente:

* Novas atividades.
* Novos trabalhos.
* Provas.
* Datas de entrega.
* Avisos dos professores.
* Materiais publicados.
* Alterações nas atividades.
* Cancelamentos.
* Mudanças de prazo.

Essas informações devem ser transformadas em eventos organizados dentro do SLCampus.

Regras fundamentais:

* Não inventar dados quando a fonte não disponibilizar determinada informação.
* Não tentar contornar autenticação, CAPTCHA ou controles de acesso.
* Não armazenar senhas acadêmicas em texto puro.
* Preferir APIs oficiais e mecanismos autorizados.
* Proteger tokens e credenciais no servidor.
* Respeitar os termos de uso do ambiente acadêmico.
* Não permitir que uma conta tenha acesso aos dados de outro estudante.
* Não tornar a integração dependente de uma única universidade quando for possível criar uma arquitetura extensível.

Se não existir integração direta viável, implemente uma estratégia alternativa que realmente reduza o trabalho manual.

4.2. Criar um sistema de sincronização automática

Quero que exista um mecanismo de sincronização periódica.

O sistema deve:

1. Consultar as fontes autorizadas disponíveis.
2. Identificar novas informações.
3. Comparar os dados com os eventos já existentes.
4. Identificar alterações de datas e prazos.
5. Identificar atividades removidas ou canceladas.
6. Evitar eventos duplicados.
7. Atualizar o calendário do estudante.
8. Disparar notificações quando necessário.

Não envie notificações repetidas a cada sincronização.

Implemente identificação única de eventos, histórico de sincronização e controle de alterações.

Quando uma atividade mudar de prazo, o estudante deve receber um aviso explicando o que mudou.

Quando houver dúvida na interpretação de alguma informação, sinalize que ela precisa de confirmação.

4.3. Aproveitar a inteligência artificial para interpretar informações

O projeto já possui recursos de IA e importação de documentos.

Quero aproveitar essa estrutura.

A IA deve conseguir interpretar:

* PDFs publicados pelos professores.
* Fotografias de quadros e avisos.
* Imagens de comunicados.
* Documentos acadêmicos.
* Textos de comunicados.
* Informações extraídas de fontes autorizadas.

Ela deve identificar informações como:

* Nome da atividade.
* Matéria relacionada.
* Professor, quando identificado.
* Data da prova.
* Data de entrega.
* Descrição.
* Instruções.
* Local ou horário, quando informado.

Depois, deve apresentar os dados identificados em uma confirmação rápida antes de salvar quando houver incerteza.

Evite exigir que o aluno preencha novamente todas as informações que a IA já conseguiu identificar.

4.4. Importação simplificada

Mesmo com a automação, quero manter a possibilidade de importar documentos.

Mas a experiência precisa ser muito melhor.

O estudante deve conseguir enviar um PDF ou uma imagem e receber uma interpretação organizada.

Não quero que ele precise escolher previamente entre vários tipos de importação ou entender configurações técnicas.

A IA deve identificar o tipo de documento e direcionar o processamento automaticamente.

⸻

5. TRANSFORMAR O TELEGRAM NO PRINCIPAL CANAL DE NOTIFICAÇÕES

O bot do Telegram já funciona no projeto.

Não quero perder essa integração nem criar outro bot desnecessariamente.

Quero melhorar o que já existe.

O grande diferencial do SLCampus deve ser a capacidade de avisar o estudante sem que ele precise abrir o site.

Exemplos de notificações:

Novo trabalho identificado

Disciplina: Cálculo I
Entrega: 15/01
Descrição: Trabalho publicado pelo professor.

Alteração de prazo

A data de entrega de uma atividade foi modificada.

Data anterior: 12/01.
Nova data: 15/01.

Lembrete de prova

Sua prova de Física I está próxima.

Novo comunicado

Foi identificado um novo comunicado relacionado à sua turma.

Funcionalidades desejadas:

* Notificações automáticas.
* Configuração de antecedência.
* Notificações de provas.
* Notificações de trabalhos.
* Notificações de alterações.
* Resumo diário.
* Resumo semanal.
* Controle de notificações por matéria.
* Possibilidade de silenciar determinados tipos de aviso.
* Prevenção de notificações duplicadas.

Quero também que cada mensagem tenha um link para abrir diretamente o evento correspondente no SLCampus.

Muito importante:

Analise também o sistema de notificações push existente.

Quero que o estudante tenha a possibilidade de receber notificações no celular pelo Telegram e pelas notificações nativas do navegador, quando suportadas.

Não duplique notificações sem necessidade.

Crie uma central de notificações dentro do próprio site, com histórico, status de leitura e acesso aos eventos relacionados.

⸻

6. MELHORIAS VISUAIS — REDESIGN PROFISSIONAL

Quero uma atualização visual significativa.

O sistema deve ter aparência de um produto profissional, moderno e comercializável.

Não quero apenas mudar cores, arredondar cards ou adicionar sombras.

Quero que você repense a composição visual das telas.

Direção visual:

* Design moderno e minimalista.
* Hierarquia visual clara.
* Tipografia consistente.
* Espaçamentos bem definidos.
* Cards organizados.
* Ícones consistentes.
* Animações discretas.
* Transições suaves.
* Excelente contraste.
* Componentes reutilizáveis.
* Aparência profissional tanto no desktop quanto no celular.

Use referências de qualidade de produtos modernos de produtividade e organização.

Não copie a interface de outro produto.

Problemas que devem ser eliminados:

* Abas desalinhadas.
* Cards com alturas inconsistentes sem justificativa.
* Textos cortados.
* Botões fora de posição.
* Elementos sobrepostos.
* Espaçamentos exagerados.
* Modais mal dimensionados.
* Barras de navegação desorganizadas.
* Elementos que ultrapassam a largura da tela.
* Componentes que funcionam no desktop, mas quebram no celular.

Revise globalmente o CSS.

Evite criar novas folhas de estilo com regras conflitantes ou acumular correções improvisadas no final dos arquivos.

Crie uma organização consistente de componentes, variáveis e estilos.

6.1. Experiência mobile

O celular deve ser tratado como prioridade, não como uma adaptação secundária.

Teste:

* iPhone.
* Android.
* Diferentes resoluções.
* Orientação vertical e horizontal.
* Teclado aberto.
* Modais.
* Formulários.
* Navegação.
* Calendário.
* Notificações.

Não pode existir rolagem horizontal indesejada.

6.2. Animações e microinterações

Adicione animações que melhorem a percepção de qualidade:

* Transições entre telas.
* Feedback de carregamento.
* Animação ao concluir tarefas.
* Indicadores de sincronização.
* Estados vazios bem elaborados.
* Feedback visual de sucesso e erro.

Evite animações exageradas que deixem o site lento.

Respeite a preferência por movimento reduzido do sistema operacional.

⸻

7. ONBOARDING: FAZER O ESTUDANTE COMEÇAR SEM DIFICULDADE

O primeiro acesso precisa ser muito mais simples.

Atualmente, um dos motivos pelos quais sistemas acadêmicos não são utilizados é a quantidade de informações que exigem logo no início.

Quero um processo de entrada curto.

O aluno deve conseguir:

1. Criar sua conta.
2. Informar sua universidade.
3. Informar seu curso.
4. Configurar suas disciplinas, preferencialmente por importação automática.
5. Conectar as notificações.
6. Começar a utilizar o sistema.

Não obrigue o aluno a cadastrar dezenas de informações.

Crie uma experiência guiada, com indicadores de progresso e possibilidade de configurar recursos posteriormente.

O usuário deve conseguir utilizar o sistema mesmo sem concluir todas as configurações.

⸻

8. ASSISTENTE DE INTELIGÊNCIA ARTIFICIAL

Analise os recursos de IA existentes e identifique como integrá-los melhor à experiência.

Quero que o assistente funcione como um verdadeiro auxiliar acadêmico.

Ele deve conseguir ajudar o aluno a:

* Entender sua agenda.
* Identificar atividades prioritárias.
* Organizar a semana.
* Preparar-se para provas.
* Criar planos de estudo.
* Resumir materiais.
* Interpretar documentos.
* Encontrar atividades pendentes.
* Consultar informações acadêmicas já cadastradas.

O assistente deve utilizar os dados reais do estudante, respeitando suas permissões.

Não quero um chatbot isolado que não conhece a situação acadêmica do usuário.

Também não quero que a IA invente datas, notas, atividades ou informações.

Quando não encontrar determinada informação, deve informar isso claramente.

⸻

9. DESEMPENHO, ESTABILIDADE E ARQUITETURA

Faça uma revisão técnica completa.

O projeto utiliza JavaScript puro, Firebase, Firestore, APIs serverless e Vercel.

Não introduza frameworks ou dependências grandes sem uma justificativa técnica muito forte.

Analise:

* Carregamento inicial.
* Scripts desnecessários.
* Requisições repetidas.
* Consultas excessivas ao Firestore.
* Listeners duplicados.
* Vazamentos de memória.
* Timers desnecessários.
* Cache.
* Service Worker.
* Sincronização entre dispositivos.
* Tratamento de erros.
* Segurança das APIs.
* Validação de dados.
* Regras do Firestore.

Não altere a estrutura do banco de dados sem analisar os impactos sobre os usuários existentes.

Preserve a compatibilidade com os dados atuais.

Não remova funcionalidades que já funcionam apenas porque seria mais fácil reconstruir o sistema.

Segurança e privacidade

Faça uma revisão de segurança de toda a aplicação.

Especialmente:

* Isolamento de dados por UID.
* Autorização de APIs.
* Validação de tokens.
* Regras do Firestore.
* Proteção de credenciais.
* Proteção contra XSS.
* Rate limiting.
* Validação de entradas.
* Proteção de dados acadêmicos.

Não exponha tokens do Telegram, chaves privadas, credenciais ou informações de usuários.

⸻

10. RECURSOS QUE PODEM AUMENTAR A ATRAÇÃO DE NOVOS USUÁRIOS

Quero que você pense como alguém responsável pelo desenvolvimento de um produto que precisa conquistar estudantes.

Não adianta possuir dezenas de funcionalidades se o estudante não percebe valor nelas.

Priorize recursos que resolvam problemas reais.

Algumas ideias:

Agenda inteligente

Uma agenda que reúna automaticamente provas, trabalhos, aulas e compromissos.

Resumo acadêmico

Uma visão simples de tudo que precisa ser feito hoje, nesta semana e nos próximos dias.

Central de avisos

Uma área que reúna os comunicados encontrados nas fontes conectadas.

Organização automática

Identificação de prioridades conforme prazos e datas.

Histórico de atividades

O aluno consegue consultar o que foi concluído, entregue ou alterado.

Compartilhamento

Possibilidade de compartilhar informações acadêmicas selecionadas com colegas, respeitando a privacidade.

Indicadores úteis

Informações sobre atividades pendentes, próximas avaliações e organização da rotina.

Não implemente todas essas ideias indiscriminadamente. Avalie o que realmente agrega valor e o que pode deixar a aplicação mais complicada.

⸻

11. TESTES OBRIGATÓRIOS

Não considere uma funcionalidade concluída apenas porque o código foi escrito.

Quero testes reais.

Utilize Playwright, quando disponível, e os recursos de teste existentes no projeto.

Teste os principais fluxos:

1. Criar uma conta.
2. Entrar e sair.
3. Recuperar acesso.
4. Configurar o perfil.
5. Cadastrar matérias.
6. Criar atividades.
7. Editar atividades.
8. Excluir atividades.
9. Consultar o calendário.
10. Importar um PDF.
11. Importar uma imagem.
12. Utilizar a IA.
13. Vincular o Telegram.
14. Receber notificações.
15. Sincronizar dados.
16. Utilizar o site no celular.
17. Utilizar o site no desktop.
18. Atualizar a página sem perder informações.

Verifique também o console do navegador e as requisições de rede.

Corrija os problemas encontrados.

Se alguma integração depender de credenciais, configuração externa ou acesso à universidade que você não possui, não simule sucesso. Documente o que falta e deixe a implementação preparada para validação real.

⸻

12. REGRAS IMPORTANTES DE EXECUÇÃO

Quero que você realmente trabalhe no projeto.

Não quero uma resposta com sugestões genéricas.

Siga estas regras:

1. Analise primeiro o código existente.
2. Leia a documentação do projeto.
3. Identifique os problemas.
4. Defina uma estratégia de implementação.
5. Execute as correções.
6. Implemente as melhorias de UX/UI.
7. Melhore a automação acadêmica.
8. Preserve o Telegram.
9. Teste as funcionalidades.
10. Documente as alterações.

Não fique apenas criando documentos explicando o que deveria ser feito.

Não crie versões alternativas de arquivos sem integrar corretamente ao sistema.

Não deixe funcionalidades pela metade.

Não esconda erros usando mensagens de sucesso falsas.

Não remova recursos existentes sem justificativa.

Não faça alterações que comprometam os dados dos usuários.

Não faça commit, push ou deploy em produção sem minha autorização explícita.

Se precisar de configurações externas, identifique exatamente quais variáveis ou permissões são necessárias, sem expor seus valores.

⸻

13. RESULTADO FINAL ESPERADO

Quero que o SLCampus tenha uma identidade clara:

Um assistente acadêmico que organiza a vida universitária automaticamente e avisa o estudante sobre tudo que realmente importa.

O aluno não deve precisar abrir o SLCampus várias vezes por dia para verificar se existe alguma novidade.

O sistema deve trabalhar em segundo plano e enviar informações relevantes.

A experiência deve ser tão simples que um estudante que nunca utilizou o SLCampus consiga entender como funciona em poucos minutos.

A aparência deve transmitir qualidade profissional.

As funcionalidades precisam funcionar de verdade.

A integração com a faculdade precisa ser tratada como prioridade máxima.

Critérios para considerar o trabalho concluído

* Interface reformulada e consistente.
* Experiência mobile excelente.
* Navegação simplificada.
* Bugs críticos corrigidos.
* Dashboard realmente útil.
* Onboarding simplificado.
* Telegram funcionando com notificações automáticas.
* Sistema de sincronização acadêmica implementado dentro das possibilidades reais das fontes disponíveis.
* Importação de documentos simplificada.
* IA integrada ao contexto acadêmico.
* Testes dos principais fluxos executados.
* Documentação atualizada.
* Nenhuma regressão conhecida nas funcionalidades existentes.

INSTRUÇÃO FINAL

Não tenha receio de fazer mudanças profundas quando forem necessárias, mas não confunda uma reformulação profissional com reconstruir tudo do zero.

Quero que você tenha autonomia para identificar problemas que eu não mencionei e implementar melhorias que façam sentido.

Pense como uma equipe formada por:

* Um engenheiro de software sênior.
* Um especialista em UX/UI.
* Um especialista em produtos SaaS.
* Um engenheiro de automação.
* Um especialista em inteligência artificial.
* Um profissional de QA.

A pergunta que deve orientar todas as suas decisões é:

Se um universitário entrar no SLCampus hoje, ele vai perceber valor suficiente para querer continuar utilizando o sistema amanhã?

Se a resposta for não, identifique o motivo e corrija.

Quero um SLCampus muito mais simples, inteligente, automatizado, bonito e confiável.

Faça uma transformação de verdade.