/**
 * Classes, specializations, hybrids, talents and relic (game version 0.1).
 * All names and numbers are placeholders until the game owner approves them.
 *
 * A hero builds their own class: a base class at level 1, class ranks every 3rd level,
 * a new class every 6th level (max 3). The two highest-ranked classes give the hybrid
 * name (Warrior + Monk = Paladin) and unlock hybrid skills.
 */

/** Seven stats (design of 24.11.2026). `dexterity` is Dexterity (agility). Mana is a resource, not a stat. */
export type StatKey = "strength" | "dexterity" | "intellect" | "mastery" | "initiative" | "health" | "craft";
export type Stats = Record<StatKey, number>;
export type DamageType = "physical" | "magic";
export type ArmorType = DamageType;
/** Stat that a skill's power scales with. */
export type ScaleStat = "strength" | "dexterity" | "intellect";

export const STAT_NAMES: Record<StatKey, string> = {
  strength: "Strength",
  dexterity: "Dexterity",
  intellect: "Intellect",
  mastery: "Mastery",
  initiative: "Initiative",
  health: "Health",
  craft: "Craft",
};

export type SkillEffect =
  /** Damage = power × stat. Hits armor of its type first, then HP. */
  | { type: "damage"; power: number; stat: ScaleStat; damageType: DamageType; hits?: number; executeBelow?: number }
  /** Heal = power × stat. */
  | { type: "heal"; power: number; stat: ScaleStat }
  /** Restores armor by a percent of its maximum. */
  | { type: "armor"; armor: ArmorType | "both"; percent: number }
  /** Damage over time at the start of the target's turn: power × caster stat per tick. */
  | { type: "dot"; name: string; power: number; stat: ScaleStat; damageType: DamageType; turns: number }
  /** Target skips N turns, only if its armor of type `gate` is broken (0). */
  | { type: "stun"; name: string; turns: number; gate: ArmorType };

export interface Skill {
  id: string;
  name: string;
  icon: string;
  description: string;
  target: "enemy" | "self";
  /** Max distance (Chebyshev). 0 for self skills. */
  range: number;
  cost: "action" | "bonus";
  mana: number;
  cooldown: number;
  effects: SkillEffect[];
  /** Element tag; a matching mage specialization gives +15% damage. */
  element?: string;
}

/** Skill as it appears in a class: who can learn it. */
export interface ClassSkill extends Skill {
  /** Required class rank. */
  rank: number;
  /** Required specialization of this class, if any. */
  spec?: string;
}

export interface Specialization {
  id: string;
  name: string;
  description: string;
  /** Passive bonus of the spec, applied to battle stats. */
  passive: Partial<PassiveMods>;
}

export interface GameClass {
  id: string;
  name: string;
  icon: string;
  description: string;
  /** Has skills in this version; only playable classes can be taken. */
  playable: boolean;
  /** Stats added per rank of this class. */
  perRank: Partial<Stats>;
  /** Armor added per rank of this class. */
  armorPerRank: { physical: number; magic: number };
  /** Basic attack of the class (free, does not take a skill slot). */
  basic: Skill;
  specs: Specialization[];
  skills: ClassSkill[];
}

export interface Hybrid {
  /** Two class ids, sorted. */
  classes: [string, string];
  name: string;
  description: string;
  skills: Skill[];
}

/** Modifiers from specs, relic and talents, used by the battle engine. */
export interface PassiveMods {
  physicalDamage: number; // multiplier bonus, 0.1 = +10%
  magicDamage: number;
  healing: number;
  physicalArmor: number; // multiplier bonus on max physical armor
  magicArmor: number;
  /** Element tag that gets +15% damage (mage specs). */
  element?: string;
  /** Part of physical damage dealt restored as own physical armor. */
  armorOnHit: number;
  /** Part of physical damage dealt added as extra magic damage. */
  magicOnPhysicalHit: number;
}

const basic = (id: string, name: string, icon: string, stat: ScaleStat, damageType: DamageType, range: number, power = 1): Skill => ({
  id, name, icon, description: range > 1 ? `Basic ranged attack up to ${range} cells.` : "Basic melee attack.",
  target: "enemy", range, cost: "action", mana: 0, cooldown: 0,
  effects: [{ type: "damage", power, stat, damageType }],
});

