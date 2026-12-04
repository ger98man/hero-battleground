const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ROMAN = ["", "I", "II", "III", "IV", "V"];
const STAT_HINTS = {
  strength: "physical damage, damage of Strength skills and Strength stacks, parry chance",
  dexterity: "damage of Dexterity skills and Dexterity stacks, dodge chance",
  intellect: "mana pool, damage of spells and Intellect stacks",
  mastery: "chance to hit those who parry or dodge, chance of special effects",
  initiative: "turn order and frequency, movement",
  health: "the hero's hit points",
  craft: "craft: production, trade, repair (later)",
};
const DMG = { physical: "phys.", magic: "magic" };
const STAT_SHORT = { strength: "Strength", dexterity: "Dexterity", intellect: "Intellect" };

let catalog = null;
let hero = null;
let tab = "classes";
let factions = [];
let pickedFaction = null;

const classDef = (id) => catalog.classes.find((c) => c.id === id);
const allSkills = () => {
  const map = new Map();
  for (const c of catalog.classes) for (const s of [c.basic, ...c.skills]) map.set(s.id, s);
  for (const h of catalog.hybrids) for (const s of h.skills) map.set(s.id, s);
  return map;
};

function effectText(e) {
  switch (e.type) {
    case "damage": return `${DMG[e.damageType]} damage ${e.power}×${STAT_SHORT[e.stat]}${e.hits > 1 ? ` ×${e.hits}` : ""}${e.executeBelow ? `, ×2 if HP < ${e.executeBelow * 100}%` : ""}`;
    case "heal": return `heal ${e.power}×${STAT_SHORT[e.stat]}`;
    case "armor": return `armor ${e.armor === "both" ? "both" : DMG[e.armor]} +${e.percent}%`;
    case "dot": return `${e.name.toLowerCase()} ${e.power}×${STAT_SHORT[e.stat]} for ${e.turns} t.`;
    case "stun": return `${e.name.toLowerCase()} ${e.turns} t. (if ${DMG[e.gate]} armor is broken)`;
  }
  return "";
}

function skillHtml(s, extra = "") {
  const meta = [
    // One action per turn: every skill takes the turn's action (the old bonus cost no longer matters).
    s.target === "self" ? "self" : `range ${s.range}`,
    s.mana ? `${s.mana} mana` : null,
    s.cooldown ? `cooldown ${s.cooldown}` : null,
  ].filter(Boolean).join(" · ");
  return `<div class="skill-row">${extra}<span class="icon">${s.icon}</span><div><b>${esc(s.name)}</b>
    <div class="muted">${esc(s.description)}</div><div class="muted">${meta} · ${s.effects.map(effectText).join(", ")}</div></div></div>`;
}

async function api(path, body) {
  const res = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  if (res.status === 401) location.assign("/login");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Error");
  return data;
}

async function saveBuild(build) {
  $("build-error").textContent = "";
  try {
    const data = await api("/api/hero/build", { build });
    hero = { ...hero, ...data.hero };
    render();
  } catch (err) {
    $("build-error").textContent = err.message;
  }
}

const cloneBuild = () => JSON.parse(JSON.stringify(hero.build));

const STAT_ICONS = { strength: "✊", dexterity: "🪶", intellect: "📖", mastery: "🎯", initiative: "⏳", health: "❤️", craft: "⚒️" };

const pct = (x) => `${(Math.round(x * 1000) / 10).toString().replace(".", ",")}%`;
const num = (x) => (Math.round(x * 10) / 10).toString().replace(".", ",");

