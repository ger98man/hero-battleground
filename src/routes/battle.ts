import { Router, type Request, type Response } from "express";
import type { PoolClient } from "pg";
import { pool } from "../db/pool.js";
import { requireAuth } from "../session.js";
import {
  applyPlayerAction,
  applySideAction,
  BattleError,
  createBattle,
  eventsSince,
  recordEvents,
  other,
  reachableCells,
  skillBlocker,
  startBattle,
  actorQueue,
  activeActor,
  activeStack,
  stackReachable,
  stackTargets,
  unitSkill,
  visibleCells,
  heroSkillTargets,
  type BattleAction,
  type BattleEvent,
  type BattleState,
  type Side,
} from "../game/battle.js";
import { randomBuild, simpleBot } from "../game/bot.js";
import { upgradeHeroSize } from "../game/upgrade.js";
import { combatProfile } from "../game/build.js";
import { defaultArmy, FACTIONS, type ArmyStack } from "../game/factions.js";
import { postSystemMessage, sendToUser, watcherCount } from "../realtime/chat.js";
import { getHeroByUser, grantGuildPoints, grantHeroBattleResult, heroProfile, heroTitle, type HeroRow } from "../services/heroes.js";
import { getGuild, GUILD_RULES, GuildId } from "../game/guilds.js";
import {
  announcePvpResult,
  applyTimeout,
  BATTLE_COLUMNS,
  heroInBattle,
  liveBattlesChanged,
  notifyBattle,
  openChallengeOf,
  savePvp,
  sideOf,
  type BattleRow,
  type PvpRewards,
  type Rewards,
  flushReplaySteps,
  recordStep,
  saveReplaySteps,
} from "../services/pvp.js";
import { diff, recordChange, replayPositions, startReplay, type Replay, type ReplayStep } from "../game/replay.js";

export const battleRouter = Router();
battleRouter.use(requireAuth);


const BOT_NAMES = ["Training Dummy", "Arena Warden", "Nameless Mercenary", "Arena Ghost"];

const flipStatus = (st: BattleState["status"]) => (st === "won" ? "lost" : st === "lost" ? "won" : st);

/**
 * The battle as seen by one side: the viewer is always `units.player`, and `status` is the
 * viewer's result. In PvP the opponent of the challenge creator gets a mirrored copy.
 */
function asSeenBy(s: BattleState, side: Side): BattleState {
  if (side === "player") return s;
  const flipActor = (id: string | undefined) => (id === "player" ? "bot" : id === "bot" ? "player" : id);
  return {
    ...s,
    units: { player: { ...s.units.bot, side: "player" }, bot: { ...s.units.player, side: "bot" } },
    stacks: s.stacks?.map((st) => ({ ...st, side: other(st.side) })),
    turn: other(s.turn),
    active: flipActor(s.active),
    nextTime: { ...s.nextTime, player: s.nextTime.bot, bot: s.nextTime.player },
    tieFirst: other(s.tieFirst),
    status: flipStatus(s.status),
  };
}

function eventsSeenBy(events: BattleEvent[], side: Side): BattleEvent[] {
  if (side === "player") return events;
  return events.map((e) => {
    if (e.type === "end") return { ...e, status: flipStatus(e.status) };
    return "side" in e ? { ...e, side: other(e.side) } : e;
  });
}

/**
 * What the client needs to draw the battle screen, from the viewing hero's side.
 * A spectator (`heroId` null) sees the battle from the left side (the bot battle's hero or the PvP
 * challenge creator), with nothing they could act on: no reachable cells, targets or rewards.
 */
