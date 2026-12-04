# Changelog

Everything that changes in the game is recorded here. Newest entries first.
The 🧪 mark means an update is being prepared and isn't out yet.

## 0.17.0 — Watch live battles (2026-12-04) ✅

- New **Live** page in the top menu: all battles going on right now, PvP and against bots, with both heroes,
  their health, the round and how many people are watching. It updates by itself.
- **👁 Watch** any of them as a spectator, in real time, with the same animations and log the fighters see.
  Spectators can't act, see nothing hidden, and can't read the fighters' battle chat.
- Buttons that are links (like "▶ Watch" on the Battles page) now show their text in the button colour.

## 0.16.3 — Everything on one screen (2026-12-04) ✅

- **No more page scrolling on a computer screen.** The Hero, Army, Arena, Guilds, Battles and About pages now fill
  the window exactly: the general chat moved into a column on the right, and only a long block (a list, the wiki
  text, the Paths / Skills / Talents tabs on a short screen) scrolls inside itself. Phones keep the normal page.
- **Army page fits too**: the unit card and the sliders shrink a little on shorter screens.
- **Stat icons are plain icons** (no dark circle behind them), so the Health / Attack / Defense rows no longer shift.
  The same look is used for the hero's stats. See "Stat rows" on [/ui-kit](/ui-kit).

## 0.16.2 — One look for every button (2026-12-04) ✅

- **Army page is shorter.** The "Your army in battle order" row under the columns is gone: the tier columns
  already show every stack, and the stack count (up to 7) is under the leadership bar.
- **New army buttons.** "✕ Clear all" (red outline) and "⚖ Split evenly" on the left; "↺ Undo changes" and
  "✔ Save army" on the right, with a "Saved" / "Unsaved changes" note next to them. "Save army" now looks clearly
  inactive when there is nothing to save and turns bright red as soon as you change something.
- **All buttons, tabs and fields in the game now share one style** (main red, regular parchment, red-outline for
  actions that remove something, quiet text buttons), with the same hover, press and disabled looks everywhere.
  In battle, 🏳 Surrender uses the red-outline style.
- New **UI kit** page at [/ui-kit](/ui-kit): every button, tab, field, badge, tooltip, bar and card in every state,
  in the parchment and the dark battle look. It is for reviewing the design; names and art are still placeholders.

## 0.16.1 — Every move saved, play from anywhere (2026-12-04) ✅

- **Each turn is saved on the server as it happens.** Reload, open a new window or pick up your phone:
  the battle continues exactly where it was.
- **Your open tabs stay in sync**, in bot battles too (before, only PvP did): moves made in one tab play in the
  others, a new battle opens in every tab, and a tab you return to catches up.
- **Replays go turn by turn**: every hero or stack turn is its own step, so ◀◀ / ▶▶ move one turn at a time.
- Replays are stored more compactly (each turn is added on its own instead of rewriting the whole record).

## 0.16.0 — Battle history and replays (2026-12-04) ✅

- New **Battles** page (top menu, and "Battle history" under Services on the hero page): every battle you fought, bot and PvP, newest first, with the result,
  the opponent, the date, the number of rounds and the XP and guild points you got. Filter by PvP or bots.
- **Watch any battle again.** ▶ Watch replays a finished battle with the same animations, from your side.
  Play, pause, step forward or back, change the speed (up to 4×) or jump anywhere with the slider.
- Replays are saved for battles played from now on; older battles are listed without a replay.

## 0.14.7 — Shorter Services menu (2026-12-04) ✅

- **⚔ Fight a bot** moved into the **Services** panel, at the top. The separate "Battles" panel is gone.
- Removed duplicates from Services: **Recruit army** (the button is already under your army slots) and
  **Factions and armies** (the same content is in "About the game").

## 0.15.3 — Big heroes in running battles too (2026-12-04) ✅

- Battles that started before big heroes now switch to them as well: when you open such a battle, each hero
  grows to a 2 × 2 square on the nearest free spot around it (at most 2 cells away, on its own half).
  No need to finish or surrender the old battle any more.

## 0.15.2 — The well is big too (2026-12-04) ✅

