"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CARDS,
  TOTAL_CARDS,
  Category,
  Card,
  CATEGORY_META,
  RARITY_META,
  RARITY_ORDER,
} from "@/lib/cards";
import { SaveData } from "@/lib/collection";
import { trackCollectionView } from "@/lib/metrics";
import { track } from "@/lib/analytics";
import CardView, { RarityBadge } from "./CardView";
import ShareButton from "./ShareButton";

type Filter = "all" | Category;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "boyfriend", label: "💙 男友" },
  { key: "girlfriend", label: "💗 女友" },
  { key: "couple", label: "💞 情侣" },
];

export default function Collection({ save }: { save: SaveData }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [detail, setDetail] = useState<Card | null>(null);

  const ownedCount = useMemo(
    () => CARDS.filter((c) => (save.owned[c.id] ?? 0) > 0).length,
    [save]
  );
  const pct = Math.round((ownedCount / TOTAL_CARDS) * 100);

  const list = useMemo(
    () => (filter === "all" ? CARDS : CARDS.filter((c) => c.category === filter)),
    [filter]
  );

  // rarity tally
  const tally = useMemo(() => {
    const t: Record<string, { owned: number; total: number }> = {};
    for (const r of RARITY_ORDER) t[r] = { owned: 0, total: 0 };
    for (const c of CARDS) {
      t[c.rarity].total += 1;
      if ((save.owned[c.id] ?? 0) > 0) t[c.rarity].owned += 1;
    }
    return t;
  }, [save]);

  return (
    <section className="mx-auto w-full max-w-md">
      {/* progress */}
      <div className="rounded-3xl bg-white/70 p-5 shadow-sm ring-1 ring-white/60 backdrop-blur">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-black text-ink">恋爱图鉴</h2>
            <p className="text-xs text-slate-500">收集你抽到的每一段心动</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-fuchsia-600">
              {ownedCount}
              <span className="text-base text-slate-400">/{TOTAL_CARDS}</span>
            </div>
            <div className="text-xs font-bold text-slate-400">{pct}% 完成</div>
          </div>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: "linear-gradient(90deg,#ff7eb3,#a86bff)" }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {RARITY_ORDER.map((r) => (
            <div
              key={r}
              className="flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 text-[11px] font-bold"
            >
              <RarityBadge rarity={r} size="sm" />
              <span className="tabular-nums text-slate-500">
                {tally[r].owned}/{tally[r].total}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* filter tabs */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
              filter === f.key
                ? "bg-ink text-white shadow"
                : "bg-white/70 text-slate-500 ring-1 ring-white/60"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* grid */}
      <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {list.map((c) => {
          const count = save.owned[c.id] ?? 0;
          const locked = count === 0;
          return (
            <button
              key={c.id}
              onClick={() => {
                if (locked) return;
                trackCollectionView();
                void track("collection_view", { metadata: { card: c.id } });
                setDetail(c);
              }}
              className={locked ? "cursor-default" : "transition active:scale-95"}
            >
              <CardView card={c} locked={locked} count={count} showName />
            </button>
          );
        })}
      </div>

      {/* detail modal */}
      <AnimatePresence>
        {detail && (
          <DetailModal card={detail} count={save.owned[detail.id] ?? 0} onClose={() => setDetail(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

function DetailModal({
  card,
  count,
  onClose,
}: {
  card: Card;
  count: number;
  onClose: () => void;
}) {
  const m = RARITY_META[card.rarity];
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-md" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-xs"
        initial={{ scale: 0.85, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.85, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      >
        <div className="mx-auto w-56">
          <CardView card={card} showName={false} priority />
        </div>
        <div
          className="mt-4 rounded-3xl p-5 text-center text-white shadow-xl"
          style={{ background: `linear-gradient(160deg, ${m.via}, ${m.to})` }}
        >
          <div className="flex items-center justify-center gap-2">
            <RarityBadge rarity={card.rarity} size="lg" />
            <h3 className="text-xl font-black">{card.nameZh}</h3>
          </div>
          <div className="mt-0.5 text-[11px] uppercase tracking-widest text-white/60">
            {card.nameEn} · 拥有 ×{count}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/90">「{card.tagline}」</p>
          <ShareButton
            card={card}
            className="mt-4 w-full rounded-2xl bg-white py-2.5 text-sm font-bold text-ink shadow transition active:scale-95"
          />
        </div>
        <button
          onClick={onClose}
          className="mx-auto mt-3 block text-sm font-semibold text-white/80 hover:text-white"
        >
          关闭
        </button>
      </motion.div>
    </motion.div>
  );
}
