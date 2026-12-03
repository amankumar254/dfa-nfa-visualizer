/**
 * ID helpers. State and transition ids must be stable and unique (plan section 7).
 */

/** Returns the smallest "<prefix><n>" not present in `existing`. Example: q0, q1, q2... */
export function nextId(prefix, existing) {
  const used = new Set(existing);
  let n = 0;
  while (used.has(`${prefix}${n}`)) n += 1;
  return `${prefix}${n}`;
}

/** Creates a random-enough id for user created automata. */
export function makeAutomatonId() {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