- The **well** now covers a **2 × 2** square, like the magic spring.
- Big objects show up more often: about every second obstacle bar becomes a well or a spring (was one in three).
- Still a one-cell hero in battle? That battle started before 0.15.1; finish or surrender it, and the next
  battle has the big heroes.

## 0.15.1 — Big heroes (2026-12-04) ✅

- **Heroes now cover a 2 × 2 square** on the battlefield and are drawn twice as big. Your army starts one column
  in front of your hero.
- A big hero reaches from its nearest cell, so melee skills hit anything touching its square, and enemies can
  attack it from any side of the square. Click any of its 4 cells to target it.
- When you move your hero, the blue cells show where its top-left cell can go; the whole square must fit.
- The **magic spring** is now a big obstacle: about one obstacle bar in three turns into a 2 × 2 spring.
  The other objects stay one cell each.
- In 400 test battles between identical heroes with armies, the left and right side now win about equally
  often (197 to 203); battles last about as long as before.
- Battles that were already running finish with 1-cell heroes.

## 0.15.0 — A handier army screen (2026-12-04) ✅

- **The Army page is rebuilt for quick recruiting.** Every tier I–VII is now a column with the creature's
  portrait and how many you have. Use ▲ / ▼ for one creature at a time, drag the slider for big changes,
  or type the number.
- Tiers with two or three kinds have small pictures on top of the column to switch between them;
  each shows how many of that kind are in your army.
- **A big card on the right** shows the selected creature: its picture, stats with your hero bonus,
  tags, description, leadership cost and a "Take max" button.
- **Free leadership** is shown in plain numbers right above the columns, and turns red if you go over.
- New **"Clear all"** button. "Split evenly", "Undo changes" and "Save army" work as before.
- The long list of troop cards and the "Show: …" tag filter are gone; everything is in the columns and the card.

## 0.14.6 — Tidier hero page buttons (2026-12-04) ✅

- **"Change faction or hero" now appears only once**, as the button under your hero's name.
  The extra link under the army and the copy in the Services menu are gone.
- **"Recruit army"** under your army slots is now a proper button instead of an underlined link.
- Both buttons got a cleaner parchment look with a round icon badge and a light lift on hover.

## 0.14.5 — A real battlefield (2026-12-04) ✅

- Battles are now fought on a **painted grass field** instead of plain brown tiles. The grid is drawn
  lightly on top so you can still count cells.
- The grey stones are replaced by **drawn obstacles**: rock piles, a fallen log, a wooden fence,
  a magic spring and a well. Each battle gets its own mix. They still block movement and sight exactly
  like the rocks did, and still stand in the same mirror-symmetric places.

## 0.14.4 — Full-screen battlefield (2026-12-04) ✅

- **The battle field now fills the whole window.** The bottom panel is gone: it repeated what the field
  and the turn queue already show.
- Your hero's skills, the round and the buttons (⌛ End turn, ⚙ Auto battle, ▶ speed, 🏳 Surrender) are now in
  one slim row under the turn queue. Skills are dimmed while a stack or the enemy is acting.
- Hints and errors pop up over the bottom edge of the field instead of taking a row of their own.
- The screen also uses the full width of wide monitors.

## 0.14.3 — The Paladin gets his look (2026-12-04) ✅

- The Order of Dawn hero **Paladin** is now drawn instead of a placeholder: a full figure on the battlefield,
  and a painted face portrait on the hero page, profile, army and factions pages, and in the battle side
  panels and turn queue.
- In battle the Paladin is animated: he walks, swings his hammer, flinches when hit and falls when defeated.
- **Fixed:** after a few animations in a row, the drawn Order of Dawn creatures could turn back into the old
  placeholder figures for the rest of the battle. Now they always return to their picture.

## 0.14.2 — Walk-up attacks (2026-12-03) ✅

- **Walking up to an enemy and hitting it is now one action.** Click a red enemy that is out of reach:
  your hero or stack walks to the nearest spot from which it can hit, and strikes in the same turn.
  A plain move to a blue cell still ends the turn.
- On your hero's turn you can click a red enemy without choosing a skill: that's a walk-up basic attack.
  With a skill selected, the red enemies are the ones that skill can reach this turn.
