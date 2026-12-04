# Battle

✅ **In game.** Right now there are 1×1 bot battles and ✅ [PvP 1×1](/wiki/pvp), which follows the same rules.

## Starting a battle

- A battle starts with the "Fight a bot" button on the hero page. The hero needs a class for that.
- The opponent is a bot of the same level with a random but fair set of classes, specializations
  and talents (by the same rules as for players). Bot stats are counted separately from PvP.
- A hero can only have one battle at a time. If you close the tab, the battle is saved
  and opens the next time you log in.
- ✅ (since 0.16.1) **Every move is saved on the server the moment it happens.** Reload the page, open the game
  in another window, or switch to another device, and the battle continues exactly where it was.
  All your open tabs follow the battle live: a move made in one tab plays in the others, a battle started in
  one tab opens in the others, and a tab you come back to catches up at once.
- Battles started before the "Classes" update are closed with no reward.

## The field

- The field is 12 × 8 cells if the heroes have armies (10 × 7 without an army). You start on the left, the opponent on the right.
- The battle screen always fits in one window, with no scrolling.
- ✅ (since 0.14.4) There is **no bottom panel**: the field takes the whole height of the window.
  Everything else sits in one row under the turn queue: your hero's skills (keys 1–9; dimmed when it isn't
  your hero's turn), the round, and the buttons ⌛ End turn, ⚙ Auto battle, ▶ speed and 🏳 Surrender.
  Hints ("Enemy is moving…", what a chosen skill does) and errors pop up over the bottom edge of the field.
- ✅ **Heroes are big: each hero covers a 2 × 2 square of cells.** It starts at the edge of the field, in the
  two middle rows, and its army stands one column in front of it.
  - When you move the hero, the blue cells show where its **top-left** cell can go; the whole square has to fit
    (no obstacles, creatures or field edge in the way).
  - Reach and sight count from the hero's **nearest** cell: a skill with range 1 hits anything touching the square.
  - Enemies hit the hero from **any cell touching its square**; any of its 4 cells can be clicked as a target.
  - Battles that were already running before big heroes also get 2 × 2 heroes the next time they are opened:
    each hero takes the nearest free square around its old cell (at most 2 cells away, on its own half).
    If there is no room yet, it grows as soon as there is.
- There are obstacles on the field. You can't walk through one.
- ✅ The battle is fought on a painted grass field. Each obstacle is drawn as a rock pile, a fallen log,
  a wooden fence, a well or a magic spring; every battle picks its own, and all of them work the same way
  (they block movement and sight, like the rocks below).
- ✅ The **well** and the **magic spring** are big: each covers a **2 × 2** square. About every second obstacle bar
  becomes one of them: it takes the bar's two cells plus the two cells next to them towards the field edge, so that
  battle has a little more cover. They are still mirror-symmetric, so neither side gets an advantage.
  Rock piles, logs and fences stay one cell each.
- ✅ The rocks are placed **mirror-symmetrically**, so both sides get the same cover and lines of fire.
- Distance is counted in cells; **a diagonal = 1 cell**.

## Army in battle ✅ In game

- The hero goes into battle with their army from the [Army](/army) page: up to 7 stacks. The stacks stand in a column
  in front of the hero, the strongest in the center. The bot takes the starter army of a random faction at its level.
- A stack is a pile of identical creatures. The number on the figure is how many creatures are left. Damage takes
  the health of the top creature first, then the next ones; the dead leave the stack.
- Stacks move **on their own** on the same initiative queue as the heroes. A stack's turn lasts 1000 / initiative
  time units (initiative 10 → 100, like a hero with no bonuses). On a tie, the one with higher initiative moves first.
- ✅ **One action per turn:** a stack either **moves** up to its speed (blue cells) **or attacks** one target
  (red enemies). Either one ends the stack's turn. ✅ **Walk-up attack:** a red enemy can also be out of reach
  right now: the stack walks next to it (up to its speed) and strikes, and that is still one action.
- **Melee** only hits an adjacent cell. **Shooters and siege engines** shoot any visible target;
  next to an enemy they hit at half power. **Flyers** fly over obstacles and others.
- **Stack damage** = number of creatures × random damage of one creature × attack vs defense modifier:
  +5% per point of attack above the target's defense (at most ×3), less if the defense is higher.
- **Counterattack:** a stack hit in melee strikes back once (until its next turn).
  Shots get no counterattack. A hero's melee physical skill on a stack also triggers a counterattack.
- ✅ **The hero's army bonus** (for example, "+15% shaman damage") is already applied to the attack, defense, speed, damage
  or health of matching stacks from the start of the battle. Who it applies to depends on troop tags; see [Factions and armies](/wiki/factions).
- Stacks hit heroes with a **0.35** multiplier, physical armor first.
- Hero skills hit both the enemy hero and enemy stacks (only damage works on stacks).
- **Heroes decide the battle:** it ends when one of the heroes dies.

## Auto battle ✅ In game

