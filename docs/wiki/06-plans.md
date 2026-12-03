# Roadmap

This page collects what is not in the game yet. When a mechanic arrives, it moves to the right
wiki section, and an entry appears in the Changelog.

✅ The first part is already in the game (the "Classes" update): the Warrior, Mage and Monk classes with ranks
and specializations, the Paladin and Battle Mage hybrids, six stats, two kinds of armor,
the initiative queue, reactions and 4 talents, a tier 1 relic. How it works is in
[Classes](/wiki/classes), [Hero](/wiki/hero) and [Battle](/wiki/battle). Below is what is still planned.

✅ Factions and armies are in the game: 4 factions, 4 heroes each and 7 troop tiers, recruiting an army within
leadership. Details are in [Factions and armies](/wiki/factions). Battles with armies are 📝 planned.

✅ The new stats system (seven stats) and the first part of guilds are in the game.
Below is the plan for how guilds will arrive next.

## Development plan: stats and guilds

Design of 2026-11-24. Stages go in order; balance numbers are temporary.

| Stage | What arrives | Status |
| --- | --- | --- |
| 1 | Seven stats instead of six: Health instead of Toughness, new Craft, Mastery against parry and dodge, stack damage from hero stats | ✅ In game |
| 2 | Guilds: the Guilds page, levels and points, stats for levels. Arena points for PvP, Mercenary Union points for bot battles, choice of Strength, Dexterity or Intellect | ✅ In game |
| 3 | Mercenary Union: missions and AI-controlled neutral creature armies instead of the bot battle | 📝 Planned |
| 4 | Gold and artifact equipment (needed for the Syndicate, crafting and rewards) | 📝 Planned |
| 5 | Player base: defensive buildings, base defense by the hero and army | 📝 Planned |
| 6 | Criminal Syndicate: base raids, the victim's gold, losing an artifact or 24 hours in jail, the Black Market | 📝 Planned |
| 7 | Bounty Hunters: the wanted list, sheriff rewards, battle against the AI if the criminal is offline | 📝 Planned |
| 8 | Craftsmen's Guild: buying, selling, crafting and repairing items, the effect of Craft | 📝 Planned |
| 9 | Mages' Consortium: puzzle trials and new spells for levels | 📝 Planned |
| 10 | Arena 2×2 and 3×3, Arena rating and rewards | 📝 Planned |
| 11 | Balancing: final stat and guild formulas, special effects for Mastery | 📝 Planned |

Open questions about guilds:

- How many levels does each guild have, and how much of a stat does a level give?
- Can you be in all guilds at once, or not in the Syndicate and Bounty Hunters at the same time?
- How much gold does a successful raid take, and is there protection for newcomers?
- What does an Arena level give, if not a stat?

- 📝 **Planned**: a direction that is decided. Numbers and details will still change.
- 💬 **Under discussion**: balance proposals with no decision yet.

The working name of this version of the mechanics is "New Era 0.1". The overall idea: progression and an economy
in the spirit of old browser MMORPGs, free character building and tactical turn-based battles.
The player doesn't pick a ready-made class but builds their own from paths, specializations, talents and a relic.

## Classes and hybrids

✅ **In game:** Warrior, Mage, Monk, class points every 3rd level, a new class every 6th,
the Paladin and Battle Mage hybrids. 📝 **Planned:** the other classes and hybrid skills.

- A hero starts with one base class: **Warrior, Archer, Mage, Necromancer, Engineer,
  Druid, Assassin, Monk**.
- Every **3rd level** gives a class point that can go into any of your classes (Warrior I → Warrior II).
- Every **6th level** you can take a new class.
- A combination of classes changes the hero's overall class and unlocks combined abilities.
  For example: Warrior + Monk = **Paladin**, Warrior + Necromancer = **Death Knight**.

💬 **Under discussion**

