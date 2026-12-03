# Prompts for hero and troop portraits

Put generated pictures into `public/img/figures/<id>.png`, where `<id>` comes from the heading below
(for example `public/img/figures/dawn_paladin.png`). Format: square PNG, ideally 512×512.
Until the file exists, the game draws a temporary SVG figure; as soon as the file appears, it replaces the figure by itself, with no code changes.
Final pictures can go into `design/export/figures/` first (see `design/README.md`); the game takes them from `public/img/figures/`.

Shared style (already added to every prompt):

> Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.

Heroes: half-body portrait. Troops: full-body figure, so it reads on a small tile.

## Order of Dawn

Faction look: a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks.

### Heroes

#### `dawn_paladin` — Paladin

```text
Half-body portrait of a hero of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Hero: Paladin, Shield of the Order — Leads the knights in the front line, heals and protects the troops. Signature relic: Dawnblade. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_archmage` — Archmage

```text
Half-body portrait of a hero of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Hero: Archmage, Keeper of the Tower — The order's strongest spellcaster, empowers mages. Signature relic: Staff of Seven Stars. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_marshal` — Marshal

```text
Half-body portrait of a hero of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Hero: Marshal, Commander of Shooters — A master of formations and volleys, leads the crossbowmen. Signature relic: Banner of the First Regiment. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_inquisitor` — Inquisitor

```text
Half-body portrait of a hero of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Hero: Inquisitor, Hand of Judgment — A hunter of the unholy, weakens enemy magic. Signature relic: Seal of Purification. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

### Troops

Tiers 1–3 are already drawn (pictures in `public/img/figures/`, animations in `public/img/units/<id>/`):
`dawn_footman` — Footman, `dawn_rifleman` — Dwarf Rifleman, `dawn_priest` — Elf Priest,
`dawn_sorceress` — Sorceress, `dawn_blademaster` — Elf Guardsman.

#### `dawn_griffin` — Griffin (tier 4)

```text
Full-body figure of a tier 4 of 7 unit (flying creature) of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Unit: Griffin — Flies and strikes back at every attack. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_pegasus` — Pegasus (tier 4)

```text
Full-body figure of a tier 4 of 7 unit (flying creature) of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Unit: Pegasus — The order's fastest stack. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_knight` — Knight (tier 5)

```text
Full-body figure of a tier 5 of 7 unit (melee fighter) of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Unit: Knight — Heavy cavalry with a charging strike. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_cuirassier` — Cuirassier (tier 5)

```text
Full-body figure of a tier 5 of 7 unit (melee fighter) of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Unit: Cuirassier — Slower than a knight, but with double armor. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_trebuchet` — Trebuchet (tier 6)

```text
Full-body figure of a tier 6 of 7 unit (siege engine) of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Unit: Trebuchet — Hits an area across the whole field. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_ballista` — Ballista (tier 6)

```text
Full-body figure of a tier 6 of 7 unit (siege engine) of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Unit: Ballista — A precise shot at one target. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_guardian` — Sky Guardian (tier 7)

```text
Full-body figure of a tier 7 of 7 unit (flying creature) of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Unit: Sky Guardian — A winged warrior who revives the fallen. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `dawn_seraph` — Seraph (tier 7)

```text
Full-body figure of a tier 7 of 7 unit (spellcaster) of a human knightly kingdom; polished steel, blue and gold heraldry with a rising-sun emblem, white cloaks. Unit: Seraph — Burns the unholy with light. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

## Ash Clans

Faction look: human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint.

### Heroes

#### `ash_warlord` — Warlord

```text
Half-body portrait of a hero of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Hero: Warlord, Voice of the Clans — Leads the horde into the attack, boosts melee. Signature relic: Axe of the First Fire. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_shaman` — Storm Shaman

```text
Half-body portrait of a hero of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Hero: Storm Shaman, Thunder Speaker — Calls down lightning and heals warriors. Signature relic: Thunder Totem. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_beastmaster` — Beastmaster

```text
Half-body portrait of a hero of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Hero: Beastmaster, Brother of Beasts — Rides a wolf, leads beasts and riders. Signature relic: Fang of the Old Wolf. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_berserker` — Berserker

