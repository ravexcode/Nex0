<p align="center">
  <img src="public/logos/large.svg" alt="Ravexzero" width="400">
</p>

<p align="center">
  <a href="https://zero.ravexcode.com">Website</a> ·
  <a href="https://zero.ravexcode.com/insiders">Docs</a> ·
  <a href="https://zero.ravexcode.com/insiders/getting-started">Getting started</a> ·
  <a href="https://zero.ravexcode.com/insiders/self-hosting">Self-hosting</a> ·
  <a href="https://zero.ravexcode.com/insiders/mcp">MCP</a> ·
  <a href="https://zero.ravexcode.com/insiders/changelog">Changelog</a> ·
  <a href="https://zero.ravexcode.com/pricing">Pricing</a> ·
  <a href="https://zero.ravexcode.com/support">Support</a>
</p>

> **Note:** this project is source-available. Learn more in [LICENSE.md](LICENSE.md).

# Ravexzero

Ravexzero is a project workspace for developers. It covers projects and teams, tickets, kanban, calendar, ERD diagrams, flowcharts, to-do lists, AI chat, and a remote MCP server.

![Ravexzero dashboard](public/images/dashboard-screenshot.webp)

## Links

| Resource | Link |
| --- | --- |
| Website | [zero.ravexcode.com](https://zero.ravexcode.com) |
| Docs | [/insiders](https://zero.ravexcode.com/insiders) |
| Getting started | [/insiders/getting-started](https://zero.ravexcode.com/insiders/getting-started) |
| Concepts | [/insiders/concepts](https://zero.ravexcode.com/insiders/concepts) |
| Self-hosting | [/insiders/self-hosting](https://zero.ravexcode.com/insiders/self-hosting) |
| MCP docs | [/insiders/mcp](https://zero.ravexcode.com/insiders/mcp) |
| Changelog | [/insiders/changelog](https://zero.ravexcode.com/insiders/changelog) and [CHANGELOG.MD](CHANGELOG.MD) |
| Pricing | [/pricing](https://zero.ravexcode.com/pricing) |
| Support and bug reports | [/support](https://zero.ravexcode.com/support) |
| Contact | [contact@ravexcode.com](mailto:contact@ravexcode.com) |
| Terms of service | [/legal/tos](https://zero.ravexcode.com/legal/tos) |
| Privacy policy | [/legal/privacy-policy](https://zero.ravexcode.com/legal/privacy-policy) |
| License | [LICENSE.md](LICENSE.md) |

## Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4
- pnpm
- Supabase for hosted auth and data, with a local JSON store for development
- Stripe, Resend, and OpenRouter for payments, email, and built-in AI

## Local setup

Requirements: Node.js 22 or newer, and pnpm.

```bash
pnpm install
cp example.env .env
pnpm dev
```

The app runs at [http://localhost:7000](http://localhost:7000).

`example.env` uses placeholder Supabase values (`SUPABASE_URL=dburl`). That enables the local JSON store in `.data/local-store.json`. Sign in with:

- Email: `local@ravexzero.dev`
- Password: `local-dev`

Leave `IS_PRODUCTION` empty for local work. Any non-empty value, including the example word `boolean`, selects the production GitHub OAuth callback.

The seeded local account is on the Enterprise plan, so project tools that the Free plan hides are available.

### Environment

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_KEY` | Server database and auth. Placeholder `dburl` turns on the local store. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Supabase pair listed for client config. |
| `RAVEXZERO_LOCAL_STORE` | Set to `1` to force the local JSON store. |
| `CRYPTO_SK` | At least 32 characters. Encrypts ticket messages and stored AI keys with AES-256-GCM. |
| `MCP_OAUTH_SECRET` | Optional. Signs MCP OAuth tokens; falls back to `CRYPTO_SK`. Production refuses to start MCP auth without one. |
| `ALLOW_PRIVATE_AI_URLS` | Optional. Set to `true` to let custom AI provider URLs reach private networks in production (local Ollama). |
| `IS_PRODUCTION` | Leave empty locally. |
| `API_URL` | Optional. OAuth, signup, checkout, and invite links default to `http://localhost:7000`. |
| `NEXT_PUBLIC_SITE_URL` | Optional public site URL for metadata, sitemap, and MCP docs. |
| `STRIPE_SK`, `WH_STRIPE` | Stripe checkout and webhook. |
| `NEXT_PUBLIC_STRIPE_PK` | Optional. Stripe publishable key, set at build time. Turns on the in-app checkout; without it payments open Stripe's hosted page. |
| `RESEND_API_KEY` | Invite and receipt email. Unset it to skip sending. |
| `OPENROUTER_API_KEY` | Built-in paid AI chat. |
| `GITHUB_TOKEN` | Live GitHub issues. Without it the app uses a local mock. |
| `SLACK_BOT_TOKEN` | Live Slack. Without it the app uses a local mock. |

Placeholder values in `example.env` for Stripe, Resend, and OpenRouter are not live keys. A fake `RESEND_API_KEY` or `OPENROUTER_API_KEY` is treated as configured and then fails against the real service. Unset those variables if you do not have credentials.

A hosted Supabase project needs the `profiles`, `teams`, `payments`, `reports`, and `suggestions` tables. This repository does not ship a SQL schema. Account deletion uses the Supabase admin API, so `SUPABASE_KEY` must be a service role key on a real project.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server on port 7000 |
| `pnpm build` | Production build |
| `pnpm start` | Production server on port 7000 |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript check |

## Docker

The repository includes a Dockerfile for the Next.js app. It does not include Compose, and supporting services are not containerized here.

```bash
docker build -t ravexzero .
docker run --env-file .env -p 7000:7000 ravexzero
```

The image serves the standalone server on port 7000. Pass the same environment the app needs at runtime. The local JSON store writes under `.data` inside the container unless that path is mounted.

## MCP

Ravexzero exposes a remote MCP server at `/mcp` (also `/api/mcp`) for ChatGPT, Muse, Claude Code, and Grok Bot.

Users can connect from Settings → MCP. Public docs are at [`/insiders/mcp`](https://zero.ravexcode.com/insiders/mcp).

For long-lived MCP sessions, create the optional `mcp_sessions` table (`id text primary key`, `access_token text`, `refresh_token text`, `updated_at timestamptz`).
