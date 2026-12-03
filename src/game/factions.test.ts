import { test } from "node:test";
import assert from "node:assert/strict";
import { armyCost, defaultArmy, FACTIONS, FactionId, leadership, MAX_ARMY_STACKS, parseArmy, validateArmy } from "./factions.js";

test("every faction has 4 heroes and 7 tiers with 1-3 units, all ids unique", () => {
  assert.equal(FACTIONS.length, 4);
  const ids = FACTIONS.flatMap((f) => [...f.heroes.map((h) => h.id), ...f.tiers.flatMap((t) => t.units.map((u) => u.id))]);
  assert.equal(new Set(ids).size, ids.length);
  for (const f of FACTIONS) {
    assert.equal(f.heroes.length, 4, f.name);
    assert.deepEqual(f.tiers.map((t) => t.tier), [1, 2, 3, 4, 5, 6, 7]);
    for (const t of f.tiers) assert.ok(t.units.length >= 1 && t.units.length <= 3, `${f.name} tier ${t.tier}`);
  }
});

test("default army uses unlocked tiers and fits into leadership", () => {
  for (const level of [1, 5, 12, 20]) {
    for (const f of FACTIONS) {
      const army = defaultArmy({ faction: f.id, level });
      assert.ok(army.length > 0);
      assert.ok(armyCost(army) <= leadership(level));
      assert.equal(validateArmy({ army, faction: f.id, level }), null, `${f.name} at level ${level}`);
    }
  }
  assert.equal(defaultArmy({ faction: FactionId.Dawn, level: 1 }).length, 2, "tiers 1-2 at level 1");
  assert.equal(defaultArmy({ faction: FactionId.Dawn, level: 12 }).length, 7, "all tiers at level 12");
});

test("army validation: faction, duplicates, tier unlock, leadership, stack limit", () => {
  const ok = [{ unitId: "dawn_footman", count: 10 }];
  assert.equal(validateArmy({ army: ok, faction: FactionId.Dawn, level: 1 }), null);
  assert.match(validateArmy({ army: [{ unitId: "rot_skeleton", count: 5 }], faction: FactionId.Dawn, level: 1 }) ?? "", /own faction/);
  assert.match(validateArmy({ army: [...ok, ...ok], faction: FactionId.Dawn, level: 1 }) ?? "", /only one stack/);
  assert.match(validateArmy({ army: [{ unitId: "dawn_footman", count: 0 }], faction: FactionId.Dawn, level: 1 }) ?? "", /at least one/);
  assert.match(validateArmy({ army: [{ unitId: "dawn_guardian", count: 1 }], faction: FactionId.Dawn, level: 11 }) ?? "", /level 12/);
  assert.match(validateArmy({ army: [{ unitId: "dawn_footman", count: leadership(1) + 1 }], faction: FactionId.Dawn, level: 1 }) ?? "", /leadership/);
  const eight = FACTIONS[0].tiers.flatMap((t) => t.units).slice(0, MAX_ARMY_STACKS + 1).map((u) => ({ unitId: u.id, count: 1 }));
  assert.match(validateArmy({ army: eight, faction: FactionId.Dawn, level: 30 }) ?? "", /stacks/);
});

test("parseArmy keeps only the expected shape", () => {
  assert.deepEqual(parseArmy("nope"), []);
  assert.deepEqual(parseArmy([{ unitId: "dawn_footman", count: "7.9" }, null]), [
    { unitId: "dawn_footman", count: 7 },
    { unitId: "", count: 0 },
  ]);
});

test("parseArmy moves removed units to their replacement and merges the stacks", () => {
  assert.deepEqual(parseArmy([{ unitId: "dawn_militia", count: 5 }, { unitId: "dawn_halberdier", count: 3 }, { unitId: "dawn_archer", count: 2 }, { unitId: "dawn_battlemage", count: 1 }]), [
    { unitId: "dawn_footman", count: 8 },
    { unitId: "dawn_rifleman", count: 2 },
    { unitId: "dawn_sorceress", count: 1 },
  ]);
  const dawn = FACTIONS.find((f) => f.id === FactionId.Dawn)!;
  assert.deepEqual(dawn.tiers.slice(0, 3).map((t) => t.units.length), [1, 1, 3]);
});

test("faction heroes replace classes: their class lines are playable and legal at every level", async () => {
  const { getClass } = await import("./classes.js");
  const { validateBuild } = await import("./build.js");
  const { heroClasses } = await import("./factions.js");
  for (const f of FACTIONS) {
    for (const h of f.heroes) {
      assert.ok(h.classes.length >= 1 && h.classes.length <= 2, h.name);
      for (const line of h.classes) {
        const def = getClass(line.id);
        assert.ok(def?.playable, `${h.name}: ${line.id}`);
        assert.ok(def?.specs.some((s) => s.id === line.spec), `${h.name}: ${line.spec}`);
      }
      for (let level = 1; level <= 30; level++) {
        const classes = heroClasses({ hero: h, level });
        assert.equal(validateBuild({ classes, talents: [], loadout: [] }, level), null, `${h.name} at level ${level}`);
      }
    }
  }
  const paladin = FACTIONS[0].heroes[0];
  assert.deepEqual(heroClasses({ hero: paladin, level: 5 }).map((c) => c.rank), [2], "second line closed before level 6");
  assert.deepEqual(heroClasses({ hero: paladin, level: 6 }).map((c) => c.rank), [2, 1]);
  assert.deepEqual(heroClasses({ hero: paladin, level: 12 }).map((c) => c.rank), [4, 1]);
});

test("unit tags: every unit has a tag, every hero bonus names units that exist in its faction", async () => {
  const { UnitTag, bonusApplies, getUnit } = await import("./factions.js");
  for (const f of FACTIONS) {
    const units = f.tiers.flatMap((t) => t.units);
    for (const u of units) assert.ok(u.tags.length > 0, u.name);
    for (const h of f.heroes) {
      if (!h.bonus.effect || h.bonus.enemies || h.bonus.tags.length === 0) continue;
      assert.ok(units.some((u) => bonusApplies(h.bonus, u)), `${h.name}: "${h.armyBonus}" has no matching troops`);
    }
  }
  const shamans = FACTIONS.find((f) => f.id === FactionId.Ash)!.tiers.flatMap((t) => t.units).filter((u) => u.tags.includes(UnitTag.Shaman)).map((u) => u.id);
  assert.deepEqual(shamans, ["ash_witchdoctor", "ash_totemist", "ash_ogremage"]);
  assert.ok(getUnit("rot_skeleton")!.tags.includes(UnitTag.Undead));
  assert.ok(getUnit("dawn_knight")!.tags.includes(UnitTag.Rider));
  assert.ok(!getUnit("dawn_knight")!.tags.includes(UnitTag.Infantry));
});