- The **"⚙ Auto battle"** button (top row, next to ⌛ End turn) turns on the AI: it moves your hero and all your stacks
  (with the same tactics as the bot) until you press the button again. It works in PvP too.
- While auto battle is on, the button glows green and clicks on the field do nothing.

## Battle animations ✅ In game

Everything on the field is shown step by step, not just as a result:

- Heroes and stacks **walk cell by cell** along their path instead of jumping to the end point.
- A melee strike is a lunge at the target; a shot or a ranged skill is a flying projectile (a skill shows its icon).
  The skill name, "Attack" or "Shot" appears above whoever acts.
- A hit is a flash, the target shakes and a damage number appears: red for health, with 🛡️/🔷 for armor,
  "† N" for how many creatures of a stack died. Healing and armor restore are green numbers.
- A **dodge** makes the target jump aside, a **parry** is a blue flash, with a caption above the target.
- A counterattack and "Opportunist" are captioned above whoever responds and also show as a lunge.
- A destroyed stack and a fallen hero fade from the field smoothly.
- ✅ The drawn Order of Dawn creatures (Footman, Dwarf Rifleman, Elf Priest, Sorceress,
  Elf Guardsman) really move: they walk, swing or shoot, and flinch when hit.
  The Footman, Dwarf Rifleman and Elf Guardsman also fall when the stack dies. The opponent's creatures face left, toward you.
  The "2×" speed doesn't speed up these animations.
- ✅ The **Paladin** hero is drawn and animated too: walks, swings his hammer, flinches when hit
  and falls when defeated.
- Bot turns, your turns in auto battle and opponent turns in [PvP](/wiki/pvp) play one after another,
  in the order they happened. Buttons wait while an animation plays.
- The **"▶ 1×"** button next to "Auto battle" changes the speed: 1×, 2× or "No animations".
  Clicking the field during an animation skips it to the end.

## Battle chat ✅ In game

- In battle, the general chat is replaced by the **battle chat**: only participants of this battle see it. The "Battle chat" tab is next to the log.
- The online counter is not shown in battle.

## Turn order (initiative queue) ✅ In game

- Turns follow a timeline. A normal turn takes 100 time units; a fast hero's turn
  takes less: 100 / (1 + turn frequency bonus). The bonus is up to 15%, see [Hero](/wiki/hero).
- So a fast hero sometimes gets an **extra turn**, rather than moving twice every time.
- If two units should move at the same time, who goes first is decided randomly at the start of the battle.
- A round is every 100 time units. The next turns are shown in the round block above the field.
- If the bot moves first, its turn plays right away.

## One turn = one action ✅ In game (since 0.13.1)

Every turn of a hero or a stack is exactly **one action**, and that action ends the turn:

| Action | What it does |
| --- | --- |
| Move | the hero walks up to N cells (see [Hero](/wiki/hero)), a stack up to its speed |
| Attack / skill | the hero uses one skill (basic attack included), a stack attacks one target |
| Walk-up attack ✅ (since 0.14.2) | an attack or skill on an enemy out of reach: walk until it is in range and visible, then strike, all in one action |
| End turn | skip the action |
| Reaction | not an action: it happens on the enemy's turn, only from talents (1 between own turns) |

- The basic class attack is always in the skill list (key 1). Every skill, including the ones that used
  to be "bonus actions", now takes the turn's single action.
- **Walk-up attack:** enemies you can hit this turn are shown in red, including the ones you have to walk to.
  The hero or stack takes the shortest path to a cell from which the target is in range and visible.
  The walk can still trigger the enemy's reactions (for example, **Opportunist**).
- On the hero's turn with no skill chosen, clicking a red enemy makes a walk-up **basic attack**.
- A plain **move** (to a blue cell) is a whole action too: the turn ends after it.
- The bot and auto battle follow the same rules.
- **Several turns in a row** happen only through the initiative timeline: a fast hero or a high-initiative
  stack can come up again before the others (see the turn queue above the field).
- The reaction comes back at the start of your turn. Right now it comes from the
  **Opportunist** talent: if an enemy leaves a cell next to you, you hit it with a basic attack.
- 📝 Potions are planned.
- ✅ In [PvP](/wiki/pvp) each turn lasts **30 seconds**, then the turn passes to the opponent. Bot battles have no time limit.

## Line of sight

- You can use a skill on an enemy only if they are within the skill's range
  **and** you can see them.
- Rocks block sight: if the straight line between cell centers passes through a rock, the target is not visible.
- Touching a rock's corner doesn't block sight. Adjacent cells always see each other.

## Mana and cooldowns

- At the start of their turn, a hero restores **10 mana** (up to the maximum).
- Many skills have a mana cost and a cooldown: "cooldown 2" means the skill
  becomes available again after 2 of your turns.

## Armor ✅ In game

- Each hero has two kinds of armor: **physical** and **magic**.
- Physical damage takes physical armor first, magic damage takes magic armor first.
  Only when the matching armor runs out does damage go to health.