/** Tooltip for one stat: what it gives for this hero, with the formula and the numbers, and where the value comes from. */
function statTip(k, name, h) {
  const p = h.profile;
  const R = catalog.statRules;
  const v = p.stats[k];
  const unitBonus = (attr) => pct(p.unitDamage[attr] - 1);
  const skillDmg = (stat) => `${stat} skill damage: skill power × ${num(R.damageScale)} × ${v} = <b>${num(R.damageScale * v)}</b> at skill power 1.0`;
  const lines = {
    strength: [
      skillDmg("Strength"),
      `Parry: (${v} − ${R.base}) × ${pct(R.parryPerStrength)} = <b>${pct(p.parry)}</b> (at most ${pct(R.defenseCap)}), only against physical melee hits`,
      `Strength stacks (melee, siege): +${pct(R.unitDamagePerStat)} per point above ${R.base} = <b>+${unitBonus("strength")}</b> damage`,
    ],
    dexterity: [
      skillDmg("Dexterity"),
      `Dodge: (${v} − ${R.base}) × ${pct(R.dodgePerDexterity)} = <b>${pct(p.dodge)}</b> (at most ${pct(R.defenseCap)}), against physical attacks`,
      `Dexterity stacks (shooters, flyers): +${pct(R.unitDamagePerStat)} per point above ${R.base} = <b>+${unitBonus("dexterity")}</b> damage`,
    ],
    intellect: [
      `Mana: ${R.manaBase} + ${R.manaPerIntellect} × ${v} = <b>${p.maxMana}</b>`,
      skillDmg("Intellect"),
      `Magic armor: +${v}`,
      `Intellect stacks (casters): +${pct(R.unitDamagePerStat)} per point above ${R.base} = <b>+${unitBonus("intellect")}</b> damage`,
    ],
    mastery: [
      `Vs defense: −${pct(R.masteryVsDefense)} × ${v} = <b>−${pct(p.masteryVsDefense)}</b> to the target's parry and dodge`,
      `Special effects: +${pct(R.procPerMastery)} × ${v} = <b>+${pct(p.procBonus)}</b> chance (no random-chance effects yet)`,
    ],
    initiative: [
      `Turn frequency: (${v} − ${R.base}) × ${pct(R.speedPerInitiative)} = <b>+${pct(p.speedBonus)}</b> (at most ${pct(R.speedCap)})`,
      `Movement: ${R.moveBase} + 1 per ${R.initiativePerMove} above ${R.base} = <b>${p.moveRange} cells</b> (at most ${R.moveBase + R.moveMaxBonus})`,
      `Order: on a tie in the queue, the one with higher Initiative moves first`,
    ],
    health: [
      `Hit points: ${R.hpBase} + ${R.hpPerHealth} × ${v} = <b>${p.maxHp}</b>`,
    ],
    craft: [
      `Craft: <b>${v}</b>. Will affect production, trade and repair (in development)`,
    ],
  }[k] ?? [];
  const src = (h.statSources?.[k] ?? []).map(([label, n]) => `${esc(label)} ${n >= 0 ? "+" : ""}${n}`).join(", ");
  return `<div class="tip-title">${STAT_ICONS[k] ?? ""} ${esc(name)}: ${v}</div>
    <div class="tip-hint">${esc(STAT_HINTS[k] ?? "")}</div>
    <ul>${lines.map((l) => `<li>${l}</li>`).join("")}</ul>
    ${src ? `<div class="tip-src">Sources: ${src}</div>` : ""}
    <div class="tip-note">Formulas are temporary and will change with balancing.</div>`;
}

function vitalBar(name, cls, value) {
  return `<div class="vital"><span class="vital-name">${name}</span><div class="bar ${cls}"><div style="width:100%"></div><span>${value} / ${value}</span></div></div>`;
}