function battleView(row: BattleRow, heroId: number | null) {
  upgradeHeroSize(row.state);
  const spectator = heroId === null;
  const side = spectator ? "player" : sideOf(row, heroId);
  const { feed: _feed, ...state } = row.state;
  const s = asSeenBy(state, side);
  const rewards = spectator ? null : row.mode === "pvp" ? ((row.rewards as PvpRewards | null)?.byHero[heroId] ?? null) : row.rewards;
  const player = s.units.player;
  const myTurn = !spectator && s.status === "active" && s.turn === "player";
  const stack = activeStack(s);
  const heroTurn = myTurn && !stack;
  const stackTurn = myTurn && stack ? stack : undefined;
  return {
    id: row.id,
    mode: row.mode,
    status: s.status,
    rewards,
    spectator,
    state: s,
    /** PvP: number of the last event, to ask for the ones after it (`?since=`). */
    eventSeq: row.state.eventSeq ?? 0,
    /** PvP: when the current turn ends automatically (ISO), and the server clock to correct for drift. */
    turnDeadline: row.turn_deadline ? row.turn_deadline.toISOString() : null,
    serverNow: new Date().toISOString(),
    queue: s.status === "active" ? actorQueue(s, 10) : [],
    active: activeActor(s),
    skills: player.skills.map((id, i) => {
      const sk = unitSkill(id);
      return {
        ...sk,
        basic: i === 0,
        cooldownLeft: player.cooldowns[sk.id] ?? 0,
        blocker: spectator ? "You are watching" : heroTurn ? skillBlocker(player, sk) : stackTurn ? "A stack is moving now" : "It's not your turn",
      };
    }),
    botSkills: s.units.bot.skills.map((id) => {
      const sk = unitSkill(id);
      return { id: sk.id, name: sk.name, icon: sk.icon };
    }),
    reachable: heroTurn
      ? [...reachableCells(s, "player").keys()].map((k) => k.split(",").map(Number))
      : stackTurn ? [...stackReachable(s, stackTurn).keys()].map((k) => k.split(",").map(Number)) : [],
    /** Cells the player can target from the current position (line of sight). */
    visible: heroTurn ? visibleCells(s, "player") : [],
    /** Hero turn: for each enemy skill, enemy cells it can hit now (walking up first if needed). */
    skillTargets: heroTurn ? heroSkillTargets(s, "player") : {},
    /** Stack turn: enemy cells the active stack can attack now. */
    targets: stackTurn ? stackTargets(s, stackTurn) : [],
  };
}

/** The faction hero figure of a hero row, if chosen. */
function figureOf(hero: HeroRow): { faction: string; hero: string } | undefined {
  return hero.faction && hero.faction_hero ? { faction: hero.faction, hero: hero.faction_hero } : undefined;
}

/** A bot gets a random faction, a random hero figure of it and that faction's starting army (if the player has an army). */
function botArmy(hero: HeroRow): { army: ArmyStack[]; figure?: { faction: string; hero: string } } {
  if (!hero.army.length) return { army: [] };
  const faction = FACTIONS[Math.floor(Math.random() * FACTIONS.length)];
  const figure = faction.heroes[Math.floor(Math.random() * faction.heroes.length)];
  return { army: defaultArmy({ faction: faction.id, level: hero.level }), figure: { faction: faction.id, hero: figure.id } };
}

/** Old battles (before classes) cannot be shown. */
const isCurrentFormat = (row: BattleRow) => row.state?.version === 2;

function sendBattle(res: Response, row: BattleRow, heroId: number, events: BattleEvent[] = []) {
  res.json({ battle: battleView(row, heroId), events: eventsSeenBy(events, sideOf(row, heroId)) });
}

/** Battles the hero takes part in, on either side. */
const PARTICIPANT = "(b.hero_id = h.id OR b.opponent_hero_id = h.id)";

