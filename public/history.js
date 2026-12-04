// Battle history: the hero's own battles (bot and PvP), newest first, with a link to watch each replay.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let factions = [];
  let filter = "all";
  let oldest = null;
  let loading = false;

  async function api(path) {
    const res = await fetch(path);
    if (res.status === 401) location.assign("/login");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Error");
    return data;
  }

  function portrait(fig) {
    const f = fig && factions.find((x) => x.id === fig.faction);
    const h = f?.heroes.find((x) => x.id === fig.hero);
    return h ? hbPortrait(h, f) : `<span class="glyph">⚔</span>`;
  }

  const when = (iso) => {
    const d = new Date(iso);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  };

  function item(b) {
    const result = b.status === "won" ? ["win", "Victory"] : b.status === "lost" ? ["loss", "Defeat"] : ["live", "In progress"];
    const action = b.status === "active"
      ? `<a class="btn btn-sm" href="/battle">To the battle</a>`
      : b.replay
        ? `<a class="btn btn-primary btn-sm" href="/replay?id=${b.id}">▶ Watch</a>`
        : `<span class="muted" title="This battle was played before replays were added">No replay</span>`;
    const rewards = [
      b.experience != null ? `+${b.experience} XP` : "",
      b.guild ? `+${b.guild.points} ${esc(b.guild.name)}` : "",
    ].filter(Boolean).join(" · ");
    return `<li class="history-item ${result[0]}">
      <div class="history-face">${portrait(b.opponent.figure)}</div>
      <div class="history-main">
        <div><span class="history-result">${result[1]}</span> <span class="muted">vs</span>
          <b>${esc(b.opponent.name ?? "Unknown")}</b> <span class="muted">Lv. ${esc(b.opponent.level ?? "?")}${b.opponent.className ? ` · ${esc(b.opponent.className)}` : ""}</span></div>
        <div class="muted history-meta"><span class="history-mode ${b.mode}">${b.mode === "pvp" ? "PvP 1×1" : "Vs bot"}</span>
          · ${when(b.createdAt)}${b.rounds ? ` · ${b.rounds} rounds` : ""}${rewards ? ` · ${rewards}` : ""}</div>
      </div>
      <div class="history-action">${action}</div>
    </li>`;
  }

  async function load(reset) {
    if (loading) return;
    loading = true;
    $("error").textContent = "";
    try {
      if (reset) { oldest = null; $("history-list").innerHTML = ""; }
      const q = new URLSearchParams();
      if (oldest) q.set("before", String(oldest));
      if (filter !== "all") q.set("mode", filter);
      const data = await api(`/api/battle/history?${q}`);
      $("history-list").insertAdjacentHTML("beforeend", data.battles.map(item).join(""));
      if (data.battles.length) oldest = data.battles[data.battles.length - 1].id;
      $("history-more").classList.toggle("hidden", !data.more);
      $("history-empty").classList.toggle("hidden", Boolean($("history-list").children.length));
    } catch (err) {
      $("error").textContent = err.message;
    } finally {
      loading = false;
    }
  }

  document.querySelector(".history-filters").onclick = (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn || btn.dataset.filter === filter) return;
    filter = btn.dataset.filter;
    for (const b of document.querySelectorAll("[data-filter]")) b.classList.toggle("on", b === btn);
    load(true);
  };
  $("history-more").onclick = () => load(false);

  (async () => {
    factions = (await api("/api/factions").catch(() => ({ factions: [] }))).factions;
    load(true);
  })();
})();
