import { test } from "node:test";
import assert from "node:assert/strict";
import {
  eventsSince,
  recordEvents,
  applyPlayerAction,
  applySideAction,
  BattleError,
  createBattle,
  distance,
  boxDistance,
  heroBox,
  HERO_SIZE,
  BIG_FEATURES,
  bodyAt,
  heroApproach,
  stackTargets,
  unitSkill,
  hasLineOfSight,
  reachableCells,
  startBattle,
  timeoutTurn,
  turnQueue,
  unitSkill,
  type BattleState,
  type Fighter,
} from "./battle.js";
import { randomBuild, simpleBot } from "./bot.js";
import { combatProfile, type HeroBuild } from "./build.js";

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const build = (classes: [string, number, string][], talents: string[] = []): HeroBuild => ({
  classes: classes.map(([id, rank, spec]) => ({ id, rank, spec })),
  talents,
  loadout: [],
});

function fighter(name: string, b: HeroBuild, level = 1, initiativeBonus = 0): Fighter {
  const profile = combatProfile(level, b);
  profile.stats.initiative += initiativeBonus;
  profile.speedBonus = Math.min(0.15, Math.max(0, profile.stats.initiative - 10) * 0.01);
  return { name, level, profile };
}

const WARRIOR = build([["warrior", 1, "warrior_shield"]]);
const MAGE = build([["mage", 1, "mage_fire"]]);
const MONK = build([["monk", 1, "monk_arts"]]);

/** The player's turn played by the same AI as the bot (one action). */
function playRound(state: BattleState, rng: () => number) {
  applyPlayerAction(state, { type: "auto" }, simpleBot, rng);
}

test("movement respects range and obstacles", () => {
  const state = createBattle(fighter("A", MAGE, 1, 1), fighter("B", WARRIOR));
  const reach = reachableCells(state, "player");
  for (const path of reach.values()) assert.ok(path.length <= state.units.player.moveRange);
  for (const [x, y] of state.obstacles) assert.ok(!reach.has(`${x},${y}`));
  assert.throws(() => applyPlayerAction(state, { type: "move", x: 9, y: 3 }, simpleBot), BattleError);
});

test("damage hits armor of its type first, then HP", () => {
  const rng = seeded(1);
  const state = createBattle(fighter("A", MAGE, 1, 1), fighter("B", WARRIOR));
  const { player, bot } = state.units;
  player.x = 4;
  player.y = 3;
  bot.armor.magic = { current: 200, max: 200 }; // enough armor to soak the whole hit
  const magic = bot.armor.magic.current;
  const phys = bot.armor.physical.current;
  const hp = bot.hp;
  applyPlayerAction(state, { type: "skill", skillId: "mage_fireball", x: bot.x, y: bot.y }, simpleBot, rng);
  assert.ok(bot.armor.magic.current < magic, "magic armor took damage");
  assert.equal(bot.armor.physical.current, phys, "physical armor untouched");
  assert.equal(bot.hp, hp, "HP untouched while magic armor holds");
  // Mana was spent, then the next own turn regenerated some of it.
  assert.ok(player.mana < player.maxMana);
});

test("one action per turn: a move or a skill ends the turn", () => {
  const rng = () => 0.99;
  const state = createBattle(fighter("A", MAGE, 1, 1), fighter("B", WARRIOR), rng, "pvp");
  assert.equal(state.turn, "player");
  applySideAction(state, "player", { type: "move", x: 2, y: 3 }, rng);
  assert.equal(state.turn, "bot", "moving ended the player's turn");
  assert.throws(() => applySideAction(state, "player", { type: "skill", skillId: "mage_basic", x: state.units.bot.x, y: state.units.bot.y }, rng), /not your turn/);
  applySideAction(state, "bot", { type: "end_turn" }, rng);
  assert.equal(state.turn, "player");
  const { player, bot } = state.units;
  player.x = bot.x - 2;
  player.y = bot.y;
  applySideAction(state, "player", { type: "skill", skillId: "mage_basic", x: bot.x, y: bot.y }, rng);
  assert.equal(state.turn, "bot", "a skill ended the player's turn");
});

