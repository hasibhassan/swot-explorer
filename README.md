# SWOT Explorer

A polished POC internal decision-making tool for population segmentation and AI-generated strategic insights.

The app lets a user choose a product, business objective, and market segment, then generates structured strategy cards across OKRs, strengths, weaknesses, opportunities, threats, positioning, persona, investment, and channels. It also supports local saved runs and side-by-side segment comparison.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react
- Zod
- Mock LLM provider by default
- Local browser persistence for v1

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npm run typecheck
npm run lint
npm run build
npm run cf:build
```

For local Cloudflare preview, use `.dev.vars` for Worker-local values. A safe starter is available in `.dev.vars.example`.

Workers AI preview uses Cloudflare's remote binding path, so Wrangler must be authenticated before `npm run cf:preview` can serve the app with `LLM_PROVIDER=cloudflare`:

```bash
npx wrangler login
# or set CLOUDFLARE_API_TOKEN with permissions for Workers Scripts and Workers AI
npm run cf:preview
```

This repo intentionally does not commit a Cloudflare `account_id`. Each developer should authenticate Wrangler with their own Cloudflare account. If your token can access multiple accounts or Wrangler cannot infer the account, set `CLOUDFLARE_ACCOUNT_ID` in your shell or CI environment instead of committing an account id to `wrangler.jsonc`.

## LLM Providers

The POC runs without API keys in local Next.js development when `LLM_PROVIDER=mock`.
Cloudflare preview/deploy uses Workers AI by default.

```bash
LLM_PROVIDER=mock
```

The provider abstraction lives in `lib/llm/`:

- `index.ts` selects the provider.
- `mock-provider.ts` returns realistic structured JSON-like insight data.
- `cloudflare-provider.ts` calls Workers AI and validates structured JSON output.
- `openai-provider.ts` is a placeholder for a future OpenAI structured-output adapter.
- `schemas.ts` validates insight responses with Zod.

Workers AI default:

```bash
LLM_PROVIDER=cloudflare
WORKERS_AI_MODEL=@cf/meta/llama-3.1-8b-instruct-fast
```

The selected Workers AI model is `@cf/meta/llama-3.1-8b-instruct-fast` because it is a hosted Llama 3.1 8B text-generation model and Cloudflare lists it as compatible with JSON Mode. The provider calls the model once per prompt category with a compact JSON schema, then validates the combined response with Zod. Workers AI usage can incur Cloudflare usage charges, including during local Wrangler preview.

The Cloudflare provider prefers JSON Schema mode and falls back to JSON Object mode if a Workers AI runtime rejects schema mode. Both paths are validated by the same Zod schema before data reaches the UI.

Environment variables:

| Name | Required | Default | Purpose |
| --- | --- | --- | --- |
| `LLM_PROVIDER` | No | `mock` | Selects `mock`, `cloudflare`, or `openai`. |
| `WORKERS_AI_MODEL` | Cloudflare provider only | `@cf/meta/llama-3.1-8b-instruct-fast` | Workers AI text-generation model. |
| `NEXTJS_ENV` | Cloudflare preview only | `production` in Worker preview if unset | Controls which Next.js env files OpenNext loads during local Worker preview. |
| `OPENAI_API_KEY` | Future only | unset | Only needed if `openai-provider.ts` is implemented. |

## Persistence

V1 uses `localStorage` through `lib/storage/local-provider.ts`.

The storage abstraction is intentionally small so Cloudflare D1 can replace local persistence later. The first D1 version should store runs as rows with the `insights` payload as JSON text, then normalize only if the product needs analytics across bullets/categories.

Suggested future D1 tables:

- `runs`: id, product_id, objective_id, segment_id, provider, insights_json, created_at
- `comparisons`: id, name, created_at
- `comparison_runs`: comparison_id, run_id

## Cloudflare-Oriented Deployment Notes

The app is configured for Cloudflare Workers with OpenNext.

Current app-code readiness:

- The only server route is `app/api/insights/route.ts`.
- The server route uses standard Web APIs, `NextResponse`, Zod, `crypto.randomUUID()`, and OpenNext's `getCloudflareContext` only when `LLM_PROVIDER=cloudflare`.
- There are no `fs`, `path`, `Buffer`, `child_process`, native modules, or database drivers in the request path.
- Browser persistence is isolated to the client-side local storage provider.
- No `export const runtime = "edge"` is present; OpenNext for Cloudflare does not require adding the Next edge runtime.

Deployment files:

- `wrangler.jsonc`
- `open-next.config.ts`
- optional generated `cloudflare-env.d.ts`

Do not add D1, R2, Queues, Durable Objects, Vectorize, agents, or custom MCP server bindings unless the matching feature is implemented.

Current `wrangler.jsonc`:

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "main": ".open-next/worker.js",
  "name": "swot-explorer",
  "compatibility_date": "2026-05-29",
  "compatibility_flags": ["nodejs_compat", "global_fetch_strictly_public"],
  "assets": {
    "directory": ".open-next/assets",
    "binding": "ASSETS"
  },
  "ai": {
    "binding": "AI",
    "remote": true
  },
  "vars": {
    "LLM_PROVIDER": "cloudflare",
    "WORKERS_AI_MODEL": "@cf/meta/llama-3.1-8b-instruct-fast"
  }
}
```

