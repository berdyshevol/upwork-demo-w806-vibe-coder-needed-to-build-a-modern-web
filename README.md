# IdeaForge

## Live demo

https://upwork-demo-w806-vibe-coder-needed.vercel.app


Turns a plain-English product idea into a structured MVP spec card: one-line pitch, 3-5 core features, suggested screens, and a recommended tech stack.

## What this demonstrates

- A single-page tool: idea input, three preset examples, a "Generate Spec" button, and a resulting spec card.
- A server-side `/api/generate` route handler that wraps the AI call — no provider key is ever hardcoded or read from server environment variables.
- **Bring Your Own Key (BYOK):** an in-header Settings dialog lets a visitor pick a provider (Anthropic, OpenAI, or Google), paste their own API key, and choose a model. The key is stored only in that browser's `localStorage` and is sent only to the visitor's own generate requests — never billed to anyone but the visitor.
- A graceful, seeded fallback: with no key configured (the default state), Generate still works and instantly returns a "Sample"-badged spec instead of an error or a blank screen.
- A "Copy" button that places the generated spec on the clipboard as clean markdown.
- A responsive layout from ~375px mobile widths up through desktop.

## Running locally

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

To try live AI generation, click **Settings**, choose a provider, paste an API key for that provider, pick a model, and Save. Without a key, Generate still works and returns a sample spec.

## Running tests

```bash
pnpm exec playwright install --with-deps chromium   # once
pnpm test
```

Playwright behavioral tests live under `tests/` and cover every acceptance criterion, plus the BYOK gate (no key → sample fallback + hint) and BYOK happy path (mock provider → deterministic "live" spec) — no real API key is required to run the suite.
