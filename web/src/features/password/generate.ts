/** Cryptographically secure password generation (AGENTS.md §6: crypto.getRandomValues + rejection sampling). */

export type CharsetOptions = { lower: boolean; upper: boolean; digits: boolean; symbols: boolean };

const SETS = {
  lower: "abcdefghijkmnopqrstuvwxyz",
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  digits: "23456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?",
} as const; // look-alikes (l, I, O, 0, 1) removed so passwords are easier to read and type

/** Uniform random integer in [0, max) without modulo bias. */
export function randomInt(max: number): number {
  if (max <= 0 || max > 2 ** 32) throw new RangeError("max out of range");
  const limit = Math.floor(2 ** 32 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    const v = buf[0]!;
    if (v < limit) return v % max;
  }
}

export function generatePassword(length: number, opts: CharsetOptions): string {
  const chosen = (Object.keys(SETS) as (keyof CharsetOptions)[]).filter((k) => opts[k]);
  if (chosen.length === 0) throw new Error("Choose at least one type of character.");
  if (length < chosen.length) throw new Error("Password is too short for the chosen character types.");
  const all = chosen.map((k) => SETS[k]).join("");
  // Guarantee one of each chosen type, then fill, then shuffle (Fisher–Yates).
  const chars = chosen.map((k) => SETS[k][randomInt(SETS[k].length)]!);
  while (chars.length < length) chars.push(all[randomInt(all.length)]!);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.join("");
}

/** Entropy in bits of a uniformly random password with this charset and length. */
export function entropyBits(length: number, opts: CharsetOptions): number {
  const size = (Object.keys(SETS) as (keyof CharsetOptions)[])
    .filter((k) => opts[k])
    .reduce((n, k) => n + SETS[k].length, 0);
  return size ? Math.floor(length * Math.log2(size)) : 0;
}
