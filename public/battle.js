// Battle screen: heroes and their army stacks on one grid, a shared initiative queue,
// hero skills or stack moves/attacks depending on who acts, auto battle. Fits one screen.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dist = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));
/** Heroes cover a square of `size` cells (2 in new battles, 1 in older ones) from their top-left (x, y). */
const heroSizeOf = (u) => u.size ?? 1;
/** Distance from the nearest cell of a hero's square to a cell (the same rule the server uses for reach). */
const distFromHero = (u, x, y) => {
  const n = heroSizeOf(u);
  return Math.max(Math.max(0, u.x - x, x - (u.x + n - 1)), Math.max(0, u.y - y, y - (u.y + n - 1)));
};
const AUTO_KEY = "hb.autoBattle";
/** The replay page (replay.html, <body data-replay>) reuses this screen to watch a finished battle. */
const replayMode = "replay" in document.body.dataset;
/** The spectator page (watch.html, <body data-spectate>) shows someone else's live battle, read-only. */
const spectateMode = "spectate" in document.body.dataset;
const spectateId = spectateMode ? new URLSearchParams(location.search).get("id") ?? "" : "";
/** Binds a handler if the page has the element (the replay page has no live battle controls). */
const on = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };

let battle = null;
let selectedSkill = null;
let busy = false;
let clockOffset = 0; // server clock minus local clock, for the PvP turn timer
let factions = [];
let auto = false;
let autoTimer = null;
let playing = false; // events are being played on the field; input waits
let lastSeq = 0; // PvP: last event already shown

const SPEED_KEY = "hb.battleSpeed";
const SPEEDS = replayMode ? [1, 2, 4, 0] : [1, 2, 0]; // 0 = no animations
let speed = 1;

const isPvp = () => battle?.mode === "pvp";
const isHeroId = (id) => id === "player" || id === "bot";
const stacks = () => (battle.state.stacks ?? []).filter((st) => st.count > 0);
const stackById = (id) => (battle.state.stacks ?? []).find((st) => st.id === id);
const activeStack = () => (isHeroId(battle.active) ? null : stackById(battle.active));
const myTurn = () => !replayMode && !spectateMode && !playing && battle.state.status === "active" && battle.state.turn === "player";

// ---------- figures ----------
const unitDefs = new Map();
function figureOfStack(st) {
  const entry = unitDefs.get(st.unitId);
  return entry ? hbFigure(entry.unit, entry.faction) : `<span class="glyph">⚔</span>`;
}
function figureOfHero(side) {
  const fig = battle.state.units[side].figure;
  const f = fig && factions.find((x) => x.id === fig.faction);
  const h = f?.heroes.find((x) => x.id === fig.hero);
  if (h) return hbFigure(h, f);
  return `<span class="glyph">${side === "player" ? battle.skills[0].icon : battle.botSkills[0]?.icon ?? "⚔"}</span>`;
}
/** A hero's face for frames (side panels, queue); the battlefield keeps the full figure. */
function portraitOfHero(side) {
  const fig = battle.state.units[side].figure;
  const f = fig && factions.find((x) => x.id === fig.faction);
  const h = f?.heroes.find((x) => x.id === fig.hero);
  return h ? hbPortrait(h, f) : figureOfHero(side);
}
const figureOfActor = (id) => (isHeroId(id) ? portraitOfHero(id) : stackById(id) ? figureOfStack(stackById(id)) : "");

// ---------- battlefield objects ----------
/** Painted obstacles (public/img/objects). The server says what stands where (`features`); a 2 × 2 object is drawn once, from its top-left cell. */
const OBSTACLE_ART = ["rocks_tall", "rocks_wide", "log", "fence", "spring", "well"];
function obstacleArt(x, y) {
  const features = battle.state.features;
  if (features?.length) {
    const f = features.find((o) => x >= o.x && y >= o.y && x < o.x + o.w && y < o.y + o.h);
    if (!f || f.x !== x || f.y !== y) return "";
    return `<img class="obstacle${f.w > 1 ? " big" : ""}" src="/img/objects/${f.kind}.png" alt="">`;
  }
  // Battles started before objects were chosen by the server.
  const i = battle.state.obstacles.findIndex(([ox, oy]) => ox === x && oy === y);
  const name = OBSTACLE_ART[(Math.abs(Number(battle.id) || 0) * 2 + i) % OBSTACLE_ART.length];
  return `<img class="obstacle" src="/img/objects/${name}.png" alt="">`;
}

/** Takes a fresh battle from the server. */
function setBattle(b) {
  const turnChanged = !battle || battle.active !== b.active || battle.state.time !== b.state.time;
  battle = b;
  if (b.serverNow) clockOffset = new Date(b.serverNow).getTime() - Date.now();
  if (turnChanged) selectedSkill = null;
}