```text
Half-body portrait of a hero of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Hero: Berserker, Red Fury — The less health, the harder the hits. Signature relic: Chain Hammer. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

### Troops

#### `ash_raider` — Raider (tier 1)

```text
Full-body figure of a tier 1 of 7 unit (melee fighter) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Raider — Fast and fierce, but lightly protected. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_brute` — Brute (tier 1)

```text
Full-body figure of a tier 1 of 7 unit (melee fighter) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Brute — Tougher than a raider, with a shield. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_axethrower` — Axe Thrower (tier 2)

```text
Full-body figure of a tier 2 of 7 unit (ranged shooter) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Axe Thrower — Throws axes, good up close too. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_slinger` — Slinger (tier 2)

```text
Full-body figure of a tier 2 of 7 unit (ranged shooter) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Slinger — Hits farther, but weaker. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_witchdoctor` — Witch Doctor (tier 3)

```text
Full-body figure of a tier 3 of 7 unit (spellcaster) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Witch Doctor — Heals and curses enemies. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_totemist` — Totemist (tier 3)

```text
Full-body figure of a tier 3 of 7 unit (spellcaster) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Totemist — Places totems that empower allies. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_wolfrider` — Wolf Rider (tier 4)

```text
Full-body figure of a tier 4 of 7 unit (melee fighter) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Wolf Rider — A fast rider that strikes and pulls back. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_boarrider` — Boar Rider (tier 4)

```text
Full-body figure of a tier 4 of 7 unit (melee fighter) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Boar Rider — Slower, but breaks formations. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_ogre` — Ogre Thug (tier 5)

```text
Full-body figure of a tier 5 of 7 unit (melee fighter) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Ogre Thug — Huge, with lots of health. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_ogremage` — Ogre Mage (tier 5)

```text
Full-body figure of a tier 5 of 7 unit (spellcaster) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Ogre Mage — An ogre who learned a couple of spells. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_catapult` — Catapult (tier 6)

```text
Full-body figure of a tier 6 of 7 unit (siege engine) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Catapult — Hurls rocks across the field. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_ram` — Battering Ram (tier 6)

```text
Full-body figure of a tier 6 of 7 unit (siege engine) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Battering Ram — Rolls slowly and crushes everything in its way. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_wyvern` — Wyvern (tier 7)

```text
Full-body figure of a tier 7 of 7 unit (flying creature) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: Wyvern — A flying lizard with a venomous tail. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `ash_mammoth` — War Mammoth (tier 7)

```text
Full-body figure of a tier 7 of 7 unit (melee fighter) of human steppe barbarian clans and ogres (no orcs, no green skin); crimson and ember-orange colors, furs, bone trophies, ash-grey war paint. Unit: War Mammoth — A living fortress with riders. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

## Coven of Rot

Faction look: an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow.

### Heroes

#### `rot_necromancer` — Necromancer

```text
Half-body portrait of a hero of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Hero: Necromancer, Soul Gatherer — Raises fallen enemies into the army. Signature relic: Skull of Whispers. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_deathknight` — Rot Knight

```text
Half-body portrait of a hero of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Hero: Rot Knight, Black Blade — A dead knight who leads the cavalry of the dead. Signature relic: Frostbound Sword. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_lich` — Bone Lord

```text
Half-body portrait of a hero of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Hero: Bone Lord, The Undying — An ancient mage whose curses weaken the enemy. Signature relic: Phylactery. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_vampire` — Vampiress

```text
Half-body portrait of a hero of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Hero: Vampiress, Mistress of Blood — Drains enemies' life and heals her stacks. Signature relic: Chalice of the Crimson Night. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

### Troops

#### `rot_skeleton` — Skeleton (tier 1)

```text
Full-body figure of a tier 1 of 7 unit (melee fighter) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Skeleton — Cheap and fearless. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_ghoul` — Ghoul (tier 1)

```text
Full-body figure of a tier 1 of 7 unit (melee fighter) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Ghoul — Fast; heals its wounds by feeding on the fallen. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_skelarcher` — Skeleton Archer (tier 2)

```text
Full-body figure of a tier 2 of 7 unit (ranged shooter) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Skeleton Archer — Shoots bone arrows. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_spitter` — Plague Spitter (tier 2)

```text
Full-body figure of a tier 2 of 7 unit (ranged shooter) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Plague Spitter — Spits venom that weakens armor. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_wraith` — Wraith (tier 3)

```text
Full-body figure of a tier 3 of 7 unit (flying creature) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Wraith — Passes through enemies, hard to hit. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_banshee` — Banshee (tier 3)

```text
Full-body figure of a tier 3 of 7 unit (spellcaster) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Banshee — Her scream lowers enemy morale. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_gargoyle` — Gargoyle (tier 4)

```text
Full-body figure of a tier 4 of 7 unit (flying creature) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Gargoyle — Made of stone, barely fears magic. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_bat` — Vampire Bat (tier 4)

```text
Full-body figure of a tier 4 of 7 unit (flying creature) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Vampire Bat — Drinks blood and flies back. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_abomination` — Flesh Golem (tier 5)

```text
Full-body figure of a tier 5 of 7 unit (melee fighter) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Flesh Golem — Stitched from the fallen, with a huge health pool. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_deadrider` — Dead Rider (tier 5)