function render() {
  const h = hero;
  $("hero-name").textContent = h.name;
  $("class-title").textContent = h.needsClass ? "No hero chosen" : h.className;
  renderFaction();
  $("level").textContent = `Level ${h.level}`;
  $("xp-text").textContent = `(${h.experience} / ${h.experienceToNext} XP)`;
  $("xp-bar").style.width = `${Math.min(100, (h.experience / h.experienceToNext) * 100)}%`;
  $("class-line").textContent = h.build.classes.map((c) => `${classDef(c.id).name} ${ROMAN[c.rank]}`).join(" + ");
  const p = h.profile;
  $("stats").innerHTML = p
    ? Object.entries(catalog.statNames).map(([k, name]) => `<div class="stat-row" tabindex="0">
        <span class="stat-icon">${STAT_ICONS[k] ?? "•"}</span><span class="stat-name">${name}</span><b>${p.stats[k]}</b>
        <div class="stat-tip" role="tooltip">${statTip(k, name, h)}</div></div>`).join("")
    : `<p class="muted">Choose a class to see the stats.</p>`;
  $("vitals").innerHTML = p
    ? vitalBar("Health", "hp", p.maxHp) + vitalBar("Physical armor", "parmor", p.physicalArmor) +
      vitalBar("Magic armor", "marmor", p.magicArmor) + vitalBar("Mana", "mana", p.maxMana)
    : "";
  $("derived").innerHTML = p
    ? [
        ["Movement", `${p.moveRange} cells`],
        ["Turn speed", `+${Math.round(p.speedBonus * 100)}%`],
        ["Dodge", `${Math.round(p.dodge * 100)}%`],
        ["Parry", `${Math.round(p.parry * 100)}%`],
        ["Mastery vs defense", `−${Math.round(p.masteryVsDefense * 100)}%`],
        ["Special effects", `+${Math.round(p.procBonus * 100)}%`],
        ["Stack damage (Str / Dex / Int)", ["strength", "dexterity", "intellect"].map((k) => `+${Math.round((p.unitDamage[k] - 1) * 100)}%`).join(" / ")],
      ].map(([n, v]) => `<div class="stat"><span>${n}</span><b>${v}</b></div>`).join("")
    : "";
  const pendingPicks = (h.guilds ?? []).reduce((sum, g) => sum + g.pendingPicks, 0);
  $("guild-badge").textContent = pendingPicks ? `+${pendingPicks}` : "";
  $("guild-badge").classList.toggle("hidden", !pendingPicks);
  $("guild-badge").title = "You can pick a stat for a guild level";
  $("pvp").textContent = `${h.wins} / ${h.losses}`;
  $("bot").textContent = `${h.botWins} / ${h.botLosses}`;
  for (const b of $("tabs").querySelectorAll("button")) b.classList.toggle("active", b.dataset.tab === tab);
  $("tab-body").innerHTML = { classes: classesTab, skills: skillsTab, talents: talentsTab, relic: relicTab }[tab]();
}

// Read-only: the class lines come from the faction hero and grow with the level.
function classesTab() {
  const f = factions.find((x) => x.id === hero.faction);
  const fh = f?.heroes.find((x) => x.id === hero.factionHero);
  if (!fh) return `<p class="muted">Choose a faction and a hero to see their combat paths.</p>`;
  const now = new Map(hero.build.classes.map((c) => [c.id, c.rank]));
  const rows = fh.classes.map((line, i) => {
    const def = classDef(line.id);
    const spec = def.specs.find((s) => s.id === line.spec);
    const rank = now.get(line.id);
    return `<div class="class-row ${rank ? "" : "locked"}">
      <span class="icon big">${def.icon}</span>
      <div class="grow"><b>${esc(def.name)} ${rank ? ROMAN[rank] : ""}</b> <span class="muted">${i === 0 ? "main path" : "second path"}</span>
        <div>${esc(spec?.name ?? "")}: <span class="muted">${esc(spec?.description ?? "")}</span></div>
        ${rank ? "" : `<div class="muted">🔒 Unlocks at level 6</div>`}</div></div>`;
  }).join("");
  return `<p class="muted">The combat paths of "${esc(fh.name)}" are set by the faction. Rank grows on its own: +1 every 3rd level;
      the second path (if any) unlocks at level 6 and gets a third of the ranks. Paths decide the stats and skills.</p>
    ${rows}`;
}

function skillsTab() {
  const map = allSkills();
  const { profile, availableSkills, build, limits } = hero;
  if (!profile) return "";
  const basicSkill = map.get(profile.basicSkill);
  const chosen = new Set(profile.skills);
  const rows = availableSkills.map((id) => {
    const s = map.get(id);
    const box = `<input type="checkbox" data-skill="${id}" ${chosen.has(id) ? "checked" : ""}>`;
    return skillHtml(s, box);
  }).join("");
  const locked = build.classes.flatMap((c) => classDef(c.id).skills.filter((s) => !availableSkills.includes(s.id)).map((s) => ({ s, c })));
  const lockedHtml = locked.map(({ s, c }) => {
    const def = classDef(c.id);
    const why = s.rank > c.rank ? `needs ${def.name} ${ROMAN[s.rank]}` : `specialization "${def.specs.find((x) => x.id === s.spec)?.name}"`;
    return `<div class="muted locked">${s.icon} ${esc(s.name)} — ${why}</div>`;
  }).join("");
  return `<p class="muted">Battle skill slots: ${chosen.size} / ${limits.skillSlots} (+1 slot every ${catalog.rules.LEVELS_PER_SLOT} hero levels). The basic attack is always available.</p>
    ${skillHtml(basicSkill, `<input type="checkbox" checked disabled>`)}${rows}
    ${lockedHtml ? `<p><b>Not available yet</b></p>${lockedHtml}` : ""}`;
}