- The bot and auto battle use walk-up attacks too.
- Why: with strictly one action, whoever stepped into range first always took the first hit, and lost
  about 3 battles out of 4. Now the side that moves first has a small edge instead (about 6 wins in 10
  between identical heroes), and battles are a bit shorter again.

## 0.14.1 — Fair battlefield (2026-12-03) ✅

- **Fixed: the right side of the field had an advantage.** The rocks were placed unevenly, so the side
  that starts on the right (the bot, or the opponent who joined a PvP challenge) had better cover and
  lines of fire. In test battles between two identical heroes the right side won about 2 out of 3.
- The rocks now stand mirror-symmetrically: two pairs in the middle of the field, above and below the
  heroes' starting row. Identical heroes now win about half of the time on either side.

## 0.14 — The game is now in English (2026-12-03) ✅

- The whole game is now in **English**: all pages, buttons, hints, the battle log, error messages,
  chat system messages, the wiki and this changelog. This opens the game to an international community.
- Names of factions, heroes, troops, classes, skills, talents, relics and guilds got English working names,
  for example the **Order of Dawn**, **Ash Clans**, **Coven of Rot** and **Grove Circle**,
  the **Mercenary Union** guild, and stats **Strength, Dexterity, Intellect, Mastery, Initiative, Health and Craft**.
  As before, all names are working names until the final ones are approved.
- Mechanics and numbers didn't change. Your hero, army, guild levels and stats stay the same.
- Dates in the changelog are now written as year-month-day.

## 0.13.1 — One action per turn, cleaner battle screen (2026-12-03) ✅

- **One turn = one action.** On its turn a hero or a stack does exactly one thing: moves, attacks
  or uses a skill, and the turn ends right away. There is no separate bonus action any more, and a stack
  can no longer walk up and strike in the same turn. The "End turn" button skips the action.
- Several turns in a row are still possible, but only from initiative: a faster hero or stack can come
  up again before the others. The bot, auto battle and PvP all follow the same rule.
- Battles last a bit longer because of this (about 10 rounds instead of 7 on average against the bot).
- Battle screen fixes for the new painted creatures:
  - the field no longer stretches and spills over the side panels when painted figures are on it;
  - the Footman no longer flashes a white box when hit, and keeps the same size in every animation
    instead of shrinking or getting squashed;
  - a fallen stack stays down after its death animation instead of standing up again for a moment;
  - animations are preloaded for "Fight again" too, so the first moves no longer stall.

## 0.13 — The Alliance got real fighters (2026-12-03) ✅

- The first three tiers of the **Order of Dawn** were remade for the new art: drawn creatures instead of placeholders.
  - Tier I: **Footman**, an armored soldier with sword and shield (replaces the Militiaman and Halberdier).
  - Tier II: **Dwarf Rifleman** with a rifle (replaces the Crossbowman and Archer).
  - Tier III: three kinds to choose from: **Elf Priest** (heals), **Sorceress** (fireballs) and the new
    **Elf Guardsman** with glaive and shield (infantry, a bit tougher and slower).
- In battle these creatures are **animated**: they walk, strike or shoot, flinch when hit,
  and the Footman, Dwarf Rifleman and Elf Guardsman fall when the stack dies. The opponent's creatures face you.
- Your army won't disappear: Militiamen and Halberdiers became Footmen, Crossbowmen and Archers became Dwarf Riflemen,
  Sisters of Mercy became Elf Priests, Battle Mages became Sorceresses, in the same numbers.
- The Marshal now "leads the shooters", and the faction description is "An alliance of humans, dwarves and elves".
- The names of the new creatures are working names.

## 0.12.2 — A folder for the artist (2026-11-27) ✅

- The repository got a `design/` folder for the game's art: sketches, hero and creature sources,
  interface, backgrounds, icons, effects, animations, 3D models and fonts. The rules for what goes where and how
  to name files are in `design/README.md`.
- Nothing changes in the game itself yet: new pictures will appear when the artist draws them.

## 0.12.1 — A new look for all creatures (2026-11-24)

