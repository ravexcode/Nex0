<p align="center">
  <img src="public/logos/large.svg" alt="Centered image" width="400">
</p>

> **Note: this project is source-avaible. Learn more in LICENSE.md**

# Get started about our project
1. **Languajes used:**
  - Docker
  - TypeScript

2. **Framework used:** NextJS
3. **Architecture:** Screamming architecture
4. **Node compiler** pnpm
5. **Images types**
  - Logos: _SVG_
  - Images: _WEBP_

# MCP
NexZero exposes a remote MCP server at `/mcp` (also `/api/mcp`) for ChatGPT, Muse, Claude Code and Grok Bot.
Users can connect from Settings → MCP connections. Public docs: `/mcp-docs`.
For long-lived MCP sessions, create the optional `mcp_sessions` table (`id text primary key`, `access_token text`, `refresh_token text`, `updated_at timestamptz`).

# Building in locale
``` bash
pnpm docker-build
pnpm docker-run
```
> To know about the dockers running type in the bash: **pnpm what-docker**.

> To kill the docker type: **pnpm docker-kill**.