/** Start a battle against a bot, or return the one already in progress. */
battleRouter.post("/", async (req, res) => {
  const hero = await getHeroByUser(req.session.userId!);
  if (!hero) {
    res.status(404).json({ error: "Hero not found" });
    return;
  }
  const existing = await pool.query<BattleRow>(
    `SELECT ${BATTLE_COLUMNS} FROM battles b JOIN heroes h ON ${PARTICIPANT} WHERE h.id = $1 AND b.status = 'active'`,
    [hero.id],
  );
  if (existing.rows[0]) return sendBattle(res, existing.rows[0], hero.id);
  if (await openChallengeOf(pool, hero.id)) {
    res.status(409).json({ error: "Cancel your PvP challenge first" });
    return;
  }

  if (!hero.build.classes.length) {
    res.status(400).json({ error: "Choose a faction and a hero first" });
    return;
  }
  const state = createBattle(
    { name: hero.name, level: hero.level, army: hero.army, figure: figureOf(hero), profile: { ...heroProfile(hero), className: heroTitle({ faction: hero.faction, factionHero: hero.faction_hero, build: hero.build }) } },
    {
      name: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)],
      // The bot has the same level, a random legal build and the starting army of a random faction.
      level: hero.level,
      profile: combatProfile(hero.level, randomBuild(hero.level)),
      ...botArmy(hero),
    },
  );
  const replay = startReplay(state);
  const { events, steps: openingSteps } = recordChange(state, () => startBattle(state, simpleBot));
  // Other tabs of this player follow the battle through the event feed, like PvP.
  recordEvents(state, events);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Lock the hero so a PvP challenge cannot be created or joined at the same moment.
    await client.query("SELECT id FROM heroes WHERE id = $1 FOR UPDATE", [hero.id]);
    if ((await heroInBattle(client, hero.id)) || (await openChallengeOf(client, hero.id))) {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "A battle is already on or a PvP challenge is open" });
      return;
    }
    const { rows } = await client.query<BattleRow>(
      `INSERT INTO battles AS b (hero_id, state, replay) VALUES ($1, $2, $3) RETURNING ${BATTLE_COLUMNS}`,
      [hero.id, state, JSON.stringify(replay)],
    );
    await saveReplaySteps(client, rows[0].id, openingSteps);
    await client.query("COMMIT");
    // The player's other tabs (windows, devices) switch to the battle too.
    sendToUser(req.session.userId!, { type: "battle-start", battleId: rows[0].id });
    liveBattlesChanged();
    res.status(201);
    return sendBattle(res, rows[0], hero.id, events);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    // Two clicks at once: the unique index keeps one active battle.
    if ((err as { code?: string }).code === "23505") {
      res.status(409).json({ error: "A battle is already on" });
      return;
    }
    throw err;
  } finally {
    client.release();
  }
});

/** How many battles one page of the history shows. */
const HISTORY_PAGE = 20;

/**
 * The hero's battle history, newest first: bot and PvP battles, finished or still on.
 * `?before=<battle id>` gives the next page, `?mode=pvp|bot` shows one kind only.
 */
battleRouter.get("/history", async (req, res) => {
  const hero = await getHeroByUser(req.session.userId!);
  if (!hero) {
    res.status(404).json({ error: "Hero not found" });
    return;
  }
  const before = Number(req.query.before);
  const mode = req.query.mode === "pvp" || req.query.mode === "bot" ? req.query.mode : null;
  const unit = (side: string) =>
    `b.state->'units'->'${side}'->>'name' AS ${side}_name, (b.state->'units'->'${side}'->>'level')::int AS ${side}_level,
     b.state->'units'->'${side}'->>'className' AS ${side}_class, b.state->'units'->'${side}'->'figure' AS ${side}_figure`;
  const { rows } = await pool.query(
    `SELECT b.id::int, b.mode, b.status, b.hero_id::int, b.opponent_hero_id::int, b.rewards, b.created_at, b.finished_at,
            (b.state->>'round')::int AS round, ${unit("player")}, ${unit("bot")},
            (b.replay IS NOT NULL) AS has_replay
       FROM battles b
      WHERE (b.hero_id = $1 OR b.opponent_hero_id = $1) AND ($2::bigint IS NULL OR b.id < $2)
        AND ($4::text IS NULL OR b.mode = $4)
      ORDER BY b.id DESC LIMIT $3`,
    [hero.id, Number.isInteger(before) && before > 0 ? before : null, HISTORY_PAGE + 1, mode],
  );
  const battles = rows.slice(0, HISTORY_PAGE).map((r) => {
    const side: Side = r.mode === "pvp" && r.opponent_hero_id === hero.id ? "bot" : "player";
    const foe = other(side);
    const status = side === "player" ? r.status : flipStatus(r.status);
    const rewards = r.mode === "pvp" ? (r.rewards as PvpRewards | null)?.byHero[hero.id] ?? null : (r.rewards as Rewards | null);
    return {
      id: r.id,
      mode: r.mode,
      /** "won" / "lost" for the viewer, or "active" while the battle is on. */
      status,
      createdAt: r.created_at,
      finishedAt: r.finished_at,
      rounds: r.round,
      me: { name: r[`${side}_name`], level: r[`${side}_level`], className: r[`${side}_class`], figure: r[`${side}_figure`] },
      opponent: { name: r[`${foe}_name`], level: r[`${foe}_level`], className: r[`${foe}_class`], figure: r[`${foe}_figure`] },
      experience: rewards?.experience ?? null,
      guild: rewards?.guild ? { name: rewards.guild.name, points: rewards.guild.points } : null,
      /** Battles played before replays existed (0.16) cannot be watched again. */
      replay: r.has_replay && r.status !== "active",
    };
  });
  res.json({ battles, more: rows.length > HISTORY_PAGE });
});

