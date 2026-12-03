/**
 * Default positions for states that have no stored coordinates.
 * Coordinates are presentation metadata only (plan section 7).
 */

/** Grid position for the n-th state: four columns, then a new row. */
export function defaultPosition(index) {
  return { x: 100 + (index % 4) * 200, y: 120 + Math.floor(index / 4) * 170 };
}

/** Fills in missing or invalid coordinates, leaving valid ones untouched. */
export function ensurePositions(states) {
  return states.map((state, i) => {
    const ok = Number.isFinite(state.x) && Number.isFinite(state.y);
    return ok ? state : { ...state, ...defaultPosition(i) };
  });
}
