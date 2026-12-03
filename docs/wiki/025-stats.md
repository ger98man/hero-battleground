# Stats

> The basis of the stats and guilds system, revision of November 24, 2026.
> Exact formulas and coefficients will be set during balancing. All numbers below are
> temporary; they exist so the mechanic already works in the game.

## Seven stats ✅ In game

A hero has seven main stats. Each one covers its own part of the hero's battle power,
survival or economic activity.

| Stat | What it gives |
| --- | --- |
| ✊ Strength | Physical damage, damage of Strength skills and of stacks whose main attribute is Strength. **Parry** chance |
| 🪶 Dexterity | Damage of Dexterity skills and of stacks whose main attribute is Dexterity. **Dodge** chance |
| 📖 Intellect | **Mana** pool, damage of Intellect spells and of stacks whose main attribute is Intellect |
| 🎯 Mastery | Chance to hit those who parry or dodge. Chance of **special effects** |
| ⏳ Initiative | Turn order and turn frequency in battle |
| ❤️ Health | The hero's hit points |
| ⚒️ Craft | Crafting efficiency: production, trade, repair |

Important:

- **Mana** is a battle resource that gets spent, not a stat. Its maximum depends on Intellect.
- There is no **"Magic Power"** or "Spell Power" stat in the game.
- The old "Toughness" stat was replaced by **Health**: it only gives hit points.

✅ On the hero page, hover a stat (tap it on a phone): the tooltip shows
what it gives your hero, with the formula filled in with your numbers, and where the value comes from.

## In detail

### Strength

The hero's physical might. It gives both offense and defense:

1. Increases damage.
2. Increases the chance to **parry**, deflecting an attack that can be parried.

✅ Now: only physical melee attacks can be parried (by an enemy hero and by stacks that strike up close).

### Dexterity

Also offense and defense, but with a different defensive mechanic:

1. Increases damage.
2. Increases the chance to **dodge**, avoiding an attack that can be dodged.

✅ Now: any physical attack can be dodged, including a stack's shot.

### Intellect

Sets the maximum mana pool. Mana is spent on spells and abilities
that need a magic resource. Intellect also boosts Intellect spells
and stacks whose main attribute is Intellect.

### Mastery

Accuracy and effectiveness of attacks and abilities. Three functions:

1. **Against parry**: raises the chance to hit an opponent who can parry.
2. **Against dodge**: raises the chance to hit an opponent who can dodge.
3. **Special effects**: raises the chance that extra effects of attacks, abilities,
   weapons and artifacts trigger. Their list will be defined separately.

Mastery is the universal answer to heroes with high Strength or Dexterity.

### Initiative

The order of actions in turn-based battle. It is developed through the **Criminal Syndicate**
and **Bounty Hunters** guilds. The exact formula will be set during balancing.

### Health

Maximum hit points. The main hero fights in the battle in person, so the health pool
matters for survival.

### Craft

Efficiency in professions and the economy. It is developed through the **Craftsmen's Guild**.
📝 The exact effect on production, trade and repair will be designed later.

## How stats meet in battle

Physical offense and defense come from three stats:

- **Strength**: damage and parry;
- **Dexterity**: damage and dodge;
- **Mastery**: breaks through parry and dodge, raises the chance of special effects.

Example: a hero with high Strength parries often, but an opponent with high Mastery
gets through that defense more easily. The same goes for Dexterity and dodge.

## Temporary formulas ✅ In game

These numbers already work, but will change after balancing.

| Figure | Temporary formula |
| --- | --- |
| Hit points | 40 + 6 × Health |
| Mana | 40 + 4 × Intellect |
| Parry | 1% per point of Strength above 10, at most 25% |
| Dodge | 1% per point of Dexterity above 10, at most 25% |
| Mastery vs defense | each point of the attacker's Mastery lowers the target's parry and dodge by 1% (not below 0) |
| Special effects | +1% chance per point of Mastery (there are no random-chance effects in the game yet) |
| Stack damage | +1% damage per point of the hero's stat matching the stack's main attribute, above 10 |
| Skill damage | skill power × the skill's stat (Strength, Dexterity or Intellect) |
| Movement | 4 cells + 1 per 10 Initiative above 10 (at most +2) |
| Turn frequency bonus | 1% per point of Initiative above 10, at most 15% |

Example: the target has 12% dodge, the attacker has 5 Mastery, so the dodge chance becomes 7%.

### Where the values come from

- At level 1, Strength, Dexterity, Intellect, Initiative and Health are **10**, Mastery and Craft are **0**.
- Every hero level: **+1 Health**; every second level: **+1 Initiative**.
- The hero's combat paths add their own stats (see [Classes](/wiki/classes)).
- **Guilds** add stats for their levels (see [Guilds](/wiki/guilds)).

### Main attribute of stacks

Until troops have their own attributes, it depends on the stack's role:

| Stack role | Main attribute |
| --- | --- |
| Melee, siege engines | Strength |
| Shooters, flyers | Dexterity |
| Casters | Intellect |

### Armor

Armor no longer depends on a stat. For now: physical armor **3 × (9 + level)**,
magic armor **2 × (9 + level) + Intellect**, plus armor from paths and specialization bonuses.

## Settled points

1. Seven main stats: Strength, Dexterity, Intellect, Mastery, Initiative, Health, Craft.
2. Strength raises damage and parry chance.
3. Dexterity raises damage and dodge chance.
4. Intellect increases the mana pool.
5. Mana is not a separate stat.
6. Mastery raises the chance to hit those who parry or dodge, and the chance of special effects.
7. There is no "Magic Power" stat.
8. Six guilds with different activities.
9. Each player controls only one main hero in battle.
10. Exact formulas are set during balancing.