/**
 * Replay of a finished battle, from the viewer's side (the viewer is always `units.player`).
 * `start` is the first frame; each step has the events to animate, a patch from the previous frame
 * to the next one (state without the log, the turn queue and the acting actor) and new log lines.
 */
battleRouter.get("/:id/replay", async (req, res) => {
  const { rows } = await pool.query<BattleRow & { viewer: number; replay: Replay | null; created_at: Date }>(
    `SELECT ${BATTLE_COLUMNS}, b.replay, b.created_at, h.id::int AS viewer FROM battles b JOIN heroes h ON ${PARTICIPANT}
      WHERE b.id = $1 AND h.user_id = $2`,
    [Number(req.params.id) || 0, req.session.userId],
  );
  const row = rows[0];
  if (!row) {
    res.status(404).json({ error: "Battle not found" });
    return;
  }
  if (!row.replay || row.status === "active") {
    res.status(404).json({ error: row.status === "active" ? "The battle is still on" : "This battle was played before replays existed" });
    return;
  }
  const { rows: stepRows } = await pool.query<{ step: ReplayStep }>(
    "SELECT step FROM battle_steps WHERE battle_id = $1 ORDER BY seq",
    [row.id],
  );
  // Replays saved in 0.16.0 kept their steps inside `replay`; they were moved to battle_steps by migration 009.
  row.replay.steps = stepRows.map((r) => r.step);
  const side = sideOf(row, row.viewer);
  const frames = replayPositions(row.replay).map(({ state }) => {
    const { log: _log, ...s } = asSeenBy(state, side);
    return { state: s, queue: s.status === "active" ? actorQueue(s as BattleState, 10) : [], active: activeActor(s as BattleState) };
  });
  const skillsOf = (ids: string[]) => ids.map((id) => {
    const sk = unitSkill(id);
    return { id: sk.id, name: sk.name, icon: sk.icon };
  });
  const start = frames[0];
  const rewards = row.mode === "pvp" ? ((row.rewards as PvpRewards | null)?.byHero[row.viewer] ?? null) : row.rewards;
  res.json({
    id: row.id,
    mode: row.mode,
    status: side === "player" ? row.status : flipStatus(row.status as BattleState["status"]),
    createdAt: row.created_at,
    rewards,
    skills: skillsOf(start.state.units.player.skills),
    botSkills: skillsOf(start.state.units.bot.skills),
    start,
    log: row.replay.start.log ?? [],
    steps: row.replay.steps.map((step, i) => ({
      events: eventsSeenBy(step.events, side),
      patch: diff(frames[i] as never, frames[i + 1] as never),
      log: step.log,
    })),
  });
});

/** A bot battle nobody touched for this long is not listed as live (the player left it). */
const LIVE_IDLE_MINUTES = 30;
const LIVE_LIMIT = 50;

/**
 * Battles going on right now, bot and PvP, newest first, for spectators.
 * Abandoned bot battles (no move for LIVE_IDLE_MINUTES) are left out; PvP turns run out on their own.
 */
