# Factions and armies

✅ **In game.** All faction, hero and troop names are working names.

Below are all faction heroes and troops with portraits, followed by detailed rules and tables.
The portraits are mostly drawn placeholders for now, but each creature has its own silhouette: you can tell by the figure whether it is a beast, a rider, a skeleton or an engine.
✅ The first three tiers of the Order of Dawn already have real pictures and battle animations.
✅ So does the Order of Dawn hero **Paladin**.

## How it works

- On first login you choose **one of 4 factions**. You can **change the faction and hero at any time outside battle, for free**
  (the "Change faction or hero" button on the hero page). Changing the faction replaces the army with
  the new faction's starter army; changing the hero within the faction keeps the army.
- Within the faction you choose **one of 4 heroes**. The hero **replaces choosing classes**: they have their own
  combat paths (one or two classes with a specialization), which decide the stats and skills in battle.
  Ranks grow with level on their own: 1 + 1 every 3rd level; the second path unlocks at level 6
  and gets a third of the ranks. You still choose skills and talents yourself.
- Each hero has their own **relic** (📝 shown only for now) and an **army bonus**.
  ✅ Most army bonuses work in battle (see "Troop tags and hero bonuses" below).
- Each faction has a **fixed set of troops: 7 tiers**, with **two kinds** of creatures per tier.
  ✅ The Order of Dawn now has one kind on tiers I and II, and three to choose from on tier III.
- You build your army yourself on the **Army** page (`/army`): which troops to take and how many.
- ✅ **How the Army page works.** Each tier I–VII has its own column. On top of a column are small pictures
  of that tier's kinds (two per tier, three on some): click one to switch the column to it; a kind you already
  have shows its number on the picture. Under the big portrait, ▲ and ▼ add or remove one creature, the slider
  sets any number up to what your free leadership allows, and you can also type the number.
  Click any portrait to see that creature on the big card on the right: its stats (with your hero bonus),
  tags, description, leadership cost and a "Take max" button. Leadership used and free is shown above the columns.
  "Clear all" empties the army, "Split evenly" builds the starter split, "Undo changes" returns to the saved army,
  and nothing changes until you press "Save army". Next to the buttons you see "Unsaved changes" or "Saved".
  The number of stacks (up to 7) is shown under the leadership bar. Locked tiers are greyed out with the level they open at.
- An army has up to **7 stacks**, one stack per kind of troop. You can take several kinds from one tier.
- How many troops you can lead depends on **leadership**: 60 + 30 per hero level
  (level 1: 90, 5: 210, 10: 360, 12: 420, 20: 660).
  Each creature costs leadership: tier I: 1, II: 2, III: 4, IV: 7, V: 12, VI: 20, VII: 35.
- Tiers unlock with hero level: I and II right away, III at 3, IV at 5, V at 7, VI at 9, VII at level 12.
- After choosing a faction, the hero gets a starter army: the first kind of each open tier,
  with leadership split evenly between them. The "Split evenly" button on the army page does the same.
- ✅ The army **fights in battle**: how it works is in [Battle](/wiki/battle). ✅ Hero army bonuses work in battle; 📝 relics are only shown for now.

## Troop tags and hero bonuses

✅ **In game.** Each creature has **tags** saying what it is: infantry, shooter, shaman, beast and so on.
On the Army page, tags are colored chips on the selected creature's card; hovering (tapping on a phone)
shows a tooltip.

| Tag | What it is |
| --- | --- |
| Infantry | A melee foot soldier: walks up to the enemy and strikes up close. |
| Shooter | Strikes from afar and takes no counterattack. |
| Caster | A magic stack; its damage grows with the hero's Intellect. |
| Flyer | Flies over obstacles and other creatures. |
| Siege | A slow engine that strikes from afar. |
| Rider | A mounted fighter: on a horse, wolf, boar or hippogryph. |
| Beast | An animal or monster: wolves, panthers, griffins, dragons, and their riders. |
| Shaman | Clan sorcerers: witch doctors, totemists and ogre magi. |
| Undead | The dead raised by magic. All Coven of Rot troops. |
| Treant | Living trees of the Grove Circle. |