| Level | Progression |
| --- | --- |
| 1 | Base class: Warrior I |
| 3 | +1 class point: Warrior II |
| 6 | Second class: Monk I → Paladin |
| 9 | +1 point: Warrior III or Monk II |
| 12 | A third path or strengthening the existing ones |
| 15, 18 … | Further class progression |

- A second class should be an equal alternative to strengthening the first one, not a mandatory choice.
  A pure high-rank class gets its own strong skills that a hybrid doesn't have.
- 8 classes give 28 pairs. Each pair has its own passive mechanic and a few hybrid skills;
  the other skills stay with the original classes. Example names (working):

| Pair | Hybrid | Feature |
| --- | --- | --- |
| Warrior + Monk | Paladin | Damage, defense, light |
| Warrior + Necromancer | Death Knight | Life drain, curses |
| Warrior + Mage | Battle Mage | Enchanted weapons |
| Warrior + Engineer | Mech Knight | Armor, machines |
| Assassin + Mage | Spellblade Assassin | Teleportation, magic blasts |
| Archer + Druid | Ranger | Nature, traps, ranged combat |
| Necromancer + Monk | Inquisitor | Light and dark magic |
| Engineer + Necromancer | Technolich | Mechanical and necrotic constructs |

- A third class is an extra discipline, with no separate triple classes.

## Specializations

✅ **In game:** Warrior, Mage and Monk specializations. 📝 **Planned:** the rest.

| Class | Specializations |
| --- | --- |
| Warrior | Sword and Shield, Two-Handed, Dual Wield |
| Archer | Crossbow, Bow, Firearms, Dual Wield |
| Mage | Ice, Fire, Air, Earth, Lightning |
| Necromancer | Raiser, Dark Magic, Curses and Plagues |
| Engineer | Sapper, Turret Master, Robotics |
| Druid | Nature's Power, Shapeshifter, Shamanism |
| Monk | Priest of Light, Martial Arts, Healer |
| Assassin | Stealth, Poisons, Trickster |

Each class unlocks its own abilities, from which the player picks the ones they need.

💬 **Under discussion**

- A specialization is a way to develop a class, not a separate class. Two Paladins can be
  completely different: a "punisher" (two-handed + Priest of Light) and a "guardian" (sword and shield + Healer).
- Specializations take slots: you can't get all the benefits of shield, two-handed and dual weapons at once.
- A limit on the number of turrets and robots for the Engineer. One player controls one hero;
  summoned creatures appear temporarily from skills.

## Stats

✅ **In game:** seven stats from the design of 2026-11-24: Strength, Dexterity, Intellect, Mastery,
Initiative, Health, Craft. The description and temporary formulas are in [Stats](/wiki/stats).

📝 **Planned:** final formulas and coefficients after balancing, the list of special effects
for Mastery, the effect of Craft on the economy.

## Talents

✅ **In game:** the first 4 talents: Opportunist, Last Stand, Blood Magic, Thick Skin.
📝 **Planned:** the rest, for example Executioner and Master of Elements.

💬 **Under discussion**

- Talents are separate from classes: a class gives skills, a talent changes the rules for using them.
- They unlock at levels 4, 8, 12, 16, 20 and beyond.
- A talent should give a new way to play, not just +15% damage.
  Some talents are mutually exclusive.
- Examples (working names):
  - **Opportunist**: an attack of opportunity when an enemy leaves an adjacent cell on their own.
    Uses the reaction, at most once per round.
  - **Executioner**: after killing an enemy, an extra bonus action once per round.
  - **Blood Magic**: part of a spell's cost can be paid with health.
  - **Master of Elements**: an extra effect when combining two elements (for example, water and lightning).
  - **Last Stand**: once per battle a killing blow leaves you at 1 health.

## Legendary relic

✅ **In game:** tier 1. 📝 **Planned:** tiers 2 and 3. The class relic is always with the hero; its abilities
depend on the hero's classes. It can't be lost, even when dying in a dungeon.

💬 **Under discussion**