function talentsTab() {
  const { build, limits } = hero;
  const head = limits.talentSlots
    ? `<p class="muted">Talents: ${build.talents.length} / ${limits.talentSlots}. A new talent every ${catalog.rules.TALENT_EVERY} levels.</p>`
    : `<p class="muted">The first talent unlocks at level ${catalog.rules.TALENT_EVERY}.</p>`;
  return head + catalog.talents.map((t) => {
    const on = build.talents.includes(t.id);
    const conflict = !on && t.group && build.talents.some((id) => catalog.talents.find((x) => x.id === id)?.group === t.group);
    const disabled = !on && (conflict || build.talents.length >= limits.talentSlots);
    return `<div class="skill-row"><input type="checkbox" data-talent="${t.id}" ${on ? "checked" : ""} ${disabled ? "disabled" : ""}>
      <span class="icon">${t.icon}</span><div><b>${esc(t.name)}</b><div class="muted">${esc(t.description)}${conflict ? " Can't be taken with a similar talent." : ""}</div></div></div>`;
  }).join("");
}

function relicTab() {
  const r = hero.relic;
  if (!r) return "";
  const maxTier = r.tier + r.nextTiers.length;
  const pips = Array.from({ length: maxTier }, (_, i) => `<span class="pip ${i < r.tier ? "on" : ""}"></span>`).join("");
  return `<div class="relic"><div class="relic-art">🗡️</div><div class="relic-info">
    <div class="relic-kind">Personal relic · always with the hero, never lost</div>
    <h3>${esc(r.name)}</h3>
    <div class="pips" title="Tier ${r.tier} of ${maxTier}">${pips}<span class="muted">tier ${r.tier}</span></div>
    <p class="relic-effect">${esc(r.effect)}</p>
    ${r.nextTiers.map((t) => `<div class="relic-next">🔒 ${esc(t)}</div>`).join("")}
    <p class="muted">Its properties depend on your classes.</p></div></div>`;
}

$("tabs").onclick = (e) => {
  const t = e.target.dataset.tab;
  if (t) { tab = t; render(); }
};

$("tab-body").onchange = (e) => {
  const d = e.target.dataset;
  const build = cloneBuild();
  if (d.skill) {
    const current = new Set(hero.profile.skills);
    if (e.target.checked) current.add(d.skill); else current.delete(d.skill);
    build.loadout = [...current];
    if (build.loadout.length === 0) { e.target.checked = true; $("build-error").textContent = "You need at least one skill"; return; }
    if (build.loadout.length > hero.limits.skillSlots) { e.target.checked = false; $("build-error").textContent = "All slots are taken"; return; }
    return saveBuild(build);
  }
  if (d.talent) {
    build.talents = e.target.checked ? [...build.talents, d.talent] : build.talents.filter((t) => t !== d.talent);
    return saveBuild(build);
  }
};

$("fight").onclick = async () => {
  $("fight").disabled = true;
  const res = await fetch("/api/battle", { method: "POST" });
  if (res.ok) return location.assign("/battle");
  $("fight-error").textContent = (await res.json().catch(() => ({}))).error || "Error";
  $("fight").disabled = false;
};

(async () => {
  [catalog, { hero }, { factions }] = await Promise.all([api("/api/classes"), api("/api/hero"), api("/api/factions")]);
  render();
  renderNews();
  if (!hero.factionHero) openFactionModal();
  checkOwnChallenge();
})();