Tags follow role and look: a melee foot soldier is infantry, a mounted one is a rider,
an animal or monster is a beast (wolf, boar and hippogryph riders are beasts too), a living tree is a treant.
All Coven of Rot troops are undead. The shamans are the Ash Clans' Witch Doctor, Totemist and Ogre Mage.

**The hero bonus** works on troops with the matching tag. On the Army page it is shown under the hero
together with the list of matching troops; the portraits of those troops are framed in gold with a ★,
their card shows a "★ bonus" ribbon, and the card's stats already show the value with the bonus (for example, "Damage 3–5 +15%").

✅ Bonuses that work in battle: attack, defense and speed (added to the number), damage and health
(in percent), and "-1 enemy defense" on all enemy stacks. The bot's bonus works too.
📝 Not working yet: "+10% magic resistance", "+10% damage below half health",
"+10% undead raising" and "+5% life drain"; there is no battle mechanic for them yet.

## Troop stats

The base numbers depend on the tier; each kind has small differences (tougher, faster, stronger).
Example for the first kind of each Order of Dawn tier:

| Tier | Health | Attack | Defense | Damage |
| --- | --- | --- | --- | --- |
| I | 6 | 3 | 2 | 1–2 |
| II | 10 | 5 | 4 | 2–3 |
| III | 18 | 7 | 6 | 3–5 |
| IV | 30 | 10 | 9 | 5–8 |
| V | 55 | 13 | 12 | 8–12 |
| VI | 90 | 17 | 16 | 12–20 |
| VII | 180 | 22 | 21 | 25–35 |

Each stat on a troop card is labeled: ❤️ Health (of one creature), ⚔️ Attack, 🛡️ Defense,
💥 Damage (of one creature per hit), ⏳ Initiative, 👣 Speed (cells per turn), 👑 leadership per creature.

Speed depends on the role: flyers 7, melee and casters 4, shooters 3, siege engines 2. Initiative is 10 for everyone ± the kind's differences.

✅ **A stack's main attribute** also depends on the role for now: melee and siege engines use Strength,
shooters and flyers Dexterity, casters Intellect. A stack deals 1% more damage
per point of that hero stat above 10 (see [Stats](/wiki/stats)).

## Heroes' combat paths

| Faction | Hero | Paths | At lv. 1 | At lv. 6 | At lv. 12 |
| --- | --- | --- | --- | --- | --- |
| Order of Dawn | Paladin | Warrior (Sword and Shield) + Monk (Priest of Light) | Warrior I | Warrior II + Monk I = Paladin | Warrior IV + Monk I = Paladin |
| Order of Dawn | Archmage | Mage (Fire) | Mage I | Mage III | Mage V |
| Order of Dawn | Marshal | Warrior (Dual Wield) | Warrior I | Warrior III | Warrior V |
| Order of Dawn | Inquisitor | Monk (Priest of Light) + Warrior (Two-Handed) | Monk I | Monk II + Warrior I = Paladin | Monk IV + Warrior I = Paladin |
| Ash Clans | Warlord | Warrior (Two-Handed) + Monk (Martial Arts) | Warrior I | Warrior II + Monk I = Paladin | Warrior IV + Monk I = Paladin |
| Ash Clans | Storm Shaman | Mage (Lightning) + Monk (Healer) | Mage I | Mage II + Monk I = Mage/Monk | Mage IV + Monk I = Mage/Monk |
| Ash Clans | Beastmaster | Warrior (Dual Wield) | Warrior I | Warrior III | Warrior V |
| Ash Clans | Berserker | Warrior (Two-Handed) | Warrior I | Warrior III | Warrior V |
| Coven of Rot | Necromancer | Mage (Ice) | Mage I | Mage III | Mage V |
| Coven of Rot | Rot Knight | Warrior (Two-Handed) + Mage (Ice) | Warrior I | Warrior II + Mage I = Battle Mage | Warrior IV + Mage I = Battle Mage |
| Coven of Rot | Bone Lord | Mage (Earth) | Mage I | Mage III | Mage V |
| Coven of Rot | Vampiress | Monk (Martial Arts) + Mage (Fire) | Monk I | Monk II + Mage I = Mage/Monk | Monk IV + Mage I = Mage/Monk |
| Grove Circle | Archdruid | Monk (Healer) + Mage (Earth) | Monk I | Monk II + Mage I = Mage/Monk | Monk IV + Mage I = Mage/Monk |
| Grove Circle | Huntress | Warrior (Dual Wield) | Warrior I | Warrior III | Warrior V |
| Grove Circle | Grove Warden | Warrior (Sword and Shield) + Monk (Healer) | Warrior I | Warrior II + Monk I = Paladin | Warrior IV + Monk I = Paladin |
| Grove Circle | Moon Priestess | Monk (Priest of Light) + Mage (Air) | Monk I | Monk II + Mage I = Mage/Monk | Monk IV + Mage I = Mage/Monk |