```text
Full-body figure of a tier 5 of 7 unit (melee fighter) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Dead Rider — Cavalry of the dead that spreads terror. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_bonecatapult` — Bone Catapult (tier 6)

```text
Full-body figure of a tier 6 of 7 unit (siege engine) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Bone Catapult — Hurls skulls that infect enemies. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_plaguecart` — Plague Cart (tier 6)

```text
Full-body figure of a tier 6 of 7 unit (siege engine) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Plague Cart — Leaves a poisonous cloud. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_bonedragon` — Bone Dragon (tier 7)

```text
Full-body figure of a tier 7 of 7 unit (flying creature) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Bone Dragon — The skeleton of an ancient dragon. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `rot_reaper` — Dark Reaper (tier 7)

```text
Full-body figure of a tier 7 of 7 unit (melee fighter) of an undead necromancer coven; bone, tattered black and violet cloth, sickly green magic glow. Unit: Dark Reaper — Each strike can kill several creatures at once. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

## Grove Circle

Faction look: elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents.

### Heroes

#### `grove_druid` — Archdruid

```text
Half-body portrait of a hero of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Hero: Archdruid, Voice of the Forest — Turns into a beast and heals the army. Signature relic: Staff of the First Oak. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_huntress` — Huntress

```text
Half-body portrait of a hero of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Hero: Huntress, Shadow of the Glade — The forest's best archer, leads the shooters. Signature relic: Crescent Moon Bow. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_warden` — Grove Warden

```text
Half-body portrait of a hero of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Hero: Grove Warden, Thorns and Bark — The forest's tank, reflects damage back. Signature relic: Treant Bark. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_moonpriestess` — Moon Priestess

```text
Half-body portrait of a hero of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Hero: Moon Priestess, Silver Light — Magic of the moon and stars, empowers fairies. Signature relic: Lunar Crown. Confident heroic pose, facing slightly left. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

### Troops

#### `grove_tracker` — Ranger (tier 1)

```text
Full-body figure of a tier 1 of 7 unit (melee fighter) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Ranger — A light fighter with blades, strikes first. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_sprite` — Forest Sprite (tier 1)

```text
Full-body figure of a tier 1 of 7 unit (flying creature) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Forest Sprite — Small, fast and fragile. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_archer` — Archer (tier 2)

```text
Full-body figure of a tier 2 of 7 unit (ranged shooter) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Archer — Two shots per turn. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_panther` — War Panther (tier 2)

```text
Full-body figure of a tier 2 of 7 unit (melee fighter) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: War Panther — Leaps at enemy shooters. Simple, common soldier look. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_dryad` — Dryad (tier 3)

```text
Full-body figure of a tier 3 of 7 unit (spellcaster) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Dryad — Entangles the enemy with roots. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_fairy` — Fairy (tier 3)

```text
Full-body figure of a tier 3 of 7 unit (spellcaster) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Fairy — Heals and puts to sleep. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_hippogryph` — Hippogryph Rider (tier 4)

```text
Full-body figure of a tier 4 of 7 unit (flying creature) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Hippogryph Rider — Flies over the field and strikes from above. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_bear` — Werebear (tier 4)

```text
Full-body figure of a tier 4 of 7 unit (melee fighter) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Werebear — A druid in bear form. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_unicorn` — Unicorn (tier 5)

```text
Full-body figure of a tier 5 of 7 unit (melee fighter) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Unicorn — Blinds the enemy with the glow of its horn. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_stag` — Star Stag (tier 5)

```text
Full-body figure of a tier 5 of 7 unit (spellcaster) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Star Stag — Its glowing antlers heal nearby stacks. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_treant` — Treant (tier 6)

```text
Full-body figure of a tier 6 of 7 unit (melee fighter) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Treant — A living tree that takes a hit. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_rootthrower` — Root Hurler (tier 6)

```text
Full-body figure of a tier 6 of 7 unit (siege engine) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Root Hurler — Hurls boulders wrapped in roots. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_giant` — Forest Giant (tier 7)

```text
Full-body figure of a tier 7 of 7 unit (melee fighter) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Forest Giant — Stone skin and a log for a club. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

#### `grove_dragon` — Emerald Dragon (tier 7)

```text
Full-body figure of a tier 7 of 7 unit (flying creature) of elven forest wardens and nature spirits; living bark, leaves, antlers, deep green with moonlit violet accents. Unit: Emerald Dragon — Its breath puts enemies to sleep. Huge and imposing. Square 1:1 game portrait for a dark-fantasy browser strategy game, painted digital art, rich detail, dramatic rim light, plain dark background with a soft glow in the faction color. No text, no logo, no frame, no border. Original design, not based on any existing game, film or book character.
```

