/**
 * Turn-based battle on a grid (game version 0.1). Pure logic, no DB: the whole battle
 * state is a JSON-serializable object stored in `battles.state`.
 * The server is authoritative: the client only sends intents (move / skill / end turn).
 *
 * - Turn order comes from an initiative timeline: every turn costs 100 / (1 + speedBonus)
 *   time units, so a faster hero sometimes gets an extra turn (speed bonus is capped at 15%).
 * - One turn = one action: move, attack or use a skill, and the turn ends. An attack on an enemy out of
 *   reach walks up to it first (walk-up attack), and that still counts as the one action. Several turns in a row
 *   happen only when the initiative timeline gives them (a fast actor can act again before others).
 *   Reactions (counter-attacks, Opportunist) happen on the other side's turn and do not count.
 * - Two armor types (physical, magic) absorb damage of their type before HP;
 *   control effects only land when the matching armor is broken.
 * - Armies: each hero brings up to 7 stacks of creatures. Stacks take their own turns on the same
 *   initiative timeline (one action per turn: move or attack), melee attacks on a stack get one counter-attack per turn cycle.
 *   The battle is decided by the heroes: it ends when a hero falls.
 */
import type { CombatProfile } from "./build.js";
import { skillById } from "./build.js";
import type { ArmorType, DamageType, PassiveMods, ScaleStat, Skill } from "./classes.js";
import { bonusApplies, factionHeroOf, getUnit, UnitRole, type ArmyBonusRule, type ArmyStack, type BonusEffect } from "./factions.js";
import { effectiveDefense } from "./stats.js";

export type Side = "player" | "bot";
export type Rng = () => number;
export type Cell = [number, number];

export interface DotEffect {
  name: string;
  perTick: number;
  damageType: DamageType;
  turns: number;
}

export interface Armor {
  current: number;
  max: number;
}

export interface Unit {
  side: Side;
  name: string;
  level: number;
  className: string;
  maxHp: number;
  hp: number;
  maxMana: number;
  mana: number;
  armor: Record<ArmorType, Armor>;
  stats: Record<ScaleStat, number> & { initiative: number };
  moveRange: number;
  speedBonus: number;
  dodge: number;
  parry: number;
  /** Mastery: lowers the enemy's parry and dodge chance. Missing in battles saved before 0.10. */
  mastery?: number;
  /** Top-left cell of the hero; the hero covers `size` × `size` cells from there. */
  x: number;
  y: number;
  /** Side of the hero's square in cells: 2 in new battles, missing (= 1) in battles saved before 0.15. */
  size?: number;
  movesLeft: number;
  actionUsed: boolean;
  bonusUsed: boolean;
  reactionUsed: boolean;
  /** Basic attack first, then loadout skills. */
  skills: string[];
  cooldowns: Record<string, number>;
  dots: DotEffect[];
  stunned: number;
  /** Own turns left during which new stuns do not land. */
  stunImmune: number;
  talents: string[];
  mods: PassiveMods;
  lastStandUsed: boolean;
  /** Which faction hero figure to draw (client only). */
  figure?: { faction: string; hero: string };
}

/** A stack of identical creatures from the hero's army. `id` is stable for the whole battle. */
export interface Stack {
  id: string;
  side: Side;
  unitId: string;
  name: string;
  tier: number;
  ranged: boolean;
  flyer: boolean;
  count: number;
  startCount: number;
  hpPer: number;
  /** HP of the top creature of the stack (the others are at full HP). */
  hpTop: number;
  attack: number;
  defense: number;
  damage: [number, number];
  /** Damage multiplier from the hero's stat matching the unit's attribute (1 in older battles). */
  damageMult?: number;
  initiative: number;
  speed: number;
  x: number;
  y: number;
  /** Movement already used this turn. */
  moved: boolean;
  /** Attack already made this turn. */
  attacked: boolean;
  /** Counter-attack already used since the stack's last own turn. */
  retaliated: boolean;
}