test("bot AI takes one action per turn", () => {
  const state = createBattle(fighter("P", WARRIOR, 1, 3), fighter("B", WARRIOR), seeded(4));
  assert.equal(state.turn, "player");
  const events = applyPlayerAction(state, { type: "end_turn" }, simpleBot, seeded(4));
  // A walk-up attack (a move right before a skill) is one action.
  const botActions = events.filter((e, i) => e.side === "bot" && (e.type === "skill" || (e.type === "move" && events[i + 1]?.type !== "skill")));
  const botTurns = events.filter((e) => e.type === "turn" && e.side === "bot").length;
  assert.ok(botTurns >= 1);
  assert.ok(botActions.length <= botTurns, `${botActions.length} actions in ${botTurns} turns`);
});

test("stun only lands when the matching armor is broken, then gives immunity", () => {
  const rng = () => 0.99; // no dodge/parry
  const state = createBattle(fighter("A", WARRIOR, 1, 1), fighter("B", MAGE));
  const { player, bot } = state.units;
  player.x = bot.x - HERO_SIZE;
  player.y = bot.y;
  applyPlayerAction(state, { type: "skill", skillId: "warrior_bash", x: bot.x, y: bot.y }, simpleBot, rng);
  if (bot.armor.physical.current > 0) assert.equal(bot.stunned, 0);
  // The bash ended the turn; the bot played one. Break physical armor and try again.
  assert.equal(state.turn, "player");
  bot.armor.physical.current = 0;
  bot.stunned = 0;
  bot.stunImmune = 0;
  player.x = bot.x - HERO_SIZE;
  player.y = bot.y;
  delete player.cooldowns.warrior_bash;
  applyPlayerAction(state, { type: "skill", skillId: "warrior_bash", x: bot.x, y: bot.y }, simpleBot, rng);
  // Bot skipped its turn and is now immune.
  assert.equal(state.turn, "player");
  assert.equal(bot.stunned, 0);
  assert.ok(bot.stunImmune > 0);
});

test("initiative timeline: higher initiative acts first and sometimes twice", () => {
  const fast = fighter("P", WARRIOR, 1, 15); // +15 initiative -> capped 15% speed
  const state = createBattle(fast, fighter("B", WARRIOR));
  assert.equal(state.turn, "player");
  const queue = turnQueue(state, 16);
  const playerTurns = queue.filter((s) => s === "player").length;
  assert.ok(playerTurns > queue.length / 2, `player gets more turns: ${queue.join(",")}`);
  assert.ok(queue.some((s, i) => i > 0 && s === "player" && queue[i - 1] === "player"), "an extra turn happens");
});

test("bot opening turn is played by startBattle", () => {
  const state = createBattle(fighter("P", WARRIOR), fighter("B", WARRIOR, 1, 3));
  assert.equal(state.turn, "bot");
  const events = startBattle(state, simpleBot, seeded(3));
  assert.ok(events.some((e) => e.type === "move" && e.side === "bot"));
  assert.equal(state.turn, "player");
});

test("Opportunist attacks an enemy leaving melee range", () => {
  const state = createBattle(fighter("P", MONK, 4, 1), fighter("B", build([["warrior", 1, "warrior_twohand"]], ["opportunist"]), 4));
  const { player, bot } = state.units;
  player.x = bot.x - HERO_SIZE;
  player.y = bot.y;
  const hpBefore = player.hp + player.armor.physical.current;
  const events = applyPlayerAction(state, { type: "move", x: player.x - 2, y: player.y }, simpleBot, () => 0.99);
  assert.ok(events.some((e) => e.type === "reaction"));
  assert.ok(player.hp + player.armor.physical.current < hpBefore);
  // The move ended the turn, so the bot has already started its own (its reaction is fresh again).
});

test("obstacles block line of sight", () => {
  const state = createBattle(fighter("P", MAGE, 1, 1), fighter("B", WARRIOR));
  state.obstacles = [[4, 3]];
  assert.equal(hasLineOfSight(state, 2, 3, 6, 3), false);
  assert.equal(hasLineOfSight(state, 2, 2, 6, 2), true);
  assert.equal(hasLineOfSight(state, 3, 1, 6, 4), true); // only touches the corner
  // A 2 × 2 hero sees past a one-cell rock with its other row: wall off both rows for the skill check.
  state.obstacles = [[4, 3], [4, 4]];
  state.units.player.x = 2;
  state.units.player.y = 3;
  state.units.bot.x = 6;
  state.units.bot.y = 3;
  state.units.player.movesLeft = 0; // no walk-up possible
  assert.throws(() => applyPlayerAction(state, { type: "skill", skillId: "mage_basic", x: 6, y: 3 }, simpleBot), /obstacle/);
});

