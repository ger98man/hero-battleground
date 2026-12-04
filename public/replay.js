// Replay of a finished battle. Loaded after battle.js on replay.html and reuses its field, panels and
// animations: the server sends the first position and, for every step, the events to animate and a
// patch to the next position. Controls: restart, step back, play / pause, step forward, speed, seek.

/** Applies a patch made by src/game/replay.ts (`s` set, `o` object keys, `a` array items + new length). */
function applyPatch(value, patch) {
  if (!patch) return value;
  if ("s" in patch) return patch.s;
  if ("o" in patch) {
    const obj = value && typeof value === "object" && !Array.isArray(value) ? value : {};
    for (const [k, p] of Object.entries(patch.o)) {
      if (p === null) delete obj[k];
      else obj[k] = applyPatch(obj[k] ?? null, p);
    }
    return obj;
  }
  const arr = Array.isArray(value) ? value : [];
  for (const [i, p] of Object.entries(patch.a)) arr[Number(i)] = applyPatch(arr[Number(i)] ?? null, p);
  arr.length = patch.n;
  return arr;
}

const clone = (v) => JSON.parse(JSON.stringify(v));

/** Replay being watched: every position (as a battle object of battle.js), the steps between them, where we are. */
const rp = { frames: [], steps: [], i: 0, paused: true, stepOnce: false, running: false, gen: 0, meta: null };
let resumeHold = null;

/** battle.js calls this between events: while paused, the animation waits here. */
async function holdWhilePaused() {
  while (rp.paused && !rp.stepOnce && !skipping) await new Promise((r) => (resumeHold = r));
}
function releaseHold() {
  const r = resumeHold;
  resumeHold = null;
  r?.();
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function showFrame(i) {
  rp.i = Math.max(0, Math.min(rp.frames.length - 1, i));
  battle = clone(rp.frames[rp.i]);
  selectedSkill = null;
  $("fx").innerHTML = "";
  render();
}

const atEnd = () => rp.i >= rp.frames.length - 1;

/** Plays steps one by one until paused, a single step is done, or the end. */
async function runReplay() {
  if (rp.running) return;
  rp.running = true;
  const gen = rp.gen;
  try {
    while (!atEnd() && gen === rp.gen && (!rp.paused || rp.stepOnce)) {
      const i = rp.i;
      await playEvents(rp.frames[i], rp.steps[i].events);
      if (gen !== rp.gen) break;
      showFrame(i + 1);
      if (rp.stepOnce) { rp.stepOnce = false; break; }
      await wait(speed ? 350 / speed : 500);
    }
  } finally {
    rp.running = false;
  }
  if (gen === rp.gen && atEnd()) {
    rp.paused = true;
    showEnd();
  }
  renderReplayControls();
}

/** Jumps to a position without animation and pauses there. */
async function seek(i) {
  rp.gen++;
  rp.paused = true;
  rp.stepOnce = false;
  if (rp.running) {
    skipping = true;
    releaseHold();
    while (rp.running) await wait(20);
  }
  $("result").classList.add("hidden");
  showFrame(i);
}

function togglePlay() {
  if (atEnd() && rp.paused) {
    seek(0).then(() => { rp.paused = false; runReplay(); });
    return;
  }
  rp.paused = !rp.paused;
  if (!rp.paused) { releaseHold(); runReplay(); }
  renderReplayControls();
}

function stepForward() {
  if (rp.running) {
    // In the middle of a step: finish it at once and stop after it.
    rp.paused = true;
    skipping = true;
    releaseHold();
    return;
  }
  if (atEnd()) return;
  rp.stepOnce = true;
  runReplay();
}

function renderReplayControls() {
  if (!rp.frames.length) return;
  const last = rp.frames.length - 1;
  $("rp-play").textContent = rp.paused ? "▶" : "⏸";
  $("rp-play").title = rp.paused ? "Play (Space)" : "Pause (Space)";
  $("rp-back").disabled = rp.i === 0 && !rp.running;
  $("rp-restart").disabled = rp.i === 0 && !rp.running;
  $("rp-next").disabled = atEnd() && !rp.running;
  const seekEl = $("rp-seek");
  seekEl.max = String(last);
  if (document.activeElement !== seekEl) seekEl.value = String(rp.i);
  $("rp-pos").textContent = `${rp.i} / ${last}`;
  $("hint").textContent = playing ? "Replay… Click the field to skip this animation." : rp.paused ? (atEnd() ? "End of the battle." : "Paused.") : "";
}

function showEnd() {
  const m = rp.meta;
  const won = m.status === "won";
  $("result-title").textContent = won ? "Victory!" : "Defeat";
  const r = m.rewards;
  $("result-body").innerHTML = r
    ? `<p>Hero experience: +${r.experience}${r.levelsGained ? " · hero level up!" : ""}</p>` +
      (r.guild ? `<p>${esc(r.guild.name)}: +${r.guild.points} guild points</p>` : "")
    : "";
  $("result").classList.remove("hidden");
}

$("rp-play").onclick = togglePlay;
$("rp-next").onclick = stepForward;
$("rp-back").onclick = () => seek(rp.running ? rp.i : rp.i - 1);
$("rp-restart").onclick = () => seek(0);
$("rp-seek").oninput = (e) => seek(Number(e.target.value));
$("again").onclick = () => { $("result").classList.add("hidden"); seek(0).then(() => { rp.paused = false; runReplay(); }); };
$("to-hero").onclick = () => location.assign("/history");
$("result-close").onclick = () => $("result").classList.add("hidden");
document.addEventListener("keydown", (e) => {
  if (!rp.frames.length || e.target.tagName === "INPUT") return;
  if (e.key === " ") { e.preventDefault(); togglePlay(); }
  else if (e.key === "ArrowRight") stepForward();
  else if (e.key === "ArrowLeft") seek(rp.running ? rp.i : rp.i - 1);
});

(async () => {
  const id = new URLSearchParams(location.search).get("id");
  try {
    const [catalog, data] = await Promise.all([
      api("/api/factions").catch(() => ({ factions: [] })),
      api(`/api/battle/${encodeURIComponent(id ?? "")}/replay`),
    ]);
    factions = catalog.factions;
    for (const f of factions) for (const t of f.tiers) for (const u of t.units) unitDefs.set(u.id, { unit: u, faction: f });
    rp.meta = data;
    const frame = (view, log) => ({
      id: data.id,
      mode: data.mode,
      status: view.state.status,
      rewards: data.rewards,
      state: { ...view.state, log },
      queue: view.queue,
      active: view.active,
      skills: data.skills,
      botSkills: data.botSkills,
      turnDeadline: null,
      reachable: [],
      visible: [],
      targets: [],
      skillTargets: {},
    });
    let view = data.start;
    let log = data.log;
    rp.frames.push(frame(view, log));
    for (const step of data.steps) {
      view = applyPatch(clone(view), step.patch);
      log = log.concat(step.log);
      rp.frames.push(frame(view, log));
    }
    rp.steps = data.steps;
    const when = new Date(data.createdAt).toLocaleString();
    $("rp-title").textContent = `${data.mode === "pvp" ? "PvP 1×1" : "Vs bot"} · ${when}`;
    document.title = `Hero Battleground — Replay: ${data.start.state.units.player.name} vs ${data.start.state.units.bot.name}`;
    hbPreloadAnims(figureIdsOf(data.start.state));
    showFrame(0);
  } catch (err) {
    $("hint").textContent = "";
    $("error").textContent = `${err.message}. `;
    const back = document.createElement("a");
    back.href = "/history";
    back.textContent = "Back to battle history";
    $("error").appendChild(back);
  }
})();