// While your PvP challenge is open, bot battles are not available.
async function checkOwnChallenge() {
  const pvp = await fetch("/api/challenges").then((r) => r.json()).catch(() => null);
  if (!pvp?.challenges?.some((ch) => ch.mine)) return;
  $("fight").disabled = true;
  $("fight-error").textContent = "Your PvP challenge is open: while it waits for an opponent, bot battles are unavailable.";
}

// Someone joined your PvP challenge: the battle starts right away.
window.addEventListener("hb:ws", (e) => {
  if (e.detail.type === "battle-start") location.assign("/battle");
});

// ---------- Faction, faction hero and army ----------
const factionOf = (id) => factions.find((f) => f.id === id);
const ROMAN_TIER = ["", "I", "II", "III", "IV", "V", "VI", "VII"];

function renderFaction() {
  const f = factionOf(hero.faction);
  const fh = f?.heroes.find((x) => x.id === hero.factionHero);
  $("portrait").innerHTML = fh
    ? hbPortrait(fh, f)
    : `<span class="portrait-icon">${hero.build.classes[0] ? classDef(hero.build.classes[0].id).icon : "⚔️"}</span>`;
  $("portrait").style.setProperty("--fc", f?.color ?? "transparent");
  $("faction-line").innerHTML = f
    ? `<a class="faction-name" style="--fc:${f.color}" href="/wiki/factions">${esc(f.name)}</a>`
    : `<button type="button" class="link" id="pick-faction">not chosen, choose</button>`;
  if (!f) $("pick-faction").onclick = openFactionModal;
  renderRelicBox(f, fh);
  $("army-panel").classList.toggle("hidden", !f);
  if (!f) return;
  document.documentElement.style.setProperty("--faction", f.color);
  const unitOf = (id) => f.tiers.flatMap((t) => t.units).find((u) => u.id === id);
  const slots = Array.from({ length: hero.armyLimits.maxStacks }, (_, i) => hero.army[i]);
  $("army-strip").innerHTML = slots.map((st) => {
    const u = st && unitOf(st.unitId);
    return u
      ? `<a class="slot" href="/army" title="${esc(u.name)}">${hbFigure(u, f)}<span class="slot-count">${st.count}</span><span class="slot-tier">${ROMAN_TIER[u.tier]}</span></a>`
      : `<a class="slot empty" href="/army" title="Empty slot"></a>`;
  }).join("");
  const total = hero.army.reduce((sum, st) => sum + st.count, 0);
  $("army-total").textContent = `${total} creatures`;
  $("army-total").title = `Leadership ${hero.armyLimits.used} / ${hero.armyLimits.leadership}`;
}

// The faction hero's legendary relic and its three stages (stage = hero.relic.tier).
function renderRelicBox(f, fh) {
  if (!fh || !hero.relic) {
    $("relic-box").innerHTML = `<div class="note">When creating a character you choose a faction and one of its four heroes.
      Each hero has their own legendary relic that grows stronger as they develop.</div>`;
    return;
  }
  const stages = [1, 2, 3].map((n) => `<div class="relic-stage ${n <= hero.relic.tier ? "on" : ""}">
      <div class="token">${hbPortrait(fh, f)}</div><span>${"★".repeat(n)}</span></div>`).join('<span class="arrow">→</span>');
  $("relic-box").innerHTML = `<div class="relic-title">Legendary relic:</div>
    <div class="relic-name">${esc(fh.relic.name)}</div>
    <div class="relic-stages">${stages}</div>
    <div class="note">${esc(fh.relic.description)} The relic is always with the hero and is never lost.</div>`;
}

// Latest changelog entries as news.
async function renderNews() {
  try {
    const page = await api("/api/wiki/changelog");
    const doc = new DOMParser().parseFromString(page.html, "text/html");
    const items = [...doc.querySelectorAll("h2")].slice(0, 5).map((h) => `<li><a href="/wiki/changelog">${esc(h.textContent)}</a></li>`);
    $("news").innerHTML = items.join("") || `<li class="muted">Nothing yet</li>`;
  } catch {
    $("news").innerHTML = `<li class="muted">Could not load</li>`;
  }
}

