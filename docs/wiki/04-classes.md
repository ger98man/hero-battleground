# Classes

✅ **In game.** All names and numbers are working values and will still change.

✅ **Classes are not picked by hand.** They are replaced by choosing a faction hero
(see [Factions and armies](/wiki/factions)). Each faction hero has their own combat paths:
one or two classes with a set specialization. Ranks grow on their own: 1 + 1 every 3rd level;
the second path unlocks at level 6 and gets a third of the ranks (at least 1), the rest goes to the main one.
The maximum rank is 5. Below is what classes, ranks and specializations give: these numbers haven't changed.

## How it works

- The hero's classes (paths) are set by the chosen faction hero: Warrior, Mage or Monk, one or two of them.
- **Ranks** grow on their own: 1 at the start and +1 every 3rd level. The maximum rank is **5**.
- The second path unlocks from **level 6**.
- Each class has one **specialization**. It gives a passive bonus and unlocks its own skill.
- The two classes with the highest ranks set the hero's **overall class** (hybrid):
  Warrior + Monk = **Paladin**. A hybrid has its own skills.
- The basic attack comes from the class with the highest rank.
- Paths are only shown on the hero page. You choose skills and talents yourself, at any time outside battle.

## What a class rank gives

| Class | Per rank | Armor per rank (phys. / magic) | Basic attack |
| --- | --- | --- | --- |
| ⚔️ Warrior | +3 Strength, +2 Health | 12 / 2 | Weapon Strike: melee, Strength |
| 🔮 Mage | +3 Intellect, +2 Mastery | 2 / 12 | Magic Bolt: up to 5 cells, power 0.9, Intellect |
| ☯️ Monk | +2 Dexterity, +1 Intellect, +2 Health | 6 / 6 | Palm Strike: melee, Dexterity |

Coming soon: 🏹 Archer, 💀 Necromancer, ⚙️ Engineer, 🌳 Druid, 🗡️ Assassin. They can't be taken yet;
on the hero page they are marked "(soon)".

## Specializations

| Class | Specialization | Bonus |
| --- | --- | --- |
| Warrior | Sword and Shield | +30% physical armor |
| Warrior | Two-Handed | +15% physical damage |
| Warrior | Dual Wield | +10% physical damage |
| Mage | Fire, Ice, Air, Earth, Lightning | +15% damage with skills of that element |
| Monk | Priest of Light | +15% magic damage |
| Monk | Martial Arts | +15% physical damage |
| Monk | Healer | +25% healing |

## Skills

"B" marked the old bonus action. Since 0.13.1 every skill takes the turn's single action and ends the turn (see [Battle](/wiki/battle)). Mana / cooldown in turns.
The number in "Damage 1.5" is the skill power; damage follows the formula in [Battle](/wiki/battle).
"+30% armor" means restoring 30% of that armor's maximum.

**Warrior**

| Skill | Unlocks | What it does | Range | Mana / cooldown |
| --- | --- | --- | --- | --- |
| 💥 Power Strike | rank 1 | Damage, power 1.7, physical | 1 | 15 / 2 |
| 🛡️ Shield Bash | Sword and Shield | Damage 1.0 and knockdown for 1 turn if the target's physical armor is broken | 1 | 15 / 3 |
| 🪓 Execute | Two-Handed | Damage 1.4, doubled if the target has less than 35% health | 1 | 20 / 3 |
| 🌀 Blade Flurry | Dual Wield | Two hits of 0.85 | 1 | 15 / 2 |
| 📯 Battle Cry (B) | rank 2 | +30% physical armor | self | 15 / 4 |
| 🩸 Deep Wound (B) | rank 3 | Bleeding 0.4 per turn, 3 turns | 1 | 10 / 3 |

**Mage**