- One permanent relic from the start of the game that grows with the hero.
- Three tiers: a base property, an active ability, a hybrid class boost.
- Examples: the Paladin's strikes place the Mark of Light, and activating it restores an ally's armor.
  The Death Knight has the Mark of Death: damage to a marked enemy heals the owner.
- The relic shouldn't be the only source of strong combinations.
- The relic takes its own slot and isn't part of sets.

## Equipment and sets

📝 **Planned.** Besides the relic there will be other equipment. Sets give special abilities
or talents and are tied to a level: some for level 3, others for level 5, and so on.

💬 **Under discussion**

| Level | Equipment |
| --- | --- |
| 1–2 | Simple items |
| 3–4 | First sets |
| 5–7 | Specialized sets |
| 8–11 | Rare |
| 12–15 | Epic |
| 16–20 | High level |

- Bonuses for 2 and 4 items of a set; the full set unlocks or changes a skill.
- Mixed equipment should stay competitive.

## Armor and battle

✅ **In game:** everything in the list below except potions. Details are in [Battle](/wiki/battle).

- Two kinds of armor: **physical** and **magic**.
- Many effects work only when the matching armor is gone. For example, a lightning shock
  works only if the magic armor is destroyed.
- Per turn: action, bonus action, movement and **reaction**.

💬 **Under discussion**

- Physical armor protects from physical effects (for example, knockdown), magic armor
  from elemental states, mind control and most magic debuffs.
- After a heavy stun, a short immunity to another one, so a hero can't be
  kept stunned for the whole battle.

## Progression

📝 **Planned**

- What the hero uses grows: fighting in melee like a warrior develops warfare,
  defense and toughness, not magic.
- **Hunting** (PvE): experience goes to the hero's overall level.
- **Class experience**: all of the hero's classes get it for any battle.
- **Arena**: PvP battles.
- **Professions**: earning and trading; jeweler, skill book master, weaponsmith, armorsmith and others.

💬 **Under discussion**

- Three independent scales: hero level (overall experience, unlocks points), class experience
  (all unlocked classes after a battle) and **practice** (only from actually using skills).
- Practice experience depends on the opponent's strength and how useful the action was, with protection from farming
  and fixed battles. The direct contribution of practice to hero power is limited.

## PvE and dungeons

📝 **Planned**

- Players enter a dungeon and attack enemies.
- New abilities in PvE are gained by defeating an enemy who has them.
- If several players attack one enemy, a **free-for-all battle** starts:
  everyone for themselves, the monster for itself.
- On death, the hero loses all artifacts except the relic.

💬 **Under discussion**

- Two kinds of dungeons: **normal** (death lowers durability and brings other losses)
  and **contested** (full loss of equipment except the relic, but the best rewards).
- "Skill books": defeating a monster with a rare ability gives a chance at a book or a fragment of it.
  Learning requires the right class and rank. Important base skills have a guaranteed path.
  The book master crafts books from fragments.

## PvP

✅ PvP 1×1 through challenges is already in the game, see [PvP 1×1](/wiki/pvp).

📝 **Planned.** 2×2 (with a friend or a random partner), 3×3 and 4×4 modes, and a mode
where one strong hero fights several lower-level heroes. 30 seconds per turn.

💬 **Under discussion**

- Ranked battles with matchmaking by rating, level and equipment power; normal battles are looser.
- In "one against many", matchmaking by real power, and weak heroes can wound and control the strong one.
- Separate matchmaking for premade pairs.

## Economy

💬 **Under discussion**

- Good items get used up: they lose durability, drop in risky modes,
  get recycled into materials. Otherwise crafters stop being needed.
- Money shouldn't buy victory in ranked PvP.

## Open questions

- Should pure classes be as strong as hybrids?
- How much do equipment and practice affect victory compared to the build and tactics?
- Should every dungeon be open to attacks from other players,
  or should they be split into safe and contested ones?
