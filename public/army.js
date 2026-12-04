// Army screen (/army): one column per tier (kind switch, portrait, ▲ slider ▼), a big card of the
// selected unit on the right, leadership on top.
// Edits are kept as a draft and saved with one button; the server checks the same rules.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // Stat icons with names and what they mean; shown as labelled cells with a tooltip.
  const STATS = [
    { key: "hp", icon: "❤️", name: "Health", hint: "Health of one creature. A stack loses creatures as damage eats through their health." },
    { key: "attack", icon: "⚔️", name: "Attack", hint: "The more attack exceeds the target's defense, the more damage: +5% per point of difference (up to ×3)." },
    { key: "defense", icon: "🛡️", name: "Defense", hint: "Reduces damage from attacks: each point of defense above the enemy's attack means less damage." },
    { key: "damage", icon: "💥", name: "Damage", hint: "Damage of one creature per hit. A stack hits for: number of creatures × damage." },
    { key: "initiative", icon: "⏳", name: "Initiative", hint: "Who moves earlier in the turn queue: the higher, the more often it moves." },
    { key: "speed", icon: "👣", name: "Speed", hint: "How many cells the stack moves per turn." },
  ];
  const ATTRIBUTE = {
    strength: { icon: "✊", name: "Strength" },
    dexterity: { icon: "🪶", name: "Dexterity" },
    intellect: { icon: "📖", name: "Intellect" },
  };
  const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];

  let rules = null;
  let tagNames = {};
  let faction = null;
  let hero = null;
  let draft = [];
  let busy = false;

  const units = () => faction.tiers.flatMap((t) => t.units);
  const unitOf = (id) => units().find((u) => u.id === id);
  const cost = (army) => army.reduce((sum, s) => sum + (unitOf(s.unitId)?.cost ?? 0) * s.count, 0);
  const lead = () => hero.armyLimits.leadership;
  const countOf = (id) => draft.find((s) => s.unitId === id)?.count ?? 0;
  const isOpen = (tier) => hero.level >= tier.unlockLevel;
  const isDirty = () => JSON.stringify(draft) !== JSON.stringify(hero.army);

  async function api(path, body) {
    const res = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
    if (res.status === 401) location.assign("/login");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Error");
    return data;
  }

  /** Sets a stack size; keeps the army ordered by tier, drops empty stacks. */
  function setCount(unitId, count) {
    const n = Math.max(0, Math.floor(Number(count) || 0));
    const others = draft.filter((s) => s.unitId !== unitId);
    if (n > 0 && others.length >= rules.MAX_ARMY_STACKS) {
      $("army-error").textContent = `At most ${rules.MAX_ARMY_STACKS} stacks`;
      return render();
    }
    const order = units().map((u) => u.id);
    draft = (n > 0 ? [...others, { unitId, count: n }] : others).sort((a, b) => order.indexOf(a.unitId) - order.indexOf(b.unitId));
    $("army-error").textContent = "";
    render();
  }

  /** As many as fit into the leadership left (counting the current stack as free). */
  function maxFor(unitId) {
    const u = unitOf(unitId);
    const rest = lead() - cost(draft.filter((s) => s.unitId !== unitId));
    return Math.max(0, Math.floor(rest / u.cost));
  }

  function evenSplit() {
    const open = faction.tiers.filter(isOpen).map((t) => t.units.find((u) => countOf(u.id) > 0) ?? t.units[0]);
    const share = Math.floor(lead() / open.length);
    draft = open.map((u) => ({ unitId: u.id, count: Math.floor(share / u.cost) })).filter((s) => s.count > 0);
    $("army-error").textContent = "";
    render();
  }

  const tagInfo = (t) => tagNames[t] ?? { name: t, many: t, hint: "" };
  const heroDef = () => faction.heroes.find((h) => h.id === hero.factionHero);
  const bonusRule = () => heroDef()?.bonus;
  /** Does the hero's bonus boost this unit? (same rule as the server's bonusApplies) */
  const boosted = (u) => {
    const b = bonusRule();
    return Boolean(b && !b.enemies && (b.tags.length === 0 || b.tags.some((t) => u.tags.includes(t))));
  };
  const bonusTags = () => new Set(bonusRule()?.tags ?? []);

  function tagChip(t, { active = false, button = false } = {}) {
    const info = tagInfo(t);
    const cls = `tag tag-${t} ${bonusTags().has(t) ? "tag-bonus" : ""} ${active ? "active" : ""}`;
    return button
      ? `<button type="button" class="${cls}" data-filter="${t}" data-tip="${esc(info.hint)}">${esc(info.name)}</button>`
      : `<span class="${cls}" tabindex="0" data-tip="${esc(info.hint)}">${bonusTags().has(t) ? "★ " : ""}${esc(info.name)}</span>`;
  }

  /** Hero bonus box: what it does and which units of the faction it works on. */
  function bonusBox(h) {
    const b = h.bonus;
    const fits = units().filter(boosted);
    let who;
    if (b.enemies) who = "Works on all enemy stacks.";
    else if (!b.tags.length) who = "Works on the whole army.";
    else who = `Applies to: ${fits.map((u) => `<button type="button" class="link unit-link" data-pick="${u.id}">${esc(u.name)} <small>${ROMAN[u.tier]}</small></button>`).join(", ") || "none"}`;
    return `<div class="hero-bonus ${b.effect ? "" : "inactive"}">
      <div class="hero-bonus-title">★ Hero bonus: <b>${esc(h.armyBonus)}</b>${b.tags.map((t) => tagChip(t)).join("")}</div>
      <div class="hero-bonus-who">${who}</div>
      ${b.effect ? "" : `<div class="muted small">This bonus is shown only for now; it will start working in battle later.</div>`}
    </div>`;
  }

  // Which kind of a tier its column shows, and which unit the big card on the right shows.
  const variant = {};
  let selected = null;
  const tierOf = (u) => faction.tiers.find((t) => t.tier === u.tier);
  const shownIn = (t) => t.units.find((u) => u.id === variant[t.tier]) ?? t.units.find((u) => countOf(u.id) > 0) ?? t.units[0];
  function pick(id) {
    const u = unitOf(id);
    if (!u) return;
    variant[u.tier] = u.id;
    selected = u.id;
    render();
  }

  function leadershipBox() {
    const used = cost(draft);
    const free = lead() - used;
    const over = free < 0;
    const pct = Math.min(100, (used / lead()) * 100);
    return `<div class="row"><span data-tip="How many troops the hero can lead: 60 + 30 per level. Each creature costs the leadership of its tier." tabindex="0">👑 Leadership</span><b class="${over ? "over" : ""}">${used} / ${lead()}</b></div>
      <div class="xp lead-bar"><div style="width:${pct}%" class="${over ? "over" : ""}"></div></div>
      <div class="lead-free ${over ? "over" : free === 0 ? "full" : ""}">${over ? `Over the limit by ${-free} 👑` : free ? `Free: <b>${free}</b> 👑` : "All leadership is used"}</div>
      <div class="muted">Stacks: ${draft.length} / ${rules.MAX_ARMY_STACKS} · creatures: ${draft.reduce((s, x) => s + x.count, 0)}</div>`;
  }

  /** One column per tier: kind switch, portrait with the count, ▲ slider ▼, number field. */
  function tierColumn(t) {
    const open = isOpen(t);
    const u = shownIn(t);
    const n = countOf(u.id);
    const max = open ? Math.max(n, maxFor(u.id)) : 0;
    const kinds = t.units.length > 1 ? `<div class="kind-tabs k${t.units.length}" role="tablist" aria-label="Kinds of tier ${ROMAN[t.tier]}">${t.units.map((k) => {
      const c = countOf(k.id);
      return `<button type="button" role="tab" aria-selected="${k.id === u.id}" class="kind-tab ${k.id === u.id ? "active" : ""} ${c ? "has" : ""}" data-pick="${k.id}" title="${esc(k.name)}${c ? `: ${c}` : ""}">${hbFigure(k, faction)}${c ? `<span class="kind-count">${c}</span>` : ""}</button>`;
    }).join("")}</div>` : `<div class="kind-tabs single"></div>`;
    return `<div class="tier-col ${open ? "" : "locked"} ${u.id === selected ? "selected" : ""}" data-tier="${t.tier}">
      <div class="tier-head"><span class="tier-num">${ROMAN[t.tier]}</span>${open ? "" : `<small>🔒 lv. ${t.unlockLevel}</small>`}</div>
      ${kinds}
      <button type="button" class="col-portrait ${boosted(u) ? "boosted" : ""} ${n ? "in-army" : ""}" data-pick="${u.id}" title="${esc(u.name)}">
        ${hbFigure(u, faction)}<span class="slot-count" data-live-count="${u.id}">${n}</span>${boosted(u) ? `<span class="slot-star">★</span>` : ""}
      </button>
      <div class="col-name" title="${esc(u.name)}">${esc(u.name)}</div>
      ${open ? `<div class="stepper">
        <button type="button" class="step up" data-step="${u.id}" data-delta="1" aria-label="One more ${esc(u.name)}" ${n >= max ? "disabled" : ""}>▲</button>
        <input type="range" class="vslider" min="0" max="${max}" step="1" value="${n}" data-slide="${u.id}" aria-label="How many: ${esc(u.name)}" ${max === 0 ? "disabled" : ""}>
        <button type="button" class="step down" data-step="${u.id}" data-delta="-1" aria-label="One less ${esc(u.name)}" ${n <= 0 ? "disabled" : ""}>▼</button>
      </div>
      <input type="number" class="col-input" min="0" inputmode="numeric" value="${n}" data-count="${u.id}" aria-label="Number of ${esc(u.name)}">
      <div class="col-cost" data-tip="Leadership per creature" tabindex="0">👑 ${u.cost}</div>`
      : `<div class="col-locked">Unlocks at level ${t.unlockLevel}</div>`}
    </div>`;
  }

  /** Stat row for the big card: icon, name, value (with the hero bonus). */
  function statRow(u, s) {
    const fx = boosted(u) ? bonusRule()?.effect : null;
    let value = s.key === "damage" ? `${u.damage[0]}–${u.damage[1]}` : u[s.key];
    let plus = "";
    if (fx && fx.stat === s.key) {
      if (s.key === "damage" || s.key === "hp") plus = `+${Math.round(fx.value * 100)}%`;
      else plus = `${fx.value > 0 ? "+" : ""}${fx.value}`;
      if (s.key === "hp") value = Math.round(u.hp * (1 + fx.value));
      else if (s.key !== "damage") value = u[s.key] + fx.value;
    }
    const tip = `${s.name}: ${s.hint}${plus ? ` Hero bonus: ${plus}.` : ""}`;
    return `<div class="vstat ${plus ? "up" : ""}" tabindex="0" data-tip="${esc(tip)}"><span class="stat-icon">${s.icon}</span><span class="stat-name">${s.name}</span><b>${value}${plus ? ` <small>(${plus})</small>` : ""}</b></div>`;
  }

  function unitView() {
    const u = unitOf(selected) ?? shownIn(faction.tiers[0]);
    const t = tierOf(u);
    const n = countOf(u.id);
    const attr = ATTRIBUTE[u.attribute];
    const open = isOpen(t);
    return `<h3 class="uv-name">${esc(u.name)} <small>tier ${ROMAN[u.tier]}</small></h3>
      ${boosted(u) ? `<div class="uv-bonus" tabindex="0" data-tip="${esc(`Your hero's bonus: ${heroDef().armyBonus}`)}">★ ${esc(heroDef().armyBonus)}</div>` : ""}
      <div class="uv-art ${boosted(u) ? "boosted" : ""}">${hbFigure(u, faction)}</div>
      <div class="tags">${u.tags.map((tg) => tagChip(tg)).join("")}</div>
      <div class="uv-stats">${STATS.map((s) => statRow(u, s)).join("")}
        <div class="vstat" tabindex="0" data-tip="Leadership spent per creature of this kind."><span class="stat-icon">👑</span><span class="stat-name">Leadership</span><b>${u.cost}</b></div></div>
      <div class="uv-about"><b>About</b><p>${esc(u.description)}</p>
        ${attr ? `<p class="unit-attr" tabindex="0" data-tip="The stack's damage grows by 1% for each point of this hero stat above 10.">Damage scales with the hero's ${attr.icon} ${attr.name}.</p>` : ""}</div>
      <div class="uv-army">${open
        ? `In army: <b>${n}</b>${n ? ` (${n * u.cost} 👑)` : ""} <span class="uv-buttons">${n ? `<button type="button" class="link" data-set="${u.id}" data-value="0">remove</button>` : ""}<button type="button" class="btn-secondary small-btn" data-max="${u.id}" ${maxFor(u.id) === n ? "disabled" : ""}>Take max (${maxFor(u.id)})</button></span>`
        : `🔒 Unlocks at hero level ${t.unlockLevel}`}</div>`;
  }

  function slotsStrip() {
    const slots = Array.from({ length: rules.MAX_ARMY_STACKS }, (_, i) => draft[i]);
    return slots.map((s) => {
      if (!s) return `<div class="slot empty"><span>empty</span></div>`;
      const u = unitOf(s.unitId);
      return `<button type="button" class="slot ${boosted(u) ? "boosted" : ""} ${u.id === selected ? "selected" : ""}" data-pick="${u.id}" title="${esc(u.name)}">${hbFigure(u, faction)}<span class="slot-count">${s.count}</span><span class="slot-tier">${ROMAN[u.tier]}</span>${boosted(u) ? `<span class="slot-star" title="Hero bonus">★</span>` : ""}<span class="slot-name">${esc(u.name)}</span></button>`;
    }).join("");
  }

  function render() {
    const over = cost(draft) > lead();
    const h = heroDef();
    $("army-summary").innerHTML = `
      <div class="army-hero">${h ? `<div class="token big">${hbPortrait(h, faction)}</div>` : ""}
        <div class="army-hero-text"><div class="faction-name" style="--fc:${faction.color}">${esc(faction.name)}</div>
          <div><b>${esc(h?.name ?? "")}</b> <span class="muted">${esc(hero.name)}, lv. ${hero.level}</span></div>
          ${h ? bonusBox(h) : ""}</div></div>
      <div class="leadership" id="leadership">${leadershipBox()}</div>`;
    $("tier-cols").innerHTML = faction.tiers.map(tierColumn).join("");
    $("unit-view").innerHTML = unitView();
    $("army-slots").innerHTML = slotsStrip();
    $("army-save").disabled = busy || over || !isDirty();
    $("army-reset").disabled = busy || !isDirty();
    $("army-clear").disabled = busy || draft.length === 0;
  }

  /** While a slider is dragged only the numbers change; the whole screen is redrawn when it is released. */
  function liveCount(unitId, value) {
    const n = Math.max(0, Math.floor(Number(value) || 0));
    const others = draft.filter((s) => s.unitId !== unitId);
    if (n > 0 && !draft.some((s) => s.unitId === unitId) && others.length >= rules.MAX_ARMY_STACKS) return false;
    const order = units().map((u) => u.id);
    draft = (n > 0 ? [...others, { unitId, count: n }] : others).sort((a, b) => order.indexOf(a.unitId) - order.indexOf(b.unitId));
    selected = unitId;
    for (const el of document.querySelectorAll(`[data-live-count="${unitId}"]`)) el.textContent = n;
    const input = document.querySelector(`input[data-count="${unitId}"]`);
    if (input) input.value = n;
    $("leadership").innerHTML = leadershipBox();
    return true;
  }

  const onClick = (e) => {
    const d = e.target.closest("button")?.dataset ?? {};
    if (d.pick) pick(d.pick);
    if (d.step) { selected = d.step; setCount(d.step, Math.min(countOf(d.step) + Number(d.delta), Math.max(countOf(d.step), maxFor(d.step)))); }
    if (d.max) setCount(d.max, maxFor(d.max));
    if (d.set) setCount(d.set, Number(d.value));
  };
  for (const id of ["army-summary", "tier-cols", "unit-view", "army-slots"]) $(id).addEventListener("click", onClick);
  $("tier-cols").addEventListener("input", (e) => {
    const id = e.target.dataset.slide;
    if (id && !liveCount(id, e.target.value)) {
      e.target.value = 0;
      $("army-error").textContent = `At most ${rules.MAX_ARMY_STACKS} stacks`;
    }
  });
  $("tier-cols").addEventListener("change", (e) => {
    const id = e.target.dataset.count ?? e.target.dataset.slide;
    if (!id) return;
    selected = id;
    setCount(id, Math.min(Math.max(0, Number(e.target.value) || 0), Math.max(countOf(id), maxFor(id))));
  });
  $("tier-cols").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset.count) e.target.blur();
  });
  $("army-clear").onclick = () => { draft = []; $("army-error").textContent = ""; render(); };
  $("army-even").onclick = evenSplit;
  $("army-reset").onclick = () => { draft = hero.army.map((s) => ({ ...s })); $("army-error").textContent = ""; render(); };
  $("army-save").onclick = async () => {
    busy = true;
    render();
    try {
      ({ hero } = await api("/api/hero/army", { army: draft }));
      draft = hero.army.map((s) => ({ ...s }));
      $("army-error").textContent = "";
    } catch (err) {
      $("army-error").textContent = err.message;
    } finally {
      busy = false;
      render();
    }
  };
  // One floating tooltip for every [data-tip] element: hover with a mouse, tap (focus) on a phone.
  const tip = document.createElement("div");
  tip.className = "float-tip";
  tip.hidden = true;
  document.body.append(tip);
  function showTip(el) {
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8);
    const top = r.bottom + 8 + h > innerHeight ? r.top - h - 8 : r.bottom + 8;
    tip.style.left = `${left + scrollX}px`;
    tip.style.top = `${top + scrollY}px`;
  }
  const tipTarget = (e) => e.target.closest?.("[data-tip]");
  document.addEventListener("mouseover", (e) => { const el = tipTarget(e); if (el?.dataset.tip) showTip(el); });
  document.addEventListener("mouseout", (e) => { if (tipTarget(e)) tip.hidden = true; });
  document.addEventListener("focusin", (e) => { const el = tipTarget(e); if (el?.dataset.tip) showTip(el); });
  document.addEventListener("focusout", () => { tip.hidden = true; });
  window.addEventListener("beforeunload", (e) => { if (hero && isDirty()) e.preventDefault(); });

  (async () => {
    const [catalog, data] = await Promise.all([api("/api/factions"), api("/api/hero")]);
    rules = catalog.rules;
    tagNames = catalog.tags ?? {};
    hero = data.hero;
    faction = catalog.factions.find((f) => f.id === hero.faction);
    if (!faction) {
      $("no-faction").hidden = false;
      $("army-summary").innerHTML = "";
      $("recruit").hidden = true;
      return;
    }
    document.documentElement.style.setProperty("--faction", faction.color);
    draft = hero.army.map((s) => ({ ...s }));
    selected = draft[0]?.unitId ?? faction.tiers[0].units[0].id;
    render();
  })();
})();
