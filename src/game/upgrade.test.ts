import { test } from "node:test";
import assert from "node:assert/strict";
import { bodyAt, createBattle, HERO_SIZE, type BattleState, type Fighter } from "./battle.js";
import { combatProfile } from "./build.js";
import { upgradeHeroSize } from "./upgrade.js";

const fighter = (name: string, army = [{ unitId: "dawn_footman", count: 10 }]): Fighter => ({
  name,
  level: 1,
  profile: combatProfile(1, { classes: [{ id: "warrior", rank: 1, spec: "warrior_shield" }], talents: [], loadout: [] }),
  army,
});

/** A battle as saved before 0.15.1: 1-cell heroes at the edge, the army in the next column. */
function oldBattle(): BattleState {
  const state = createBattle(fighter("A"), fighter("B"), () => 0.9);
  for (const side of ["player", "bot"] as const) delete state.units[side].size;
  Object.assign(state.units.player, { x: 0, y: 3 });
  Object.assign(state.units.bot, { x: state.width - 1, y: 3 });
  for (const st of state.stacks!) st.x = st.side === "player" ? 1 : state.width - 2;
  delete state.features;
  return state;
}

test("old battles: 1-cell heroes grow to 2 × 2 on a free spot, nothing overlaps", () => {
  const state = upgradeHeroSize(oldBattle());
  for (const side of ["player", "bot"] as const) {
    const u = state.units[side];
    assert.equal(u.size, HERO_SIZE, side);
    for (let dy = 0; dy < HERO_SIZE; dy++) for (let dx = 0; dx < HERO_SIZE; dx++) {
      assert.deepEqual(bodyAt(state, u.x + dx, u.y + dy), { hero: side }, `${side} owns its square`);
    }
  }
  // Each stack is still alone on its cell.
  for (const st of state.stacks!) assert.deepEqual(bodyAt(state, st.x, st.y), { stack: st });
  // The army stood next to the hero, so the hero moved at most 2 cells, staying on its own half.
  assert.ok(state.units.player.x <= 3 && state.units.bot.x >= state.width - 5);
});

test("old battles: the upgrade is repeatable and leaves new and finished battles alone", () => {
  const a = upgradeHeroSize(oldBattle());
  const b = upgradeHeroSize(oldBattle());
  assert.deepEqual([a.units.player.x, a.units.player.y, a.units.bot.x, a.units.bot.y], [b.units.player.x, b.units.player.y, b.units.bot.x, b.units.bot.y]);
  const fresh = createBattle(fighter("A"), fighter("B"), () => 0.9);
  const before = JSON.stringify(fresh.units);
  upgradeHeroSize(fresh);
  assert.equal(JSON.stringify(fresh.units), before);
  const done = oldBattle();
  done.status = "won";
  upgradeHeroSize(done);
  assert.equal(done.units.player.size, undefined);
});
