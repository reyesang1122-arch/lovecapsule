"use client";

import { useCallback, useEffect, useState } from "react";

const UNLOCK_KEY = "lovecapsule_dash_pw";

interface Scope {
  f_visit: number;
  f_play: number;
  f_collection: number;
  f_xinyu: number;
  visits: number;
  pulls: number;
  draws: number;
  collection_views: number;
  xinyu_clicks: number;
  share_clicks: number;
}
interface ApiData {
  total: Scope | null;
  today: Scope | null;
}

const EMPTY: Scope = {
  f_visit: 0,
  f_play: 0,
  f_collection: 0,
  f_xinyu: 0,
  visits: 0,
  pulls: 0,
  draws: 0,
  collection_views: 0,
  xinyu_clicks: 0,
  share_clicks: 0,
};

export default function Dashboard() {
  const [pw, setPw] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ApiData | null>(null);
  const [scope, setScope] = useState<"today" | "total">("total");

  const fetchData = useCallback(async (password: string): Promise<boolean> => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch(`/api/metrics?pw=${encodeURIComponent(password)}`, { cache: "no-store" });
      if (res.status === 401) {
        setErr("密码错误");
        return false;
      }
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setErr(j.error === "supabase_not_configured" ? "服务器未配置 Supabase" : "读取失败，请稍后再试");
        return false;
      }
      setData((await res.json()) as ApiData);
      return true;
    } catch {
      setErr("网络错误");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // restore session
  useEffect(() => {
    const saved = typeof window !== "undefined" ? sessionStorage.getItem(UNLOCK_KEY) : null;
    if (saved) {
      setPw(saved);
      fetchData(saved).then((ok) => ok && setUnlocked(true));
    }
  }, [fetchData]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await fetchData(pw);
    if (ok) {
      setUnlocked(true);
      try {
        sessionStorage.setItem(UNLOCK_KEY, pw);
      } catch {
        /* ignore */
      }
    }
  }

  if (!unlocked) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center p-6">
        <form
          onSubmit={submit}
          className="w-full max-w-xs rounded-3xl bg-white/80 p-7 shadow-xl ring-1 ring-white/60 backdrop-blur"
        >
          <div className="text-center">
            <div className="text-3xl">🔒</div>
            <h1 className="mt-2 text-lg font-black text-ink">数据看板</h1>
            <p className="mt-1 text-xs text-slate-500">请输入访问密码</p>
          </div>
          <input
            type="password"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setErr(null);
            }}
            autoFocus
            placeholder="密码"
            className={`mt-5 w-full rounded-2xl border px-4 py-3 text-center text-base outline-none transition ${
              err ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white focus:border-fuchsia-400"
            }`}
          />
          {err && <p className="mt-2 text-center text-xs font-semibold text-rose-500">{err}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-2xl bg-ink py-3 text-sm font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "验证中…" : "进入"}
          </button>
        </form>
      </main>
    );
  }

  const s: Scope = (scope === "today" ? data?.today : data?.total) ?? EMPTY;

  return (
    <main className="mx-auto w-full max-w-md px-4 pb-16 pt-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-ink">数据看板</h1>
          <p className="text-xs text-slate-500">LoveCapsule 用户漏斗 · 实时</p>
        </div>
        <button
          onClick={() => fetchData(pw)}
          disabled={loading}
          className="rounded-full bg-white/70 px-3 py-1.5 text-xs font-bold text-slate-500 ring-1 ring-white/60 transition active:scale-95 disabled:opacity-50"
        >
          {loading ? "…" : "↻ 刷新"}
        </button>
      </header>

      <div className="mt-4 inline-flex rounded-full bg-white/60 p-1 ring-1 ring-white/60">
        {(["total", "today"] as const).map((sc) => (
          <button
            key={sc}
            onClick={() => setScope(sc)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              scope === sc ? "bg-ink text-white shadow" : "text-slate-500"
            }`}
          >
            {sc === "total" ? "累计" : "今日"}
          </button>
        ))}
      </div>

      <Funnel s={s} />
      <StatGrid s={s} />

      <p className="mt-6 text-center text-[11px] leading-relaxed text-slate-400">
        漏斗「人数」按浏览器去重（distinct session）——同一人多次刷新只算 1 人，统计的是所有访客的真实数据。
      </p>
    </main>
  );
}

const FUNNEL: { key: keyof Scope; label: string; emoji: string; color: string }[] = [
  { key: "f_visit", label: "访问", emoji: "👀", color: "#7fc0ff" },
  { key: "f_play", label: "抽卡", emoji: "🎰", color: "#ff7eb3" },
  { key: "f_collection", label: "查看图鉴", emoji: "📖", color: "#a86bff" },
  { key: "f_xinyu", label: "点击心语", emoji: "💞", color: "#ff5e9a" },
];

function pctStr(n: number): string {
  return `${(n * 100).toFixed(n >= 0.1 ? 0 : 1)}%`;
}

function Funnel({ s }: { s: Scope }) {
  const top = s[FUNNEL[0].key] || 0;
  return (
    <section className="mt-5 rounded-3xl bg-white/70 p-5 shadow-sm ring-1 ring-white/60 backdrop-blur">
      <h2 className="text-sm font-black text-ink">转化漏斗（独立访客）</h2>
      <div className="mt-4 space-y-2.5">
        {FUNNEL.map((layer, i) => {
          const count = s[layer.key];
          const prev = i === 0 ? count : s[FUNNEL[i - 1].key];
          const widthPct = top > 0 ? Math.max((count / top) * 100, count > 0 ? 8 : 2) : 2;
          const overall = top > 0 ? count / top : 0;
          const step = prev > 0 ? count / prev : 0;
          return (
            <div key={layer.key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-bold text-ink">
                  {layer.emoji} {layer.label}
                </span>
                <span className="text-slate-400">
                  {i > 0 && <span className="mr-1.5">环比 {pctStr(step)}</span>}
                  <span className="font-bold text-slate-500">占比 {pctStr(overall)}</span>
                </span>
              </div>
              <div className="relative h-9 overflow-hidden rounded-xl bg-slate-100">
                <div
                  className="flex h-full items-center justify-end rounded-xl px-3 transition-all duration-700"
                  style={{ width: `${widthPct}%`, background: `linear-gradient(90deg, ${layer.color}cc, ${layer.color})` }}
                >
                  <span className="text-sm font-black tabular-nums text-white drop-shadow">{count}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StatGrid({ s }: { s: Scope }) {
  const perPlayer = s.f_play > 0 ? (s.draws / s.f_play).toFixed(1) : "0";
  const cards: { label: string; value: number | string; sub?: string }[] = [
    { label: "访问次数", value: s.visits, sub: `独立 ${s.f_visit} 人` },
    { label: "抽卡次数", value: s.pulls, sub: `${s.draws} 张卡` },
    { label: "抽卡转化", value: s.f_visit > 0 ? pctStr(s.f_play / s.f_visit) : "0%", sub: "访问→抽卡" },
    { label: "图鉴互动", value: s.collection_views, sub: `${s.f_collection} 人` },
    { label: "心语点击", value: s.xinyu_clicks, sub: `${s.f_xinyu} 人` },
    { label: "分享/保存", value: s.share_clicks, sub: `人均抽 ${perPlayer} 张` },
  ];
  return (
    <section className="mt-5">
      <h2 className="text-sm font-black text-ink">数据明细</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-white/60 backdrop-blur">
            <div className="text-xs font-semibold text-slate-400">{c.label}</div>
            <div className="mt-1 text-2xl font-black tabular-nums text-ink">{c.value}</div>
            {c.sub && <div className="mt-0.5 text-[11px] text-slate-400">{c.sub}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}