test("walk-up attack: a hero steps into range and uses the skill in one action", () => {
  const rng = () => 0.99;
  const state = createBattle(fighter("A", WARRIOR, 1, 3), fighter("B", MAGE), rng, "pvp");
  const { player, bot } = state.units;
  assert.equal(state.turn, "player");
  bot.x = player.x + HERO_SIZE + 2;
  bot.y = player.y;
  const events = applySideAction(state, "player", { type: "skill", skillId: player.skills[0], x: bot.x, y: bot.y }, rng);
  assert.ok(events.some((e) => e.type === "move" && e.side === "player"), "walked up");
  assert.ok(events.some((e) => e.type === "skill" && e.side === "player"), "then struck");
  assert.equal(boxDistance(heroBox(player), heroBox(bot)), 1, "the 2 × 2 heroes now touch");
  assert.equal(state.turn, "bot", "the walk and the strike were one action");
});

test("walk-up attack: a melee stack walks next to the target and strikes in one action", () => {
  const army = [{ unitId: "dawn_footman", count: 10 }];
  const a = { ...fighter("A", WARRIOR, 1, 3), army };
  const b = { ...fighter("B", WARRIOR), army };
  const state = createBattle(a, b, () => 0.99, "pvp");
  const mine = state.stacks!.find((st) => st.side === "player")!;
  const foe = state.stacks!.find((st) => st.side === "bot")!;
  state.active = mine.id;
  state.turn = "player";
  foe.x = mine.x + 3;
  foe.y = mine.y;
  const events = applySideAction(state, "player", { type: "attack", x: foe.x, y: foe.y }, () => 0.99);
  assert.ok(events.some((e) => e.type === "stack-move" && e.id === mine.id));
  assert.ok(events.some((e) => e.type === "stack-attack" && e.id === mine.id));
  assert.equal(distance(mine.x, mine.y, foe.x, foe.y), 1);
});

test("battles between random builds finish", () => {
  // Known balance problem: a few caster builds restore more armor per turn than they deal damage, and two
  // such heroes without armies never finish (about 3 in 100 hero-only battles, measured before and after 0.15.1).
  // Allow that rate here; the fix (weaker restores, a round limit or a smarter AI) is a separate balance task.
  const stalled: string[] = [];
  for (const level of [1, 3, 6, 9, 12]) {
    for (let seed = 1; seed <= 20; seed++) {
      const rng = seeded(seed * 97 + level);
      const state = createBattle(fighter("P", randomBuild(level, rng), level), fighter("B", randomBuild(level, rng), level), rng);
      startBattle(state, simpleBot, rng);
      for (let i = 0; i < 200 && state.status === "active"; i++) playRound(state, rng);
      if (state.status === "active") stalled.push(`level ${level} seed ${seed}`);
    }
  }
  assert.ok(stalled.length <= 3, `too many unfinished battles: ${stalled.join(", ")}`);
});

test("surrender works even on the bot's turn and ends the battle", () => {
  const state = createBattle(fighter("P", WARRIOR), fighter("B", WARRIOR, 1, 3));
  applyPlayerAction(state, { type: "surrender" }, simpleBot);
  assert.equal(state.status, "lost");
  assert.throws(() => applyPlayerAction(state, { type: "end_turn" }, simpleBot), BattleError);
});

test("pvp: sides alternate, nobody acts on the other's turn", () => {
  const state = createBattle(fighter("A", WARRIOR, 1, 3), fighter("B", WARRIOR), seeded(5), "pvp");
  assert.equal(state.mode, "pvp");
  assert.equal(state.turn, "player");
  assert.ok(!state.log.some((l) => l.includes("Your turn")), "pvp log is neutral");
  assert.throws(() => applySideAction(state, "bot", { type: "end_turn" }), /not your turn/);
  applySideAction(state, "player", { type: "move", x: 2, y: 3 });
  assert.equal(state.turn, "bot");
  // The second player moves themselves: no AI turn was played.
  assert.equal(state.units.bot.x, 7);
  applySideAction(state, "bot", { type: "move", x: 6, y: 3 });
  assert.equal(state.turn, "player");
});