| Skill | Unlocks | What it does | Range | Mana / cooldown |
| --- | --- | --- | --- | --- |
| 🔥 Fireball | Fire | Damage 1.5 and burning 0.3 per turn for 2 turns | 5 | 25 / 2 |
| ❄️ Frost Bolt | Ice | Damage 1.2 and freeze for 1 turn if the target's magic armor is broken | 5 | 20 / 2 |
| 🌪️ Gust (B) | Air | Damage 0.8 | 4 | 15 / 2 |
| 🪨 Stoneskin (B) | Earth | +40% physical armor | self | 20 / 4 |
| ⚡ Shock | Lightning | Damage 1.3 and stun for 1 turn if the target's magic armor is broken | 5 | 25 / 3 |
| 🔷 Magic Barrier (B) | rank 2 | +40% magic armor | self | 20 / 4 |
| ☄️ Arcane Volley | rank 3 | Three missiles of 0.7 | 6 | 30 / 3 |

All mage skills deal magic damage and scale with Intellect.

**Monk**

| Skill | Unlocks | What it does | Range | Mana / cooldown |
| --- | --- | --- | --- | --- |
| 💚 Heal (B) | rank 1 | Healing 1.5 × Intellect | self | 20 / 4 |
| 🌟 Smite | Priest of Light | Magic damage 1.4, Intellect | 4 | 20 / 2 |
| 👊 Combo | Martial Arts | Two hits of 0.9, Dexterity | 1 | 15 / 2 |
| 🌿 Renew | Healer | Healing 2.2 × Intellect and +20% magic armor | self | 30 / 4 |
| 🧘 Meditate (B) | rank 2 | +25% of both armors | self | 20 / 4 |
| 💫 Stunning Blow | rank 3 | Damage 1.0 and stun for 1 turn if the target's physical armor is broken | 1 | 20 / 4 |

## Skill slots

- You can take **4 skills + 1 per 5 hero levels** into battle (at most 8). The basic attack doesn't use a slot.
  Slots used to come from Mastery; now it has a different role (see [Stats](/wiki/stats)).
- You pick which skills to take with checkboxes on the "Skills" tab. If nothing is picked,
  the first available ones are taken (hybrid skills first).

## Hybrids

| Classes | Hybrid | Skills |
| --- | --- | --- |
| Warrior + Monk | **Paladin** | ✝️ Holy Strike: damage 1.3, Strength, and +15% of your physical armor (1 cell, 20 mana, cooldown 2). 🔆 Aura of Protection (B): +25% of both armors and healing 1.0 × Intellect (25 mana, cooldown 5) |
| Warrior + Mage | **Battle Mage** | 🗡️ Enchanted Blade: physical damage 0.9, Strength, and magic 0.9, Intellect (1 cell, 20 mana, cooldown 2). 🔰 Rune Shield (B): +30% magic and +15% physical armor (20 mana, cooldown 4) |
| Mage + Monk | Mage/Monk | Name and skills are not decided yet |

📝 Names of other hybrids already exist; they will arrive with the new classes: Death Knight,
Mech Knight, Spellblade Assassin, Ranger, Inquisitor, Technolich.

## Talents

They unlock at levels 4, 8, 12 … Talents with the same mark can't be taken together.

| Talent | What it does |
| --- | --- |
| 🎯 Opportunist | Reaction: if an enemy leaves an adjacent cell, you hit it with a basic attack. Once between your turns. |
| 🛡️ Last Stand | Once per battle a killing blow leaves you at 1 health. *Survival* |
| 🩸 Blood Magic | If you lack mana, the missing part is paid with health (2 health per 1 mana). *Survival* |
| 🐢 Thick Skin | +20% physical and magic armor. |

## Hero's relic

The relic is always with the hero. Its property depends on the overall class.

| Overall class | Tier 1 |
| --- | --- |
| Warrior | +10% physical damage |
| Mage | +10% magic damage |
| Monk | +20% healing |
| Paladin | Mark of Light: 20% of physical damage dealt restores your physical armor |
| Battle Mage | Enchantment: physical hits deal another 25% damage as magic |
| Other combinations | +5% physical and magic damage |

📝 Planned: tier 2 (level 10) is an active ability, tier 3 (level 20) is a hybrid boost.

## What happened to artifacts

Artifacts, their levels, drops and shards were removed: classes and the relic now play their role.
Older heroes are asked to choose a class on their first login after the update.
