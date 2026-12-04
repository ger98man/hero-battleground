import { test } from "node:test";
import assert from "node:assert/strict";
import { applyPlayerAction, applySideAction, createBattle, startBattle, timeoutTurn, type BattleEvent, type BattleState, type Fighter } from "./battle.js";
import { randomBuild, simpleBot } from "./bot.js";
import { combatProfile } from "./build.js";
import { defaultArmy, FactionId } from "./factions.js";
import { applyPatch, diff, recordChange, replayPositions, startReplay, type Replay } from "./replay.js";

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const fighter = (name: string, faction: FactionId, level: number, rng: () => number): Fighter => ({
  name,
  level,
  profile: combatProfile(level, randomBuild(level, rng)),
  army: defaultArmy({ faction, level }),
});

/** Position without log and feed, as the replay follows it. */
const position = (s: BattleState) => {
  const { log: _l, feed: _f, eventSeq: _e, ...rest } = JSON.parse(JSON.stringify(s));
  return rest;
};

let requests = 0;
function record(replay: Replay, state: BattleState, change: () => BattleEvent[]) {
  requests++;
  const { steps } = recordChange(state, change);
  replay.steps.push(...JSON.parse(JSON.stringify(steps)));
}

test("diff / applyPatch round-trip nested objects and arrays", () => {
  const a = { x: 1, list: [1, { k: 2 }, 3], gone: true, o: { deep: [1, 2] } };
  const b = { x: 2, list: [1, { k: 5 }], o: { deep: [1, 2, 3] }, added: "y" };
  const p = diff(a, b);
  assert.deepEqual(applyPatch(JSON.parse(JSON.stringify(a)), p), b);
  assert.equal(diff(b, JSON.parse(JSON.stringify(b))), null);
});

test("a bot battle replay rebuilds every position and ends at the final one", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const rng = seeded(seed);
    const state = createBattle(fighter("P", FactionId.Dawn, 5, rng), fighter("B", FactionId.Rot, 5, rng), rng);
    const replay = startReplay(state);
    requests = 0;
    record(replay, state, () => startBattle(state, simpleBot, rng));
    for (let i = 0; i < 500 && state.status === "active"; i++) {
      record(replay, state, () => applyPlayerAction(state, { type: "auto" }, simpleBot, rng));
    }
    assert.notEqual(state.status, "active");
    // One step per actor turn: many more steps than requests.
    assert.ok(replay.steps.length > requests * 2, `${replay.steps.length} steps for ${requests} requests`);
    // Stored as JSON, read back.
    const stored = JSON.parse(JSON.stringify(replay)) as Replay;
    const positions = replayPositions(stored);
    assert.equal(positions.length, stored.steps.length + 1);
    const last = positions[positions.length - 1].state;
    assert.deepEqual(position(last), position(state));
    // Every log line ever written is kept, in order; the battle keeps only the latest ones.
    assert.equal(last.log.length, state.logTotal);
    assert.deepEqual(last.log.slice(-state.log.length), state.log);
    // Replays stay small: patches carry only what changed.
    const kb = JSON.stringify(stored).length / 1024;
    assert.ok(kb < 400, `seed ${seed}: replay is ${kb.toFixed(0)} KB for ${stored.steps.length} steps`);
  }
});

test("a PvP replay records actions and timeouts", () => {
  const rng = seeded(3);
  const state = createBattle(fighter("A", FactionId.Grove, 3, rng), fighter("B", FactionId.Ash, 3, rng), rng, "pvp");
  const replay = startReplay(state);
  record(replay, state, () => timeoutTurn(state));
  for (let i = 0; i < 800 && state.status === "active"; i++) {
    record(replay, state, () => applySideAction(state, state.turn, { type: "auto" }, rng, simpleBot));
  }
  assert.notEqual(state.status, "active");
  const positions = replayPositions(JSON.parse(JSON.stringify(replay)));
  assert.deepEqual(position(positions[positions.length - 1].state), position(state));
  assert.ok(replay.steps[0].log.some((l) => l.includes("turn time is up")));
});