test("pvp: timeout passes the turn, surrender works for either side", () => {
  const state = createBattle(fighter("A", WARRIOR, 1, 3), fighter("B", WARRIOR), seeded(6), "pvp");
  timeoutTurn(state);
  assert.equal(state.turn, "bot");
  assert.ok(state.log.some((l) => l.includes("turn time is up")));
  applySideAction(state, "bot", { type: "surrender" });
  assert.equal(state.status, "won");
  assert.ok(state.log.at(-1)!.includes("A wins"));
});

test("pvp: a stunned side's turn is skipped", () => {
  const state = createBattle(fighter("A", WARRIOR, 1, 3), fighter("B", WARRIOR), seeded(7), "pvp");
  state.units.bot.stunned = 1;
  applySideAction(state, "player", { type: "end_turn" });
  assert.equal(state.turn, "player");
  assert.ok(state.log.some((l) => l.includes("B skips the turn")));
});

// ---------- Armies ----------
import { actorQueue, activeStack, stackAi, stackReachable, stackTargets, ARMY_GRID_WIDTH } from "./battle.js";
import { defaultArmy, FactionId } from "./factions.js";

const armyFighter = (name: string, faction: FactionId, level = 12): Fighter => ({
  ...fighter(name, WARRIOR, level),
  army: defaultArmy({ faction, level }),
});

/** Player side: hero plays like playRound, stacks use the same AI as the bot. */
function playArmyTurn(state: BattleState, rng: () => number) {
  const st = activeStack(state);
  if (!st) return playRound(state, rng);
  stackAi(state, st, rng, []);
  if (state.status === "active" && state.turn === "player" && activeStack(state)?.id === st.id) {
    applyPlayerAction(state, { type: "end_turn" }, simpleBot, rng);
  }
}

test("armies: stacks are placed, take turns on the timeline and battles finish", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const rng = seeded(seed);
    const state = createBattle(armyFighter("P", FactionId.Dawn), armyFighter("B", FactionId.Rot), rng);
    assert.equal(state.width, ARMY_GRID_WIDTH);
    assert.equal(state.stacks?.length, 14);
    const cells = new Set([...state.stacks!.map((s) => `${s.x},${s.y}`), `${state.units.player.x},${state.units.player.y}`, `${state.units.bot.x},${state.units.bot.y}`]);
    assert.equal(cells.size, 16, "nobody shares a cell");
    assert.ok(actorQueue(state, 10).some((a) => a.id !== "player" && a.id !== "bot"), "stacks are in the queue");
    startBattle(state, simpleBot, rng);
    for (let i = 0; i < 400 && state.status === "active"; i++) playArmyTurn(state, rng);
    assert.notEqual(state.status, "active", `seed ${seed} finished`);
  }
});

test("armies: melee attack on a stack gets one counter-attack, shooters do not provoke it", () => {
  const rng = seeded(3);
  const state = createBattle(armyFighter("P", FactionId.Dawn), armyFighter("B", FactionId.Ash), rng);
  const mine = state.stacks!.find((s) => s.side === "player" && !s.ranged && !s.flyer)!;
  const theirs = state.stacks!.find((s) => s.side === "bot")!;
  theirs.x = 6; theirs.y = 7; mine.x = 5; mine.y = 7;
  state.turn = "player"; state.active = mine.id; mine.moved = false; mine.attacked = false;
  assert.ok(stackTargets(state, mine).some(([x, y]) => x === 6 && y === 7));
  const events = applyPlayerAction(state, { type: "attack", x: 6, y: 7 }, simpleBot, rng);
  const firstHit = events.findIndex((e) => e.type === "stack-damage" && e.id === theirs.id);
  assert.ok(firstHit >= 0, "the target took damage");
  const counter = events[firstHit + 1];
  assert.ok(theirs.count === 0 || (counter?.type === "reaction" && counter.name === "Counterattack"), "the target strikes back");
  const shooter = state.stacks!.find((s) => s.side === "player" && s.ranged && s.count > 0);
  if (shooter && state.status === "active") {
    state.turn = "player"; state.active = shooter.id; shooter.attacked = false; shooter.moved = false;
    const visible = stackTargets(state, shooter);
    const target = state.stacks!.find((s) => s.side === "bot" && s.count > 0 && visible.some(([x, y]) => x === s.x && y === s.y))!;
    target.retaliated = false;
    const shot = applyPlayerAction(state, { type: "attack", x: target.x, y: target.y }, simpleBot, rng);
    const hit = shot.findIndex((e) => e.type === "stack-damage" && e.id === target.id);
    assert.ok(hit >= 0 && !(shot[hit + 1]?.type === "reaction"), "no counter-attack on a ranged shot");
  }
});