- All 56 creatures of the four factions were redrawn, and each now has its own silhouette: beasts walk on four legs
  and differ by head, tail and build (wolf, boar, panther, bear, horse, stag, mammoth),
  the griffin and hippogryph have eagle heads, the unicorn has a horn, the star stag's antlers glow.
- Skeletons became real skeletons, the ghoul and witch doctor are hunched, the flesh golem and ogres are fat,
  the gargoyle and vampire bat have membrane wings, fairies and the forest sprite glow, the banshee shows a scream wave.
- Six different siege engines: a trebuchet with a counterweight, a ballista, a catapult, a covered battering ram,
  a bone catapult made of bones and a plague cart with a poisonous cloud.
- Riders sit on their mounts: a knight with a lance on a caparisoned horse, a cuirassier on an armored horse, a wolf rider,
  a boar rider, a dead rider on a bony horse, a hippogryph rider.
- These are still drawn placeholders: when pictures appear in `public/img/figures/<id>.png`, the game will show them instead of the figures.

## 0.12 — Clearer army recruitment (2026-11-24)

- Each creature got **tags**: Infantry, Shooter, Caster, Flyer, Siege, Rider, Beast,
  Shaman, Undead, Treant. Now you can see who is a shaman and who isn't: the shamans are the Witch Doctor, Totemist and Ogre Mage.
- **Hero bonuses work in battle.** "+15% shaman damage", "+2 infantry attack", "+1 beast speed",
  "-1 enemy defense" and other bonuses to attack, defense, speed, damage and health work on stacks
  with the matching tag. Four special bonuses (magic resistance, damage at low health,
  undead raising, life drain) are only shown for now.
- On the Army page, the hero's bonus and the list of matching troops are shown under the hero (click a name to jump
  to the card). Matching troops are highlighted in gold with a "★" ribbon, and their stats already show the value
  with the bonus. Hero selection also says whom the bonus applies to.
- The "Show: Infantry / Shooter / Shaman…" buttons highlight troops with one tag.
- Troop stats are labeled (Health, Attack, Defense, Damage, Initiative, Speed), and each has
  a tooltip on hover (tap on a phone). You can see which hero stat a stack's damage grows from.
- Army slots show stack names. The outdated phrase "The army doesn't fight in battle yet" was removed.
- New looks: the Axe Thrower holds an axe in each hand, the Slinger swings a sling,
  the Totemist carries a carved totem.
- More: [Factions and armies → Troop tags and hero bonuses](/wiki/factions).

## 0.11 — Battle animations (2026-11-24)

- Battles are now shown step by step: heroes and stacks walk cell by cell, lunge to strike or fire projectiles,
  the target flinches when hit, and damage and the number of dead creatures float above it.
- Dodges and parries are visible on the field (a jump aside and a flash with a caption), and counterattacks are captioned.
- Destroyed stacks and a fallen hero fade out smoothly.
- Bot turns, auto battle and opponent turns in PvP play in order instead of appearing as a result.
- The "▶ 1×" speed button: 1×, 2× or no animations. Clicking the field skips the current animation.
- More: [Battle → Battle animations](/wiki/battle).

## 0.10.1 — Stat tooltips (2026-11-24)

- On the hero page, hover a stat (tap it on a phone): the tooltip shows
  what it gives your hero and how much, with the formula filled in with your numbers. For example, for Strength:
  skill damage, parry chance and the damage bonus for Strength stacks.
- The tooltip shows where the value comes from: base, level, path ranks, guilds.

## 0.10 — Seven stats and guilds (2026-11-24)

- **Seven stats** instead of six: Strength, Dexterity, Intellect, Mastery, Initiative, **Health**
  and the new **Craft**. Toughness was replaced by Health: it only gives hit points. Mana is still
  a battle resource, and its pool depends on Intellect. There is no "Magic Power" stat.
- **Mastery** now breaks through defense: each point lowers the target's chance to parry and dodge by 1%
  and raises the chance of special effects. Skill slots no longer depend on Mastery:
  **4 + 1 per 5 hero levels** (at most 8).
- Parry and dodge can reach **25%** (was 20%).
- The hero now dodges attacks of enemy stacks and parries their melee strikes.
- **Stacks** hit harder with the hero's stats: each stack has a main attribute
  (melee and siege use Strength, shooters and flyers Dexterity, casters Intellect),
  +1% damage per point of that hero stat above 10.