/** A painted object on the field: `kind` names its picture, it covers `w` × `h` cells from (x, y). */
export interface Feature {
  kind: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type BattleStatus = "active" | "won" | "lost";
/** "bot": the "bot" side is played by the AI. "pvp": both sides are players, "player" is the challenge creator. */
export type BattleMode = "bot" | "pvp";

export interface BattleState {
  version: 2;
  /** Missing in bot battles saved before PvP existed: treated as "bot". */
  mode?: BattleMode;
  width: number;
  height: number;
  obstacles: Cell[];
  /** What stands on the obstacle cells (drawn by the client); missing in battles saved before 0.15. */
  features?: Feature[];
  units: Record<Side, Unit>;
  /** Army stacks of both sides (missing in battles created before armies). Dead stacks stay with count 0. */
  stacks?: Stack[];
  /** Side whose actor (hero or stack) acts now. */
  turn: Side;
  /** Actor acting now: a hero ("player" / "bot") or a stack id. Missing = the hero of `turn`. */
  active?: string;
  /** Initiative timeline: when each actor (hero side or stack id) acts next. */
  nextTime: Record<string, number>;
  /** Who acts first when both are due at the same time. */
  tieFirst: Side;
  time: number;
  round: number;
  status: BattleStatus;
  log: string[];
  /** How many log lines were ever written (the log keeps only the latest). Missing in battles saved before replays. */
  logTotal?: number;
  /** PvP: number of the last recorded event, so a client can replay the opponent's moves. */
  eventSeq?: number;
  /** PvP: the most recent events (numbered), oldest first. Not sent to clients as part of the state. */
  feed?: { seq: number; event: BattleEvent }[];
}

/** How many recent events a PvP battle keeps for replay. */
const FEED_SIZE = 300;

/** PvP: numbers and stores events so the other player's screen can play them later. */
export function recordEvents(state: BattleState, events: BattleEvent[]) {
  if (!events.length) return;
  const feed = state.feed ?? [];
  let seq = state.eventSeq ?? 0;
  for (const event of events) feed.push({ seq: ++seq, event });
  state.eventSeq = seq;
  state.feed = feed.slice(-FEED_SIZE);
}

/** PvP: events after `since`, or null when some of them are no longer kept (the client then just redraws). */
export function eventsSince(state: BattleState, since: number): BattleEvent[] | null {
  const feed = state.feed ?? [];
  if (since >= (state.eventSeq ?? 0)) return [];
  if (!feed.length || feed[0].seq > since + 1) return null;
  return feed.filter((f) => f.seq > since).map((f) => f.event);
}

export type BattleEvent =
  | { type: "move"; side: Side; path: Cell[] }
  | { type: "skill"; side: Side; skillId: string; target: Cell }
  | { type: "damage"; side: Side; amount: number; armor: number; damageType: DamageType; source: string }
  | { type: "heal"; side: Side; amount: number }
  | { type: "armor"; side: Side; armor: ArmorType; amount: number }
  | { type: "miss"; side: Side; reason: "dodge" | "parry" }
  | { type: "stun"; side: Side }
  /** `id`: the stack that strikes back (counter-attack); missing = the hero of `side`. */
  | { type: "reaction"; side: Side; name: string; id?: string }
  | { type: "turn"; side: Side; round: number; actor?: string }
  | { type: "stack-move"; side: Side; id: string; path: Cell[] }
  | { type: "stack-attack"; side: Side; id: string; target: Cell; ranged: boolean }
  | { type: "stack-damage"; side: Side; id: string; amount: number; killed: number }
  | { type: "end"; status: BattleStatus };

export type BattleAction =
  | { type: "move"; x: number; y: number }
  | { type: "skill"; skillId: string; x: number; y: number }
  | { type: "attack"; x: number; y: number }
  /** Auto battle: the AI plays the current actor of this side (hero or stack) and ends its turn. */
  | { type: "auto" }
  | { type: "end_turn" }
  | { type: "surrender" };

export class BattleError extends Error {}

const LOG_LIMIT = 80;
export const GRID_WIDTH = 10;
export const GRID_HEIGHT = 7;
/** Bigger field when armies take part. */
export const ARMY_GRID_WIDTH = 12;
export const ARMY_GRID_HEIGHT = 8;
/**
 * Rocks are mirror-symmetric (left ↔ right), so neither side starts with better cover or lines of fire.
 * The old layout was not: the right side won about 2 of 3 mirror matches.
 */
const ARMY_OBSTACLES: Cell[] = [
  [5, 2],
  [6, 2],
  [5, 5],
  [6, 5],
];
/** Heroes take a 2 × 2 square of cells. */
export const HERO_SIZE = 2;
/** Objects for 1-cell obstacles. */
const SMALL_FEATURES = ["rocks_tall", "rocks_wide", "log", "fence"];
/** Objects that cover a 2 × 2 square: the magic spring and the well. */
export const BIG_FEATURES = ["spring", "well"];
/** Chance that an obstacle bar becomes one 2 × 2 object (it grows one row towards the field edge). */
export const BIG_CHANCE = 1 / 2;
/** Stack damage to heroes is scaled down so a hero is not one-shot by a full army. */
export const STACK_VS_HERO = 0.35;
/** Rows for stacks next to the hero, strongest first in the middle. */
const STACK_ROWS = [3, 4, 2, 5, 1, 6, 0, 7];
export const MANA_REGEN_PER_TURN = 10;
/** Global damage multiplier (damage and damage over time). Main knob for battle length. */
export const DAMAGE_SCALE = 1.5;
/** Time units of one turn at base speed; one round = this many units. */
export const TURN_TIME = 100;
/** Field without armies, also mirror-symmetric. */
const OBSTACLES: Cell[] = [
  [4, 1],
  [5, 1],
  [4, 5],
  [5, 5],
];

export interface Fighter {
  name: string;
  level: number;
  profile: CombatProfile;
  /** Army stacks the hero brings (optional). */
  army?: ArmyStack[];
  /** Faction hero figure for the battle screen (optional). */
  figure?: { faction: string; hero: string };
}

/**
 * Objects on the obstacle bars: each bar (two cells side by side, mirror-symmetric) gets two small objects,
 * or becomes one 2 × 2 spring or well that also takes the row towards the nearer field edge.
 */
function makeFeatures(bars: Cell[], height: number, rng: Rng): Feature[] {
  const features: Feature[] = [];
  for (let i = 0; i < bars.length; i += 2) {
    const [x, y] = bars[i];
    if (rng() < BIG_CHANCE) {
      const top = y < height / 2 ? y - 1 : y;
      features.push({ kind: BIG_FEATURES[Math.floor(rng() * BIG_FEATURES.length)], x, y: top, w: 2, h: 2 });
      continue;
    }
    for (const [cx, cy] of [bars[i], bars[i + 1]]) {
      features.push({ kind: SMALL_FEATURES[Math.floor(rng() * SMALL_FEATURES.length)], x: cx, y: cy, w: 1, h: 1 });
    }
  }
  return features;
}

const featureCells = (features: Feature[]): Cell[] =>
  features.flatMap((f) => Array.from({ length: f.w * f.h }, (_, k): Cell => [f.x + (k % f.w), f.y + Math.floor(k / f.w)]));

/** The army bonus of the fighter's faction hero, if any. */
function bonusOf(f: Fighter): ArmyBonusRule | undefined {
  return f.figure ? factionHeroOf({ faction: f.figure.faction, heroId: f.figure.hero })?.bonus : undefined;
}

function applyBonus(st: Stack, effect: BonusEffect) {
  if (effect.stat === "attack") st.attack = Math.max(0, st.attack + effect.value);
  if (effect.stat === "defense") st.defense = Math.max(0, st.defense + effect.value);
  if (effect.stat === "speed") st.speed = Math.max(1, st.speed + effect.value);
  if (effect.stat === "damage") st.damageMult = (st.damageMult ?? 1) * (1 + effect.value);
  if (effect.stat === "hp") st.hpPer = st.hpTop = Math.round(st.hpPer * (1 + effect.value));
}

/** Hero army bonuses: each side's bonus on its own matching stacks, "enemies" bonuses on the other side. */
function applyArmyBonuses(stacks: Stack[], bonuses: Record<Side, ArmyBonusRule | undefined>) {
  for (const st of stacks) {
    const unit = getUnit(st.unitId);
    const own = bonuses[st.side];
    const foe = bonuses[st.side === "player" ? "bot" : "player"];
    if (unit && own?.effect && bonusApplies(own, unit)) applyBonus(st, own.effect);
    if (foe?.effect && foe.enemies) applyBonus(st, foe.effect);
  }
}

function makeStacks(side: Side, army: ArmyStack[], column: number, prefix: string, hero: CombatProfile): Stack[] {
  const units = army.flatMap((a) => {
    const u = getUnit(a.unitId);
    return u && a.count > 0 ? [{ u, count: a.count }] : [];
  });
  const ordered = [...units].sort((a, b) => b.u.tier - a.u.tier);
  return ordered.slice(0, STACK_ROWS.length).map(({ u, count }, i) => ({
    id: `${prefix}${i}`,
    side,
    unitId: u.id,
    name: u.name,
    tier: u.tier,
    ranged: u.role === UnitRole.Ranged || u.role === UnitRole.Siege,
    flyer: u.role === UnitRole.Flyer,
    count,
    startCount: count,
    hpPer: u.hp,
    hpTop: u.hp,
    attack: u.attack,
    defense: u.defense,
    damage: [u.damage[0], u.damage[1]],
    damageMult: hero.unitDamage?.[u.attribute] ?? 1,
    initiative: u.initiative,
    speed: u.speed,
    x: column,
    y: STACK_ROWS[i],
    moved: false,
    attacked: false,
    retaliated: false,
  }));
}

function makeUnit(side: Side, f: Fighter, x: number, y: number): Unit {
  const p = f.profile;
  return {
    side,
    name: f.name,
    level: f.level,
    className: p.className,
    maxHp: p.maxHp,
    hp: p.maxHp,
    maxMana: p.maxMana,
    mana: p.maxMana,
    armor: {
      physical: { current: p.physicalArmor, max: p.physicalArmor },
      magic: { current: p.magicArmor, max: p.magicArmor },
    },
    stats: { strength: p.stats.strength, dexterity: p.stats.dexterity, intellect: p.stats.intellect, initiative: p.stats.initiative },
    moveRange: p.moveRange,
    speedBonus: p.speedBonus,
    dodge: p.dodge,
    parry: p.parry,
    mastery: p.stats.mastery,
    x,
    y,
    size: HERO_SIZE,
    movesLeft: p.moveRange,
    actionUsed: false,
    bonusUsed: false,
    reactionUsed: false,
    skills: [p.basicSkill, ...p.skills],
    cooldowns: {},
    dots: [],
    stunned: 0,
    stunImmune: 0,
    talents: [...p.talents],
    mods: { ...p.mods },
    lastStandUsed: false,
    ...(f.figure ? { figure: f.figure } : {}),
  };
}

const turnLength = (u: Unit) => TURN_TIME / (1 + u.speedBonus);

/**
 * Creates the battle. Higher Initiative acts first (a tie is random).
 * If the bot goes first, call `startBattle` to play its opening turn.
 */
export function createBattle(player: Fighter, bot: Fighter, rng: Rng = Math.random, mode: BattleMode = "bot"): BattleState {
  const hasArmies = Boolean(player.army?.length || bot.army?.length);
  const width = hasArmies ? ARMY_GRID_WIDTH : GRID_WIDTH;
  const height = hasArmies ? ARMY_GRID_HEIGHT : GRID_HEIGHT;
  const mid = Math.floor(height / 2) - (hasArmies ? 1 : 0);
  const pi = player.profile.stats.initiative;
  const bi = bot.profile.stats.initiative;
  const first: Side = pi > bi ? "player" : bi > pi ? "bot" : rng() < 0.5 ? "player" : "bot";
  // The 2 × 2 hero stands at the edge, its army one column in front of it.
  const stacks = hasArmies
    ? [...makeStacks("player", player.army ?? [], HERO_SIZE, "a", player.profile), ...makeStacks("bot", bot.army ?? [], width - 1 - HERO_SIZE, "b", bot.profile)]
    : [];
  const features = makeFeatures(hasArmies ? ARMY_OBSTACLES : OBSTACLES, height, rng);
  applyArmyBonuses(stacks, { player: bonusOf(player), bot: bonusOf(bot) });
  const state: BattleState = {
    version: 2,
    mode,
    width,
    height,
    obstacles: featureCells(features),
    features,
    units: {
      player: makeUnit("player", player, 0 + (hasArmies ? 0 : 1), mid),
      bot: makeUnit("bot", bot, width - HERO_SIZE - (hasArmies ? 0 : 1), mid),
    },
    stacks,
    turn: first,
    active: first,
    nextTime: Object.fromEntries([["player", 0], ["bot", 0], ...stacks.map((st): [string, number] => [st.id, 0])]),
    tieFirst: first,
    time: 0,
    round: 1,
    status: "active",
    log: [
      `Battle started: ${player.name} (${player.profile.className}) vs ${bot.name} (${bot.profile.className}).`,
    ],
  };
  const firstActor = pickNextActor(state);
  state.active = firstActor;
  state.turn = actorSide(state, firstActor);
  const firstName = actorName(state, firstActor);
  log(state, hasArmies ? `${firstName} moves first (highest initiative).` : `Initiative ${pi} vs ${bi}. ${firstName} moves first.`);
  log(state, state.turn === "player" && mode !== "pvp" && firstActor === "player" ? "Round 1. Your turn." : `Round 1. Turn: ${firstName}.`);
  return state;
}

// ---------- Actors: heroes and stacks on one timeline ----------

const isHeroId = (id: string): id is Side => id === "player" || id === "bot";
export const livingStacks = (state: BattleState): Stack[] => (state.stacks ?? []).filter((st) => st.count > 0);
export const stackById = (state: BattleState, id: string): Stack | undefined => (state.stacks ?? []).find((st) => st.id === id);
export const activeActor = (state: BattleState): string => state.active ?? state.turn;
export const activeStack = (state: BattleState): Stack | undefined => {
  const id = activeActor(state);
  return isHeroId(id) ? undefined : stackById(state, id);
};

function actorSide(state: BattleState, id: string): Side {
  return isHeroId(id) ? id : stackById(state, id)?.side ?? "player";
}

function actorName(state: BattleState, id: string): string {
  if (isHeroId(id)) return state.units[id].name;
  const st = stackById(state, id);
  return st ? `${st.name} (${st.count})` : id;
}

function actorInitiative(state: BattleState, id: string): number {
  return isHeroId(id) ? state.units[id].stats.initiative : stackById(state, id)?.initiative ?? 0;
}

function actorTurnLength(state: BattleState, id: string): number {
  if (isHeroId(id)) return turnLength(state.units[id]);
  const st = stackById(state, id);
  return (TURN_TIME * 10) / Math.max(1, st?.initiative ?? 10);
}

/** Living actors in a stable order: heroes first, then stacks by id. */
function actorIds(state: BattleState): string[] {
  return ["player", "bot", ...livingStacks(state).map((st) => st.id)];
}

/** Who acts next: earliest on the timeline; ties go to higher initiative, then `tieFirst`, then heroes. */
function pickNextActor(state: BattleState, next: Record<string, number> = state.nextTime): string {
  const eps = 1e-9;
  const ids = actorIds(state);
  const rank = (id: string) => [next[id] ?? 0, -actorInitiative(state, id), actorSide(state, id) === state.tieFirst ? 0 : 1, ids.indexOf(id)];
  return [...ids].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (Math.abs(ra[0] - rb[0]) > eps) return ra[0] - rb[0];
    return ra[1] - rb[1] || ra[2] - rb[2] || ra[3] - rb[3];
  })[0];
}