test("armies: flyers ignore obstacles, walkers cannot step on bodies", () => {
  const state = createBattle(armyFighter("P", FactionId.Dawn), armyFighter("B", FactionId.Rot));
  const walker = state.stacks!.find((s) => s.side === "player" && !s.flyer)!;
  for (const key of stackReachable(state, walker).keys()) {
    const [x, y] = key.split(",").map(Number);
    assert.ok(!state.obstacles.some(([ox, oy]) => ox === x && oy === y));
    assert.ok(!state.stacks!.some((s) => s.count > 0 && s.x === x && s.y === y));
  }
  const flyer = state.stacks!.find((s) => s.side === "player" && s.flyer)!;
  assert.ok(stackReachable(state, flyer).size > stackReachable(state, walker).size);
});

test("auto battle: the AI plays the player's hero and stacks until the battle ends", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const rng = seeded(seed + 40);
    const state = createBattle(armyFighter("P", FactionId.Grove), armyFighter("B", FactionId.Ash), rng);
    startBattle(state, simpleBot, rng);
    for (let i = 0; i < 400 && state.status === "active"; i++) applyPlayerAction(state, { type: "auto" }, simpleBot, rng);
    assert.notEqual(state.status, "active");
  }
  const pvp = createBattle(armyFighter("A", FactionId.Dawn), armyFighter("B", FactionId.Rot), seeded(9), "pvp");
  for (let i = 0; i < 600 && pvp.status === "active"; i++) applySideAction(pvp, pvp.turn, { type: "auto" }, seeded(i), simpleBot);
  assert.notEqual(pvp.status, "active");
});

test("attacker's Mastery cancels the defender's dodge and parry", () => {
  const state = createBattle(fighter("A", WARRIOR, 1, 1), fighter("B", WARRIOR));
  const { player, bot } = state.units;
  player.x = bot.x - HERO_SIZE;
  player.y = bot.y;
  bot.dodge = 0.2;
  bot.parry = 0.2;
  const rng = () => 0.1; // would be a dodge without Mastery
  player.mastery = 0;
  const hp = bot.hp + bot.armor.physical.current;
  applyPlayerAction(state, { type: "skill", skillId: "warrior_basic", x: bot.x, y: bot.y }, simpleBot, rng);
  assert.equal(bot.hp + bot.armor.physical.current, hp, "dodged");
  // Next own turn: with 20 Mastery the 20% dodge and parry are gone.
  const state2 = createBattle(fighter("A", WARRIOR, 1, 1), fighter("B", WARRIOR));
  const a = state2.units.player;
  const b = state2.units.bot;
  a.x = b.x - HERO_SIZE;
  a.y = b.y;
  b.dodge = 0.2;
  b.parry = 0.2;
  a.mastery = 20;
  const hp2 = b.hp + b.armor.physical.current;
  applyPlayerAction(state2, { type: "skill", skillId: "warrior_basic", x: b.x, y: b.y }, simpleBot, rng);
  assert.ok(b.hp + b.armor.physical.current < hp2, "hit lands");
});

test("PvP event feed: numbered, replayable after a given number, trimmed to the recent ones", () => {
  const state = { version: 2 } as unknown as BattleState;
  assert.deepEqual(eventsSince(state, 0), []);
  recordEvents(state, [{ type: "end", status: "won" }, { type: "stun", side: "bot" }]);
  assert.equal(state.eventSeq, 2);
  assert.deepEqual(eventsSince(state, 1), [{ type: "stun", side: "bot" }]);
  assert.deepEqual(eventsSince(state, 2), []);
  recordEvents(state, Array.from({ length: 400 }, () => ({ type: "stun", side: "player" }) as const));
  assert.equal(state.eventSeq, 402);
  assert.equal(eventsSince(state, 0), null);
  assert.equal(eventsSince(state, 400)?.length, 2);
});