battleRouter.get("/live", async (req, res) => {
  const hero = await getHeroByUser(req.session.userId!);
  const unit = (side: string) =>
    `b.state->'units'->'${side}'->>'name' AS ${side}_name, (b.state->'units'->'${side}'->>'level')::int AS ${side}_level,
     b.state->'units'->'${side}'->>'className' AS ${side}_class, b.state->'units'->'${side}'->'figure' AS ${side}_figure,
     (b.state->'units'->'${side}'->>'hp')::int AS ${side}_hp, (b.state->'units'->'${side}'->>'maxHp')::int AS ${side}_max_hp`;
  const { rows } = await pool.query(
    `SELECT b.id::int, b.mode, b.hero_id::int, b.opponent_hero_id::int, b.created_at,
            (b.state->>'round')::int AS round, ${unit("player")}, ${unit("bot")}
       FROM battles b
      WHERE b.status = 'active' AND (b.state->>'version')::int = 2
        AND (b.mode = 'pvp' OR b.updated_at > now() - make_interval(mins => $1))
      ORDER BY b.id DESC LIMIT $2`,
    [LIVE_IDLE_MINUTES, LIVE_LIMIT],
  );
  const fighter = (r: Record<string, unknown>, side: string) => ({
    name: r[`${side}_name`],
    level: r[`${side}_level`],
    className: r[`${side}_class`],
    figure: r[`${side}_figure`],
    hp: r[`${side}_hp`],
    maxHp: r[`${side}_max_hp`],
  });
  res.json({
    battles: rows.map((r) => ({
      id: r.id,
      mode: r.mode,
      createdAt: r.created_at,
      rounds: r.round,
      left: fighter(r, "player"),
      right: fighter(r, "bot"),
      spectators: watcherCount(r.id),
      /** The viewer fights in this battle (they open it from the Battle screen, not as a spectator). */
      own: Boolean(hero && (r.hero_id === hero.id || r.opponent_hero_id === hero.id)),
    })),
  });
});

/**
 * A battle as a spectator sees it: anyone logged in, read-only, from the left side. Shows exactly
 * what the fighters see on the field and in the log; the battle chat stays private to the fighters.
 * `?since=N` also returns the events after N, so the spectator's screen can animate them.
 */
battleRouter.get("/:id/watch", async (req, res) => {
  const { rows } = await pool.query<BattleRow & { own: boolean }>(
    `SELECT ${BATTLE_COLUMNS},
            EXISTS (SELECT 1 FROM heroes h WHERE h.user_id = $2 AND ${PARTICIPANT}) AS own
       FROM battles b WHERE b.id = $1`,
    [Number(req.params.id) || 0, req.session.userId],
  );
  const row = rows[0];
  if (!row || !isCurrentFormat(row)) {
    res.status(404).json({ error: "Battle not found" });
    return;
  }
  const since = Number(req.query.since);
  const events = Number.isInteger(since) && since >= 0 ? eventsSince(row.state, since) : [];
  res.json({ battle: battleView(row, null), events, own: row.own, spectators: watcherCount(row.id) });
});

/** Current active battle, or null. */
battleRouter.get("/current", async (req, res) => {
  const { rows } = await pool.query<BattleRow & { viewer: number }>(
    `SELECT ${BATTLE_COLUMNS}, h.id::int AS viewer FROM battles b JOIN heroes h ON ${PARTICIPANT}
      WHERE h.user_id = $1 AND b.status = 'active'`,
    [req.session.userId],
  );
  res.json({ battle: rows[0] && isCurrentFormat(rows[0]) ? battleView(rows[0], rows[0].viewer) : null });
});

battleRouter.get("/:id", async (req, res) => {
  const { rows } = await pool.query<BattleRow & { viewer: number }>(
    `SELECT ${BATTLE_COLUMNS}, h.id::int AS viewer FROM battles b JOIN heroes h ON ${PARTICIPANT}
      WHERE b.id = $1 AND h.user_id = $2`,
    [Number(req.params.id) || 0, req.session.userId],
  );
  if (!rows[0] || !isCurrentFormat(rows[0])) {
    res.status(404).json({ error: "Battle not found" });
    return;
  }
  // PvP: `?since=N` also returns what happened after event N, so the screen can play the opponent's moves.
  const since = Number(req.query.since);
  if (Number.isInteger(since) && since >= 0) {
    const events = eventsSince(rows[0].state, since);
    const viewer = rows[0].viewer;
    res.json({ battle: battleView(rows[0], viewer), events: events ? eventsSeenBy(events, sideOf(rows[0], viewer)) : null });
    return;
  }
  return sendBattle(res, rows[0], rows[0].viewer);
});

function parseAction(req: Request): BattleAction | null {
  const b = req.body ?? {};
  const x = Number(b.x);
  const y = Number(b.y);
  switch (b.type) {
    case "move":
      return Number.isInteger(x) && Number.isInteger(y) ? { type: "move", x, y } : null;
    case "attack":
      return Number.isInteger(x) && Number.isInteger(y) ? { type: "attack", x, y } : null;
    case "skill":
      return typeof b.skillId === "string" && Number.isInteger(x) && Number.isInteger(y)
        ? { type: "skill", skillId: b.skillId, x, y }
        : null;
    case "end_turn":
    case "surrender":
    case "auto":
      return { type: b.type };
    default:
      return null;
  }
}