const notYet = (id: string, name: string, icon: string, description: string, specs: [string, string][]): GameClass => ({
  id, name, icon, description, playable: false,
  perRank: {}, armorPerRank: { physical: 0, magic: 0 },
  basic: basic(`${id}_basic`, "Attack", "⚔️", "strength", "physical", 1),
  specs: specs.map(([sid, sname]) => ({ id: sid, name: sname, description: "Coming soon.", passive: {} })),
  skills: [],
});

export const CLASSES: readonly GameClass[] = [
  {
    id: "warrior",
    name: "Warrior",
    icon: "⚔️",
    description: "Melee, physical armor and strength.",
    playable: true,
    perRank: { strength: 3, health: 2 },
    armorPerRank: { physical: 12, magic: 2 },
    basic: basic("warrior_basic", "Weapon Strike", "🗡️", "strength", "physical", 1),
    specs: [
      { id: "warrior_shield", name: "Sword and Shield", description: "+30% physical armor.", passive: { physicalArmor: 0.3 } },
      { id: "warrior_twohand", name: "Two-Handed", description: "+15% physical damage.", passive: { physicalDamage: 0.15 } },
      { id: "warrior_dual", name: "Dual Wield", description: "+10% physical damage, multi-hit skills.", passive: { physicalDamage: 0.1 } },
    ],
    skills: [
      { id: "warrior_power", name: "Power Strike", icon: "💥", description: "A heavy weapon strike.", rank: 1,
        target: "enemy", range: 1, cost: "action", mana: 15, cooldown: 2,
        effects: [{ type: "damage", power: 1.7, stat: "strength", damageType: "physical" }] },
      { id: "warrior_bash", name: "Shield Bash", icon: "🛡️", description: "Damage, and knockdown for 1 turn if the target's physical armor is broken.", rank: 1, spec: "warrior_shield",
        target: "enemy", range: 1, cost: "action", mana: 15, cooldown: 3,
        effects: [{ type: "damage", power: 1, stat: "strength", damageType: "physical" }, { type: "stun", name: "Knocked Down", turns: 1, gate: "physical" }] },
      { id: "warrior_execute", name: "Execute", icon: "🪓", description: "Double damage if the target has less than 35% health.", rank: 1, spec: "warrior_twohand",
        target: "enemy", range: 1, cost: "action", mana: 20, cooldown: 3,
        effects: [{ type: "damage", power: 1.4, stat: "strength", damageType: "physical", executeBelow: 0.35 }] },
      { id: "warrior_flurry", name: "Blade Flurry", icon: "🌀", description: "Two quick strikes.", rank: 1, spec: "warrior_dual",
        target: "enemy", range: 1, cost: "action", mana: 15, cooldown: 2,
        effects: [{ type: "damage", power: 0.85, stat: "strength", damageType: "physical", hits: 2 }] },
      { id: "warrior_cry", name: "Battle Cry", icon: "📯", description: "Bonus action: restores 30% physical armor.", rank: 2,
        target: "self", range: 0, cost: "bonus", mana: 15, cooldown: 4,
        effects: [{ type: "armor", armor: "physical", percent: 30 }] },
      { id: "warrior_wound", name: "Deep Wound", icon: "🩸", description: "Bonus action: bleeding for 3 turns.", rank: 3,
        target: "enemy", range: 1, cost: "bonus", mana: 10, cooldown: 3,
        effects: [{ type: "dot", name: "Bleeding", power: 0.4, stat: "strength", damageType: "physical", turns: 3 }] },
    ],
  },
  {
    id: "mage",
    name: "Mage",
    icon: "🔮",
    description: "Ranged elemental magic, lots of mana and magic armor.",
    playable: true,
    perRank: { intellect: 3, mastery: 2 },
    armorPerRank: { physical: 2, magic: 12 },
    basic: basic("mage_basic", "Magic Bolt", "✨", "intellect", "magic", 5, 0.9),
    specs: [
      { id: "mage_fire", name: "Fire", description: "+15% fire damage.", passive: { element: "fire" } },
      { id: "mage_ice", name: "Ice", description: "+15% ice damage.", passive: { element: "ice" } },
      { id: "mage_air", name: "Air", description: "+15% air damage.", passive: { element: "air" } },
      { id: "mage_earth", name: "Earth", description: "+15% earth damage.", passive: { element: "earth" } },
      { id: "mage_lightning", name: "Lightning", description: "+15% lightning damage.", passive: { element: "lightning" } },
    ],
    skills: [
      { id: "mage_fireball", name: "Fireball", icon: "🔥", description: "Fire damage and burning for 2 turns.", rank: 1, spec: "mage_fire", element: "fire",
        target: "enemy", range: 5, cost: "action", mana: 25, cooldown: 2,
        effects: [{ type: "damage", power: 1.5, stat: "intellect", damageType: "magic" }, { type: "dot", name: "Burning", power: 0.3, stat: "intellect", damageType: "magic", turns: 2 }] },
      { id: "mage_frost", name: "Frost Bolt", icon: "❄️", description: "Ice damage, and freeze for 1 turn if the target's magic armor is broken.", rank: 1, spec: "mage_ice", element: "ice",
        target: "enemy", range: 5, cost: "action", mana: 20, cooldown: 2,
        effects: [{ type: "damage", power: 1.2, stat: "intellect", damageType: "magic" }, { type: "stun", name: "Frozen", turns: 1, gate: "magic" }] },
      { id: "mage_gust", name: "Gust", icon: "🌪️", description: "Bonus action: a quick air strike.", rank: 1, spec: "mage_air", element: "air",
        target: "enemy", range: 4, cost: "bonus", mana: 15, cooldown: 2,
        effects: [{ type: "damage", power: 0.8, stat: "intellect", damageType: "magic" }] },
      { id: "mage_stoneskin", name: "Stoneskin", icon: "🪨", description: "Bonus action: restores 40% physical armor.", rank: 1, spec: "mage_earth", element: "earth",
        target: "self", range: 0, cost: "bonus", mana: 20, cooldown: 4,
        effects: [{ type: "armor", armor: "physical", percent: 40 }] },
      { id: "mage_shock", name: "Shock", icon: "⚡", description: "Lightning damage, and stun for 1 turn if the target's magic armor is broken.", rank: 1, spec: "mage_lightning", element: "lightning",
        target: "enemy", range: 5, cost: "action", mana: 25, cooldown: 3,
        effects: [{ type: "damage", power: 1.3, stat: "intellect", damageType: "magic" }, { type: "stun", name: "Shocked", turns: 1, gate: "magic" }] },
      { id: "mage_barrier", name: "Magic Barrier", icon: "🔷", description: "Bonus action: restores 40% magic armor.", rank: 2,
        target: "self", range: 0, cost: "bonus", mana: 20, cooldown: 4,
        effects: [{ type: "armor", armor: "magic", percent: 40 }] },
      { id: "mage_missiles", name: "Arcane Volley", icon: "☄️", description: "Three magic missiles.", rank: 3,
        target: "enemy", range: 6, cost: "action", mana: 30, cooldown: 3,
        effects: [{ type: "damage", power: 0.7, stat: "intellect", damageType: "magic", hits: 3 }] },
    ],
  },
  {
    id: "monk",
    name: "Monk",
    icon: "☯️",
    description: "An agile fighter: light, martial arts and healing.",
    playable: true,
    perRank: { dexterity: 2, intellect: 1, health: 2 },
    armorPerRank: { physical: 6, magic: 6 },
    basic: basic("monk_basic", "Palm Strike", "✋", "dexterity", "physical", 1),
    specs: [
      { id: "monk_light", name: "Priest of Light", description: "+15% magic damage.", passive: { magicDamage: 0.15 } },
      { id: "monk_arts", name: "Martial Arts", description: "+15% physical damage.", passive: { physicalDamage: 0.15 } },
      { id: "monk_healing", name: "Healer", description: "+25% healing.", passive: { healing: 0.25 } },
    ],
    skills: [
      { id: "monk_heal", name: "Heal", icon: "💚", description: "Bonus action: healing.", rank: 1,
        target: "self", range: 0, cost: "bonus", mana: 20, cooldown: 4,
        effects: [{ type: "heal", power: 1.5, stat: "intellect" }] },
      { id: "monk_smite", name: "Smite", icon: "🌟", description: "A ranged strike of light.", rank: 1, spec: "monk_light", element: "light",
        target: "enemy", range: 4, cost: "action", mana: 20, cooldown: 2,
        effects: [{ type: "damage", power: 1.4, stat: "intellect", damageType: "magic" }] },
      { id: "monk_combo", name: "Combo", icon: "👊", description: "Two strikes in a row.", rank: 1, spec: "monk_arts",
        target: "enemy", range: 1, cost: "action", mana: 15, cooldown: 2,
        effects: [{ type: "damage", power: 0.9, stat: "dexterity", damageType: "physical", hits: 2 }] },
      { id: "monk_renew", name: "Renew", icon: "🌿", description: "Strong healing and 20% magic armor.", rank: 1, spec: "monk_healing",
        target: "self", range: 0, cost: "action", mana: 30, cooldown: 4,
        effects: [{ type: "heal", power: 2.2, stat: "intellect" }, { type: "armor", armor: "magic", percent: 20 }] },
      { id: "monk_meditate", name: "Meditate", icon: "🧘", description: "Bonus action: restores 25% of both armors.", rank: 2,
        target: "self", range: 0, cost: "bonus", mana: 20, cooldown: 4,
        effects: [{ type: "armor", armor: "both", percent: 25 }] },
      { id: "monk_stun", name: "Stunning Blow", icon: "💫", description: "Damage, and stun for 1 turn if the target's physical armor is broken.", rank: 3,
        target: "enemy", range: 1, cost: "action", mana: 20, cooldown: 4,
        effects: [{ type: "damage", power: 1, stat: "dexterity", damageType: "physical" }, { type: "stun", name: "Stunned", turns: 1, gate: "physical" }] },
    ],
  },
  notYet("archer", "Archer", "🏹", "Ranged weapon combat.", [["archer_crossbow", "Crossbow"], ["archer_bow", "Bow"], ["archer_gun", "Firearms"], ["archer_dual", "Dual Wield"]]),
  notYet("necromancer", "Necromancer", "💀", "Dark magic, curses and the undead.", [["necro_raise", "Raiser"], ["necro_dark", "Dark Magic"], ["necro_curse", "Curses and Plagues"]]),
  notYet("engineer", "Engineer", "⚙️", "Mines, turrets and robots.", [["eng_mines", "Sapper"], ["eng_turrets", "Turret Master"], ["eng_robots", "Robotics"]]),
  notYet("druid", "Druid", "🌳", "Forces of nature and shapeshifting.", [["druid_nature", "Nature's Power"], ["druid_shift", "Shapeshifter"], ["druid_shaman", "Shamanism"]]),
  notYet("assassin", "Assassin", "🗡️", "Stealth, poisons and agility.", [["assassin_stealth", "Stealth"], ["assassin_poison", "Poisons"], ["assassin_trick", "Trickster"]]),
];