/** The next `count` actors on the initiative timeline, starting with the current one. */
export function actorQueue(state: BattleState, count = 8): { id: string; side: Side }[] {
  const next: Record<string, number> = { ...state.nextTime };
  const current = activeActor(state);
  const queue = [current];
  next[current] = (next[current] ?? 0) + actorTurnLength(state, current);
  while (queue.length < count) {
    const id = pickNextActor(state, next);
    queue.push(id);
    next[id] = (next[id] ?? 0) + actorTurnLength(state, id);
  }
  return queue.map((id) => ({ id, side: actorSide(state, id) }));
}

export const other = (side: Side): Side => (side === "player" ? "bot" : "player");

/** Chebyshev distance: diagonal steps count as 1. */
export function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
}

/** A rectangle of cells: a hero's square or a single cell. */
export type Box = { x: number; y: number; size: number };
export const heroSize = (u: Pick<Unit, "size">): number => u.size ?? 1;
export const heroBox = (u: Unit): Box => ({ x: u.x, y: u.y, size: heroSize(u) });
const cellBox = (x: number, y: number): Box => ({ x, y, size: 1 });
export const boxCells = (b: Box): Cell[] =>
  Array.from({ length: b.size * b.size }, (_, k): Cell => [b.x + (k % b.size), b.y + Math.floor(k / b.size)]);
const inBox = (b: Box, x: number, y: number) => x >= b.x && y >= b.y && x < b.x + b.size && y < b.y + b.size;

/** Chebyshev distance between the nearest cells of two boxes (0 = overlapping, 1 = touching). */
export function boxDistance(a: Box, b: Box): number {
  const dx = Math.max(0, b.x - (a.x + a.size - 1), a.x - (b.x + b.size - 1));
  const dy = Math.max(0, b.y - (a.y + a.size - 1), a.y - (b.y + b.size - 1));
  return Math.max(dx, dy);
}

/** Whether some cell of `a` sees some cell of `b` within `range` (a big hero reaches from its nearest cell). */
export function boxReaches(state: BattleState, a: Box, b: Box, range: number): boolean {
  if (boxDistance(a, b) > range) return false;
  for (const [ax, ay] of boxCells(a)) {
    for (const [bx, by] of boxCells(b)) {
      if (distance(ax, ay, bx, by) <= range && hasLineOfSight(state, ax, ay, bx, by)) return true;
    }
  }
  return false;
}