The same pair of classes gives the same hybrid (for example, Paladin for both the Paladin and the Inquisitor),
until hybrids get their own variants for each hero.

## Factions

### Order of Dawn: "Steel and Light"

An alliance of humans, dwarves and elves: steadfast infantry, shooters, mages, knights and sky guardians.

**Heroes**

| Hero | Who they are | Relic | Army bonus | Applies to |
| --- | --- | --- | --- | --- |
| Paladin | Leads the knights in the front line, heals and protects the troops. | Dawnblade: the hero's strikes apply the Mark of Light. | +2 infantry defense | Footman, Elf Guardsman |
| Archmage | The order's strongest spellcaster, empowers mages. | Staff of Seven Stars: spells cost less mana. | +20% caster damage | Elf Priest, Sorceress, Seraph |
| Marshal | A master of formations and volleys, leads the shooters. | Banner of the First Regiment: shooters get +1 initiative. | +1 shooter attack | Dwarf Rifleman |
| Inquisitor | A hunter of the unholy, weakens enemy magic. | Seal of Purification: removes enemy curses from the troops. | +10% magic resistance | whole army 📝 not active in battle yet |

**Troops**

| Tier | Option 1 | Option 2 | Leadership per creature |
| --- | --- | --- | --- |
| I (from lv. 1) | Footman (Infantry) | — | 1 |
| II (from lv. 1) | Dwarf Rifleman (Shooter) | — | 2 |
| III (from lv. 3) | Elf Priest (Caster) | Sorceress (Caster), Elf Guardsman (Infantry) | 4 |
| IV (from lv. 5) | Griffin (Flyer, Beast) | Pegasus (Flyer, Beast) | 7 |
| V (from lv. 7) | Knight (Rider) | Cuirassier (Rider) | 12 |
| VI (from lv. 9) | Trebuchet (Siege) | Ballista (Siege) | 20 |
| VII (from lv. 12) | Sky Guardian (Flyer) | Seraph (Caster) | 35 |

### Ash Clans: "Strength and Fury"

Steppe clans: hardy fighters, beasts, shamans and huge monsters.

**Heroes**

| Hero | Who they are | Relic | Army bonus | Applies to |
| --- | --- | --- | --- | --- |
| Warlord | Leads the horde into the attack, boosts melee. | Axe of the First Fire: every third strike of the hero hits twice. | +2 infantry attack | Raider, Brute, Ogre Thug |
| Storm Shaman | Calls down lightning and heals warriors. | Thunder Totem: lightning jumps to an adjacent target. | +15% shaman damage | Witch Doctor, Totemist, Ogre Mage |
| Beastmaster | Rides a wolf, leads beasts and riders. | Fang of the Old Wolf: beasts get +1 speed. | +1 beast speed | Wolf Rider, Boar Rider, Wyvern, War Mammoth |
| Berserker | The less health, the harder the hits. | Chain Hammer: destroying a stack grants an extra turn. | +10% damage below half health | whole army 📝 not active in battle yet |

**Troops**

| Tier | Option 1 | Option 2 | Leadership per creature |
| --- | --- | --- | --- |
| I (from lv. 1) | Raider (Infantry) | Brute (Infantry) | 1 |
| II (from lv. 1) | Axe Thrower (Shooter) | Slinger (Shooter) | 2 |
| III (from lv. 3) | Witch Doctor (Caster, Shaman) | Totemist (Caster, Shaman) | 4 |
| IV (from lv. 5) | Wolf Rider (Rider, Beast) | Boar Rider (Rider, Beast) | 7 |
| V (from lv. 7) | Ogre Thug (Infantry) | Ogre Mage (Caster, Shaman) | 12 |
| VI (from lv. 9) | Catapult (Siege) | Battering Ram (Siege) | 20 |
| VII (from lv. 12) | Wyvern (Flyer, Beast) | War Mammoth (Beast) | 35 |