battleRouter.post("/:id/action", async (req, res) => {
  const action = parseAction(req);
  if (!action) {
    res.status(400).json({ error: "Invalid action" });
    return;
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const hero = await getHeroByUser(req.session.userId!, client, true);
    const { rows } = await client.query<BattleRow>(
      `SELECT ${BATTLE_COLUMNS} FROM battles b
        WHERE b.id = $1 AND (b.hero_id = $2 OR b.opponent_hero_id = $2) FOR UPDATE`,
      [Number(req.params.id) || 0, hero?.id ?? 0],
    );
    const row = rows[0];
    if (!hero || !row || !isCurrentFormat(row)) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Battle not found" });
      return;
    }

    // Old battles get 2 × 2 heroes before the move, exactly as their screen showed them.
    upgradeHeroSize(row.state);
    if (row.mode === "pvp") return await pvpAction(client, res, row, hero.id, action);

    let events: BattleEvent[];
    try {
      events = recordStep(row, () => applyPlayerAction(row.state, action, simpleBot));
      recordEvents(row.state, events);
    } catch (err) {
      await client.query("ROLLBACK");
      if (err instanceof BattleError) {
        res.status(400).json({ error: err.message });
        return;
      }
      throw err;
    }

    if (row.state.status !== "active") {
      row.rewards = await grantRewards(client, hero, row.state);
    }
    row.status = row.state.status;

    await client.query(
      `UPDATE battles SET state = $2, status = $3, rewards = $4, updated_at = now(),
              finished_at = CASE WHEN $3 = 'active' THEN NULL ELSE now() END
        WHERE id = $1`,
      [row.id, row.state, row.status, row.rewards],
    );
    await flushReplaySteps(client, row);
    await client.query("COMMIT");
    if (row.state.status !== "active") {
      const { player, bot } = row.state.units;
      const [winner, loser] = row.state.status === "won" ? [player, bot] : [bot, player];
      void postSystemMessage(`${winner.name} defeated ${loser.name} (bot battle)`);
    }
    void notifyBattle(row);
    return sendBattle(res, row, hero.id, events);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
});

/** PvP action inside the open transaction (battle row locked). Commits or rolls back. */
async function pvpAction(client: PoolClient, res: Response, row: BattleRow, heroId: number, action: BattleAction) {
  const events: BattleEvent[] = [];
  // A turn that already ran out ends first, so a late click cannot act on the opponent's time.
  const timedOut = await applyTimeout(client, row, events);
  const actorBefore = `${row.state.turn}:${activeActor(row.state)}:${row.state.time}`;
  try {
    const happened = recordStep(row, () => applySideAction(row.state, sideOf(row, heroId), action, Math.random, simpleBot));
    recordEvents(row.state, happened);
    events.push(...happened);
  } catch (err) {
    if (!(err instanceof BattleError)) throw err;
    await client.query(timedOut ? "COMMIT" : "ROLLBACK");
    if (timedOut) {
      void notifyBattle(row);
      if (row.state.status !== "active") announcePvpResult(row);
    }
    res.status(400).json({ error: timedOut ? "Turn time is up" : err.message });
    return;
  }
  await savePvp(client, row, actorBefore !== `${row.state.turn}:${activeActor(row.state)}:${row.state.time}`);
  await client.query("COMMIT");
  void notifyBattle(row);
  if (row.state.status !== "active") announcePvpResult(row);
  return sendBattle(res, row, heroId, events);
}


/** Hero XP and bot win/loss counter. */
async function grantRewards(client: PoolClient, hero: HeroRow, state: BattleState): Promise<Rewards> {
  const won = state.status === "won";
  const experience = won ? 30 + 10 * state.units.bot.level : 10;
  const levelsGained = await grantHeroBattleResult(client, hero, won, experience);
  // Until neutral armies exist, battles against the AI count for the Mercenary Union.
  const points = won ? GUILD_RULES.winPoints : GUILD_RULES.lossPoints;
  const guildLevels = await grantGuildPoints(client, hero, GuildId.Mercenaries, points);
  return { experience, levelsGained, guild: { id: GuildId.Mercenaries, name: getGuild(GuildId.Mercenaries)!.name, points, levelsGained: guildLevels } };
}