/** The box of whoever stands on (x, y): a hero's whole square, otherwise the cell itself. */
function targetBox(state: BattleState, x: number, y: number): Box {
  for (const side of ["player", "bot"] as const) {
    const b = heroBox(state.units[side]);
    if (inBox(b, x, y)) return b;
  }
  return cellBox(x, y);
}

/**
 * Line of sight between two cell centers: blocked if the segment passes through an obstacle.
 * Touching an obstacle's corner does not block. Adjacent cells always see each other.
 */
export function hasLineOfSight(state: BattleState, ax: number, ay: number, bx: number, by: number): boolean {
  if (distance(ax, ay, bx, by) <= 1) return true;
  const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 16;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = ax + (bx - ax) * t;
    const py = ay + (by - ay) * t;
    for (const [ox, oy] of state.obstacles) {
      if (Math.abs(px - ox) < 0.45 && Math.abs(py - oy) < 0.45) return false;
    }
  }
  return true;
}

/** Cells visible from the unit's position (for highlighting skill targets). */
export function visibleCells(state: BattleState, side: Side): Cell[] {
  const u = state.units[side];
  const cells: Cell[] = [];
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      if (boxCells(heroBox(u)).some(([hx, hy]) => hasLineOfSight(state, hx, hy, x, y))) cells.push([x, y]);
    }
  }
  return cells;
}

export function unitSkill(id: string): Skill {
  const s = skillById(id);
  if (!s) throw new Error(`unknown skill ${id}`);
  return s;
}

/** The next `count` turns on the initiative timeline (sides only), starting with the current one. */
export function turnQueue(state: BattleState, count = 6): Side[] {
  return actorQueue(state, count).map((a) => a.side);
}

function log(state: BattleState, line: string) {
  state.logTotal = (state.logTotal ?? state.log.length) + 1;
  state.log.push(line);
  if (state.log.length > LOG_LIMIT) state.log.splice(0, state.log.length - LOG_LIMIT);
}

/** Who stands on the cell: a hero side, a living stack, or nothing. */
export function bodyAt(state: BattleState, x: number, y: number): { hero: Side } | { stack: Stack } | null {
  for (const side of ["player", "bot"] as const) {
    if (inBox(heroBox(state.units[side]), x, y)) return { hero: side };
  }
  const st = livingStacks(state).find((s) => s.x === x && s.y === y);
  return st ? { stack: st } : null;
}

const isObstacle = (state: BattleState, x: number, y: number) => state.obstacles.some(([ox, oy]) => ox === x && oy === y);
const outside = (state: BattleState, x: number, y: number) => x < 0 || y < 0 || x >= state.width || y >= state.height;

function isBlocked(state: BattleState, x: number, y: number, mover: string): boolean {
  if (outside(state, x, y) || isObstacle(state, x, y)) return true;
  const body = bodyAt(state, x, y);
  if (!body) return false;
  return "hero" in body ? body.hero !== mover : body.stack.id !== mover;
}

/** Whether the hero's whole square fits with its top-left cell on (x, y). */
function heroFits(state: BattleState, side: Side, x: number, y: number): boolean {
  return boxCells({ x, y, size: heroSize(state.units[side]) }).every(([cx, cy]) => !isBlocked(state, cx, cy, side));
}

/** All top-left cells the hero can move to with its remaining movement, with the shortest path to each (8 directions). */
export function reachableCells(state: BattleState, side: Side): Map<string, Cell[]> {
  const u = state.units[side];
  const result = new Map<string, Cell[]>();
  const queue: { cell: Cell; path: Cell[] }[] = [{ cell: [u.x, u.y], path: [] }];
  const seen = new Set([`${u.x},${u.y}`]);
  while (queue.length) {
    const { cell, path } = queue.shift()!;
    if (path.length >= u.movesLeft) continue;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        const nx = cell[0] + dx;
        const ny = cell[1] + dy;
        const key = `${nx},${ny}`;
        if (seen.has(key) || !heroFits(state, side, nx, ny)) continue;
        seen.add(key);
        const next: Cell[] = [...path, [nx, ny]];
        result.set(key, next);
        queue.push({ cell: [nx, ny], path: next });
      }
    }
  }
  return result;
}

/** Mana the unit can spend, counting HP for Blood Magic (2 HP per missing mana, never lethal). */
function canPay(unit: Unit, mana: number): boolean {
  if (unit.mana >= mana) return true;
  return unit.talents.includes("blood_magic") && unit.hp > (mana - unit.mana) * 2;
}

/** Why the skill cannot be used right now (ignoring target position), or null if it can. */
export function skillBlocker(unit: Unit, skill: Skill): string | null {
  if (!unit.skills.includes(skill.id)) return "This skill is not in the battle";
  if (unit.stunned > 0) return "You are stunned";
  if (skill.cost === "action" && unit.actionUsed) return "Action already used";
  if (skill.cost === "bonus" && unit.bonusUsed) return "Bonus action already used";
  if ((unit.cooldowns[skill.id] ?? 0) > 0) return "The skill is on cooldown";
  if (!canPay(unit, skill.mana)) return "Not enough mana";
  return null;
}

function finish(state: BattleState, events: BattleEvent[]): boolean {
  if (state.status !== "active") return true;
  const { player, bot } = state.units;
  if (player.hp > 0 && bot.hp > 0) return false;
  state.status = bot.hp <= 0 ? "won" : "lost";
  if (state.mode === "pvp") {
    const [winner, loser] = state.status === "won" ? [player, bot] : [bot, player];
    log(state, `${loser.name} is defeated. ${winner.name} wins!`);
  } else {
    log(state, state.status === "won" ? `${bot.name} is defeated. Victory!` : `${player.name} has fallen. Defeat.`);
  }
  events.push({ type: "end", status: state.status });
  return true;
}

const ARMOR_NAMES: Record<ArmorType, string> = { physical: "physical", magic: "magic" };

/** Damage goes into armor of its type first, then HP. Returns total absorbed + HP damage. */
function dealDamage(state: BattleState, target: Unit, raw: number, damageType: DamageType, source: string, events: BattleEvent[]): number {
  const amount = Math.max(1, Math.round(raw));
  const armor = target.armor[damageType];
  const toArmor = Math.min(armor.current, amount);
  armor.current -= toArmor;
  let toHp = amount - toArmor;
  if (toHp >= target.hp && target.talents.includes("last_stand") && !target.lastStandUsed) {
    target.lastStandUsed = true;
    toHp = target.hp - 1;
    log(state, `${target.name}: "Last Stand" leaves 1 health.`);
  }
  target.hp = Math.max(0, target.hp - toHp);
  events.push({ type: "damage", side: target.side, amount: toHp, armor: toArmor, damageType, source });
  const parts = [toArmor ? `${toArmor} to armor (${ARMOR_NAMES[damageType]})` : "", toHp ? `${toHp} to health` : ""].filter(Boolean);
  log(state, `${target.name} takes damage: ${parts.join(", ") || "0"} (${source}).`);
  if (toArmor && armor.current === 0) log(state, `${target.name}: ${ARMOR_NAMES[damageType]} armor is broken.`);
  return amount;
}

function restoreArmor(state: BattleState, unit: Unit, type: ArmorType, amount: number, events: BattleEvent[]) {
  const a = unit.armor[type];
  const add = Math.min(a.max - a.current, Math.round(amount));
  if (add <= 0) return;
  a.current += add;
  events.push({ type: "armor", side: unit.side, armor: type, amount: add });
  log(state, `${unit.name} restores ${add} armor (${ARMOR_NAMES[type]}).`);
}