function secondsLeft() {
  if (!battle?.turnDeadline) return null;
  return Math.max(0, Math.ceil((new Date(battle.turnDeadline).getTime() - (Date.now() + clockOffset)) / 1000));
}

function renderRound() {
  const s = battle.state;
  const left = s.status === "active" ? secondsLeft() : null;
  const whose = s.status !== "active" ? ""
    : spectateMode ? `${esc(s.units[s.turn].name)}'s turn`
      : s.turn === "player" ? "your turn" : isPvp() ? "opponent's turn" : "enemy's turn";
  $("round").innerHTML = `<div class="round-title">Round ${s.round}</div><div class="round-sub">${whose}` +
    (left === null ? "" : `<span class="turn-timer ${left <= 10 ? "low" : ""}">⏱ ${left} s</span>`) + `</div>`;
}

function renderQueue() {
  $("queue").innerHTML = battle.queue.map((a, i) => {
    const st = !isHeroId(a.id) && stackById(a.id);
    const label = isHeroId(a.id) ? battle.state.units[a.id].name : st ? `${st.name} (${st.count})` : "";
    return `<div class="q ${a.side} ${i === 0 ? "now" : ""} ${isHeroId(a.id) ? "hero" : ""}" title="${esc(label)}">
      ${figureOfActor(a.id)}${st ? `<span class="q-count">${st.count}</span>` : ""}</div>`;
  }).join("");
}

async function api(path, body) {
  const res = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  if (res.status === 401) location.assign("/login");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Error");
  return data;
}

function bar(cur, max, cls, label) {
  const pct = max ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0;
  return `<div class="bar ${cls}"><div style="width:${pct}%"></div><span>${label ?? `${cur} / ${max}`}</span></div>`;
}

function sidePanel(side) {
  const u = battle.state.units[side];
  const effects = [
    u.stunned ? "💫 stunned" : null,
    ...u.dots.map((d) => `🔥 ${esc(d.name)} ${d.turns}`),
  ].filter(Boolean).join(" · ");
  const army = stacks().filter((st) => st.side === side);
  const creatures = army.reduce((sum, st) => sum + st.count, 0);
  return `<div class="side-portrait ${side}">${portraitOfHero(side)}<span class="lvl">${u.level}</span></div>
    <div class="side-info"><div class="side-name"><b>${esc(u.name)}</b> <span class="muted">${esc(u.className)}</span></div>
      ${bar(u.hp, u.maxHp, "hp", `${u.hp} / ${u.maxHp}`)}
      <div class="armor-row">${bar(u.armor.physical.current, u.armor.physical.max, "parmor")}${bar(u.armor.magic.current, u.armor.magic.max, "marmor")}</div>
      <div class="side-extra">${bar(u.mana, u.maxMana, "mana")}<span class="muted">${army.length ? `⚑ ${army.length} stacks · ${creatures}` : ""}${effects ? ` · ${effects}` : ""}</span></div>
    </div>`;
}

function renderGrid() {
  const s = battle.state;
  const me = s.units.player;
  const st = activeStack();
  const mine = myTurn();
  const reachable = new Set(battle.reachable.map(([x, y]) => `${x},${y}`));
  const targets = new Set((battle.targets ?? []).map(([x, y]) => `${x},${y}`));
  const obstacles = new Set(s.obstacles.map(([x, y]) => `${x},${y}`));
  const visible = new Set(battle.visible.map(([x, y]) => `${x},${y}`));
  const skill = selectedSkill && battle.skills.find((k) => k.id === selectedSkill);
  // Hero turn: enemies the selected skill (or the basic attack) can hit, walking up first if needed.
  const heroSkill = skill?.target === "enemy" ? skill : !skill ? battle.skills[0] : null;
  const heroTargets = new Set((heroSkill && battle.skillTargets?.[heroSkill.id] || []).map(([x, y]) => `${x},${y}`));
  const bodies = new Map();
  // A hero covers its whole square; it is drawn once, from the top-left ("anchor") cell.
  for (const side of ["player", "bot"]) {
    const u = s.units[side];
    const n = heroSizeOf(u);
    for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) {
      bodies.set(`${u.x + dx},${u.y + dy}`, { side, hero: true, id: side, anchor: !dx && !dy, big: n > 1 });
    }
  }
  for (const x of stacks()) bodies.set(`${x.x},${x.y}`, { side: x.side, hero: false, id: x.id, st: x });
  const grid = $("grid");
  grid.style.gridTemplateColumns = `repeat(${s.width}, minmax(0, 1fr))`;
  grid.style.gridTemplateRows = `repeat(${s.height}, minmax(0, 1fr))`;
  $("grid-wrap").style.width = `min(100cqw, calc(100cqh * ${s.width / s.height}))`;
  const cells = [];
  for (let y = 0; y < s.height; y++) {
    for (let x = 0; x < s.width; x++) {
      const key = `${x},${y}`;
      const cls = ["cell"];
      const body = bodies.get(key);
      const content = obstacles.has(key)
        ? obstacleArt(x, y)
        : body?.hero ? (body.anchor ? figureOfHero(body.side) : "")
        : body ? `${figureOfStack(body.st)}<span class="count">${body.st.count}</span>` : "";
      if (obstacles.has(key)) cls.push("rock-cell");
      if (body) cls.push("unit", body.side, body.hero ? "hero" : "stack");
      if (body?.hero) cls.push(body.anchor ? "anchor" : "hero-part", ...(body.big ? ["big"] : []));
      if (body && body.id === battle.active) cls.push("acting");
      if (mine && !st && heroTargets.has(key)) cls.push("target");
      else if (mine && !st && skill?.target === "enemy" && distFromHero(me, x, y) <= skill.range && visible.has(key) && !obstacles.has(key)) cls.push("in-range");
      else if (mine && st && targets.has(key)) cls.push("target");
      else if (mine && !skill && reachable.has(key)) cls.push("reach");
      cells.push(`<div class="${cls.join(" ")}" data-x="${x}" data-y="${y}">${content}</div>`);
    }
  }
  grid.innerHTML = cells.join("");
}