const pair = (a: string, b: string): [string, string] => (a < b ? [a, b] : [b, a]);

export const HYBRIDS: readonly Hybrid[] = [
  {
    classes: pair("warrior", "monk"),
    name: "Paladin",
    description: "Damage, defense and light.",
    skills: [
      { id: "paladin_strike", name: "Holy Strike", icon: "✝️", description: "A weapon strike that restores 15% of your physical armor.",
        target: "enemy", range: 1, cost: "action", mana: 20, cooldown: 2,
        effects: [{ type: "damage", power: 1.3, stat: "strength", damageType: "physical" }, { type: "armor", armor: "physical", percent: 15 }] },
      { id: "paladin_aura", name: "Aura of Protection", icon: "🔆", description: "Bonus action: 25% of both armors and a bit of health.",
        target: "self", range: 0, cost: "bonus", mana: 25, cooldown: 5,
        effects: [{ type: "armor", armor: "both", percent: 25 }, { type: "heal", power: 1, stat: "intellect" }] },
    ],
  },
  {
    classes: pair("warrior", "mage"),
    name: "Battle Mage",
    description: "An enchanted weapon: physical and magic damage at once.",
    skills: [
      { id: "battlemage_blade", name: "Enchanted Blade", icon: "🗡️", description: "Physical and magic damage in one strike.",
        target: "enemy", range: 1, cost: "action", mana: 20, cooldown: 2,
        effects: [{ type: "damage", power: 0.9, stat: "strength", damageType: "physical" }, { type: "damage", power: 0.9, stat: "intellect", damageType: "magic" }] },
      { id: "battlemage_ward", name: "Rune Shield", icon: "🔰", description: "Bonus action: 30% magic and 15% physical armor.",
        target: "self", range: 0, cost: "bonus", mana: 20, cooldown: 4,
        effects: [{ type: "armor", armor: "magic", percent: 30 }, { type: "armor", armor: "physical", percent: 15 }] },
    ],
  },
  { classes: pair("warrior", "necromancer"), name: "Death Knight", description: "Life drain and curses.", skills: [] },
  { classes: pair("warrior", "engineer"), name: "Mech Knight", description: "Armor and machines.", skills: [] },
  { classes: pair("assassin", "mage"), name: "Spellblade Assassin", description: "Teleportation and magic blasts.", skills: [] },
  { classes: pair("archer", "druid"), name: "Ranger", description: "Nature, traps and ranged combat.", skills: [] },
  { classes: pair("necromancer", "monk"), name: "Inquisitor", description: "Light and dark magic.", skills: [] },
  { classes: pair("engineer", "necromancer"), name: "Technolich", description: "Mechanical and necrotic constructs.", skills: [] },
];

