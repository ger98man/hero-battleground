/**
 * Factions 0.1: the hero belongs to one faction and leads one of its four heroes.
 * Every faction has a fixed roster of 7 tiers with one to three unit variants each; the player chooses
 * which units and how many to take, within the hero's leadership.
 *
 * All names are working titles until the game owner approves them.
 * The `model` of a hero or unit tells the client how to draw its placeholder figure (public/models.js).
 */
import type { UnitAttribute } from "./stats.js";

export enum FactionId {
  Dawn = "dawn",
  Ash = "ash",
  Rot = "rot",
  Grove = "grove",
}

export enum UnitRole {
  Melee = "melee",
  Ranged = "ranged",
  Flyer = "flyer",
  Caster = "caster",
  Siege = "siege",
}

/**
 * Unit tags: what kind of creature it is. Hero army bonuses name the tags they boost
 * ("+15% shaman damage" → Shaman), and the army screen shows them on every unit card.
 */
export enum UnitTag {
  Infantry = "infantry",
  Shooter = "shooter",
  Caster = "caster",
  Flyer = "flyer",
  Siege = "siege",
  Rider = "rider",
  Beast = "beast",
  Shaman = "shaman",
  Undead = "undead",
  Treant = "treant",
}

/** Player-facing tag names: `name` for the chip, `many` for bonus texts, `hint` for the tooltip. */
export const UNIT_TAGS: Record<UnitTag, { name: string; many: string; hint: string }> = {
  [UnitTag.Infantry]: { name: "Infantry", many: "infantry", hint: "A melee foot soldier: walks up to the enemy and strikes up close." },
  [UnitTag.Shooter]: { name: "Shooter", many: "shooters", hint: "Strikes from afar and takes no counterattack." },
  [UnitTag.Caster]: { name: "Caster", many: "casters", hint: "A magic stack; its damage grows with the hero's Intellect." },
  [UnitTag.Flyer]: { name: "Flyer", many: "flyers", hint: "Flies over obstacles and other creatures." },
  [UnitTag.Siege]: { name: "Siege", many: "siege engines", hint: "A slow engine that strikes from afar." },
  [UnitTag.Rider]: { name: "Rider", many: "riders", hint: "A mounted fighter: on a horse, wolf, boar or hippogryph." },
  [UnitTag.Beast]: { name: "Beast", many: "beasts", hint: "An animal or monster: wolves, panthers, griffins, dragons, and their riders." },
  [UnitTag.Shaman]: { name: "Shaman", many: "shamans", hint: "Clan sorcerers: witch doctors, totemists and ogre magi." },
  [UnitTag.Undead]: { name: "Undead", many: "undead", hint: "The dead raised by magic. All Coven of Rot troops." },
  [UnitTag.Treant]: { name: "Treant", many: "treants", hint: "Living trees of the Grove Circle." },
};

export enum ModelBody {
  Soldier = "soldier",
  Knight = "knight",
  Robed = "robed",
  Beast = "beast",
  Rider = "rider",
  Flyer = "flyer",
  Siege = "siege",
  Giant = "giant",
  Spirit = "spirit",
  Dragon = "dragon",
  Tree = "tree",
}

export enum ModelWeapon {
  None = "none",
  Sword = "sword",
  Spear = "spear",
  Bow = "bow",
  Crossbow = "crossbow",
  Staff = "staff",
  Axe = "axe",
  Hammer = "hammer",
  Scythe = "scythe",
  Claws = "claws",
  /** Sling with a stone swung overhead. */
  Sling = "sling",
  /** Carved totem pole. */
  Totem = "totem",
  /** An axe in each hand (thrower). */
  TwinAxes = "twin_axes",
}

export enum ModelHead {
  Bare = "bare",
  Helm = "helm",
  Hood = "hood",
  Horns = "horns",
  Crown = "crown",
  Skull = "skull",
  Antlers = "antlers",
  Halo = "halo",
  Feather = "feather",
}

export type ModelSpec = {
  body: ModelBody;
  weapon: ModelWeapon;
  head: ModelHead;
  shield?: boolean;
  cape?: boolean;
  wings?: boolean;
  /** Main color of the figure (armor, robe, fur); faction colors are used for trim. */
  tint: string;
  /** Own drawing of this creature in public/models.js (SHAPES); units get their id. Without it the figure is built from parts. */
  shape?: string;
};

export type UnitDef = {
  id: string;
  name: string;
  tier: number;
  role: UnitRole;
  /** What kind of creature it is (see UNIT_TAGS); hero bonuses work on these. */
  tags: UnitTag[];
  description: string;
  hp: number;
  attack: number;
  defense: number;
  damage: [number, number];
  initiative: number;
  speed: number;
  /** Leadership spent per creature. */
  cost: number;
  /** Main stat of the unit: its damage grows with the hero's value of this stat. */
  attribute: UnitAttribute;
  model: ModelSpec;
};

/** A class line of a faction hero: the game class and its specialization (see classes.ts). */
export type HeroClassLine = { id: string; spec: string };