### Coven of Rot: "Death Serves Us"

Masters of the undead: cheap hordes, ghosts and bone dragons.

**Heroes**

| Hero | Who they are | Relic | Army bonus | Applies to |
| --- | --- | --- | --- | --- |
| Necromancer | Raises fallen enemies into the army. | Skull of Whispers: after battle some of the fallen rise as skeletons. | +10% undead raising | whole army 📝 not active in battle yet |
| Rot Knight | A dead knight who leads the cavalry of the dead. | Frostbound Sword: its strike slows the target. | +2 rider attack | Dead Rider |
| Bone Lord | An ancient mage whose curses weaken the enemy. | Phylactery: once per battle the hero rises after death. | -1 enemy defense | all enemy stacks |
| Vampiress | Drains enemies' life and heals her stacks. | Chalice of the Crimson Night: the hero's strikes restore health. | +5% life drain | whole army 📝 not active in battle yet |

**Troops**

| Tier | Option 1 | Option 2 | Leadership per creature |
| --- | --- | --- | --- |
| I (from lv. 1) | Skeleton (Infantry, Undead) | Ghoul (Infantry, Undead) | 1 |
| II (from lv. 1) | Skeleton Archer (Shooter, Undead) | Plague Spitter (Shooter, Beast, Undead) | 2 |
| III (from lv. 3) | Wraith (Flyer, Undead) | Banshee (Caster, Undead) | 4 |
| IV (from lv. 5) | Gargoyle (Flyer, Beast, Undead) | Vampire Bat (Flyer, Beast, Undead) | 7 |
| V (from lv. 7) | Flesh Golem (Infantry, Undead) | Dead Rider (Rider, Undead) | 12 |
| VI (from lv. 9) | Bone Catapult (Siege, Undead) | Plague Cart (Siege, Undead) | 20 |
| VII (from lv. 12) | Bone Dragon (Flyer, Beast, Undead) | Dark Reaper (Infantry, Undead) | 35 |

### Grove Circle: "The Roots Remember"

Keepers of the forests: sharp shooters, beasts, fairies and living trees.

**Heroes**

| Hero | Who they are | Relic | Army bonus | Applies to |
| --- | --- | --- | --- | --- |
| Archdruid | Turns into a beast and heals the army. | Staff of the First Oak: stacks heal at the start of their turn. | +10% beast health | War Panther, Hippogryph Rider, Werebear, Unicorn, Star Stag, Emerald Dragon |
| Huntress | The forest's best archer, leads the shooters. | Crescent Moon Bow: the hero's shots pierce through the target. | +1 shooter attack | Archer |
| Grove Warden | The forest's tank, reflects damage back. | Treant Bark: attackers of the hero take thorn damage. | +2 treant defense | Treant, Root Hurler |
| Moon Priestess | Magic of the moon and stars, empowers fairies. | Lunar Crown: spells are stronger at night. | +15% caster damage | Dryad, Fairy, Star Stag |

**Troops**

| Tier | Option 1 | Option 2 | Leadership per creature |
| --- | --- | --- | --- |
| I (from lv. 1) | Tracker (Infantry) | Forest Sprite (Flyer) | 1 |
| II (from lv. 1) | Archer (Shooter) | War Panther (Beast) | 2 |
| III (from lv. 3) | Dryad (Caster) | Fairy (Caster) | 4 |
| IV (from lv. 5) | Hippogryph Rider (Flyer, Rider, Beast) | Werebear (Beast) | 7 |
| V (from lv. 7) | Unicorn (Beast) | Star Stag (Caster, Beast) | 12 |
| VI (from lv. 9) | Treant (Treant) | Root Hurler (Siege, Treant) | 20 |
| VII (from lv. 12) | Forest Giant (Infantry) | Emerald Dragon (Flyer, Beast) | 35 |