Current `open-next.config.ts`:

```ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare"

export default defineCloudflareConfig()
```

Verify the Worker runtime locally before deploying:

```bash
npx wrangler login
npm run cf:preview
```

The committed Wrangler config is account-neutral. Do not add a personal `account_id` before publishing this repo. For local or CI deployments that need an explicit account, use:

```bash
export CLOUDFLARE_ACCOUNT_ID=<your-account-id>
npm run cf:deploy
```

If local preview returns a generic Miniflare/remote-binding AI error, deploy and test the real Worker runtime before changing app code. The deployed runtime is the authoritative path for Cloudflare bindings.

Deploy when preview passes:

```bash
npm run cf:deploy
```

Cloudflare currently documents `nodejs_compat` and a compatibility date of `2024-09-23` or later as required for OpenNext-powered Next.js apps on Workers. The docs also state that Wrangler can auto-detect a Next.js project and generate configuration during deploy, but this repo should keep explicit config once deployment begins so bindings and environment variables are reviewable.

## Future D1 Migration

Do not add D1 for the base POC. When persistence needs to move from browser-local storage to shared storage:

1. Install OpenNext and Wrangler as above.
2. Create a database:

   ```bash
   npx wrangler@latest d1 create swot-explorer
   ```

3. Add the generated binding to `wrangler.jsonc`:

   ```jsonc
   {
     "d1_databases": [
       {
         "binding": "DB",
         "database_name": "swot-explorer",
         "database_id": "<database-id>"
       }
     ]
   }
   ```

4. Create a migration:

   ```bash
   npx wrangler d1 migrations create swot-explorer init_runs
   ```

5. Start with this schema shape:

   ```sql
   CREATE TABLE runs (
     id TEXT PRIMARY KEY,
     product_id TEXT NOT NULL,
     objective_id TEXT NOT NULL,
     segment_id TEXT NOT NULL,
     provider TEXT NOT NULL,
     insights_json TEXT NOT NULL,
     created_at TEXT NOT NULL
   );

   CREATE TABLE comparisons (
     id TEXT PRIMARY KEY,
     name TEXT NOT NULL,
     created_at TEXT NOT NULL
   );

   CREATE TABLE comparison_runs (
     comparison_id TEXT NOT NULL,
     run_id TEXT NOT NULL,
     PRIMARY KEY (comparison_id, run_id)
   );
   ```

6. Apply locally and remotely:

   ```bash
   npx wrangler d1 migrations apply swot-explorer --local
   npx wrangler d1 migrations apply swot-explorer --remote
   ```

7. Implement `lib/storage/d1-provider.ts` behind the existing storage interface.

## Real LLM Provider

Workers AI is implemented through `lib/llm/cloudflare-provider.ts`.

1. Generate Cloudflare env types after changing bindings or vars:

   ```bash
   npm run cf:typegen
   ```

2. Preview with Workers AI:

   ```bash
   npm run cf:preview
   ```

3. Keep `LLM_PROVIDER=mock` as the local `next dev` fallback when you do not want to call Workers AI.

AI Gateway path:

1. Keep the current provider abstraction.
2. Add gateway URL/account/model environment variables only when a real gateway adapter exists.
3. Validate every provider response with the same Zod schema before returning it to the UI.

Potential next bindings:

- D1 binding for saved runs and comparisons.
- AI Gateway route if using an external model provider with Cloudflare observability/caching.

Avoid adding Durable Objects, Queues, R2, Vectorize, agents, or custom MCP servers unless the product requirements change.

## Main Files

- `app/page.tsx` renders the workspace.
- `components/workspace/` contains the product UI.
- `app/api/insights/route.ts` generates a typed run through the provider abstraction.
- `lib/types.ts` defines the core domain model.
- `lib/constants.ts` defines starter products, objectives, and segments.
- `lib/prompts.ts` defines the nine prompt categories.
- `lib/llm/` contains the mock and future provider adapters.
- `lib/storage/` contains local persistence and the future D1 placeholder.
