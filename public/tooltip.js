// UI kit tooltip: one floating tip for every [data-tip] element on the page.
// Hover with a mouse, tap (focus) on a phone. Styles: .float-tip in ui-kit.css.
(() => {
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
})();