function payMana(state: BattleState, unit: Unit, mana: number) {
  if (unit.mana >= mana) {
    unit.mana -= mana;
    return;
  }
  const hpCost = (mana - unit.mana) * 2;
  unit.mana = 0;
  unit.hp -= hpCost;
  log(state, `${unit.name}: "Blood Magic", ${hpCost} health instead of mana.`);
}

/** Damage effects of a skill against `target` (used by skills and reactions). */
function resolveEffects(state: BattleState, caster: Unit, target: Unit, skill: Skill, rng: Rng, events: BattleEvent[]) {
  const enemy = state.units[other(caster.side)];
  // Dodge / parry: only physical attacks; parry only in melee. The attacker's Mastery lowers both.
  const firstDamage = skill.effects.find((e) => e.type === "damage");
  if (skill.target === "enemy" && firstDamage?.type === "damage" && firstDamage.damageType === "physical") {
    const mastery = caster.mastery ?? 0;
    if (rng() < effectiveDefense(enemy.dodge, mastery)) {
      events.push({ type: "miss", side: enemy.side, reason: "dodge" });
      log(state, `${enemy.name} dodges "${skill.name}".`);
      return;
    }
    if (boxDistance(heroBox(caster), heroBox(enemy)) <= 1 && rng() < effectiveDefense(enemy.parry, mastery)) {
      events.push({ type: "miss", side: enemy.side, reason: "parry" });
      log(state, `${enemy.name} parries "${skill.name}".`);
      return;
    }
  }

  for (const effect of skill.effects) {
    switch (effect.type) {
      case "damage": {
        let mult = 1 + (effect.damageType === "physical" ? caster.mods.physicalDamage : caster.mods.magicDamage);
        if (skill.element && caster.mods.element === skill.element) mult += 0.15;
        if (effect.executeBelow && target.hp / target.maxHp < effect.executeBelow) mult *= 2;
        for (let h = 0; h < (effect.hits ?? 1) && state.status === "active"; h++) {
          const variance = 0.9 + rng() * 0.2;
          const raw = effect.power * DAMAGE_SCALE * caster.stats[effect.stat] * mult * variance;
          const dealt = dealDamage(state, target, raw, effect.damageType, skill.name, events);
          if (effect.damageType === "physical" && target !== caster) {
            if (caster.mods.armorOnHit) restoreArmor(state, caster, "physical", dealt * caster.mods.armorOnHit, events);
            if (caster.mods.magicOnPhysicalHit) dealDamage(state, target, dealt * caster.mods.magicOnPhysicalHit, "magic", "Enchantment", events);
          }
          if (finish(state, events)) return;
        }
        break;
      }
      case "heal": {
        const amount = Math.min(target.maxHp - target.hp, Math.round(effect.power * caster.stats[effect.stat] * (1 + caster.mods.healing)));
        target.hp += amount;
        events.push({ type: "heal", side: target.side, amount });
        log(state, `${target.name} restores ${amount} health.`);
        break;
      }
      case "armor": {
        const types: ArmorType[] = effect.armor === "both" ? ["physical", "magic"] : [effect.armor];
        for (const t of types) restoreArmor(state, target, t, (target.armor[t].max * effect.percent) / 100, events);
        break;
      }
      case "dot": {
        const perTick = Math.max(1, Math.round(effect.power * DAMAGE_SCALE * caster.stats[effect.stat]));
        target.dots = target.dots.filter((d) => d.name !== effect.name);
        target.dots.push({ name: effect.name, perTick, damageType: effect.damageType, turns: effect.turns });
        log(state, `${target.name}: "${effect.name}" for ${effect.turns} turns.`);
        break;
      }
      case "stun": {
        if (target.armor[effect.gate].current > 0) {
          log(state, `${target.name}: ${ARMOR_NAMES[effect.gate]} armor protects from "${effect.name}".`);
        } else if (target.stunImmune > 0) {
          log(state, `${target.name} is still immune to control.`);
        } else {
          target.stunned = Math.max(target.stunned, effect.turns);
          events.push({ type: "stun", side: target.side });
          log(state, `${target.name}: "${effect.name}" for ${effect.turns} ${effect.turns === 1 ? "turn" : "turns"}.`);
        }
        break;
      }
    }
    if (finish(state, events)) return;
  }
}

function applySkill(state: BattleState, caster: Unit, skill: Skill, rng: Rng, events: BattleEvent[], stackTarget?: Stack) {
  const enemy = state.units[other(caster.side)];
  const target = skill.target === "self" ? caster : enemy;
  const cell: Cell = stackTarget ? [stackTarget.x, stackTarget.y] : [target.x, target.y];
  events.push({ type: "skill", side: caster.side, skillId: skill.id, target: cell });
  log(state, `${caster.name} uses "${skill.name}"${stackTarget ? ` on stack "${stackTarget.name}"` : ""}.`);
  payMana(state, caster, skill.mana);
  if (skill.cooldown > 0) caster.cooldowns[skill.id] = skill.cooldown;
  if (skill.cost === "action") caster.actionUsed = true;
  else caster.bonusUsed = true;
  if (stackTarget) return skillOnStack(state, caster, stackTarget, skill, rng, events);
  resolveEffects(state, caster, target, skill, rng, events);
}

/** A hero skill against a stack: only damage applies (no armor, damage over time or control on stacks yet). */
function skillOnStack(state: BattleState, caster: Unit, target: Stack, skill: Skill, rng: Rng, events: BattleEvent[]) {
  for (const effect of skill.effects) {
    if (effect.type !== "damage") continue;
    const base = 1 + (effect.damageType === "physical" ? caster.mods.physicalDamage : caster.mods.magicDamage);
    const mult = base + (skill.element && caster.mods.element === skill.element ? 0.15 : 0);
    for (let h = 0; h < (effect.hits ?? 1) && target.count > 0; h++) {
      const raw = effect.power * DAMAGE_SCALE * caster.stats[effect.stat] * mult * (0.9 + rng() * 0.2);
      damageStack(state, target, raw, skill.name, events);
    }
  }
  const melee = boxDistance(heroBox(caster), cellBox(target.x, target.y)) <= 1;
  const physical = skill.effects.some((e) => e.type === "damage" && e.damageType === "physical");
  if (melee && physical) counterAttack(state, target, { hero: caster.side }, rng, events);
}

function damageStack(state: BattleState, st: Stack, raw: number, source: string, events: BattleEvent[]) {
  const amount = Math.max(1, Math.round(raw));
  const before = st.count;
  const total = (st.count - 1) * st.hpPer + st.hpTop - amount;
  st.count = total <= 0 ? 0 : Math.ceil(total / st.hpPer);
  st.hpTop = total <= 0 ? 0 : total - (st.count - 1) * st.hpPer;
  const killed = before - st.count;
  events.push({ type: "stack-damage", side: st.side, id: st.id, amount, killed });
  log(state, `"${st.name}" takes ${amount} damage (${source})${killed ? `, killed: ${killed}` : ""}${st.count ? "" : ". The stack is destroyed"}.`);
}

/** Damage of one stack strike: count × random damage, scaled by attack against defense. */
function stackStrike(attacker: Stack, defense: number, rng: Rng): number {
  const [lo, hi] = attacker.damage;
  const perCreature = lo + rng() * (hi - lo);
  const diff = attacker.attack - defense;
  const mult = diff >= 0 ? Math.min(3, 1 + 0.05 * diff) : 1 / (1 + 0.05 * -diff);
  return attacker.count * perCreature * mult * (attacker.damageMult ?? 1);
}

