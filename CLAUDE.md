# SLCampus — Orientação rápida (leia antes de mexer)

App de organização acadêmica (pt-BR): **vanilla JS + CSS, sem framework/bundler**, servido estático na Vercel + Firebase (Auth/Firestore/Storage/App Check) + funções serverless em `api/`.

- Produção: https://slcampus.vercel.app · Projeto Vercel: `slcampus` · Firebase: `study-life-control`
- Repo: https://github.com/yur1ofc/Slcampus

## Regras que SEMPRE valem (detalhadas em `.claude/rules/`)

1. **Produção só com aprovação explícita do usuário** — ver `.claude/rules/deploy.md`.
2. **Nunca commitar/imprimir segredos.** `env-config.js` é gerado no build (`inject-env.js`) e está no `.gitignore` — não editar, não commitar. Chaves web Firebase (`AIza...`) são públicas por design; segredos só em env vars da Vercel.
3. **Todo `<script src>` local do `index.html` precisa estar no `STATIC_ASSETS` do `service-worker.js`** (senão quebra offline). Exceção documentada: scripts lazy (ver `LAZY_SCRIPTS` no fim do `index.html`) ficam no `STATIC_ASSETS` mas são injetados só após o `load` — só adicione lá arquivos que **não** dependem de `DOMContentLoaded`/`app-ready` para inicializar.
4. **Bump de `CACHE_VERSION` em `service-worker.js` a cada mudança em JS/HTML/CSS** — sem isso o cache-first serve arquivos antigos para sempre.
5. Sem ES modules: tudo `defer` + a ordem das declaraciones no `index.html` importa. `theme-engine.js` e `env-config.js` são os únicos sem `defer` (intencional: anti-flash e credenciais antes do SDK).
6. CSP em `vercel.json` usa `unsafe-inline` (scripts inline + handlers `onload`) — não remover sem teste completo da UI.
7. Admin SDK (`firebase-admin`) só em `api/**`. Autorização admin via env (`SLC_ADMIN_EMAILS`/`SLC_ADMIN_UIDS`) + `email_verified`, nunca por campo gravável.
8. Depois de mudar comportamento: **validar no navegador real** (Playwright MCP), não só ler código. Checklist E2E: `.claude/skills/slcampus-e2e-checklist/SKILL.md`.

## Mapa do código

- `index.html` — SPA: landing + app; grafo de dependências dos scripts (fim do arquivo).
- `app.js` / `views.js` — núcleo do app e das views (`loadView`). Vários scripts envelopam `loadView` (cuidado ao mexer).
- `firebase-config.js` — init do SDK + App Check opcional (`FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY`).
- `auth.js`, `database.js`, `security.js` (rate limit), `utils.js` — base.
- `api/` — funções serverless Vercel (`_lib/` = libs compartilhadas; `vercel.json` tem rewrites/rotas).
- `service-worker.js` — PWA cache (estático pré-cacheado + dinâmico).
- `ferramentas/` — páginas de ferramentas isoladas (só carregam `analytics.js`).
- `legacy/` — código antigo movido pra cá; não é servido.
- `docs/` — relatórios e checklists (ex.: `ENV-VARS-VERCEL.md` lista as env vars por nome, `DEPLOY-CHECKLIST.md`).

## Comandos úteis

- Testar local: `python -m http.server 4173 --bind 127.0.0.1` na raiz → http://127.0.0.1:4173
- Validar JS: `node --check <arquivo>` (todos: `find . -name "*.js" -not -path "./node_modules/*" | xargs -n1 node --check`)
- Regras Firestore: `firebase deploy --only firestore:rules --project study-life-control`
- Env vars Vercel (nomes apenas): `vercel env ls --project slcampus` · adicionar: `vercel env add --project slcampus`
- Deploy preview: `vercel deploy --project slcampus` (sem `--prod`) · produção: `vercel deploy --prod --project slcampus`
- Gerar par VAPID (só se NÃO existir na Vercel — trocar invalida assinaturas push existentes): `node scripts/generate-vapid-keys.js`

## Variáveis de ambiente (nomes — valores nunca no repo)

Obrigatórias no build: `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`. Push: `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`/`VAPID_SUBJECT`. App Check: `FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY` + `APPCHECK_ENFORCE=true` (só ligar o enforce DEPOIS da chave existir). Servidor: `FIREBASE_SERVICE_ACCOUNT_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `CRON_SECRET`, `BLOB_READ_WRITE_TOKEN`, `SLC_ADMIN_EMAILS`/`SLC_ADMIN_UIDS`, KV (rate limit). Lista completa: `docs/ENV-VARS-VERCEL.md`.