export type FactionHero = {
  id: string;
  /** The hero's fixed class lines, main one first. The second one opens at level 6. */
  classes: HeroClassLine[];
  name: string;
  title: string;
  description: string;
  relic: { name: string; description: string };
  /** Bonus to the army as shown to the player. */
  armyBonus: string;
  /** Which units the bonus works on and what it changes in battle (see `bonusApplies`). */
  bonus: ArmyBonusRule;
  model: ModelSpec;
};

/** A stat change a hero bonus makes; `hp` and `damage` are fractions (0.15 = +15%). */
export type BonusEffect = { stat: "attack" | "defense" | "speed" | "hp" | "damage"; value: number };

/**
 * What a hero's army bonus works on: own units with any of `tags` (empty = the whole army),
 * or every enemy stack when `enemies` is set. Without `effect` the bonus does not work in battle yet.
 */
export type ArmyBonusRule = { tags: UnitTag[]; enemies?: boolean; effect?: BonusEffect };

export type FactionTier = { tier: number; unlockLevel: number; units: UnitDef[] };

export type Faction = {
  id: FactionId;
  name: string;
  motto: string;
  description: string;
  color: string;
  accent: string;
  heroes: FactionHero[];
  tiers: FactionTier[];
};

export type ArmyStack = { unitId: string; count: number };

export const MAX_ARMY_STACKS = 7;
/** Hero level at which each tier (1..7) becomes available. */
export const TIER_UNLOCK_LEVEL: readonly number[] = [1, 1, 3, 5, 7, 9, 12];
const TIER_COST: readonly number[] = [1, 2, 4, 7, 12, 20, 35];
const TIER_HP: readonly number[] = [6, 10, 18, 30, 55, 90, 180];
const TIER_ATTACK: readonly number[] = [3, 5, 7, 10, 13, 17, 22];
const TIER_DAMAGE: readonly [number, number][] = [[1, 2], [2, 3], [3, 5], [5, 8], [8, 12], [12, 20], [25, 35]];

/** Leadership: how much army the hero can lead. Grows with level. */
export const leadership = (level: number): number => 60 + 30 * level;

type UnitInput = {
  id: string;
  name: string;
  role: UnitRole;
  description: string;
  model: ModelSpec;
  /** Tags on top of the ones that follow from role and body (e.g. Shaman). */
  tags?: UnitTag[];
  /** Small per-unit tweaks to the tier baseline. */
  hp?: number;
  attack?: number;
  defense?: number;
  initiative?: number;
  speed?: number;
};

const ROLE_SPEED: Record<UnitRole, number> = {
  [UnitRole.Melee]: 4,
  [UnitRole.Ranged]: 3,
  [UnitRole.Flyer]: 7,
  [UnitRole.Caster]: 4,
  [UnitRole.Siege]: 2,
};

/** Main stat by role (placeholder until units get their own): melee and siege: Strength, shooters and flyers: Dexterity, casters: Intellect. */
const ROLE_ATTRIBUTE: Record<UnitRole, UnitAttribute> = {
  [UnitRole.Melee]: "strength",
  [UnitRole.Siege]: "strength",
  [UnitRole.Ranged]: "dexterity",
  [UnitRole.Flyer]: "dexterity",
  [UnitRole.Caster]: "intellect",
};

/** Tags from role and body, plus the unit's own extra tags; the Coven of Rot is all undead. */
function unitTags(faction: FactionId, input: UnitInput): UnitTag[] {
  const { body, weapon } = input.model;
  const tags: UnitTag[] = [];
  const animal = body === ModelBody.Beast || body === ModelBody.Dragon || (body === ModelBody.Flyer && weapon !== ModelWeapon.Spear);
  switch (input.role) {
    case UnitRole.Melee:
      if (body === ModelBody.Rider) tags.push(UnitTag.Rider);
      else if (body === ModelBody.Tree) tags.push(UnitTag.Treant);
      else if (!animal) tags.push(UnitTag.Infantry);
      break;
    case UnitRole.Ranged: tags.push(UnitTag.Shooter); break;
    case UnitRole.Caster: tags.push(UnitTag.Caster); break;
    case UnitRole.Siege: tags.push(UnitTag.Siege); if (body === ModelBody.Tree) tags.push(UnitTag.Treant); break;
    case UnitRole.Flyer:
      tags.push(UnitTag.Flyer);
      if (body === ModelBody.Flyer && weapon === ModelWeapon.Spear) tags.push(UnitTag.Rider, UnitTag.Beast);
      break;
  }
  if (animal) tags.push(UnitTag.Beast);
  if (faction === FactionId.Rot) tags.push(UnitTag.Undead);
  for (const t of input.tags ?? []) if (!tags.includes(t)) tags.push(t);
  return tags;
}

function unit(faction: FactionId, tier: number, input: UnitInput): UnitDef {
  const i = tier - 1;
  const hp = Math.round(TIER_HP[i] * (input.hp ?? 1));
  return {
    id: input.id,
    name: input.name,
    tier,
    role: input.role,
    tags: unitTags(faction, input),
    description: input.description,
    hp,
    attack: TIER_ATTACK[i] + (input.attack ?? 0),
    defense: TIER_ATTACK[i] - 1 + (input.defense ?? 0),
    damage: TIER_DAMAGE[i],
    initiative: 10 + (input.initiative ?? 0),
    speed: ROLE_SPEED[input.role] + (input.speed ?? 0),
    cost: TIER_COST[i],
    attribute: ROLE_ATTRIBUTE[input.role],
    model: { ...input.model, shape: input.id },
  };
}