/** Hero skills (top centre), floating hint over the field and the control buttons. */
function renderBottom() {
  if (replayMode) return renderReplayControls();
  if (spectateMode) {
    $("hint").textContent = playing ? "Click the field to skip the animation."
      : battle.state.status === "active" ? `Watching live: ${battle.state.units[battle.state.turn].name}'s side is moving…` : "The battle is over.";
    return;
  }
  const s = battle.state;
  const st = activeStack();
  const mine = myTurn();
  const heroTurn = mine && !st;
  $("skillbar").classList.toggle("idle", !heroTurn);
  $("skillbar").innerHTML = battle.skills.map((k, i) => {
    const title = `${k.name}${k.basic ? " (basic attack)" : ""}: ${k.description}\nTakes the turn's action, ${k.target === "self" ? "self" : `range ${k.range}`}, mana ${k.mana}${k.cooldown ? `, cooldown ${k.cooldown}` : ""}${k.blocker ? `\n${k.blocker}` : ""}`;
    return `<button type="button" class="skill ${selectedSkill === k.id ? "selected" : ""} ${k.blocker ? "off" : ""} ${k.cost}" data-skill="${k.id}" title="${esc(title)}">
      <span class="icon">${k.icon}</span><span class="key">${i + 1}</span>
      ${k.cooldownLeft ? `<span class="cd">${k.cooldownLeft}</span>` : ""}${k.mana ? `<span class="cost">${k.mana}</span>` : ""}</button>`;
  }).join("");
  const skill = heroTurn && selectedSkill && battle.skills.find((k) => k.id === selectedSkill);
  $("hint").textContent = playing ? "Battle in progress… Click the field to skip the animation."
    : !mine ? (s.status === "active" ? (isPvp() ? "Opponent's turn…" : "Enemy is moving…") : "")
      : skill ? `"${skill.name}": click a highlighted enemy (hero or stack); the hero walks up first if needed. Esc to cancel.`
        : "";
  $("end-turn").disabled = !mine || busy || auto;
  $("surrender").disabled = s.status !== "active";
  $("auto").classList.toggle("on", auto);
  $("auto").setAttribute("aria-pressed", String(auto));
  $("auto").textContent = auto ? "⏸ Auto: on" : "⚙ Auto battle";
}

function render() {
  $("panel-player").innerHTML = sidePanel("player");
  $("panel-bot").innerHTML = sidePanel("bot");
  renderRound();
  renderQueue();
  renderGrid();
  renderBottom();
  const log = $("log");
  log.innerHTML = battle.state.log.map((l) => `<div>${esc(l)}</div>`).join("");
  log.scrollTop = log.scrollHeight;
  if (replayMode) return;
  if (spectateMode) {
    if (battle.state.status !== "active") showResult();
    return;
  }
  if (battle.state.status !== "active") {
    setAuto(false);
    showResult();
  }
  scheduleAuto();
}

// ---------- battle animations ----------
// The server answers an action with everything that happened (own action, auto battle, the
// opponent's and bot's turns) as a list of events. They are played one by one on a copy of the
// position drawn before, then the real new position is drawn.
let skipping = false;

const sleep = (ms) => new Promise((r) => setTimeout(r, skipping || !speed ? 0 : ms / speed));
const cellEl = (x, y) => $("grid").querySelector(`[data-x="${x}"][data-y="${y}"]`);

