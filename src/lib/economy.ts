// LoveCapsule — 扭蛋币「爱心 ❤️」经济系统 (localStorage)
// 抽卡消耗爱心。水龙头：① 每日免费 + 自动恢复  ② 体验心语领奖励  ③ 分享加速器。
// 首次进入发放起始爱心，让玩家先爽抽几发再感知经济。

import { todayKey } from "./metrics";

// 数值刻意压小、制造稀缺：1 爱心 = 1 抽，让人「差一点点」从而不断回来 + 去体验心语换爱心。
export const ECON = {
  CAP: 10, // 自动恢复上限（= 1 次十连）；奖励可突破此上限
  REGEN_MS: 300_000, // 每 5 分钟恢复 1 爱心（约 50 分钟回满一管）
  COST_SINGLE: 1,
  COST_TEN: 10,
  STARTER: 15, // 新手起始：1 次十连 + 5 单抽，先尝到甜头再断粮
  DAILY: 5, // 每日登录
  XINYU: 8, // 体验心语（每日 1 次）—— 最大方的水龙头，对齐获客
  SHARE: 3, // 分享（每日封顶 SHARE_CAP 次）
  SHARE_CAP: 2,
} as const;

const KEY = "lovecapsule_wallet_v3";

export interface Wallet {
  hearts: number;
  lastRegenTs: number;
  lastDaily: string; // 'YYYY-MM-DD'
  lastXinyu: string;
  shareDay: string;
  shareCount: number;
  started: boolean;
}

function emptyWallet(): Wallet {
  return {
    hearts: 0,
    lastRegenTs: Date.now(),
    lastDaily: "",
    lastXinyu: "",
    shareDay: "",
    shareCount: 0,
    started: false,
  };
}

function read(): Wallet {
  if (typeof window === "undefined") return emptyWallet();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyWallet();
    return { ...emptyWallet(), ...(JSON.parse(raw) as Partial<Wallet>) };
  } catch {
    return emptyWallet();
  }
}

function write(w: Wallet): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(w));
  } catch {
    /* ignore */
  }
}

// ---- lightweight change subscription (so the hearts UI can react instantly) ----
type Listener = () => void;
const listeners = new Set<Listener>();

/** Subscribe to wallet mutations (spend / claims). Returns an unsubscribe fn. */
export function subscribeWallet(cb: Listener): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Notified only on explicit user mutations — NOT on passive regen reads. */
function notify(): void {
  listeners.forEach((l) => l());
}

function applyRegen(w: Wallet): Wallet {
  const now = Date.now();
  if (!w.lastRegenTs) w.lastRegenTs = now;
  if (w.hearts >= ECON.CAP) {
    w.lastRegenTs = now; // don't bank a backlog while above the cap
    return w;
  }
  const gained = Math.floor((now - w.lastRegenTs) / ECON.REGEN_MS);
  if (gained > 0) {
    w.hearts = Math.min(ECON.CAP, w.hearts + gained);
    w.lastRegenTs = w.hearts >= ECON.CAP ? now : w.lastRegenTs + gained * ECON.REGEN_MS;
  }
  return w;
}

/** Load wallet with regen + first-time starter grant applied + persisted. */
export function loadWallet(): Wallet {
  const w = read();
  if (!w.started) {
    w.started = true;
    w.hearts += ECON.STARTER;
    w.lastRegenTs = Date.now();
  }
  applyRegen(w);
  write(w);
  return { ...w };
}

/** Seconds until the next heart regenerates (null if already at/above cap). */
export function nextRegenSeconds(w: Wallet): number | null {
  if (w.hearts >= ECON.CAP) return null;
  const elapsed = (Date.now() - w.lastRegenTs) % ECON.REGEN_MS;
  return Math.max(0, Math.ceil((ECON.REGEN_MS - elapsed) / 1000));
}

export function cost(count: 1 | 10): number {
  return count === 10 ? ECON.COST_TEN : ECON.COST_SINGLE;
}

export function canAfford(count: 1 | 10): boolean {
  return loadWallet().hearts >= cost(count);
}

/** Spend for a pull. Returns updated wallet, or null if not enough hearts. */
export function spend(count: 1 | 10): Wallet | null {
  const w = loadWallet();
  const c = cost(count);
  if (w.hearts < c) return null;
  w.hearts -= c;
  write(w);
  notify();
  return { ...w };
}

// ---- faucets ----

export function canClaimDaily(w: Wallet): boolean {
  return w.lastDaily !== todayKey();
}

export function claimDaily(): { wallet: Wallet; ok: boolean; amount: number } {
  const w = loadWallet();
  if (!canClaimDaily(w)) return { wallet: { ...w }, ok: false, amount: 0 };
  w.lastDaily = todayKey();
  w.hearts += ECON.DAILY;
  write(w);
  notify();
  return { wallet: { ...w }, ok: true, amount: ECON.DAILY };
}

export function canClaimXinyu(w: Wallet): boolean {
  return w.lastXinyu !== todayKey();
}

export function claimXinyu(): { wallet: Wallet; ok: boolean; amount: number } {
  const w = loadWallet();
  if (!canClaimXinyu(w)) return { wallet: { ...w }, ok: false, amount: 0 };
  w.lastXinyu = todayKey();
  w.hearts += ECON.XINYU;
  write(w);
  notify();
  return { wallet: { ...w }, ok: true, amount: ECON.XINYU };
}

export function shareLeft(w: Wallet): number {
  if (w.shareDay !== todayKey()) return ECON.SHARE_CAP;
  return Math.max(0, ECON.SHARE_CAP - w.shareCount);
}

export function claimShare(): { wallet: Wallet; ok: boolean; amount: number } {
  const w = loadWallet();
  const key = todayKey();
  if (w.shareDay !== key) {
    w.shareDay = key;
    w.shareCount = 0;
  }
  if (w.shareCount >= ECON.SHARE_CAP) return { wallet: { ...w }, ok: false, amount: 0 };
  w.shareCount += 1;
  w.hearts += ECON.SHARE;
  write(w);
  notify();
  return { wallet: { ...w }, ok: true, amount: ECON.SHARE };
}