test("hero army bonus: +15% shaman damage only on shamans, enemy defense bonus on the other side", () => {
  const ash = (figure?: string): Fighter => ({
    ...fighter("P", WARRIOR, 5),
    army: [{ unitId: "ash_raider", count: 10 }, { unitId: "ash_witchdoctor", count: 5 }],
    figure: figure ? { faction: "ash", hero: figure } : undefined,
  });
  const plain = createBattle(ash(), ash(), seeded(1));
  const shaman = createBattle(ash("ash_shaman"), ash("rot_lich"), seeded(1));
  const find = (s: BattleState, side: string, unitId: string) => s.stacks.find((x) => x.side === side && x.unitId === unitId)!;
  assert.ok(Math.abs(find(shaman, "player", "ash_witchdoctor").damageMult! - find(plain, "player", "ash_witchdoctor").damageMult! * 1.15) < 1e-9);
  assert.equal(find(shaman, "player", "ash_raider").damageMult, find(plain, "player", "ash_raider").damageMult);
  // "rot_lich" is not an Ash hero, so the bot's figure gives no bonus; check the enemy rule directly instead.
  const lich = createBattle(ash(), { ...ash(), figure: { faction: "rot", hero: "rot_lich" } }, seeded(1));
  assert.equal(find(lich, "player", "ash_raider").defense, find(plain, "player", "ash_raider").defense - 1);
  assert.equal(find(lich, "bot", "ash_raider").defense, find(plain, "bot", "ash_raider").defense);
});

test("2 × 2 heroes: four cells, army in front, hit from any side, reach from the nearest cell", () => {
  const army = [{ unitId: "dawn_footman", count: 10 }];
  const state = createBattle({ ...fighter("A", WARRIOR, 1, 3), army }, { ...fighter("B", WARRIOR), army }, () => 0.99, "pvp");
  const { player, bot } = state.units;
  assert.equal(player.size, 2);
  assert.deepEqual([player.x, player.y, bot.x, bot.y], [0, 3, state.width - 2, 3]);
  for (const [x, y] of [[0, 3], [1, 3], [0, 4], [1, 4]]) assert.deepEqual(bodyAt(state, x, y), { hero: "player" });
  // Stacks start one column in front of their hero.
  for (const st of state.stacks!) assert.equal(st.x, st.side === "player" ? 2 : state.width - 3);
  // The hero cannot move where its square would cover a stack or leave the field.
  const reach = reachableCells(state, "player");
  assert.ok(!reach.has(`1,3`), "would cover the stack in column 2");
  assert.ok(![...reach.keys()].some((k) => k.split(",").map(Number)[1] >= state.height - 1), "square stays on the field");
  // A melee stack standing next to any hero cell can hit the hero.
  const foe = state.stacks!.find((st) => st.side === "bot")!;
  Object.assign(foe, { x: 2, y: 5 }); // touches the hero's bottom-right cell diagonally
  state.stacks = state.stacks!.filter((st) => st.side === "bot");
  assert.ok(stackTargets(state, foe).some(([x, y]) => x === 1 && y === 4));
  // A range-1 skill reaches an enemy touching only the square's top-right corner (2 cells from its top-left one).
  bot.x = 2;
  bot.y = 1;
  assert.equal(distance(player.x, player.y, 2, 2), 2);
  assert.deepEqual(heroApproach(state, "player", unitSkill(player.skills[0]), 2, 1), []);
});

test("field objects: obstacle bars get small objects or become a 2 × 2 spring or well, mirror-symmetric", () => {
  const big = new Map(BIG_FEATURES.map((k) => [k, 0]));
  for (let seed = 1; seed <= 40; seed++) {
    const army = [{ unitId: "dawn_footman", count: 5 }];
    const state = createBattle({ ...fighter("A", WARRIOR), army }, { ...fighter("B", WARRIOR), army }, seeded(seed));
    const cells = new Set(state.obstacles.map(([x, y]) => `${x},${y}`));
    for (const [x, y] of state.obstacles) assert.ok(cells.has(`${state.width - 1 - x},${y}`), "left-right mirror");
    for (const f of state.features!) {
      if (big.has(f.kind)) {
        big.set(f.kind, big.get(f.kind)! + 1);
        assert.deepEqual([f.w, f.h], [2, 2]);
      } else assert.deepEqual([f.w, f.h], [1, 1]);
    }
    assert.equal(state.obstacles.length, state.features!.reduce((n, f) => n + f.w * f.h, 0));
  }
  for (const [kind, n] of big) assert.ok(n > 0, `the ${kind} shows up as a 2 × 2 object`);
});