function tiers(faction: FactionId, variants: UnitInput[][]): FactionTier[] {
  return variants.map((list, i) => ({ tier: i + 1, unlockLevel: TIER_UNLOCK_LEVEL[i], units: list.map((u) => unit(faction, i + 1, u)) }));
}

const M = ModelBody;
const W = ModelWeapon;
const H = ModelHead;
const R = UnitRole;
const T = UnitTag;

export const FACTIONS: readonly Faction[] = [
  {
    id: FactionId.Dawn,
    name: "Order of Dawn",
    motto: "Steel and Light",
    description: "An alliance of humans, dwarves and elves: steadfast infantry, shooters, mages, knights and sky guardians.",
    color: "#2f5fb3",
    accent: "#e8c66a",
    heroes: [
      { id: "dawn_paladin", classes: [{ id: "warrior", spec: "warrior_shield" }, { id: "monk", spec: "monk_light" }], name: "Paladin", title: "Shield of the Order", description: "Leads the knights in the front line, heals and protects the troops.",
        relic: { name: "Dawnblade", description: "The hero's strikes apply the Mark of Light." }, armyBonus: "+2 infantry defense", bonus: { tags: [T.Infantry], effect: { stat: "defense", value: 2 } },
        model: { body: M.Knight, weapon: W.Sword, head: H.Helm, shield: true, cape: true, tint: "#c9ced8" } },
      { id: "dawn_archmage", classes: [{ id: "mage", spec: "mage_fire" }], name: "Archmage", title: "Keeper of the Tower", description: "The order's strongest spellcaster, empowers mages.",
        relic: { name: "Staff of Seven Stars", description: "Spells cost less mana." }, armyBonus: "+20% caster damage", bonus: { tags: [T.Caster], effect: { stat: "damage", value: 0.2 } },
        model: { body: M.Robed, weapon: W.Staff, head: H.Hood, cape: true, tint: "#3b62b8" } },
      { id: "dawn_marshal", classes: [{ id: "warrior", spec: "warrior_dual" }], name: "Marshal", title: "Commander of Shooters", description: "A master of formations and volleys, leads the shooters.",
        relic: { name: "Banner of the First Regiment", description: "Shooters get +1 initiative." }, armyBonus: "+1 shooter attack", bonus: { tags: [T.Shooter], effect: { stat: "attack", value: 1 } },
        model: { body: M.Soldier, weapon: W.Crossbow, head: H.Feather, cape: true, tint: "#8a6a3c" } },
      { id: "dawn_inquisitor", classes: [{ id: "monk", spec: "monk_light" }, { id: "warrior", spec: "warrior_twohand" }], name: "Inquisitor", title: "Hand of Judgment", description: "A hunter of the unholy, weakens enemy magic.",
        relic: { name: "Seal of Purification", description: "Removes enemy curses from the troops." }, armyBonus: "+10% magic resistance", bonus: { tags: [] },
        model: { body: M.Soldier, weapon: W.Hammer, head: H.Hood, cape: true, tint: "#7a2b25" } },
    ],
    tiers: tiers(FactionId.Dawn, [
      [{ id: "dawn_footman", name: "Footman", role: R.Melee, description: "An armored soldier with sword and shield, holds the line.", model: { body: M.Soldier, weapon: W.Sword, head: H.Helm, shield: true, tint: "#b8bec9" } }],
      [{ id: "dawn_rifleman", name: "Dwarf Rifleman", role: R.Ranged, description: "Shoots a rifle from afar, pierces armor.", model: { body: M.Soldier, weapon: W.Crossbow, head: H.Hood, tint: "#8a6a3c" } }],
      [{ id: "dawn_priest", name: "Elf Priest", role: R.Caster, description: "Heals nearby stacks.", model: { body: M.Robed, weapon: W.Staff, head: H.Bare, tint: "#3a3a48" } },
       { id: "dawn_sorceress", name: "Sorceress", role: R.Caster, description: "Hurls fireballs.", attack: 2, defense: -2, model: { body: M.Robed, weapon: W.None, head: H.Crown, tint: "#4a3a9a" } },
       { id: "dawn_blademaster", name: "Elf Guardsman", role: R.Melee, description: "A guard with glaive and shield, tougher than infantry.", hp: 1.1, speed: -1, model: { body: M.Knight, weapon: W.Spear, head: H.Helm, shield: true, tint: "#d8b45a" } }],
      [{ id: "dawn_griffin", name: "Griffin", role: R.Flyer, description: "Flies and strikes back at every attack.", model: { body: M.Flyer, weapon: W.Claws, head: H.Bare, wings: true, tint: "#b88a4a" } },
       { id: "dawn_pegasus", name: "Pegasus", role: R.Flyer, description: "The order's fastest stack.", speed: 2, hp: 0.85, model: { body: M.Flyer, weapon: W.None, head: H.Bare, wings: true, tint: "#e9ecf2" } }],
      [{ id: "dawn_knight", name: "Knight", role: R.Melee, description: "Heavy cavalry with a charging strike.", model: { body: M.Rider, weapon: W.Spear, head: H.Helm, shield: true, tint: "#c9ced8" } },
       { id: "dawn_cuirassier", name: "Cuirassier", role: R.Melee, description: "Slower than a knight, but with double armor.", defense: 3, speed: -1, model: { body: M.Rider, weapon: W.Sword, head: H.Helm, cape: true, tint: "#8f96a3" } }],
      [{ id: "dawn_trebuchet", name: "Trebuchet", role: R.Siege, description: "Hits an area across the whole field.", model: { body: M.Siege, weapon: W.None, head: H.Bare, tint: "#8a6a3c" } },
       { id: "dawn_ballista", name: "Ballista", role: R.Siege, description: "A precise shot at one target.", attack: 3, model: { body: M.Siege, weapon: W.Crossbow, head: H.Bare, tint: "#6e5232" } }],
      [{ id: "dawn_guardian", name: "Sky Guardian", role: R.Flyer, description: "A winged warrior who revives the fallen.", model: { body: M.Knight, weapon: W.Sword, head: H.Halo, wings: true, tint: "#f2e7c4" } },
       { id: "dawn_seraph", name: "Seraph", role: R.Caster, description: "Burns the unholy with light.", attack: 3, hp: 0.9, model: { body: M.Robed, weapon: W.Staff, head: H.Halo, wings: true, tint: "#f6efe0" } }],
    ]),
  },
  {
    id: FactionId.Ash,
    name: "Ash Clans",
    motto: "Strength and Fury",
    description: "Steppe clans: hardy fighters, beasts, shamans and huge monsters.",
    color: "#9b2a1e",
    accent: "#e09a4a",
    heroes: [
      { id: "ash_warlord", classes: [{ id: "warrior", spec: "warrior_twohand" }, { id: "monk", spec: "monk_arts" }], name: "Warlord", title: "Voice of the Clans", description: "Leads the horde into the attack, boosts melee.",
        relic: { name: "Axe of the First Fire", description: "Every third strike of the hero hits twice." }, armyBonus: "+2 infantry attack", bonus: { tags: [T.Infantry], effect: { stat: "attack", value: 2 } },
        model: { body: M.Giant, weapon: W.Axe, head: H.Horns, cape: true, tint: "#6f8a3a" } },
      { id: "ash_shaman", classes: [{ id: "mage", spec: "mage_lightning" }, { id: "monk", spec: "monk_healing" }], name: "Storm Shaman", title: "Thunder Speaker", description: "Calls down lightning and heals warriors.",
        relic: { name: "Thunder Totem", description: "Lightning jumps to an adjacent target." }, armyBonus: "+15% shaman damage", bonus: { tags: [T.Shaman], effect: { stat: "damage", value: 0.15 } },
        model: { body: M.Robed, weapon: W.Staff, head: H.Antlers, tint: "#7a5a3a" } },
      { id: "ash_beastmaster", classes: [{ id: "warrior", spec: "warrior_dual" }], name: "Beastmaster", title: "Brother of Beasts", description: "Rides a wolf, leads beasts and riders.",
        relic: { name: "Fang of the Old Wolf", description: "Beasts get +1 speed." }, armyBonus: "+1 beast speed", bonus: { tags: [T.Beast], effect: { stat: "speed", value: 1 } },
        model: { body: M.Rider, weapon: W.Spear, head: H.Feather, tint: "#6b6f74" } },
      { id: "ash_berserker", classes: [{ id: "warrior", spec: "warrior_twohand" }], name: "Berserker", title: "Red Fury", description: "The less health, the harder the hits.",
        relic: { name: "Chain Hammer", description: "Destroying a stack grants an extra turn." }, armyBonus: "+10% damage below half health", bonus: { tags: [] },
        model: { body: M.Giant, weapon: W.Hammer, head: H.Bare, tint: "#a3593a" } },
    ],
    tiers: tiers(FactionId.Ash, [
      [{ id: "ash_raider", name: "Raider", role: R.Melee, description: "Fast and fierce, but lightly protected.", initiative: 2, model: { body: M.Soldier, weapon: W.Axe, head: H.Bare, tint: "#6f8a3a" } },
       { id: "ash_brute", name: "Brute", role: R.Melee, description: "Tougher than a raider, with a shield.", hp: 1.2, speed: -1, model: { body: M.Soldier, weapon: W.Sword, head: H.Horns, shield: true, tint: "#5e7a30" } }],
      [{ id: "ash_axethrower", name: "Axe Thrower", role: R.Ranged, description: "Throws axes, good up close too.", model: { body: M.Soldier, weapon: W.TwinAxes, head: H.Feather, tint: "#7d8f4a" } },
       { id: "ash_slinger", name: "Slinger", role: R.Ranged, description: "Hits farther, but weaker.", attack: -1, model: { body: M.Soldier, weapon: W.Sling, head: H.Hood, tint: "#8a6a4a" } }],
      [{ id: "ash_witchdoctor", name: "Witch Doctor", role: R.Caster, tags: [T.Shaman], description: "Heals and curses enemies.", model: { body: M.Robed, weapon: W.Staff, head: H.Skull, tint: "#6a4a7a" } },
       { id: "ash_totemist", name: "Totemist", role: R.Caster, tags: [T.Shaman], description: "Places totems that empower allies.", model: { body: M.Robed, weapon: W.Totem, head: H.Antlers, tint: "#7a5a3a" } }],
      [{ id: "ash_wolfrider", name: "Wolf Rider", role: R.Melee, tags: [T.Beast], description: "A fast rider that strikes and pulls back.", speed: 3, model: { body: M.Rider, weapon: W.Axe, head: H.Bare, tint: "#6b6f74" } },
       { id: "ash_boarrider", name: "Boar Rider", role: R.Melee, tags: [T.Beast], description: "Slower, but breaks formations.", hp: 1.2, speed: 1, model: { body: M.Rider, weapon: W.Spear, head: H.Horns, tint: "#5a3a2a" } }],
      [{ id: "ash_ogre", name: "Ogre Thug", role: R.Melee, description: "Huge, with lots of health.", hp: 1.3, model: { body: M.Giant, weapon: W.Hammer, head: H.Bare, tint: "#8a7a5a" } },
       { id: "ash_ogremage", name: "Ogre Mage", role: R.Caster, tags: [T.Shaman], description: "An ogre who learned a couple of spells.", attack: 2, model: { body: M.Giant, weapon: W.Staff, head: H.Hood, tint: "#5a6a9a" } }],
      [{ id: "ash_catapult", name: "Catapult", role: R.Siege, description: "Hurls rocks across the field.", model: { body: M.Siege, weapon: W.None, head: H.Bare, tint: "#6e4a2a" } },
       { id: "ash_ram", name: "Battering Ram", role: R.Siege, description: "Rolls slowly and crushes everything in its way.", hp: 1.4, model: { body: M.Siege, weapon: W.Hammer, head: H.Horns, tint: "#5a3a22" } }],
      [{ id: "ash_wyvern", name: "Wyvern", role: R.Flyer, description: "A flying lizard with a venomous tail.", model: { body: M.Dragon, weapon: W.Claws, head: H.Horns, wings: true, tint: "#7a3a2a" } },
       { id: "ash_mammoth", name: "War Mammoth", role: R.Melee, description: "A living fortress with riders.", hp: 1.3, speed: 0, model: { body: M.Beast, weapon: W.None, head: H.Horns, tint: "#6a5040" } }],
    ]),
  },
  {
    id: FactionId.Rot,
    name: "Coven of Rot",
    motto: "Death Serves Us",
    description: "Masters of the undead: cheap hordes, ghosts and bone dragons.",
    color: "#5b2f86",
    accent: "#7ee07a",
    heroes: [
      { id: "rot_necromancer", classes: [{ id: "mage", spec: "mage_ice" }], name: "Necromancer", title: "Soul Gatherer", description: "Raises fallen enemies into the army.",
        relic: { name: "Skull of Whispers", description: "After battle some of the fallen rise as skeletons." }, armyBonus: "+10% undead raising", bonus: { tags: [] },
        model: { body: M.Robed, weapon: W.Staff, head: H.Hood, tint: "#2e2a3a" } },
      { id: "rot_deathknight", classes: [{ id: "warrior", spec: "warrior_twohand" }, { id: "mage", spec: "mage_ice" }], name: "Rot Knight", title: "Black Blade", description: "A dead knight who leads the cavalry of the dead.",
        relic: { name: "Frostbound Sword", description: "Its strike slows the target." }, armyBonus: "+2 rider attack", bonus: { tags: [T.Rider], effect: { stat: "attack", value: 2 } },
        model: { body: M.Knight, weapon: W.Sword, head: H.Horns, cape: true, tint: "#3c4250" } },
      { id: "rot_lich", classes: [{ id: "mage", spec: "mage_earth" }], name: "Bone Lord", title: "The Undying", description: "An ancient mage whose curses weaken the enemy.",
        relic: { name: "Phylactery", description: "Once per battle the hero rises after death." }, armyBonus: "-1 enemy defense", bonus: { tags: [], enemies: true, effect: { stat: "defense", value: -1 } },
        model: { body: M.Spirit, weapon: W.Staff, head: H.Crown, tint: "#bfc8c0" } },
      { id: "rot_vampire", classes: [{ id: "monk", spec: "monk_arts" }, { id: "mage", spec: "mage_fire" }], name: "Vampiress", title: "Mistress of Blood", description: "Drains enemies' life and heals her stacks.",
        relic: { name: "Chalice of the Crimson Night", description: "The hero's strikes restore health." }, armyBonus: "+5% life drain", bonus: { tags: [] },
        model: { body: M.Robed, weapon: W.Sword, head: H.Crown, cape: true, tint: "#6a1a2a" } },
    ],
    tiers: tiers(FactionId.Rot, [
      [{ id: "rot_skeleton", name: "Skeleton", role: R.Melee, description: "Cheap and fearless.", model: { body: M.Soldier, weapon: W.Sword, head: H.Skull, shield: true, tint: "#d8d2c0" } },
       { id: "rot_ghoul", name: "Ghoul", role: R.Melee, description: "Fast; heals its wounds by feeding on the fallen.", initiative: 2, model: { body: M.Soldier, weapon: W.Claws, head: H.Bare, tint: "#7a8a6a" } }],
      [{ id: "rot_skelarcher", name: "Skeleton Archer", role: R.Ranged, description: "Shoots bone arrows.", model: { body: M.Soldier, weapon: W.Bow, head: H.Skull, tint: "#d8d2c0" } },
       { id: "rot_spitter", name: "Plague Spitter", role: R.Ranged, description: "Spits venom that weakens armor.", attack: -1, model: { body: M.Beast, weapon: W.None, head: H.Bare, tint: "#6a8a3a" } }],
      [{ id: "rot_wraith", name: "Wraith", role: R.Flyer, description: "Passes through enemies, hard to hit.", hp: 0.9, model: { body: M.Spirit, weapon: W.Scythe, head: H.Hood, tint: "#8aa0b8" } },
       { id: "rot_banshee", name: "Banshee", role: R.Caster, description: "Her scream lowers enemy morale.", model: { body: M.Spirit, weapon: W.None, head: H.Bare, tint: "#b8c8d8" } }],
      [{ id: "rot_gargoyle", name: "Gargoyle", role: R.Flyer, description: "Made of stone, barely fears magic.", defense: 2, model: { body: M.Flyer, weapon: W.Claws, head: H.Horns, wings: true, tint: "#6a6a72" } },
       { id: "rot_bat", name: "Vampire Bat", role: R.Flyer, description: "Drinks blood and flies back.", speed: 2, hp: 0.8, model: { body: M.Flyer, weapon: W.Claws, head: H.Bare, wings: true, tint: "#3a2a3a" } }],
      [{ id: "rot_abomination", name: "Flesh Golem", role: R.Melee, description: "Stitched from the fallen, with a huge health pool.", hp: 1.4, speed: -1, model: { body: M.Giant, weapon: W.Axe, head: H.Bare, tint: "#9a8a7a" } },
       { id: "rot_deadrider", name: "Dead Rider", role: R.Melee, description: "Cavalry of the dead that spreads terror.", speed: 1, model: { body: M.Rider, weapon: W.Spear, head: H.Skull, cape: true, tint: "#3c4250" } }],
      [{ id: "rot_bonecatapult", name: "Bone Catapult", role: R.Siege, description: "Hurls skulls that infect enemies.", model: { body: M.Siege, weapon: W.None, head: H.Skull, tint: "#5a4a5a" } },
       { id: "rot_plaguecart", name: "Plague Cart", role: R.Siege, description: "Leaves a poisonous cloud.", model: { body: M.Siege, weapon: W.Scythe, head: H.Bare, tint: "#4a5a3a" } }],
      [{ id: "rot_bonedragon", name: "Bone Dragon", role: R.Flyer, description: "The skeleton of an ancient dragon.", model: { body: M.Dragon, weapon: W.Claws, head: H.Skull, wings: true, tint: "#d8d2c0" } },
       { id: "rot_reaper", name: "Dark Reaper", role: R.Melee, description: "Each strike can kill several creatures at once.", attack: 3, hp: 0.85, model: { body: M.Spirit, weapon: W.Scythe, head: H.Hood, tint: "#1e1a26" } }],
    ]),
  },
  {
    id: FactionId.Grove,
    name: "Grove Circle",
    motto: "The Roots Remember",
    description: "Keepers of the forests: sharp shooters, beasts, fairies and living trees.",
    color: "#2f7a4a",
    accent: "#b8a0f0",
    heroes: [
      { id: "grove_druid", classes: [{ id: "monk", spec: "monk_healing" }, { id: "mage", spec: "mage_earth" }], name: "Archdruid", title: "Voice of the Forest", description: "Turns into a beast and heals the army.",
        relic: { name: "Staff of the First Oak", description: "Stacks heal at the start of their turn." }, armyBonus: "+10% beast health", bonus: { tags: [T.Beast], effect: { stat: "hp", value: 0.1 } },
        model: { body: M.Robed, weapon: W.Staff, head: H.Antlers, tint: "#5a7a3a" } },
      { id: "grove_huntress", classes: [{ id: "warrior", spec: "warrior_dual" }], name: "Huntress", title: "Shadow of the Glade", description: "The forest's best archer, leads the shooters.",
        relic: { name: "Crescent Moon Bow", description: "The hero's shots pierce through the target." }, armyBonus: "+1 shooter attack", bonus: { tags: [T.Shooter], effect: { stat: "attack", value: 1 } },
        model: { body: M.Soldier, weapon: W.Bow, head: H.Hood, cape: true, tint: "#3a6a4a" } },
      { id: "grove_warden", classes: [{ id: "warrior", spec: "warrior_shield" }, { id: "monk", spec: "monk_healing" }], name: "Grove Warden", title: "Thorns and Bark", description: "The forest's tank, reflects damage back.",
        relic: { name: "Treant Bark", description: "Attackers of the hero take thorn damage." }, armyBonus: "+2 treant defense", bonus: { tags: [T.Treant], effect: { stat: "defense", value: 2 } },
        model: { body: M.Knight, weapon: W.Spear, head: H.Antlers, shield: true, tint: "#6a5a3a" } },
      { id: "grove_moonpriestess", classes: [{ id: "monk", spec: "monk_light" }, { id: "mage", spec: "mage_air" }], name: "Moon Priestess", title: "Silver Light", description: "Magic of the moon and stars, empowers fairies.",
        relic: { name: "Lunar Crown", description: "Spells are stronger at night." }, armyBonus: "+15% caster damage", bonus: { tags: [T.Caster], effect: { stat: "damage", value: 0.15 } },
        model: { body: M.Robed, weapon: W.Staff, head: H.Crown, cape: true, tint: "#7a6ab8" } },
    ],
    tiers: tiers(FactionId.Grove, [
      [{ id: "grove_tracker", name: "Tracker", role: R.Melee, description: "A light fighter with blades, strikes first.", initiative: 3, model: { body: M.Soldier, weapon: W.Sword, head: H.Hood, tint: "#4a6a3a" } },
       { id: "grove_sprite", name: "Forest Sprite", role: R.Flyer, description: "Small, fast and fragile.", hp: 0.7, model: { body: M.Spirit, weapon: W.None, head: H.Bare, wings: true, tint: "#9ad08a" } }],
      [{ id: "grove_archer", name: "Archer", role: R.Ranged, description: "Two shots per turn.", model: { body: M.Soldier, weapon: W.Bow, head: H.Feather, tint: "#3a6a4a" } },
       { id: "grove_panther", name: "War Panther", role: R.Melee, description: "Leaps at enemy shooters.", speed: 2, model: { body: M.Beast, weapon: W.Claws, head: H.Bare, tint: "#2a2a3a" } }],
      [{ id: "grove_dryad", name: "Dryad", role: R.Caster, description: "Entangles the enemy with roots.", model: { body: M.Robed, weapon: W.None, head: H.Antlers, tint: "#6a9a4a" } },
       { id: "grove_fairy", name: "Fairy", role: R.Caster, description: "Heals and puts to sleep.", hp: 0.8, model: { body: M.Spirit, weapon: W.Staff, head: H.Crown, wings: true, tint: "#d0a0e0" } }],
      [{ id: "grove_hippogryph", name: "Hippogryph Rider", role: R.Flyer, description: "Flies over the field and strikes from above.", model: { body: M.Flyer, weapon: W.Spear, head: H.Feather, wings: true, tint: "#c8b090" } },
       { id: "grove_bear", name: "Werebear", role: R.Melee, description: "A druid in bear form.", hp: 1.3, model: { body: M.Beast, weapon: W.Claws, head: H.Bare, tint: "#6a4a2a" } }],
      [{ id: "grove_unicorn", name: "Unicorn", role: R.Melee, description: "Blinds the enemy with the glow of its horn.", model: { body: M.Beast, weapon: W.Spear, head: H.Bare, tint: "#eeeaf4" } },
       { id: "grove_stag", name: "Star Stag", role: R.Caster, description: "Its glowing antlers heal nearby stacks.", model: { body: M.Beast, weapon: W.None, head: H.Antlers, tint: "#8a6a4a" } }],
      [{ id: "grove_treant", name: "Treant", role: R.Melee, description: "A living tree that takes a hit.", hp: 1.4, speed: -1, model: { body: M.Tree, weapon: W.None, head: H.Bare, tint: "#6a4a2a" } },
       { id: "grove_rootthrower", name: "Root Hurler", role: R.Siege, description: "Hurls boulders wrapped in roots.", model: { body: M.Tree, weapon: W.Hammer, head: H.Antlers, tint: "#5a4a2a" } }],
      [{ id: "grove_giant", name: "Forest Giant", role: R.Melee, description: "Stone skin and a log for a club.", hp: 1.1, model: { body: M.Giant, weapon: W.Hammer, head: H.Antlers, tint: "#7a8a8a" } },
       { id: "grove_dragon", name: "Emerald Dragon", role: R.Flyer, description: "Its breath puts enemies to sleep.", model: { body: M.Dragon, weapon: W.Claws, head: H.Horns, wings: true, tint: "#3a8a5a" } }],
    ]),
  },
];

