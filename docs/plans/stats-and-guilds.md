# Development plan: stats and guilds

Source: the game owner's design document "Stats and guilds system", revision of 2026-11-24.
The player-facing description is in the wiki: `docs/wiki/025-stats.md`, `docs/wiki/055-guilds.md`; the stages are in `docs/wiki/06-plans.md`.

All coefficients are temporary. They are kept in one place: `STAT_RULES` (`src/game/stats.ts`)
and `GUILD_RULES` (`src/game/guilds.ts`).

## Stage 1. Seven stats ✅ (0.10)

- `StatKey`: `strength`, `dexterity`, `intellect`, `mastery`, `initiative`, `health`, `craft`.
  `stamina` was removed; classes give `health`.
- `src/game/stats.ts`: hit points, mana, parry, dodge, `effectiveDefense` (Mastery
  vs defense), `procBonusFor` (special effects), `unitDamageMultiplier`.
- `heroStats(level, build, bonus)` and `combatProfile(level, build, bonus)` take the guild bonus.
  `heroProfile(hero)` in `src/services/heroes.ts` is the single entry point for battle and the hero page.
- Skill slots from level (`LEVELS_PER_SLOT`), armor from level.
- Battle: `Unit.mastery` lowers the target's dodge and parry; the hero dodges/parries stack attacks;
  `Stack.damageMult` from the stack's main attribute (`UnitDef.attribute`, by role for now).
- Old battles without the new fields keep working (the fields are optional).

## Stage 2. Guild framework ✅ (0.10)

- Table `hero_guilds (hero_id, guild_id, level, points, picks)`, migration `007_guilds.sql`.
- A catalog of the six guilds in code, status `live` / `planned`.
- Points: bot battle → Mercenary Union, PvP → Arena (`GUILD_RULES.winPoints / lossPoints`).
- Stats for levels: Syndicate and Bounty Hunters → Initiative, Craftsmen → Craft,
  Mercenaries → choice of Strength/Dexterity/Intellect (`POST /api/guilds/:id/pick`, the choice is final).
- The `/guilds` page, a link in the header, a mark for unpicked levels on the hero page,
  guild points in the battle result window.

## Stage 3. Neutral armies (Mercenary Union)

- A catalog of neutral creatures and missions; an AI battle "hero + army vs an army without a hero".
- Engine: a side without a hero (win condition: destroy all stacks).
- Move Mercenary points from the bot battle to missions.

## Stage 4. Gold and equipment

- Hero currency (`heroes.gold`), gold rewards for battles.
- Artifact equipment (slots), stat bonuses through the same `bonus` in `heroStats`.
  Needed for the Syndicate penalty ("losing a random artifact").

## Stage 5. Player base

- A table for the base and defensive buildings; a defensive army.
- Battle at a base: the defender is the hero, army and buildings; the AI leads the defender if they are offline.

## Stage 6. Criminal Syndicate

- A raid on a chosen player's base; the reward is the victim's gold.
- Defeat: losing a random artifact; if only one is equipped, 24 hours in jail
  (`heroes.jailed_until`, blocks battles).
- "Criminal" status and a wanted level for Bounty Hunters. The Black Market.

## Stage 7. Bounty Hunters

- The wanted list with bounties, the sheriff's orders, attacking a criminal's base.

## Stage 8. Craftsmen's Guild

- Buying/selling (market), crafting and repair; points for each action; the effect of Craft on prices,
  quality and repair cost.

## Stage 9. Mages' Consortium

- Puzzle trials (a set field, stacks and skills, one right solution), new spells for levels.

## Stage 10. Arena 2×2 and 3×3

- Team battles, the one hero rule, Arena rating and rewards.

## Stage 11. Balancing

- Final `STAT_RULES` and `GUILD_RULES` formulas, a list of special effects with chances for Mastery.

## Open questions for the game owner

1. How many levels does a guild have and how much of a stat per level (now 10 levels, +1 per level)?
2. Can you be in the Syndicate and Bounty Hunters at the same time?
3. What does an Arena level give?
4. What counts as "neutral enemies": separate creature factions or troops of the existing factions?
5. The main attribute of stacks: keep it by role or set it for each kind of troop?
