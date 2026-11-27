// Deterministic random numbers: one seeded generator per run, so a shot
// pose or a playtest renders the same frame every time it is opened.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A small helper for picking from a list with a seeded generator.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// Integer in [min, max] from a seeded generator.
export function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