/** Cell box inside the field, in px (the fx layer has the same origin as the cells). */
function cellBox(x, y) {
  const c = cellEl(x, y);
  return c ? { left: c.offsetLeft, top: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight } : null;
}

function fxEl(cls, html, x, y) {
  const b = cellBox(x, y);
  if (!b) return null;
  // On a big hero's anchor cell, effects cover the hero's whole square.
  if (cellEl(x, y)?.classList.contains("big") && cellEl(x, y).classList.contains("anchor")) { b.w *= 2; b.h *= 2; }
  const el = document.createElement("div");
  el.className = `fx-el ${cls}`;
  el.innerHTML = html;
  Object.assign(el.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.w}px`, height: `${b.h}px` });
  $("fx").appendChild(el);
  return el;
}

/** Floating text over a cell: damage, heal, "Dodge"… Several at once stack upwards. */
function floatAt(x, y, text, cls) {
  if (skipping || !speed) return;
  const busyHere = [...$("fx").querySelectorAll(".float")].filter((f) => f.dataset.at === `${x},${y}`).length;
  const el = fxEl(`float ${cls}`, "", x, y);
  if (!el) return;
  el.textContent = text;
  el.dataset.at = `${x},${y}`;
  el.style.setProperty("--lift", `${busyHere * -22}px`);
  el.style.animationDuration = `${1300 / speed}ms`;
  setTimeout(() => el.remove(), 1300 / speed);
}

/** Plays a CSS animation class on a cell and waits for it. */
async function cellAnim(x, y, cls, ms, vars = {}) {
  const c = cellEl(x, y);
  if (!c || skipping || !speed) return;
  for (const [k, v] of Object.entries(vars)) c.style.setProperty(k, v);
  c.style.setProperty("--dur", `${ms / speed}ms`);
  c.classList.add(cls);
  await sleep(ms);
  c.classList.remove(cls);
}

/** Which painted figure an actor shows: a stack's unit, or the faction hero of a side (models.js → ANIMS). */
const figureIdOf = (id) => (isHeroId(id) ? battle.state.units[id]?.figure?.hero : stackById(id)?.unitId) ?? null;
/** Painted figures of everyone on the field, to load their clips up front. */
const figureIdsOf = (state) => [...(state.stacks ?? []).map((st) => st.unitId), state.units.player.figure?.hero, state.units.bot.figure?.hero].filter(Boolean);

/**
 * Painted animation of a hero or stack (models.js → hbAnimate) inside `el`: resolves true after one run,
 * false at once when the figure has no such clip. GIFs play at their own pace, so the battle speed does not change them.
 */
async function playClip(id, kind, el) {
  const key = figureIdOf(id);
  if (!key || !el || skipping || !speed) return false;
  const clip = await hbAnimate(el, key, kind);
  if (!clip) return false;
  await new Promise((r) => setTimeout(r, skipping ? 0 : Math.min(clip.ms, 2000)));
  // A death clip keeps its last frame (the fallen figure) until the cell is redrawn empty;
  // switching back to the standing portrait first made dead stacks flash back to life.
  if (kind === "death") clip.release();
  else clip.done();
  return true;
}
const hasClip = (id, kind) => { const key = figureIdOf(id); return !!key && hbHasAnim(key, kind); };

/** Where an actor stands on the copy being played: hero side or stack id. */
function posOf(s, id) {
  if (isHeroId(id)) return [s.units[id].x, s.units[id].y];
  const st = (s.stacks ?? []).find((x) => x.id === id);
  return st ? [st.x, st.y] : null;
}

/** Walks a figure along its path cell by cell. */
async function animateMove(s, id, path) {
  const from = posOf(s, id);
  const setPos = ([x, y]) => {
    if (isHeroId(id)) Object.assign(s.units[id], { x, y });
    else Object.assign(stackById(id), { x, y });
  };
  if (!from || !path.length || skipping || !speed) { if (path.length) setPos(path[path.length - 1]); renderGrid(); return; }
  const src = cellEl(from[0], from[1]);
  const ghost = fxEl(`ghost ${[...src.classList].filter((c) => ["player", "bot", "hero", "stack"].includes(c)).join(" ")}`, src.innerHTML, from[0], from[1]);
  src.classList.add("vacant");
  const walk = figureIdOf(id) ? await hbAnimate(ghost, figureIdOf(id), "move") : null;
  const step = 210;
  ghost.style.transition = `left ${step / speed}ms linear, top ${step / speed}ms linear`;
  for (const [x, y] of path) {
    if (skipping) break;
    const b = cellBox(x, y);
    ghost.style.left = `${b.left}px`;
    ghost.style.top = `${b.top}px`;
    await sleep(step);
  }
  setPos(path[path.length - 1]);
  renderGrid();
  walk?.done();
  ghost.remove();
}

/** Melee: the attacker lunges towards the target. Ranged: a missile flies. */
async function animateAttack(s, id, target, ranged, icon) {
  const from = posOf(s, id);
  if (!from) return;
  const swing = hasClip(id, "attack") ? playClip(id, "attack", cellEl(from[0], from[1])) : null;
  if (!ranged) {
    const b1 = cellBox(from[0], from[1]);
    const b2 = cellBox(target[0], target[1]);
    if (!b1 || !b2) return swing;
    const reach = swing ? 0.25 : 0.45; // a painted swing already moves the figure
    await Promise.all([swing, cellAnim(from[0], from[1], "lunge", 320, { "--dx": `${(b2.left - b1.left) * reach}px`, "--dy": `${(b2.top - b1.top) * reach}px` })]);
    return;
  }
  if (skipping || !speed) return swing;
  // With a painted shot the missile leaves mid-animation.
  if (swing) await sleep(350);
  const missile = fxEl("missile", icon ? `<span>${icon}</span>` : `<i></i>`, from[0], from[1]);
  const b = cellBox(target[0], target[1]);
  const b0 = cellBox(from[0], from[1]);
  missile.style.setProperty("--angle", `${Math.atan2(b.top - b0.top, b.left - b0.left)}rad`);
  const ms = 130 + 45 * dist(from[0], from[1], target[0], target[1]);
  missile.style.transition = `left ${ms / speed}ms ease-in, top ${ms / speed}ms ease-in`;
  missile.getBoundingClientRect(); // start the transition from the attacker
  missile.style.left = `${b.left}px`;
  missile.style.top = `${b.top}px`;
  await sleep(ms);
  missile.remove();
  await swing;
}

function skillInfo(side, skillId) {
  const list = side === "player" ? battle.skills : battle.botSkills;
  return list?.find((k) => k.id === skillId);
}

const redrawSides = () => { $("panel-player").innerHTML = sidePanel("player"); $("panel-bot").innerHTML = sidePanel("bot"); };

/** Cell hit by the event (for a counter-blow: where it lands). */
function hitCell(s, e) {
  if (!e) return null;
  if (e.type === "stack-damage") return posOf(s, e.id);
  if (e.type === "damage" || e.type === "miss") return posOf(s, e.side);
  return null;
}

async function playEvent(s, e, next) {
  switch (e.type) {
    case "turn": {
      s.round = e.round;
      s.turn = e.side;
      battle.active = e.actor ?? e.side;
      const i = battle.queue.findIndex((a) => a.id === battle.active);
      if (i > 0) battle.queue = battle.queue.slice(i);
      renderRound();
      renderQueue();
      renderGrid();
      await sleep(250);
      return;
    }
    case "move":
      return animateMove(s, e.side, e.path);
    case "stack-move":
      return animateMove(s, e.id, e.path);
    case "stack-attack": {
      const st = stackById(e.id);
      if (st) floatAt(st.x, st.y, e.ranged ? "Shot" : "Attack", "label");
      return animateAttack(s, e.id, e.target, e.ranged, null);
    }
    case "skill": {
      const u = s.units[e.side];
      const k = skillInfo(e.side, e.skillId);
      floatAt(u.x, u.y, k?.name ?? "Skill", "label");
      if (e.target[0] === u.x && e.target[1] === u.y) return cellAnim(u.x, u.y, "cast", 450);
      const far = dist(u.x, u.y, e.target[0], e.target[1]) > 1;
      return animateAttack(s, e.side, e.target, far, k?.icon ?? "✦");
    }
    case "reaction": {
      const at = posOf(s, e.id ?? e.side);
      if (at) floatAt(at[0], at[1], `↩ ${e.name}`, "label");
      await sleep(250);
      // The counter-blow: a lunge towards whoever the next event hits.
      const to = hitCell(s, next);
      if (at && to) await animateAttack(s, e.id ?? e.side, to, false);
      return;
    }
    case "damage": {
      const u = s.units[e.side];
      const armor = u.armor[e.damageType === "magic" ? "magic" : "physical"];
      armor.current = Math.max(0, armor.current - e.armor);
      u.hp = Math.max(0, u.hp - e.amount);
      floatAt(u.x, u.y, e.amount ? `-${e.amount}` : `-${e.armor}${e.damageType === "magic" ? "🔷" : "🛡️"}`, e.amount ? "dmg" : "armor");
      if (e.amount && e.armor) floatAt(u.x, u.y, `-${e.armor}${e.damageType === "magic" ? "🔷" : "🛡️"}`, "armor");
      redrawSides();
      const cell = cellEl(u.x, u.y);
      if (u.hp <= 0 && hasClip(e.side, "death")) return void await playClip(e.side, "death", cell);
      await Promise.all([cellAnim(u.x, u.y, e.amount ? "hit" : "hit-armor", 380), hasClip(e.side, "hit") ? playClip(e.side, "hit", cell) : null]);
      if (u.hp <= 0) await cellAnim(u.x, u.y, "dying", 700);
      return;
    }
    case "heal": {
      const u = s.units[e.side];
      if (!e.amount) return;
      u.hp = Math.min(u.maxHp, u.hp + e.amount);
      floatAt(u.x, u.y, `+${e.amount}`, "heal");
      redrawSides();
      return cellAnim(u.x, u.y, "healed", 400);
    }
    case "armor": {
      const u = s.units[e.side];
      const a = u.armor[e.armor];
      if (a) a.current = Math.min(a.max, a.current + e.amount);
      floatAt(u.x, u.y, `+${e.amount}${e.armor === "magic" ? "🔷" : "🛡️"}`, "heal");
      redrawSides();
      return sleep(250);
    }
    case "miss": {
      const u = s.units[e.side];
      if (e.reason === "dodge") {
        floatAt(u.x, u.y, "Dodge", "miss");
        return cellAnim(u.x, u.y, "dodge", 420);
      }
      floatAt(u.x, u.y, "Parry", "miss");
      return cellAnim(u.x, u.y, "parry", 420);
    }
    case "stun": {
      const u = s.units[e.side];
      u.stunned = Math.max(1, u.stunned);
      floatAt(u.x, u.y, "💫 Stunned", "label");
      redrawSides();
      return sleep(300);
    }
    case "stack-damage": {
      const st = stackById(e.id);
      if (!st) return;
      floatAt(st.x, st.y, `-${e.amount}`, "dmg");
      if (e.killed) floatAt(st.x, st.y, `† ${e.killed}`, "killed");
      const left = Math.max(0, st.count - e.killed);
      const cell = cellEl(st.x, st.y);
      if (left <= 0 && hasClip(st.id, "death")) await playClip(st.id, "death", cell);
      else {
        await Promise.all([cellAnim(st.x, st.y, "hit", 380), hasClip(st.id, "hit") ? playClip(st.id, "hit", cell) : null]);
        if (left <= 0) await cellAnim(st.x, st.y, "dying", 700);
      }
      st.count = left;
      renderGrid();
      redrawSides();
      return;
    }
    default:
      return;
  }
}

/**
 * Plays `events` starting from the position of `from` (the battle drawn now). Afterwards the
 * caller draws the new battle. Input waits while it runs; a tap on the field skips the rest.
 */
async function playEvents(from, events) {
  if (!events?.length || !speed || document.hidden) return;
  const copy = JSON.parse(JSON.stringify(from));
  battle = { ...copy, reachable: [], targets: [], visible: [], skillTargets: {} };
  selectedSkill = null;
  playing = true;
  skipping = false;
  try {
    render();
    for (let i = 0; i < events.length && !skipping; i++) {
      if (replayMode) await holdWhilePaused();
      if (skipping) break;
      await playEvent(battle.state, events[i], events[i + 1]);
    }
  } catch (err) {
    console.error("battle animation failed", err);
  } finally {
    playing = false;
    skipping = false;
    $("fx").innerHTML = "";
  }
}

async function act(action) {
  if (busy) return;
  busy = true;
  $("error").textContent = "";
  try {
    const before = battle;
    const data = await api(`/api/battle/${battle.id}/action`, action);
    selectedSkill = null;
    await playEvents(before, data.events);
    setBattle(data.battle);
    lastSeq = data.battle.eventSeq ?? lastSeq;
    render();
  } catch (err) {
    $("error").textContent = err.message;
    if (isPvp()) refreshAgain = true;
  } finally {
    busy = false;
    if (battle) renderBottom();
    if (refreshAgain) { refreshAgain = false; refresh(); }
    else scheduleAuto();
  }
}

function setSpeed(v) {
  speed = v;
  try { localStorage.setItem(SPEED_KEY, String(v)); } catch {}
  $("speed").textContent = v ? `▶ ${v}×` : "⏭ No animations";
  $("speed").classList.toggle("on", v !== 1);
}
$("speed").onclick = () => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]);
try { const v = Number(localStorage.getItem(SPEED_KEY) ?? 1); setSpeed(SPEEDS.includes(v) ? v : 1); } catch { setSpeed(1); }

// ---------- auto battle ----------
function setAuto(on) {
  auto = on;
  try { sessionStorage.setItem(AUTO_KEY, on ? "1" : "0"); } catch {}
  if (!on) clearTimeout(autoTimer);
  if (battle) renderBottom();
}
function scheduleAuto() {
  clearTimeout(autoTimer);
  if (!auto || !battle || !myTurn() || busy) return;
  autoTimer = setTimeout(() => { if (auto && myTurn() && !busy) act({ type: "auto" }); }, 450);
}
on("auto", () => { setAuto(!auto); scheduleAuto(); });

// ---------- input ----------
function selectSkill(id) {
  if (activeStack() || !myTurn()) return;
  const k = battle.skills.find((s) => s.id === id);
  if (!k) return;
  if (k.blocker) { $("error").textContent = k.blocker; return; }
  $("error").textContent = "";
  if (k.target === "self") {
    const me = battle.state.units.player;
    return act({ type: "skill", skillId: k.id, x: me.x, y: me.y });
  }
  selectedSkill = selectedSkill === id ? null : id;
  render();
}

on("skillbar", (e) => {
  const btn = e.target.closest("[data-skill]");
  if (btn) selectSkill(btn.dataset.skill);
});

$("grid").onclick = (e) => {
  if (playing) { skipping = true; return; }
  const cell = e.target.closest(".cell");
  if (!cell || !battle || !myTurn() || auto) return;
  const x = Number(cell.dataset.x);
  const y = Number(cell.dataset.y);
  if (activeStack()) {
    if (cell.classList.contains("target")) return act({ type: "attack", x, y });
    if (cell.classList.contains("reach")) return act({ type: "move", x, y });
    return;
  }
  if (selectedSkill) {
    // A red enemy: walk up if needed and use the skill, all in one action.
    if (cell.classList.contains("target")) act({ type: "skill", skillId: selectedSkill, x, y });
    else { selectedSkill = null; render(); }
    return;
  }
  // No skill chosen: clicking a red enemy makes a walk-up basic attack.
  if (cell.classList.contains("target")) return act({ type: "skill", skillId: battle.skills[0].id, x, y });
  if (cell.classList.contains("reach")) act({ type: "move", x, y });
};

document.addEventListener("keydown", (e) => {
  if (!battle || e.target.tagName === "INPUT") return;
  if (e.key === "Escape") { selectedSkill = null; render(); }
  const n = Number(e.key);
  if (n >= 1 && n <= battle.skills.length) selectSkill(battle.skills[n - 1].id);
});

on("end-turn", () => act({ type: "end_turn" }));
on("surrender", () => {
  if (confirm("Surrender? The battle will count as a defeat.")) act({ type: "surrender" });
});

// Log / battle chat tabs; on narrow screens the side panel opens over the field.
document.querySelector(".side-tabs").onclick = (e) => {
  const pane = e.target.closest("button")?.dataset.pane;
  if (!pane) return;
  for (const b of document.querySelectorAll(".side-tabs button")) b.classList.toggle("active", b.dataset.pane === pane);
  $("log").classList.toggle("hidden", pane !== "log");
  $("chat-slot").classList.toggle("hidden", pane !== "chat");
};
$("side-toggle").onclick = () => $("bf-side").classList.toggle("open");

function showResult() {
  if (!$("result").classList.contains("hidden") || resultClosed) return;
  if (spectateMode) {
    const { player, bot } = battle.state.units;
    const [winner, loser] = battle.state.status === "won" ? [player, bot] : [bot, player];
    $("result-title").textContent = `${winner.name} wins!`;
    $("result-body").innerHTML = `<p>${esc(loser.name)} is defeated in round ${battle.state.round}.</p>`;
    $("result").classList.remove("hidden");
    return;
  }
  const won = battle.state.status === "won";
  $("again").classList.toggle("hidden", isPvp());
  $("result-title").textContent = won ? "Victory!" : "Defeat";
  const r = battle.rewards;
  $("result-body").innerHTML = r
    ? `<p>Hero experience: +${r.experience}${r.levelsGained ? ` · hero level up!` : ""}</p>` +
      (r.guild ? `<p>${esc(r.guild.name)}: +${r.guild.points} guild points${r.guild.levelsGained ? ` · guild level up! <a href="/guilds">To guilds »</a>` : ""}</p>` : "")
    : "";
  $("result").classList.remove("hidden");
}

let resultClosed = false;
on("result-close", () => { resultClosed = true; $("result").classList.add("hidden"); });
$("to-hero").onclick = () => location.assign("/hero");
$("again").onclick = async () => {
  if (spectateMode) return location.assign("/live");
  try {
    const data = await api("/api/battle", {});
    setBattle(data.battle);
    hbPreloadAnims(figureIdsOf(data.battle.state));
    lastSeq = data.battle.eventSeq ?? 0;
    $("result").classList.add("hidden");
    render();
  } catch (err) {
    $("result-body").textContent = err.message;
  }
};

/** Where this screen reads the battle: the player's own battle, or the spectator view of another one. */
const battleUrl = (since) => spectateMode
  ? `/api/battle/${encodeURIComponent(spectateId)}/watch${since === undefined ? "" : `?since=${since}`}`
  : `/api/battle/${battle.id}${since === undefined ? "" : `?since=${since}`}`;

/** Spectator: ask the server to send this tab "battle" events of the watched battle (again after a reconnect). */
function subscribeWatch() {
  if (spectateMode && battle) window.hbWsSend?.({ type: "watch", battleId: battle.id });
}

(async () => {
  if (replayMode) return;
  if (spectateMode) {
    try {
      const [catalog, data] = await Promise.all([api("/api/factions").catch(() => ({ factions: [] })), api(battleUrl())]);
      // Your own battle opens on the Battle screen, where you can act.
      if (data.own && data.battle.state.status === "active") return location.assign("/battle");
      factions = catalog.factions;
      for (const f of factions) for (const t of f.tiers) for (const u of t.units) unitDefs.set(u.id, { unit: u, faction: f });
      setBattle(data.battle);
      hbPreloadAnims(figureIdsOf(data.battle.state));
      lastSeq = data.battle.eventSeq ?? 0;
      const { player, bot } = data.battle.state.units;
      document.title = `Hero Battleground — Watching ${player.name} vs ${bot.name}`;
      $("sp-title").textContent = `👁 ${data.battle.mode === "pvp" ? "PvP 1×1" : "Vs bot"} · spectating`;
      subscribeWatch();
      render();
    } catch (err) {
      $("hint").textContent = "";
      $("error").textContent = `${err.message}. `;
      const back = document.createElement("a");
      back.href = "/live";
      back.textContent = "Back to live battles";
      $("error").appendChild(back);
    }
    return;
  }
  try { auto = sessionStorage.getItem(AUTO_KEY) === "1"; } catch {}
  const params = new URLSearchParams(location.search);
  const [catalog, data] = await Promise.all([
    api("/api/factions").catch(() => ({ factions: [] })),
    params.get("id") ? api(`/api/battle/${params.get("id")}`) : api("/api/battle/current"),
  ]);
  factions = catalog.factions;
  for (const f of factions) for (const t of f.tiers) for (const u of t.units) unitDefs.set(u.id, { unit: u, faction: f });
  if (!data.battle) return location.assign("/hero");
  setBattle(data.battle);
  hbPreloadAnims(figureIdsOf(data.battle.state));
  lastSeq = data.battle.eventSeq ?? 0;
  render();
})();

// The server is the source of truth: every action is saved there at once, so the battle can be reloaded or
// opened in another window or device. Changes made elsewhere (the PvP opponent's moves, or your own moves in
// another tab) arrive as "battle" events over the chat socket and are played here; polling is the fallback.
let refreshing = false;
let refreshAgain = false;
async function refresh() {
  if (!battle || replayMode) return;
  // An own action or a replay is running: look again right after it.
  if (refreshing || busy) { refreshAgain = true; return; }
  refreshing = true;
  busy = true;
  try {
    const data = await api(battleUrl(lastSeq));
    const before = JSON.stringify(battle.state);
    if (JSON.stringify(data.battle.state) !== before) {
      // The opponent's moves are played in order before the new position is drawn.
      if (data.events?.length) await playEvents(battle, data.events);
      setBattle(data.battle);
      render();
    } else setBattle(data.battle);
    lastSeq = data.battle.eventSeq ?? lastSeq;
  } catch {} finally {
    refreshing = false;
    busy = false;
    if (battle) renderBottom();
    if (refreshAgain) { refreshAgain = false; refresh(); }
    else scheduleAuto();
  }
}

window.addEventListener("hb:ws", (e) => {
  if (replayMode) return;
  if (e.detail.type === "battle" && battle && e.detail.battleId === battle.id) refresh();
  if (e.detail.type === "hello") subscribeWatch();
  if (spectateMode) return;
  // A new battle was started in another tab: show it here too.
  // (Wait a moment: in the tab that pressed "Fight again" the new battle is about to arrive by itself.)
  if (e.detail.type === "battle-start") setTimeout(() => { if (!battle || e.detail.battleId !== battle.id) location.reload(); }, 1500);
});
// Back to this tab after playing elsewhere: catch up.
document.addEventListener("visibilitychange", () => { if (!document.hidden && battle?.state.status === "active") refresh(); });

setInterval(() => {
  if (!battle || !isPvp() || battle.state.status !== "active") return;
  renderRound();
  // When time is up the server ends the turn within a couple of seconds.
  if (secondsLeft() === 0) refresh();
}, 1000);
setInterval(() => {
  if (battle && isPvp() && battle.state.status === "active" && battle.state.turn !== "player") refresh();
}, 4000);
// Spectators: a slow poll in case a socket event was missed (the socket brings changes at once).
setInterval(() => {
  if (spectateMode && battle?.state.status === "active" && !document.hidden) refresh();
}, 8000);
