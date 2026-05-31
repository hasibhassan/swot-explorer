# Agent Instructions

This project is a POC internal AI strategy tool for population segmentation.

## Product Principles

- Clean, fast, decision-making UX.
- Not a chatbot playground.
- Prefer structured cards, tabs, comparison tables, and readable hierarchy.
- Avoid unnecessary visualization complexity.
- UI should feel like a polished internal strategy product.

## Technical Principles

- Use Next.js App Router, TypeScript, Tailwind, and shadcn/ui.
- Keep components small and typed.
- Use a provider abstraction for LLM calls.
- Mock provider must work without API keys.
- Avoid paid infrastructure by default.
- Prefer Cloudflare-compatible architecture.
- D1 is the intended persistence layer after the local/mock POC.

## Available Tooling Guidance

If available, Codex may use:

- Cloudflare plugin/tooling for deployment guidance and Cloudflare compatibility.
- Browser-use/Chrome tooling for visual QA and responsive UI checks.
- shadcn/ui skill for correct component setup and usage.

Use tools to improve confidence and polish, not to expand scope.

## Avoid

- Postgres unless explicitly requested.
- Agents unless explicitly requested.
- Vector databases unless explicitly requested.
- Graph visualization unless explicitly requested.
- Heavy grid/dashboard libraries unless explicitly requested.
- Durable Objects unless real-time shared state is explicitly required.
- Queues unless async background generation is explicitly required.
- R2 unless large file/blob storage is explicitly required.
- Vectorize unless retrieval over documents is explicitly required.
- Custom MCP servers unless explicitly requested.

## Quality Bar

Before considering work complete:

- Typecheck should pass.
- Lint should pass if configured.
- App should run locally.
- UI should include loading, empty, and error states.
- Browser visual QA should be performed if tooling is available.
- README should explain setup and next steps.