const factionById = new Map<string, Faction>(FACTIONS.map((f) => [f.id, f]));
const unitById = new Map<string, UnitDef>(FACTIONS.flatMap((f) => f.tiers.flatMap((t) => t.units.map((u): [string, UnitDef] => [u.id, u]))));
const unitFaction = new Map<string, FactionId>(FACTIONS.flatMap((f) => f.tiers.flatMap((t) => t.units.map((u): [string, FactionId] => [u.id, f.id]))));

/** Whether a hero bonus boosts this unit (own army; enemy bonuses work on every enemy stack). */
export const bonusApplies = (rule: ArmyBonusRule, unit: Pick<UnitDef, "tags">): boolean =>
  !rule.enemies && (rule.tags.length === 0 || rule.tags.some((t) => unit.tags.includes(t)));

export const getFaction = (id: string): Faction | undefined => factionById.get(id);
export const getUnit = (id: string): UnitDef | undefined => unitById.get(id);
export const getFactionHero = (faction: Faction, heroId: string): FactionHero | undefined => faction.heroes.find((h) => h.id === heroId);

export function isFactionId(value: string): value is FactionId {
  return factionById.has(value);
}

/** Units that were removed or replaced: saved armies with the old id get the new unit. */
const RENAMED_UNITS: Record<string, string> = {
  dawn_militia: "dawn_footman",
  dawn_halberdier: "dawn_footman",
  dawn_crossbow: "dawn_rifleman",
  dawn_archer: "dawn_rifleman",
  dawn_sister: "dawn_priest",
  dawn_battlemage: "dawn_sorceress",
};

