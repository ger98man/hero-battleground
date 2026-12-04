/**
 * Battle replays. A replay keeps the battle's starting position and then, for every change the server
 * made (an action, a bot turn, a PvP timeout), the events the battle screen animates plus a small patch
 * from the previous position to the new one. Positions are rebuilt by applying the patches in order, so
 * a replay does not depend on the battle rules of the moment: later balance changes do not alter it.
 *
 * Pure logic, no DB. The start is stored in `battles.replay`, each step in its own `battle_steps` row
 * (append-only, written in the same transaction as the battle itself).
 */
import { watchTurnEnds, type BattleEvent, type BattleState } from "./battle.js";

/** A JSON value. */
type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

/**
 * Change of a JSON value: `{ s: v }` sets it, objects get `{ o: { key: patch | null (removed) } }`,
 * arrays get `{ a: { index: patch }, n: newLength }`. Unchanged values are left out.
 */
export type Patch = { s: Json } | { o: Record<string, Patch | null> } | { a: Record<string, Patch>; n: number };

/** One saved change of the battle. */
export interface ReplayStep {
  /** What happened, as the battle screen animates it (same events the players saw). */
  events: BattleEvent[];
  /** From the position before the step to the position after it (log and PvP feed excluded). */
  patch: Patch | null;
  /** Log lines written during the step. */
  log: string[];
}

export interface Replay {
  v: 1;
  /** Position at the start (without the PvP feed). */
  start: BattleState;
  /** In the database the steps live in `battle_steps`; they are put here when a replay is loaded. */
  steps: ReplayStep[];
}

/** The parts of the state a replay follows: everything except the log and the PvP event feed. */
function positionOf(state: BattleState): Json {
  const { log: _log, feed: _feed, eventSeq: _seq, ...rest } = state;
  return JSON.parse(JSON.stringify(rest)) as Json;
}

const isObject = (v: Json): v is { [k: string]: Json } => typeof v === "object" && v !== null && !Array.isArray(v);

/** Patch that turns `a` into `b`, or null when they are equal. */
export function diff(a: Json, b: Json): Patch | null {
  if (a === b) return null;
  if (Array.isArray(a) && Array.isArray(b)) {
    const changes: Record<string, Patch> = {};
    let any = a.length !== b.length;
    for (let i = 0; i < b.length; i++) {
      const p = i < a.length ? diff(a[i], b[i]) : { s: b[i] };
      if (p) { changes[i] = p; any = true; }
    }
    return any ? { a: changes, n: b.length } : null;
  }
  if (isObject(a) && isObject(b)) {
    const changes: Record<string, Patch | null> = {};
    let any = false;
    for (const k of Object.keys(b)) {
      const p = k in a ? diff(a[k], b[k]) : { s: b[k] };
      if (p) { changes[k] = p; any = true; }
    }
    for (const k of Object.keys(a)) if (!(k in b)) { changes[k] = null; any = true; }
    return any ? { o: changes } : null;
  }
  return JSON.stringify(a) === JSON.stringify(b) ? null : { s: b };
}

/** Applies a patch; returns the new value (objects and arrays are changed in place). */
export function applyPatch(value: Json, patch: Patch | null): Json {
  if (!patch) return value;
  if ("s" in patch) return patch.s;
  if ("o" in patch) {
    const obj = (isObject(value) ? value : {}) as { [k: string]: Json };
    for (const [k, p] of Object.entries(patch.o)) {
      if (p === null) delete obj[k];
      else obj[k] = applyPatch(obj[k] ?? null, p);
    }
    return obj;
  }
  const arr = (Array.isArray(value) ? value : []) as Json[];
  for (const [i, p] of Object.entries(patch.a)) arr[Number(i)] = applyPatch(arr[Number(i)] ?? null, p);
  arr.length = patch.n;
  return arr;
}

/** Starts a replay from the battle as it is now. */
export function startReplay(state: BattleState): Replay {
  const { feed: _feed, eventSeq: _seq, ...rest } = state;
  return { v: 1, start: JSON.parse(JSON.stringify(rest)) as BattleState, steps: [] };
}

/**
 * Runs a change of the battle (an action, the bot's turns, a timeout) and returns it as replay steps:
 * one step per actor turn (a hero or a stack), so a replay can go turn by turn even when one request
 * played many turns. Steps where nothing happened are left out.
 */
export function recordChange(state: BattleState, change: () => BattleEvent[]): { events: BattleEvent[]; steps: ReplayStep[] } {
  const steps: ReplayStep[] = [];
  let pos = positionOf(state);
  let logTotal = state.logTotal ?? state.log.length;
  let eventsDone = 0;
  const cut = (events: BattleEvent[]) => {
    const next = positionOf(state);
    const total = state.logTotal ?? state.log.length;
    const added = total - logTotal;
    const step: ReplayStep = {
      events: events.slice(eventsDone),
      patch: diff(pos, next),
      log: added > 0 ? state.log.slice(-added) : [],
    };
    if (step.patch || step.events.length || step.log.length) steps.push(step);
    pos = next;
    logTotal = total;
    eventsDone = events.length;
  };
  const events = watchTurnEnds(cut, change);
  cut(events);
  return { events, steps };
}

/** Every position of the replay: the start, then the position after each step, with the log so far. */
export function replayPositions(replay: Replay): { state: BattleState; log: string[] }[] {
  let pos = positionOf(replay.start);
  let log = [...(replay.start.log ?? [])];
  const out = [{ state: { ...(JSON.parse(JSON.stringify(pos)) as object), log } as BattleState, log }];
  for (const step of replay.steps) {
    pos = applyPatch(pos, step.patch);
    log = [...log, ...step.log];
    out.push({ state: { ...(JSON.parse(JSON.stringify(pos)) as object), log } as BattleState, log });
  }
  return out;
}
