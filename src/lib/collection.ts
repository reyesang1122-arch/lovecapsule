// LoveCapsule — 收集进度持久化 (localStorage)

import { PityState } from "./gacha";

const STORAGE_KEY = "lovecapsule_save_v2";

export interface SaveData {
  /** cardId -> times obtained */
  owned: Record<string, number>;
  totalPulls: number;
  pity: PityState;
  /** first-seen timestamps (ms) for "NEW" ordering, optional */
  firstSeen: Record<string, number>;
}

export function emptySave(): SaveData {
  return {
    owned: {},
    totalPulls: 0,
    pity: { sinceSSR: 0, sinceUR: 0 },
    firstSeen: {},
  };
}

export function loadSave(): SaveData {
  if (typeof window === "undefined") return emptySave();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptySave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      owned: parsed.owned ?? {},
      totalPulls: parsed.totalPulls ?? 0,
      pity: {
        sinceSSR: parsed.pity?.sinceSSR ?? 0,
        sinceUR: parsed.pity?.sinceUR ?? 0,
      },
      firstSeen: parsed.firstSeen ?? {},
    };
  } catch {
    return emptySave();
  }
}

export function saveSave(data: SaveData): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore quota / private mode */
  }
}

export function resetSave(): SaveData {
  const fresh = emptySave();
  saveSave(fresh);
  return fresh;
}

export function ownedSet(data: SaveData): Set<string> {
  return new Set(Object.keys(data.owned).filter((id) => data.owned[id] > 0));
}

/** Record an obtained card into a save (mutates + returns). */
export function recordCard(data: SaveData, id: string): SaveData {
  const prev = data.owned[id] ?? 0;
  data.owned[id] = prev + 1;
  if (prev === 0) data.firstSeen[id] = Date.now();
  return data;
}
