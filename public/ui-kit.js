// UI kit review page: theme switch, live demos and the token swatches.
(() => {
  const $ = (id) => document.getElementById(id);
  const TOKENS = ["--panel", "--panel-2", "--inset", "--line", "--gold", "--gold-hi", "--gold-dark", "--text", "--muted",
    "--ui-success", "--ui-warning", "--ui-danger", "--ui-crimson", "--btn-bg", "--btn-fg", "--btn-bd", "--btn-disabled-bg",
    "--hp", "--mana", "--parmor", "--marmor", "--xp", "--navy"];

  function swatches() {
    const css = getComputedStyle(document.body);
    $("swatches").innerHTML = TOKENS.map((t) => {
      const v = css.getPropertyValue(t).trim();
      return v ? `<div class="swatch"><i style="background:${v}"></i><span>${t}</span></div>` : "";
    }).join("");
  }

  for (const b of document.querySelectorAll("[data-theme]")) {
    b.onclick = () => {
      document.body.classList.toggle("battle-page", b.dataset.theme === "dark");
      for (const o of document.querySelectorAll("[data-theme]")) o.classList.toggle("on", o === b);
      swatches();
    };
  }
  $("kit-toggle").onclick = (e) => {
    const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
    e.currentTarget.setAttribute("aria-pressed", String(on));
  };
  $("kit-tabs").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    for (const o of $("kit-tabs").children) o.classList.toggle("active", o === b);
  };
  $("kit-range").oninput = (e) => { $("kit-range-val").textContent = e.target.value; };
  swatches();
})();