type StrikeTarget = { hero: Side } | { stack: Stack };

function strike(state: BattleState, attacker: Stack, target: StrikeTarget, rng: Rng, events: BattleEvent[], label: string) {
  if ("stack" in target) {
    damageStack(state, target.stack, stackStrike(attacker, target.stack.defense, rng), label, events);
    return;
  }
  const hero = state.units[target.hero];
  // The hero dodges stack attacks with Dexterity and parries melee ones with Strength (stacks have no Mastery).
  if (rng() < hero.dodge) {
    events.push({ type: "miss", side: hero.side, reason: "dodge" });
    log(state, `${hero.name} dodges the attack of "${attacker.name}".`);
    return;
  }
  if (!attacker.ranged && boxDistance(cellBox(attacker.x, attacker.y), heroBox(hero)) <= 1 && rng() < hero.parry) {
    events.push({ type: "miss", side: hero.side, reason: "parry" });
    log(state, `${hero.name} parries the attack of "${attacker.name}".`);
    return;
  }
  dealDamage(state, hero, stackStrike(attacker, 0, rng) * STACK_VS_HERO, "physical", label, events);
  finish(state, events);
}

/** A stack hit in melee strikes back once per its own turn cycle. */
function counterAttack(state: BattleState, defender: Stack, attacker: StrikeTarget, rng: Rng, events: BattleEvent[]) {
  if (state.status !== "active" || defender.count <= 0 || defender.retaliated) return;
  defender.retaliated = true;
  events.push({ type: "reaction", side: defender.side, name: "Counterattack", id: defender.id });
  log(state, `"${defender.name}" strikes back.`);
  strike(state, defender, attacker, rng, events, `counterattack of "${defender.name}"`);
}

/** Opportunist: an enemy leaving an adjacent cell takes a basic attack (reaction). */
function opportunityAttack(state: BattleState, mover: Unit, path: Cell[], from: Cell, rng: Rng, events: BattleEvent[]) {
  const reactor = state.units[other(mover.side)];
  if (!reactor.talents.includes("opportunist") || reactor.reactionUsed || reactor.stunned > 0) return;
  let prev = from;
  const size = heroSize(mover);
  const near = (c: Cell) => boxDistance({ x: c[0], y: c[1], size }, heroBox(reactor)) <= 1;
  for (const step of path) {
    const wasAdjacent = near(prev);
    const isAdjacent = near(step);
    if (wasAdjacent && !isAdjacent) {
      reactor.reactionUsed = true;
      const basicSkill = unitSkill(reactor.skills[0]);
      events.push({ type: "reaction", side: reactor.side, name: "Opportunist" });
      log(state, `${reactor.name}: "Opportunist" reaction, attacks the retreating ${mover.name}.`);
      resolveEffects(state, reactor, mover, basicSkill, rng, events);
      return;
    }
    prev = step;
  }
}

function doMove(state: BattleState, side: Side, x: number, y: number, rng: Rng, events: BattleEvent[]) {
  const u = state.units[side];
  if (u.stunned > 0) throw new BattleError("You are stunned");
  const path = reachableCells(state, side).get(`${x},${y}`);
  if (!path) throw new BattleError("You can't move there");
  const from: Cell = [u.x, u.y];
  u.x = x;
  u.y = y;
  u.movesLeft -= path.length;
  events.push({ type: "move", side, path });
  opportunityAttack(state, u, path, from, rng, events);
}

/**
 * Walk-up attack: the shortest path to a cell from which the hero can use `skill` on the enemy at (x, y).
 * [] = already in range with line of sight; null = not reachable this turn.
 */
export function heroApproach(state: BattleState, side: Side, skill: Skill, x: number, y: number): Cell[] | null {
  const u = state.units[side];
  const target = targetBox(state, x, y);
  const size = heroSize(u);
  const hits = (cx: number, cy: number) => boxReaches(state, { x: cx, y: cy, size }, target, skill.range);
  if (hits(u.x, u.y)) return [];
  if (u.stunned > 0) return null;
  let best: Cell[] | null = null;
  for (const [key, path] of reachableCells(state, side)) {
    const [cx, cy] = key.split(",").map(Number);
    if (hits(cx, cy) && (!best || path.length < best.length)) best = path;
  }
  return best;
}

/** Enemy cells (hero and stacks) of the other side. */
function enemyCells(state: BattleState, side: Side): Cell[] {
  const foe = state.units[other(side)];
  return [...boxCells(heroBox(foe)), ...livingStacks(state).filter((o) => o.side !== side).map((o): Cell => [o.x, o.y])];
}

/** For each enemy skill the hero can use now: enemy cells it can hit, walking up first if needed. */
export function heroSkillTargets(state: BattleState, side: Side): Record<string, Cell[]> {
  const u = state.units[side];
  const result: Record<string, Cell[]> = {};
  for (const id of u.skills) {
    const skill = unitSkill(id);
    if (skill.target !== "enemy" || skillBlocker(u, skill)) continue;
    result[id] = enemyCells(state, side).filter(([x, y]) => heroApproach(state, side, skill, x, y) !== null);
  }
  return result;
}

function doSkill(state: BattleState, side: Side, skillId: string, x: number, y: number, rng: Rng, events: BattleEvent[]) {
  const u = state.units[side];
  const skill = skillById(skillId);
  if (!skill) throw new BattleError("No such skill");
  const blocker = skillBlocker(u, skill);
  if (blocker) throw new BattleError(blocker);
  if (skill.target === "enemy") {
    const body = bodyAt(state, x, y);
    const stackTarget = body && "stack" in body && body.stack.side !== side ? body.stack : undefined;
    const isEnemyHero = Boolean(body && "hero" in body && body.hero !== side);
    if (!stackTarget && !isEnemyHero) throw new BattleError("Choose an enemy as the target");
    const path = heroApproach(state, side, skill, x, y);
    if (!path) {
      throw new BattleError(boxDistance(heroBox(u), targetBox(state, x, y)) > skill.range ? "The target is too far to reach this turn" : "The target is blocked by an obstacle");
    }
    // Walk-up attack: the walk and the skill together are the turn's one action.
    if (path.length) {
      const [tx, ty] = path[path.length - 1];
      doMove(state, side, tx, ty, rng, events);
      if (state.status !== "active" || u.hp <= 0) return;
    }
    if (stackTarget) return applySkill(state, u, skill, rng, events, stackTarget);
  }
  applySkill(state, u, skill, rng, events);
}

/** Start-of-turn upkeep: regen, cooldowns, damage over time, stun. Returns false if the unit skips the turn. */
function startTurn(state: BattleState, side: Side, events: BattleEvent[]): boolean {
  const u = state.units[side];
  state.turn = side;
  state.active = side;
  state.time = state.nextTime[side];
  const round = Math.floor(state.time / TURN_TIME + 1e-9) + 1;
  const newRound = round !== state.round;
  state.round = round;
  events.push({ type: "turn", side, round });
  const roundText = newRound ? `Round ${round}. ` : "";
  log(state, side === "player" && state.mode !== "pvp" ? `${roundText}Your turn.` : `${roundText}Turn: ${u.name}.`);

  u.movesLeft = u.moveRange;
  u.actionUsed = false;
  u.bonusUsed = false;
  u.reactionUsed = false;
  u.mana = Math.min(u.maxMana, u.mana + MANA_REGEN_PER_TURN);
  for (const id of Object.keys(u.cooldowns)) {
    u.cooldowns[id] -= 1;
    if (u.cooldowns[id] <= 0) delete u.cooldowns[id];
  }
  if (u.stunImmune > 0) u.stunImmune -= 1;
  for (const dot of u.dots) {
    dealDamage(state, u, dot.perTick, dot.damageType, dot.name, events);
    dot.turns -= 1;
    if (finish(state, events)) return false;
  }
  u.dots = u.dots.filter((d) => d.turns > 0);
  if (u.stunned > 0) {
    u.stunned -= 1;
    if (u.stunned === 0) u.stunImmune = 2;
    u.movesLeft = 0;
    u.actionUsed = true;
    u.bonusUsed = true;
    log(state, `${u.name} skips the turn.`);
    return false;
  }
  return true;
}