function openFactionModal() {
  pickedFaction = hero.faction ?? pickedFaction ?? factions[0].id;
  const hasHero = Boolean(hero.factionHero);
  $("faction-modal-title").textContent = hasHero ? "Change faction or hero" : "Choose a faction and a hero";
  $("faction-modal-hint").textContent = hasHero
    ? "You can change at any time outside battle, for free. A new hero of the same faction keeps the army; changing the faction replaces the army with the new faction's starter army."
    : "The faction decides your hero and troops. You can change the faction and hero later.";
  $("faction-close").classList.toggle("hidden", !hasHero);
  $("faction-error").textContent = "";
  renderFactionModal();
  $("faction-modal").classList.remove("hidden");
}

/** Who a hero's army bonus works on, in words: unit names, "whole army" or "all enemy stacks". */
function bonusUnits(h, f) {
  const b = h.bonus;
  if (!b) return "";
  const note = b.effect ? "" : " (not active in battle yet)";
  if (b.enemies) return `All enemy stacks${note}`;
  if (!b.tags.length) return `Whole army${note}`;
  const names = f.tiers.flatMap((t) => t.units).filter((u) => b.tags.some((t) => u.tags.includes(t))).map((u) => u.name);
  return `Applies to: ${names.join(", ")}${note}`;
}

function renderFactionModal() {
  $("faction-tabs").innerHTML = factions.map((f) => `<button type="button" class="faction-tab ${f.id === pickedFaction ? "active" : ""}"
      style="--fc:${f.color}" data-faction="${f.id}">
      <span class="banner"></span><b>${esc(f.name)}</b><small>${esc(f.motto)}</small></button>`).join("");
  const f = factionOf(pickedFaction);
  const preview = f.tiers.map((t) => t.units[0]);
  $("faction-body").innerHTML = `
    <p class="faction-desc">${esc(f.description)}</p>
    <div class="hero-choices">${f.heroes.map((h) => `
      <article class="hero-choice ${h.id === hero.factionHero ? "current" : ""}" style="--fc:${f.color}">
        <div class="token big">${hbPortrait(h, f)}</div>
        <b>${esc(h.name)}</b><span class="muted">${esc(h.title)}</span>
        <p>${esc(h.description)}</p>
        <div class="relic-line" title="${esc(h.relic.description)}">🗡️ ${esc(h.relic.name)}</div>
        <div class="muted">${esc(h.relic.description)}</div>
        <div class="bonus-line">★ ${esc(h.armyBonus)}</div>
        <div class="muted bonus-units">${esc(bonusUnits(h, f))}</div>
        <button type="button" class="btn-primary" data-hero="${h.id}" ${h.id === hero.factionHero ? "disabled" : ""}>
          ${h.id === hero.factionHero ? "Your hero" : f.id === hero.faction || !hero.faction ? "Choose" : "Change faction"}</button>
      </article>`).join("")}</div>
    <h3 class="section-title">Faction troops</h3>
    <div class="army-strip preview">${preview.map((u) => `<div class="slot" title="${esc(u.name)}">${hbFigure(u, f)}<span class="slot-tier">${ROMAN_TIER[u.tier]}</span></div>`).join("")}</div>`;
}

$("faction-tabs").onclick = (e) => {
  const id = e.target.closest("button")?.dataset.faction;
  if (!id) return;
  pickedFaction = id;
  renderFactionModal();
};

$("faction-body").onclick = async (e) => {
  const heroId = e.target.closest("button")?.dataset.hero;
  if (!heroId) return;
  const changesFaction = hero.faction && hero.faction !== pickedFaction;
  if (changesFaction && !confirm(`Change faction to "${factionOf(pickedFaction).name}"? Your current army will be replaced with the new faction's starter army.`)) return;
  $("faction-error").textContent = "";
  try {
    const data = await api("/api/hero/faction", { faction: pickedFaction, hero: heroId });
    hero = { ...hero, ...data.hero };
    $("faction-modal").classList.add("hidden");
    render();
  } catch (err) {
    $("faction-error").textContent = err.message;
  }
};

$("faction-close").onclick = () => $("faction-modal").classList.add("hidden");
$("change-hero").onclick = openFactionModal;
$("change-faction").onclick = openFactionModal;
$("side-change").onclick = openFactionModal;
