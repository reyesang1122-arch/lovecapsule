// LoveCapsule — 扭蛋抽卡引擎
// 稀有度概率 + 双重保底（SSR 20 抽保底 / UR 80 抽保底）+ 十连必出 SR 以上。

import { CARDS, Rarity, Card, cardsByRarity, RARITY_META } from "./cards";

/** Base pull rates. Must sum to 1. SSR/UR are intentionally very rare. */
export const RATES: Record<Rarity, number> = {
  N: 0.602,
  R: 0.3,
  SR: 0.08,
  SSR: 0.012, // 1.2% — hard
  UR: 0.006, // 0.6% — rarest
};

/** Pity thresholds (counted in pulls). Long enough that SSR+ stays a real chase. */
export const PITY = {
  /** Force at least SSR by this many pulls without an SSR+ */
  ssr: 50,
  /** Force a UR by this many pulls without a UR */
  ur: 100,
};

export interface PityState {
  sinceSSR: number; // pulls since last SSR or higher
  sinceUR: number; // pulls since last UR
}

export interface PullResult {
  card: Card;
  /** true if this pull triggered a pity guarantee */
  guaranteed: boolean;
  /** true if the player did not own this card before this pull */
  isNew: boolean;
}

const WEIGHTED: Rarity[] = ["N", "R", "SR", "SSR", "UR"];

function rollRarityRaw(): Rarity {
  const r = Math.random();
  let acc = 0;
  for (const rarity of WEIGHTED) {
    acc += RATES[rarity];
    if (r < acc) return rarity;
  }
  return "N";
}

function isSSRplus(r: Rarity): boolean {
  return RARITY_META[r].rank >= RARITY_META.SSR.rank;
}

function pickCard(rarity: Rarity): Card {
  const pool = cardsByRarity(rarity);
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Roll a single rarity, mutating pity counters.
 * Returns the rarity plus whether pity kicked in.
 */
function rollOnce(pity: PityState): { rarity: Rarity; guaranteed: boolean } {
  pity.sinceSSR += 1;
  pity.sinceUR += 1;

  // Hard pity: UR
  if (pity.sinceUR >= PITY.ur) {
    pity.sinceUR = 0;
    pity.sinceSSR = 0;
    return { rarity: "UR", guaranteed: true };
  }

  let rarity = rollRarityRaw();
  let guaranteed = false;

  // Soft pity: SSR+ guarantee
  if (!isSSRplus(rarity) && pity.sinceSSR >= PITY.ssr) {
    rarity = "SSR";
    guaranteed = true;
  }

  if (rarity === "UR") {
    pity.sinceUR = 0;
    pity.sinceSSR = 0;
  } else if (isSSRplus(rarity)) {
    pity.sinceSSR = 0;
  }

  return { rarity, guaranteed };
}

/** Single pull. `owned` is the set of already-collected ids (read-only). */
export function pullSingle(pity: PityState, owned: Set<string>): PullResult {
  const { rarity, guaranteed } = rollOnce(pity);
  const card = pickCard(rarity);
  return { card, guaranteed, isNew: !owned.has(card.id) };
}

/**
 * Ten pull with 十连保底: at least one SR or above guaranteed.
 * `owned` is treated as a live set — newly pulled ids are added so that
 * "isNew" is correct across the 10 cards (no double-counting dupes).
 */
export function pullTen(pity: PityState, owned: Set<string>): PullResult[] {
  const results: PullResult[] = [];
  const seen = new Set(owned);

  for (let i = 0; i < 10; i++) {
    const { rarity, guaranteed } = rollOnce(pity);
    const card = pickCard(rarity);
    const isNew = !seen.has(card.id);
    seen.add(card.id);
    results.push({ card, guaranteed, isNew });
  }

  // Guarantee at least one SR+ in the ten.
  const hasSR = results.some((r) => RARITY_META[r.card.rarity].rank >= RARITY_META.SR.rank);
  if (!hasSR) {
    const card = pickCard("SR");
    const idx = Math.floor(Math.random() * results.length);
    results[idx] = {
      card,
      guaranteed: true,
      isNew: !owned.has(card.id) && !results.some((r, i) => i !== idx && r.card.id === card.id),
    };
  }

  return results;
}

/** Probability table for the info panel. */
export const RATE_TABLE = WEIGHTED.slice()
  .reverse()
  .map((r) => ({ rarity: r, pct: (RATES[r] * 100).toFixed(1) }));

export { CARDS };
