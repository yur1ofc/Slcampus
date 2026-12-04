# Variáveis de ambiente na Vercel — checklist (SLCampus)

Este arquivo lista **nomes** de variáveis apenas — nunca cole valores/secrets aqui
ou em qualquer arquivo versionado. Configure em: Vercel → Project → Settings →
Environment Variables (Production + Preview, conforme o caso).

## Obrigatórias (build quebra sem elas — `inject-env.js` sai com exit 1)
| Variável | Onde obter | Exposure |
|---|---|---|
| `FIREBASE_API_KEY` | Firebase Console → Project settings → Web app | pública (vai pro client via `env-config.js`) |
| `FIREBASE_AUTH_DOMAIN` | mesmo lugar | pública |
| `FIREBASE_PROJECT_ID` | mesmo lugar | pública |
| `FIREBASE_STORAGE_BUCKET` | mesmo lugar | pública |
| `FIREBASE_MESSAGING_SENDER_ID` | mesmo lugar | pública |
| `FIREBASE_APP_ID` | mesmo lugar | pública |

## Opcionais novas / de hardening
| Variável | Efeito | Onde obter |
|---|---|---|
| `FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY` | ativa App Check no client (`firebase-config.js` já trata) | Firebase Console → App Check → chave reCAPTCHA Enterprise do app web |
| `APPCHECK_ENFORCE=true` | passa a exigir token App Check nas APIs de IA (`api/_lib/appcheck.js`) | defina como literal `true` |
| `VAPID_PUBLIC_KEY` | habilita push no client (`inject-env.js` já injeta) | rode `node scripts/generate-vapid-keys.js` local e copie **só a pública** |
| `VAPID_PRIVATE_KEY` | assina os pushes no servidor | mesma saída do script — **só servidor**, nunca commitar |
| `VAPID_SUBJECT` | contato do VAPID, ex. `mailto:voce@dominio.com` | seu e-mail |

## Já existentes no projeto (server-only — confirme que estão na Vercel)
`FIREBASE_SERVICE_ACCOUNT_KEY` (base64), `GEMINI_API_KEY`, `GROQ_API_KEY`,
`TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `CRON_SECRET`,
`KV_REST_API_URL` / `KV_REST_API_TOKEN` (rate limit; sem eles o rate limit fica
fail-open e a defesa passa a ser a quota Firestore), `SLC_ADMIN_EMAILS` /
`SLC_ADMIN_UIDS` (painel admin), `BLOB_READ_WRITE_TOKEN` (Vercel Blob).

## Regras de segurança
- Nunca commitar `.env*` (já cobertos pelo `.gitignore`).
- `env-config.js` é gerado no build e **não** deve ser commitado (já no `.gitignore`).
- Chaves web do Firebase (`AIza...`) são públicas por design; o que protege o
  projeto são as `firestore.rules` / `storage.rules`.
