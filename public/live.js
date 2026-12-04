// Live battles: every battle going on now (bot and PvP), with a button to watch it as a spectator.
// The list refreshes when a battle starts or ends (a "live-battles" event over the chat socket) and every 15 s.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let factions = [];
  let filter = "all";
  let battles = [];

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

  const minutesAgo = (iso) => {
    const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    return m < 1 ? "just started" : `started ${m} min ago`;
  };

  function fighter(u) {
    const hp = u.maxHp ? Math.round((u.hp / u.maxHp) * 100) : 0;
    return `<span><b>${esc(u.name ?? "Unknown")}</b> <span class="muted">Lv. ${esc(u.level ?? "?")}</span>
      <span class="live-hp" title="Hero health ${esc(u.hp)} / ${esc(u.maxHp)}"><i style="width:${hp}%"></i></span></span>`;
  }

  function item(b) {
    const action = b.own
      ? `<a class="btn btn-sm" href="/battle">Your battle</a>`
      : `<a class="btn btn-primary btn-sm" href="/watch?id=${b.id}">👁 Watch</a>`;
    const watching = b.spectators ? ` · 👁 ${b.spectators} watching` : "";
    return `<li class="history-item live live-item">
      <div class="history-face">${portrait(b.left.figure)}</div>
      <div class="history-main">
        <div class="live-vs">${fighter(b.left)} <span class="muted">vs</span> ${fighter(b.right)}</div>
        <div class="muted history-meta"><span class="history-mode ${b.mode}">${b.mode === "pvp" ? "PvP 1×1" : "Vs bot"}</span>
          · round ${esc(b.rounds)} · ${minutesAgo(b.createdAt)}${watching}</div>
      </div>
      <div class="history-face">${portrait(b.right.figure)}</div>
      <div class="history-action">${action}</div>
    </li>`;
  }

  function render() {
    const shown = battles.filter((b) => filter === "all" || b.mode === filter);
    $("live-list").innerHTML = shown.map(item).join("");
    $("live-empty").classList.toggle("hidden", shown.length > 0);
  }

  let loading = false;
  async function load() {
    if (loading) return;
    loading = true;
    try {
      battles = (await api("/api/battle/live")).battles;
      $("error").textContent = "";
      render();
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
    render();
  };

  window.addEventListener("hb:ws", (e) => { if (e.detail.type === "live-battles") load(); });
  setInterval(() => { if (!document.hidden) load(); }, 15000);

  (async () => {
    factions = (await api("/api/factions").catch(() => ({ factions: [] }))).factions;
    load();
  })();
})();
