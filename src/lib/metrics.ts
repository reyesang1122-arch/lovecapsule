// LoveCapsule — 漏斗埋点统计 (localStorage, 单浏览器)
// 每个事件发生 +1。同时维护「累计」与「按天」两个维度。
// 漏斗层用 session-reach 计数：同一次访问内某阶段首次触发才 +1，
// 这样 访问 ≥ 抽卡 ≥ 图鉴 ≥ 心语，转化率才有意义。

const KEY = "lovecapsule_metrics_v3";

export interface Bucket {
  // 原始计数（每次事件 +1）
  visits: number; // 页面访问人次
  pulls: number; // 抽卡次数（按动作：单抽/十连各算 1）
  draws: number; // 抽卡张数（十连算 10）
  pullsSingle: number;
  pullsTen: number;
  collectionViews: number; // 打开卡牌详情次数
  xinyuClicks: number; // 心语按钮点击
  shareClicks: number; // 分享/保存卡片

  // 漏斗 session-reach（每次访问内首次触发 +1）
  fVisit: number;
  fPlay: number;
  fCollection: number;
  fXinyu: number;
}

export interface MetricsStore {
  total: Bucket;
  days: Record<string, Bucket>; // 'YYYY-MM-DD' -> bucket
}

function emptyBucket(): Bucket {
  return {
    visits: 0,
    pulls: 0,
    draws: 0,
    pullsSingle: 0,
    pullsTen: 0,
    collectionViews: 0,
    xinyuClicks: 0,
    shareClicks: 0,
    fVisit: 0,
    fPlay: 0,
    fCollection: 0,
    fXinyu: 0,
  };
}

function emptyStore(): MetricsStore {
  return { total: emptyBucket(), days: {} };
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function normalizeBucket(b?: Partial<Bucket>): Bucket {
  return { ...emptyBucket(), ...(b ?? {}) };
}

export function loadMetrics(): MetricsStore {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<MetricsStore>;
    const days: Record<string, Bucket> = {};
    for (const [k, v] of Object.entries(parsed.days ?? {})) {
      days[k] = normalizeBucket(v as Partial<Bucket>);
    }
    return { total: normalizeBucket(parsed.total), days };
  } catch {
    return emptyStore();
  }
}

function save(store: MetricsStore): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* ignore */
  }
}

/** Apply a mutation to both the total bucket and today's bucket, then persist. */
function bump(fn: (b: Bucket) => void): void {
  if (typeof window === "undefined") return;
  const store = loadMetrics();
  const key = todayKey();
  if (!store.days[key]) store.days[key] = emptyBucket();
  fn(store.total);
  fn(store.days[key]);
  save(store);
}

// ---- in-memory session flags (reset on every page load / visit) ----
const session = { played: false, collection: false, xinyu: false };
function resetSession() {
  session.played = false;
  session.collection = false;
  session.xinyu = false;
}

// ---- public event hooks ----

export function trackVisit(): void {
  resetSession();
  bump((b) => {
    b.visits += 1;
    b.fVisit += 1;
  });
}

export function trackPull(count: 1 | 10): void {
  bump((b) => {
    b.pulls += 1;
    b.draws += count;
    if (count === 10) b.pullsTen += 1;
    else b.pullsSingle += 1;
    if (!session.played) b.fPlay += 1;
  });
  session.played = true;
}

export function trackCollectionView(): void {
  bump((b) => {
    b.collectionViews += 1;
    if (!session.collection) b.fCollection += 1;
  });
  session.collection = true;
}

export function trackXinyuClick(): void {
  bump((b) => {
    b.xinyuClicks += 1;
    if (!session.xinyu) b.fXinyu += 1;
  });
  session.xinyu = true;
}

export function trackShare(): void {
  bump((b) => {
    b.shareClicks += 1;
  });
}

export function resetMetrics(): MetricsStore {
  const fresh = emptyStore();
  save(fresh);
  return fresh;
}