- Armor now grows with hero level, not from Toughness.
- **Guilds**: a new Guilds page in the top menu. Six guilds: Criminal Syndicate,
  Craftsmen's Guild, Arena, Mages' Consortium, Mercenary Union and Bounty Hunters.
  Each has its own level from 0 to 10.
- Two guilds already work: a bot battle gives **Mercenary Union** points, a PvP battle gives **Arena** points
  (3 for a win, 1 for a loss). For each Mercenary Union level, choose +1 Strength,
  Dexterity or Intellect. The other guilds are only described for now.
- The battle result window shows how many guild points you got.
- New wiki sections: [Stats](/wiki/stats) and [Guilds](/wiki/guilds), and the
  [Roadmap](/wiki/plans) has a stage-by-stage guild development plan.
- All numbers of the new mechanics are temporary and will change with balancing.

## 0.9 — Army in battle and a new battle screen (2026-11-23)

- The army fights: up to 7 stacks per hero on a 12 × 8 field. Each stack has its own initiative turn,
  movement, an attack or a shot, a melee counterattack, and flyers fly over obstacles.
- A shared turn queue at the top of the screen with portraits of heroes and stacks.
- A new battle screen based on mockups: always one window with no scrolling. Heroes and the queue at the top, the field in the center,
  the log and battle chat on the right, and at the bottom whoever is moving (hero or stack), skills or army and "End turn".
- The "Auto battle" button: the AI moves your hero and stacks until you turn it off.
- There is no online counter in battle, and instead of the general chat there is a battle chat for the battle's participants only.
- The bot goes into battle with the starter army of a random faction.

## 0.8.1 — Changing faction (2026-11-23)

- You can now change your faction at any time outside battle, for free. The army is replaced with
  the new faction's starter army. You can change the hero within the faction as before, and the army stays.
- The "⇄ Change faction or hero" button is right in the "Your character" block, in "Services" and next to the army bar.

## 0.8 — Factions and armies (2026-11-23)

- Four factions: the **Order of Dawn**, **Ash Clans**, **Coven of Rot** and **Grove Circle**.
  The faction is chosen once on login, and within it one of four heroes with their own relic.
  The hero can be changed later.
- **Choosing a hero replaces choosing classes.** Each hero has their own combat paths (Warrior, Mage, Monk
  with a specialization), and ranks grow with level on their own. On the hero page the "Classes" tab became
  "Paths" and only shows them. Skills and talents are chosen as before.
- All heroes who already had a class choose a faction and hero again after the update.
- Each faction has 7 troop tiers with two kinds per tier. A new **Army** page:
  choose which troops to take and how many, up to 7 stacks, within leadership (grows with level).
- After choosing a faction, the hero gets a starter army right away.
- All heroes and troops got their own figures. For now these are simple drawn placeholders;
  real art will come later.
- The hero page shows the faction, the hero's figure and an army bar with stack sizes.
- A new look: light parchment and a dark blue header with tabs; the battle stays dark.
- The hero's main page was rebuilt: "Your character" (portrait, faction, hero, level,
  stats, a legendary relic with three tiers, the army bar), and on the right "Battles",
  "Services" and "News".
- The "Heroes by faction" and "Faction armies" blocks with portraits are in the "About the game" section,
  on the [Factions and armies](/wiki/factions) page.
- The general chat no longer floats over the page: on the main page it sits in the right column below the news,
  on other pages and in battle as a separate block at the bottom.
- The army doesn't fight in battle yet; that's the next step. Details in [Factions and armies](/wiki/factions).

## 0.7 — A new look (2026-11-19)

- The game got a dark fantasy look: panels in gold frames, red active tabs,
  a serif font, colored bars for health (red), physical armor (gold),
  magic armor (blue) and mana.
- Every page now has a shared header: "Hero", "Arena (PvP)", "About", the online counter and logout.
- The hero page: on the left a portrait with name, class, level and experience, in the center stats
  and health and armor bars, on the right battle buttons and the win record. Below are the tabs
  "Classes", "Skills", "Talents", "Relic".
