# Ma cave à vin

Application Nuxt de gestion de cave, hébergée sur Cloudflare Workers. Les bouteilles sont stockées dans une base D1 via Drizzle ORM (une ligne par bouteille dans `bottles`, associée à son compte et à sa liste par `user_bottles`) et les photos dans un espace KV.

## Développement local

1. Copiez `.env.example` vers `.env` et renseignez `NUXT_APP_SECRET` (`openssl rand -hex 32`).
2. Créez la base locale avec `npm run db:migrate`.
3. Lancez l’application avec `npm run dev`, puis créez votre compte depuis `/login`.

D1 et KV sont simulés sur votre machine, dans `.wrangler/`. Pour tester le Worker compilé, copiez `.env` vers `.dev.vars`, puis lancez `npm run build` et `npm run preview`.

## Déploiement sur Cloudflare

Les liaisons (`DB`, `PHOTOS`, `AUTH_RATE_LIMITER`) sont déclarées dans `wrangler.jsonc`.

```sh
npx wrangler login
npm run db:migrate:remote
npm run deploy
npx wrangler secret put NUXT_APP_SECRET
```

La création de compte est fermée par défaut. Pour ajouter un compte, passez `NUXT_PUBLIC_ALLOW_REGISTRATION` à `"true"` dans `wrangler.jsonc`, déployez, créez le compte, puis revenez à `"false"`.

Il n’y a ni confirmation d’adresse ni réinitialisation de mot de passe par e-mail.

## Reprise des données Supabase

Le projet Supabase doit être actif. `NUXT_DATABASE_URL` est sa chaîne de connexion PostgreSQL.

```sh
NUXT_DATABASE_URL=postgresql://… node scripts/export-supabase.mjs
npx wrangler d1 execute DB --remote --file .migration/data.sql
npx wrangler kv bulk put .migration/photos.json --binding PHOTOS --remote
```

Les mots de passe existants restent valables. Le dossier `.migration/` contient des données personnelles : supprimez-le après l’import.

## Modifier le schéma

Mettez à jour [`server/database/schema.ts`](./server/database/schema.ts), puis :

```sh
npm run db:generate
npm run db:migrate
```

## Organisation du code

Les domaines sont implémentés comme layers Nuxt locaux et déclarés dans `nuxt.config.ts` :

- `layers/cellar` regroupe les composants, composables, store, données et utilitaires de la cave.
- `layers/auth` regroupe les composants et le composable d’authentification.
- `app/pages` contient les routes de l’application ; les accès aux données restent dans les API serveur.

## Vérifications

```sh
npm run typecheck
npm run build
```