/** Normalizes untrusted input into army stacks (does not check game rules); stacks of a renamed unit are merged. */
export function parseArmy(raw: unknown): ArmyStack[] {
  if (!Array.isArray(raw)) return [];
  const stacks: ArmyStack[] = [];
  for (const s of raw.slice(0, 20) as unknown[]) {
    const isObject = typeof s === "object" && s !== null;
    const given = isObject && "unitId" in s ? String(s.unitId) : "";
    const unitId = RENAMED_UNITS[given] ?? given;
    const parsed = isObject && "count" in s ? Math.floor(Number(s.count)) : 0;
    const count = Number.isFinite(parsed) ? parsed : 0;
    const same = unitId !== given ? stacks.find((x) => x.unitId === unitId) : undefined;
    if (same) same.count += count;
    else stacks.push({ unitId, count });
  }
  return stacks;
}

export const armyCost = (army: ArmyStack[]): number =>
  army.reduce((sum, s) => sum + (getUnit(s.unitId)?.cost ?? 0) * s.count, 0);

/** Returns an error message, or null if the army is legal for this faction and level. */
export function validateArmy({ army, faction, level }: { army: ArmyStack[]; faction: FactionId; level: number }): string | null {
  if (army.length > MAX_ARMY_STACKS) return `At most ${MAX_ARMY_STACKS} stacks`;
  const ids = army.map((s) => s.unitId);
  if (new Set(ids).size !== ids.length) return "Each kind of troop can be taken as only one stack";
  const bad = army.find((s) => !getUnit(s.unitId) || unitFaction.get(s.unitId) !== faction);
  if (bad) return "The army can only have troops of your own faction";
  if (army.some((s) => s.count < 1)) return "A stack must have at least one creature";
  const locked = army.find((s) => level < TIER_UNLOCK_LEVEL[(getUnit(s.unitId)?.tier ?? 1) - 1]);
  if (locked) return `"${getUnit(locked.unitId)?.name}" unlocks at level ${TIER_UNLOCK_LEVEL[(getUnit(locked.unitId)?.tier ?? 1) - 1]}`;
  const cost = armyCost(army);
  if (cost > leadership(level)) return `Not enough leadership: need ${cost}, have ${leadership(level)}`;
  return null;
}