export interface Talent {
  id: string;
  name: string;
  icon: string;
  description: string;
  /** Talents in the same group exclude each other. */
  group?: string;
}

export const TALENTS: readonly Talent[] = [
  { id: "opportunist", name: "Opportunist", icon: "🎯", description: "Reaction: if an enemy leaves an adjacent cell, you hit it with a basic attack. Once per round." },
  { id: "last_stand", name: "Last Stand", icon: "🛡️", description: "Once per battle a killing blow leaves you at 1 health.", group: "survival" },
  { id: "blood_magic", name: "Blood Magic", icon: "🩸", description: "If you lack mana, the missing part is paid with health (×2).", group: "survival" },
  { id: "thick_skin", name: "Thick Skin", icon: "🐢", description: "+20% physical and magic armor." },
];

/** Levels at which talents are unlocked. */
export const TALENT_EVERY = 4;
export const MAX_CLASSES = 3;
export const MAX_CLASS_RANK = 5;
/** Base number of skill slots; the hero level adds one per LEVELS_PER_SLOT (placeholder). */
export const BASE_SKILL_SLOTS = 4;
export const LEVELS_PER_SLOT = 5;
export const MAX_SKILL_SLOTS = 8;

const classById = new Map(CLASSES.map((c) => [c.id, c]));
export const getClass = (id: string) => classById.get(id);
export const getTalent = (id: string) => TALENTS.find((t) => t.id === id);

export function getHybrid(a: string, b: string): Hybrid {
  const [x, y] = pair(a, b);
  return (
    HYBRIDS.find((h) => h.classes[0] === x && h.classes[1] === y) ?? {
      classes: [x, y],
      name: `${getClass(x)?.name ?? x}/${getClass(y)?.name ?? y}`,
      description: "The hybrid's name is not decided yet.",
      skills: [],
    }
  );
}

/** Every skill that exists, by id (basic attacks, class and hybrid skills). */
export const ALL_SKILLS: ReadonlyMap<string, Skill> = new Map(
  [
    ...CLASSES.flatMap((c) => [c.basic, ...c.skills]),
    ...HYBRIDS.flatMap((h) => h.skills),
  ].map((s) => [s.id, s]),
);
