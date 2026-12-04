/**
 * Battles saved before 0.15.1 have 1-cell heroes. When such a battle is loaded, each hero grows to the
 * 2 × 2 square of new battles, at the first spot around it where the whole square fits (towards its own
 * side of the field first). A hero with no room keeps 1 cell and is tried again on the next load.
 */
import { bodyAt, HERO_SIZE, type BattleState, type Side } from "./battle.js";

function fits(state: BattleState, side: Side, x: number, y: number): boolean {
  for (let dy = 0; dy < HERO_SIZE; dy++) {
    for (let dx = 0; dx < HERO_SIZE; dx++) {
      const cx = x + dx;
      const cy = y + dy;
      if (cx < 0 || cy < 0 || cx >= state.width || cy >= state.height) return false;
      if (state.obstacles.some(([ox, oy]) => ox === cx && oy === cy)) return false;
      const body = bodyAt(state, cx, cy);
      if (body && !("hero" in body && body.hero === side)) return false;
    }
  }
  return true;
}

/** How far (in cells) a hero may shift to find room for its square. */
const MAX_SHIFT = 2;

/**
 * Grows old 1-cell heroes to 2 × 2 in place; does nothing for new or finished battles. Same result every time.
 * The square goes where it covers the hero's old cell if possible, otherwise at the nearest free spot within
 * MAX_SHIFT cells (in old army battles the army stood right next to the hero), preferring its own half of the field.
 */
export function upgradeHeroSize(state: BattleState): BattleState {
  if (state.status !== "active") return state;
  for (const side of ["player", "bot"] as const) {
    const u = state.units[side];
    if (u.size !== undefined) continue;
    const toward = side === "player" ? -1 : 1; // the hero's own edge of the field
    let best: { x: number; y: number; score: number } | null = null;
    for (let y = u.y - MAX_SHIFT - 1; y <= u.y + MAX_SHIFT; y++) {
      for (let x = u.x - MAX_SHIFT - 1; x <= u.x + MAX_SHIFT; x++) {
        // Distance from the old cell to the square (0 = the square covers it).
        const gap = Math.max(Math.max(0, x - u.x, u.x - (x + HERO_SIZE - 1)), Math.max(0, y - u.y, u.y - (y + HERO_SIZE - 1)));
        if (gap > MAX_SHIFT || !fits(state, side, x, y)) continue;
        const score = gap * 100 + (x - u.x) * toward * -1 + Math.abs(y - u.y) * 0.1;
        if (!best || score < best.score) best = { x, y, score };
      }
    }
    if (!best) continue;
    u.x = best.x;
    u.y = best.y;
    u.size = HERO_SIZE;
  }
  return state;
}