- Arena: a list of modes on the left (duel 1×1; pair 2×2 and trio 3×3 coming soon), challenges on the right.
- Battle: hero portraits with bars at the top, a round plate with the turn queue, a stone field
  with blue turn highlights and a red attack zone, rings under the heroes, a skill panel
  and the "End turn" button at the bottom.
- Login, wiki, hero profile and the general chat are styled the same way.
- Mechanics and numbers didn't change. Portraits and icons are temporary (symbols) for now; drawn ones will come later.

## 0.6 — PvP 1×1 challenges (2026-11-19)

- A new "PvP challenges" page (link in the hero page header). It shows all open challenges.
- You can create a 1×1 battle challenge. Any hero of the same level can join.
  The "Only my level" filter is on by default.
- A challenge lasts 10 minutes. While nobody has joined, you can cancel it.
- When an opponent joins, the battle starts right away for both.
- In PvP each turn lasts 30 seconds, and the timer is shown at the top of the screen. When time runs out, the turn passes to the opponent.
- PvP gives 1.5 times more experience than a bot battle. Wins and losses go into the PvP record.
- Each player fights with their own set of classes, talents and skills.
- While your challenge is open, bot battles are unavailable.
- The general chat announces new challenges and PvP battle results.

## 0.5 — Classes (2026-11-19)

- Artifacts were replaced by classes. The hero builds their class: on first login they choose
  a Warrior, Mage or Monk, get a class rank point every 3rd level, can take a second class from level 6
  and a third from level 12.
- Each class has three to five specializations with bonuses and their own skills.
- The two main classes make a hybrid: Warrior + Monk = Paladin, Warrior + Mage = Battle Mage, with their own skills.
- Six stats instead of four: Strength, Dexterity, Intellect, Mastery, Initiative, Toughness.
  Mastery gives skill slots, Dexterity gives dodge, Strength gives parry.
- Two kinds of armor, physical and magic. Damage takes armor of its own kind first.
  Stun and similar effects work only if the matching armor is broken, followed by 2 turns of immunity.
- Turn order now follows the initiative queue: a fast hero sometimes gets an extra turn.
  The next turns are shown above the field.
- Talents (from level 4): Opportunist (reaction), Last Stand, Blood Magic, Thick Skin.
- The hero's relic, tier 1: its property depends on the overall class.
- The bot gets a random set of classes and talents for its level.
- Artifact drops and shards were removed. Battles started before the update were closed with no reward.
- Details are in [Classes](/wiki/classes), [Hero](/wiki/hero) and [Battle](/wiki/battle).

## 0.4 — Wiki and changelog (2026-11-19)

- The "About the game" page (`/wiki`) appeared: a description of all mechanics with
  "in game", "coming soon" and "planned" marks. You can read it without signing up.
- The "Changelog" tab appeared: this log.
- Links to the wiki are on the login page and the hero page.
- The [Roadmap](/wiki/plans) describes the future of the game: classes and specializations, talents,
  the relic, armor, new stats, PvE dungeons, modes up to 4×4. Decided things are marked
  "planned", balance proposals "under discussion".

## 0.3 — Bot battles and artifacts (2026-11-19)

- A 1×1 battle against a bot on a 10×7 field with rocks.
- Turn order by speed; per turn: movement, an action and a bonus action.
- Line of sight: rocks block the target.
- Mana (+10 per turn), skill cooldowns, effects: damage, healing, shield, damage over time, stun.
- Artifacts as the hero's class: 3 starter ones, 2 to find, each with 4 skills.
- Hero and artifact levels, experience per battle.
- Artifact drops (30% per win) and shards (1–2 per win, 10 to craft one).
- The battle result is posted in the general chat.
- Bot battles are counted separately from the PvP record.

## 0.2 — Online and chat (2026-11-19)

- An online player counter, including on the login page.
- A general chat in the bottom left corner: the last 20 messages, up to 200 characters, once every 2 seconds.
- Hero profiles: click a name in the chat.
- A system message about a new player.

## 0.1 — First build (2026-11-19)

- Sign up and log in.
- Each player has a hero: name, level, health, attack, defense, speed.
- The hero page.