/**
 * The starting army: the first variant of every unlocked tier, leadership split evenly
 * between them (rounded down, so the army always fits).
 */
export function defaultArmy({ faction, level }: { faction: FactionId; level: number }): ArmyStack[] {
  const f = getFaction(faction);
  if (!f) return [];
  const open = f.tiers.filter((t) => t.unlockLevel <= level).map((t) => t.units[0]);
  const share = Math.floor(leadership(level) / open.length);
  return open.map((u) => ({ unitId: u.id, count: Math.floor(share / u.cost) })).filter((s) => s.count > 0);
}

/** Level at which a faction hero's second class line opens. */
export const SECOND_LINE_LEVEL = 6;
const MAX_LINE_RANK = 5;

/**
 * Class ranks of a faction hero at a level. The hero gets 1 rank at level 1 and +1 every 3rd level.
 * With two lines, the second one opens at level 6 and gets a third of the ranks (at least 1).
 */
export function heroClasses({ hero, level }: { hero: FactionHero; level: number }): (HeroClassLine & { rank: number })[] {
  const points = 1 + Math.floor(level / 3);
  const [main, second] = hero.classes;
  const secondRank = second && level >= SECOND_LINE_LEVEL ? Math.min(MAX_LINE_RANK, Math.max(1, Math.floor(points / 3))) : 0;
  const mainRank = Math.min(MAX_LINE_RANK, points - secondRank);
  const lines = [{ ...main, rank: mainRank }];
  return secondRank && second ? [...lines, { ...second, rank: secondRank }] : lines;
}

/** The faction hero chosen by this hero row, if any. */
export function factionHeroOf({ faction, heroId }: { faction: string | null; heroId: string | null }): FactionHero | undefined {
  const f = faction ? getFaction(faction) : undefined;
  return f && heroId ? getFactionHero(f, heroId) : undefined;
}