- Armor doesn't restore by itself. It comes back from skills (for example, "Battle Cry",
  "Magic Barrier") and some relics.
- Armor protects from crowd control: stun, knockdown, freeze and shock work
  **only if the matching armor is broken** (equals 0). The kind is stated in the skill description.

## Skill effects ✅ In game

| Effect | How it works |
| --- | --- |
| Damage | Skill power × 1.5 × skill stat × bonuses, ±10% spread. At least 1. |
| Multiple hits | Each hit is counted separately. |
| Execute | Double damage if the target has less than 35% health. |
| Healing | Skill power × stat × healing bonuses. Not above max health. |
| Armor restore | % of the maximum armor of the matching kind. |
| Damage over time (burning, bleeding) | At the start of the target's turn: power × 1.5 × the caster's stat. Also hits armor first. |
| Stun and similar | The target skips a turn. Only if its matching armor is broken. After that the target is immune to control for 2 of its turns. |

- "Bonuses" are specializations, the relic and the element: a skill of your mage specialization's element
  deals another +15%.
- **Dodge** and **parry** only save from physical attacks, and parry only
  in melee. ✅ The attacker's Mastery lowers both of the target's chances. ✅ A hero also dodges and parries
  attacks of enemy stacks (stack shots can only be dodged). The chances are described
  in [Stats](/wiki/stats).
- ✅ Stacks hit harder if their hero has a high value in the stack's main stat
  (Strength, Dexterity or Intellect), see [Stats](/wiki/stats).

Example: a Warrior with Strength 13 uses "Power Strike" (power 1.7) with the "Two-Handed" specialization (+15%)
and the Warrior relic (+10%): 1.7 × 1.5 × 13 × 1.25 ≈ **41** (37 to 46 because of the spread).

## End of battle

- The battle ends when one of the participants drops to 0 health, or when you surrender.
- The reward is hero experience, see [Hero](/wiki/hero). There are no more artifact and shard drops.
- ✅ A bot battle also gives **Mercenary Union** guild points: 3 for a win, 1 for a loss (see [Guilds](/wiki/guilds)).
- The battle result appears in the general chat: "Name defeated Name".

## Battle history and replays ✅ In game (since 0.16.0)

- The **Battles** page (top menu, or "Battle history" under Services on the hero page) lists all your own battles, newest first: bot battles and PvP, won, lost
  or still going. Each line shows the result, the opponent (portrait, name, level, class), the mode, the date,
  how many rounds it lasted and what you got for it (hero XP and guild points).
- Filters: **All**, **PvP** or **Vs bots**. 20 battles are shown at first; "Show older battles" loads more.
- **▶ Watch** opens the replay of a finished battle. It plays exactly what happened, with the same animations
  as in the battle, always from your side (you are on the left, as in your own battle).
- Replay controls: ⏮ from the start, ◀◀ step back, ▶ / ⏸ play and pause (Space), ▶▶ step forward (→),
  speed 1× / 2× / 4× / no animations, and a slider to jump to any moment. The log on the right grows as
  the replay goes. Clicking the field skips the current animation.
- ✅ (since 0.16.1) **One replay step is one turn of one actor** (a hero or a stack), the same order you saw in
  the turn queue. A turn that ran out of time in PvP is a step too.
- Replays are kept for every battle played from 0.16.0 on. Older battles stay in the list but have no replay.
- Only the two participants can watch the replay of a finished battle. While you are in a battle, the battle
  stays your main screen, so the history opens after it ends.

## Watching live battles ✅ In game (since 0.17.0)

- The **Live** page (top menu) lists every battle going on right now, PvP and against bots, newest first.
  Each line shows both heroes (portrait, name, level and a health bar), the mode, the current round, when it
  started and how many spectators are watching. Filters: **All**, **PvP** or **Vs bots**. The list updates by
  itself when a battle starts or ends.
- A bot battle where nobody has moved for **30 minutes** is not listed (the player has left it).
- **👁 Watch** opens the battle as a **spectator**, in real time: the same field, turn queue, health, armor,
  mana, effects, turn timer and log the fighters see, with the same animations. The left side is the hero who
  started the battle (in PvP, the author of the challenge).
- Spectators can't act: no skills, no moves, nothing to click on the field except skipping an animation.
  They see nothing the fighters don't both see (no possible moves or targets of the side that is moving),
  and the **battle chat stays private** to the two fighters. The General chat tab is there instead.
- When the battle ends, spectators see who won. Your own battle is shown as "Your battle" in the list and
  opens on the normal battle screen. While you are in a battle yourself, you can't watch others.
- Animation speed (1× / 2× / no animations) works as in your own battle.

## The bot

- If its health is below 50% or its armor below 40%, the bot heals or restores armor first.
- Otherwise it hits with the most profitable available skill. If it can't reach anyone, it moves closer,
  to a cell from which it can see the hero.