function startStackTurn(state: BattleState, st: Stack, events: BattleEvent[]): boolean {
  state.turn = st.side;
  state.active = st.id;
  state.time = state.nextTime[st.id] ?? state.time;
  const round = Math.floor(state.time / TURN_TIME + 1e-9) + 1;
  const newRound = round !== state.round;
  state.round = round;
  events.push({ type: "turn", side: st.side, round, actor: st.id });
  log(state, `${newRound ? `Round ${round}. ` : ""}Turn of stack "${st.name}" (${st.count}).`);
  st.moved = false;
  st.attacked = false;
  st.retaliated = false;
  return true;
}

/** Start-of-turn for any actor. Returns false if it skips the turn. */
function startActorTurn(state: BattleState, id: string, events: BattleEvent[]): boolean {
  if (isHeroId(id)) return startTurn(state, id, events);
  const st = stackById(state, id);
  return st ? startStackTurn(state, st, events) : false;
}

/** Called after every finished actor turn with the events so far (set by replay recording, see replay.ts). */
let turnEndHook: ((events: BattleEvent[]) => void) | null = null;

/** Lets the replay recorder see the battle after each actor's turn while `run` works. */
export function watchTurnEnds<T>(hook: (events: BattleEvent[]) => void, run: () => T): T {
  const before = turnEndHook;
  turnEndHook = hook;
  try {
    return run();
  } finally {
    turnEndHook = before;
  }
}

function endTurn(state: BattleState, id: string, events: BattleEvent[]) {
  state.nextTime[id] = (state.nextTime[id] ?? 0) + actorTurnLength(state, id);
  turnEndHook?.(events);
}

// ---------- Stack actions ----------

/** Cells a stack can move to this turn, with paths. Flyers ignore obstacles and bodies on the way. */
export function stackReachable(state: BattleState, st: Stack): Map<string, Cell[]> {
  const result = new Map<string, Cell[]>();
  if (st.moved || st.attacked) return result;
  if (st.flyer) {
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        if ((x === st.x && y === st.y) || distance(st.x, st.y, x, y) > st.speed || isBlocked(state, x, y, st.id)) continue;
        result.set(`${x},${y}`, [[x, y]]);
      }
    }
    return result;
  }
  const queue: { cell: Cell; path: Cell[] }[] = [{ cell: [st.x, st.y], path: [] }];
  const seen = new Set([`${st.x},${st.y}`]);
  while (queue.length) {
    const item = queue.shift();
    if (!item || item.path.length >= st.speed) continue;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        const nx = item.cell[0] + dx;
        const ny = item.cell[1] + dy;
        const key = `${nx},${ny}`;
        if (seen.has(key) || isBlocked(state, nx, ny, st.id)) continue;
        seen.add(key);
        const path: Cell[] = [...item.path, [nx, ny]];
        result.set(key, path);
        queue.push({ cell: [nx, ny], path });
      }
    }
  }
  return result;
}

const enemyAt = (state: BattleState, side: Side, x: number, y: number): StrikeTarget | null => {
  const body = bodyAt(state, x, y);
  if (!body) return null;
  if ("hero" in body) return body.hero !== side ? body : null;
  return body.stack.side !== side ? body : null;
};

/** Whether the stack standing on (cx, cy) can hit (x, y): anyone in sight for shooters, adjacent for melee. */
const stackHits = (state: BattleState, st: Stack, cx: number, cy: number, x: number, y: number) => {
  const target = targetBox(state, x, y);
  return st.ranged
    ? boxCells(target).some(([tx, ty]) => hasLineOfSight(state, cx, cy, tx, ty))
    : boxDistance(cellBox(cx, cy), target) <= 1;
};

/**
 * Walk-up attack: the shortest path to a cell from which the stack can hit (x, y).
 * [] = can hit from where it stands; null = not reachable this turn.
 */
export function stackApproach(state: BattleState, st: Stack, x: number, y: number): Cell[] | null {
  if (stackHits(state, st, st.x, st.y, x, y)) return [];
  let best: Cell[] | null = null;
  for (const [key, path] of stackReachable(state, st)) {
    const [cx, cy] = key.split(",").map(Number);
    if (stackHits(state, st, cx, cy, x, y) && (!best || path.length < best.length)) best = path;
  }
  return best;
}

/** Enemy cells the stack can attack this turn, from where it stands or after walking up. */
export function stackTargets(state: BattleState, st: Stack): Cell[] {
  if (st.attacked) return [];
  return enemyCells(state, st.side).filter(([x, y]) => stackApproach(state, st, x, y) !== null);
}

function doStackMove(state: BattleState, st: Stack, x: number, y: number, events: BattleEvent[]) {
  const path = stackReachable(state, st).get(`${x},${y}`);
  if (!path) throw new BattleError("The stack can't move there");
  st.x = x;
  st.y = y;
  st.moved = true;
  events.push({ type: "stack-move", side: st.side, id: st.id, path });
}

function doStackAttack(state: BattleState, st: Stack, x: number, y: number, rng: Rng, events: BattleEvent[]) {
  if (st.attacked) throw new BattleError("The stack has already attacked this turn");
  const target = enemyAt(state, st.side, x, y);
  if (!target) throw new BattleError("Choose an enemy stack or hero");
  const path = stackApproach(state, st, x, y);
  if (!path) throw new BattleError(st.ranged ? "The target is blocked by an obstacle" : "The stack can't reach the target this turn");
  // Walk-up attack: the walk and the strike together are the turn's one action.
  if (path.length) {
    const [tx, ty] = path[path.length - 1];
    doStackMove(state, st, tx, ty, events);
  }
  st.attacked = true;
  const melee = boxDistance(cellBox(st.x, st.y), targetBox(state, x, y)) <= 1;
  events.push({ type: "stack-attack", side: st.side, id: st.id, target: [x, y], ranged: !melee });
  const label = `"${st.name}" (${st.count})`;
  log(state, `${label} ${melee ? "attacks" : "shoots"}.`);
  // Shooters strike at half power in melee.
  strike(state, melee && st.ranged ? { ...st, count: st.count / 2 } : st, target, rng, events, label);
  if (melee && "stack" in target) counterAttack(state, target.stack, { stack: st }, rng, events);
}

