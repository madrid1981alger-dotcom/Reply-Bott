# NexusBot — Discord Bot with Dashboard

Advanced Discord bot with a full web control panel, economy system, leveling, moderation, ticket system, and more.

## Run & Operate

- `pnpm --filter @workspace/bot run dev` — run the Discord bot (tsx watch)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/dashboard run dev` — run the dashboard frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `DISCORD_BOT_TOKEN`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Bot: discord.js v14, tsx (hot reload)
- API: Express 5 + Discord OAuth2
- DB: PostgreSQL + Drizzle ORM
- Dashboard: React + Vite + Wouter + TanStack Query + shadcn/ui
- Validation: Zod, drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/bot/src/` — Discord bot code
  - `commands/` — 22 slash commands across 8 categories (admin, moderation, economy, leveling, tickets, fun, games, utility)
  - `events/` — Discord event handlers (ready, interactionCreate, messageCreate, guildMemberAdd)
  - `handlers/` — command loader + event loader + slash command registration
  - `managers/` — EconomyManager, LevelingManager, TicketManager
  - `utils/` — EmbedBuilder helpers, permission utils, logger
- `artifacts/api-server/src/` — Express API
  - `routes/auth.ts` — Discord OAuth2 login/callback/me/logout
  - `routes/guilds.ts` — guild config, stats, leaderboard, warnings, tickets
  - `middlewares/auth.ts` — session-based auth middleware
  - `lib/discord-oauth.ts` — Discord API helpers
- `artifacts/dashboard/src/` — React dashboard
- `lib/db/src/schema/` — Drizzle schema (guilds, users, guildMembers, tickets, warnings, levelRoles, sessions)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)

## Architecture decisions

- Session-based auth: Discord OAuth2 tokens stored in DB sessions table, session ID passed as Bearer token
- OAuth2 redirect URI is auto-derived from REPLIT_DEV_DOMAIN / REPLIT_DOMAINS env vars
- Bot slash commands are loaded dynamically from category folders and registered globally on startup
- Economy and leveling data stored per-guild-per-user in guildMembers table
- XP cooldown is in-memory (1 min per user per guild) to avoid DB spam

## Product

- **Discord Bot**: 22 slash commands — moderation (ban/kick/warn/mute/purge), economy (balance/daily/work/pay), leveling (rank/leaderboard), tickets, fun (8ball/coinflip/roll), games (gamble), utility (ping/avatar/serverinfo/userinfo), admin (setup)
- **Dashboard**: Web control panel to manage all bot settings, view stats, moderation logs, leaderboards, and tickets
- **Auto-features**: XP leveling on message, welcome/leave messages, auto-role on join, anti-spam/links/profanity filter

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- OAuth2 redirect URI must match exactly what's registered in Discord Developer Portal
- Slash commands are registered globally (may take up to 1 hour to propagate to all guilds)
- After adding the bot to a server, guild config is auto-created on first `/setup` command
- Bot needs "Message Content Intent" enabled in Discord Developer Portal for XP leveling to work
- `DISCORD_BOT_TOKEN`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` must be set as secrets

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
