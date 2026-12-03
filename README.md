# Hero Battleground

A browser PvP game (1×1, 2×2 and 3×3 modes are planned). Right now there is: sign up and login,
the hero page, artifacts (the hero's class) and a turn-based battle against a bot on a grid field.

**Stack:** TypeScript, Node.js 22, Express 5, PostgreSQL, deployed on Render.

## What's inside

- `src/server.ts`: entry point; applies migrations and starts the server.
- `src/routes/auth.ts`: `POST /api/auth/register`, `/login`, `/logout`, `GET /api/auth/me`.
- `src/routes/hero.ts`: `GET /api/hero`, the current player's hero.
- `src/routes/artifacts.ts`: `GET /api/artifacts`, `POST /api/artifacts/starter` (pick the first one), `POST /api/artifacts/equip` (switch to one you own).
- `src/routes/battle.ts`: `POST /api/battle` (start a bot battle), `GET /api/battle/current`, `GET /api/battle/:id`, `POST /api/battle/:id/action`.
- `src/game/artifacts.ts`: the catalog of artifacts and skills (names and numbers are changed here).
- `src/game/battle.ts`: battle logic (the server decides everything, the client only sends intents); `src/game/bot.ts`: the bot AI.
- `src/db/migrate.ts`: a simple migrator; applies `migrations/*.sql` files in order and records them in the `schema_migrations` table.
- `src/realtime/chat.ts`: WebSocket `/ws`: online counter and general chat (table `chat_messages`; the last 200 messages of a channel are kept, 20 are shown on login). `postSystemMessage()` writes system lines like "New player: …". Online players are counted in process memory, so it is designed for a single server instance.
- `src/routes/challenges.ts` and `src/services/pvp.ts`: PvP 1×1 challenges: `GET /api/challenges`, `POST /api/challenges` (create), `POST /api/challenges/:id/cancel`, `POST /api/challenges/:id/join` (the battle starts right away). Page `/pvp`. The challenge creator plays the `player` side, the opponent plays the `bot` side (`battles.opponent_hero_id`); each sees the battle from their own side. Turn timer 30 s (`battles.turn_deadline`); a background check every 2 s ends overdue turns and removes challenges older than 10 minutes. Updates arrive over the chat WebSocket (`challenges`, `battle`, `battle-start`). The numbers are in `PVP_RULES`.
- `src/routes/players.ts`: `GET /api/online` (number of players online, no login needed) and `GET /api/heroes/:name` (another hero's profile, page `/heroes/:name`).
- `docs/wiki/*.md` and `docs/CHANGELOG.md`: the game description and changelog for players, page `/wiki` (open without login, API `GET /api/wiki`, `GET /api/wiki/:slug`). Update rules are in `CLAUDE.md`.
- `design/`: art from the designer: sources, 3D, fonts and final images in `design/export/` (copied into the game at `public/img/`). What goes where is in `design/README.md`. Heavy sources (`.psd`, `.blend` and so on) go through Git LFS, see `.gitattributes`.
- `public/`: the `/login`, `/hero` and `/battle` pages (plain HTML + JS, no framework).

## How battle works

- A 10×7 field with a couple of rock obstacles. Movement and range count diagonals (a diagonal = 1 cell).
- Rocks block movement and line of sight: you can't use a skill through them (touching a corner doesn't block).
- In each round, whoever has higher speed moves first (random on a tie).
- Per turn: movement up to N cells (from the artifact and speed), 1 action and 1 bonus action.
- Mana +10 at the start of your turn. Effects: damage, healing, shield, damage over time, stun.
- Battle state is stored in `battles.state` (JSONB). A hero can have only one active battle, and while it lasts, `/` and `/hero` open the battle.
- Bot battles are counted separately (`bot_wins` / `bot_losses`); `wins` / `losses` are kept for PvP.

## Artifacts

- The first artifact is chosen once from the starter ones. You can only switch to one you own.
- An artifact levels up separately from the hero: it gets the same experience per battle, max level 10, each level gives +10% to its bonuses.
- Beating the bot: a 30% chance to get a new artifact and 1–2 shards of a random artifact you don't have yet. 10 shards craft an artifact.
- The bot has the same hero level and the same artifact level as the player.

Passwords are hashed with bcrypt. Sessions are stored in PostgreSQL (table `user_sessions`); the browser only holds an httpOnly cookie.

## Running locally

You need Node.js 20+ and PostgreSQL.

```bash
# 1. Database
createdb hero_battleground

# 2. Settings
cp .env.example .env      # adjust DATABASE_URL if needed

# 3. Dependencies and dev mode
npm install
npm run dev               # http://localhost:3000
```

Migrations are applied automatically on start. Manually: `npm run migrate:dev` (or `npm run migrate` after `npm run build`).

A new migration is a new file `migrations/NNN_description.sql` with the next number. Don't change files that were already applied.

### Postgres via Docker

```bash
docker run -d --name hb-pg -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hero_battleground postgres:16
```

## Deploying to Render

1. In Render: **New → Blueprint**, pick this repository.
2. Render reads `render.yaml` and creates a web service and a PostgreSQL database (free plans). `SESSION_SECRET` is generated automatically, `DATABASE_URL` is filled in from the database.
3. After the deploy, open the service URL and sign up.

Note: the free Render database is deleted after 30 days, and the free service sleeps without traffic.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | run with auto-reload (tsx) |
| `npm run build` | build TypeScript into `dist/` |
| `npm start` | run the built version |
| `npm run typecheck` | type check |
| `npm test` | battle logic tests |
| `npm run migrate` / `migrate:dev` | apply migrations |