/** Simple AI for a stack (one action): shoot or hit (walking up if needed), the enemy hero first, otherwise walk towards the nearest enemy. */
export function stackAi(state: BattleState, st: Stack, rng: Rng, events: BattleEvent[]) {
  const foeHero = state.units[other(st.side)];
  const foeBox = heroBox(foeHero);
  const score = ([x, y]: Cell) => (inBox(foeBox, x, y) ? 0 : 1);
  const now = [...stackTargets(state, st)].sort((a, b) => score(a) - score(b))[0];
  if (now) return doStackAttack(state, st, now[0], now[1], rng, events);
  const enemies: Box[] = [foeBox, ...livingStacks(state).filter((o) => o.side !== st.side).map((o) => cellBox(o.x, o.y))];
  const nearest = (x: number, y: number) => Math.min(...enemies.map((b) => boxDistance(cellBox(x, y), b) + (b === foeBox ? -0.5 : 0)));
  const options = [...stackReachable(state, st).keys()].map((k) => k.split(",").map(Number));
  const best = options.sort((a, b) => nearest(a[0], a[1]) - nearest(b[0], b[1]))[0];
  // Nothing to hit this turn: walking closer is the whole turn.
  if (best && nearest(best[0], best[1]) < nearest(st.x, st.y)) doStackMove(state, st, best[0], best[1], events);
}

/** One stack action: a move or an attack. Either one ends the stack's turn. */
function applyStackAction(state: BattleState, st: Stack, action: BattleAction, rng: Rng, events: BattleEvent[]) {
  switch (action.type) {
    case "move":
      return doStackMove(state, st, action.x, action.y, events);
    case "attack":
      return doStackAttack(state, st, action.x, action.y, rng, events);
    case "end_turn":
      return;
    default:
      throw new BattleError("A stack is moving now: move it or attack");
  }
}

/** One hero action: a move or a skill. Either one ends the hero's turn. */
function applyHeroAction(state: BattleState, side: Side, action: BattleAction, rng: Rng, events: BattleEvent[]) {
  switch (action.type) {
    case "move":
      return doMove(state, side, action.x, action.y, rng, events);
    case "skill":
      return doSkill(state, side, action.skillId, action.x, action.y, rng, events);
    case "end_turn":
      return;
    default:
      throw new BattleError("Unknown action");
  }
}

/** The current actor of `state.turn` takes its one action (or passes); returns the actor id. */
function takeAction(state: BattleState, side: Side, action: BattleAction, rng: Rng, events: BattleEvent[]): string {
  const id = activeActor(state);
  const st = activeStack(state);
  if (st) applyStackAction(state, st, action, rng, events);
  else applyHeroAction(state, side, action, rng, events);
  return id;
}

/** Plays one hero turn for the side whose turn it is (`state.turn`). */
export type BotTurn = (state: BattleState, act: (action: BattleAction) => void, rng: Rng) => void;

/**
 * Applies the player's action. On end_turn plays turns along the initiative timeline
 * (bot turns via `botTurn`) until the player can act again. Mutates `state`.
 */
export function applyPlayerAction(state: BattleState, action: BattleAction, botTurn: BotTurn, rng: Rng = Math.random): BattleEvent[] {
  if (state.status !== "active") throw new BattleError("The battle is already over");
  const events: BattleEvent[] = [];
  if (action.type === "surrender") {
    state.units.player.hp = 0;
    log(state, `${state.units.player.name} surrenders.`);
    finish(state, events);
    return events;
  }
  if (state.turn !== "player") throw new BattleError("It's not your turn");

  let id = activeActor(state);
  if (action.type === "auto") autoPlay(state, "player", botTurn, rng, events);
  else id = takeAction(state, "player", action, rng, events);
  // One action per turn: whatever the actor did, its turn is over.
  if (state.status !== "active") return events;
  endTurn(state, id, events);
  advance(state, botTurn, rng, events);
  return events;
}

/** Plays the bot's opening turn if it won initiative. Call once right after `createBattle`. */
export function startBattle(state: BattleState, botTurn: BotTurn, rng: Rng = Math.random): BattleEvent[] {
  const events: BattleEvent[] = [];
  if (state.status === "active" && state.turn === "bot") {
    const first = activeActor(state);
    playBot(state, botTurn, rng, events);
    endTurn(state, first, events);
    advance(state, botTurn, rng, events);
  }
  return events;
}

/** Plays the current actor of `side` with the AI: a stack via stackAi, the hero via `heroAi` (plays `state.turn`). */
function autoPlay(state: BattleState, side: Side, heroAi: BotTurn, rng: Rng, events: BattleEvent[]) {
  const st = activeStack(state);
  if (st) return stackAi(state, st, rng, events);
  const act = (a: BattleAction) => {
    if (state.status !== "active") return;
    if (a.type === "move") doMove(state, side, a.x, a.y, rng, events);
    else if (a.type === "skill") doSkill(state, side, a.skillId, a.x, a.y, rng, events);
  };
  heroAi(state, act, rng);
}

function playBot(state: BattleState, botTurn: BotTurn, rng: Rng, events: BattleEvent[]) {
  const st = activeStack(state);
  if (st) return stackAi(state, st, rng, events);
  const act = (a: BattleAction) => {
    if (state.status !== "active") return;
    if (a.type === "move") doMove(state, "bot", a.x, a.y, rng, events);
    else if (a.type === "skill") doSkill(state, "bot", a.skillId, a.x, a.y, rng, events);
  };
  botTurn(state, act, rng);
}

/** Runs the timeline (bot turns, skipped stunned turns) until the player can act. */
function advance(state: BattleState, botTurn: BotTurn, rng: Rng, events: BattleEvent[]) {
  for (let guard = 0; guard < 200 && state.status === "active"; guard++) {
    const next = pickNextActor(state);
    const canAct = startActorTurn(state, next, events);
    if (state.status !== "active") return;
    if (canAct && actorSide(state, next) === "player") return;
    if (canAct) playBot(state, botTurn, rng, events);
    if (state.status !== "active") return;
    endTurn(state, next, events);
  }
}

/**
 * PvP: applies an action of `side` (both sides are players). On end_turn the initiative
 * timeline moves on to the next side that can act. Mutates `state`, returns what happened.
 */
export function applySideAction(state: BattleState, side: Side, action: BattleAction, rng: Rng = Math.random, heroAi: BotTurn = () => {}): BattleEvent[] {
  if (state.status !== "active") throw new BattleError("The battle is already over");
  const events: BattleEvent[] = [];
  if (action.type === "surrender") {
    state.units[side].hp = 0;
    log(state, `${state.units[side].name} surrenders.`);
    finish(state, events);
    return events;
  }
  if (state.turn !== side) throw new BattleError("It's not your turn");
  let id = activeActor(state);
  if (action.type === "auto") autoPlay(state, side, heroAi, rng, events);
  else id = takeAction(state, side, action, rng, events);
  // One action per turn: whatever the actor did, its turn is over.
  if (state.status !== "active") return events;
  endTurn(state, id, events);
  advancePvp(state, events);
  return events;
}

/** PvP: the side to move ran out of time, its turn ends automatically. */
export function timeoutTurn(state: BattleState): BattleEvent[] {
  if (state.status !== "active") return [];
  const events: BattleEvent[] = [];
  const id = activeActor(state);
  log(state, `${actorName(state, id)}: turn time is up.`);
  endTurn(state, id, events);
  advancePvp(state, events);
  return events;
}

/** PvP: runs the timeline (skipping stunned turns) until someone can act. */
function advancePvp(state: BattleState, events: BattleEvent[]) {
  for (let guard = 0; guard < 200 && state.status === "active"; guard++) {
    const next = pickNextActor(state);
    if (startActorTurn(state, next, events)) return;
    if (state.status !== "active") return;
    endTurn(state, next, events);
  }
}
