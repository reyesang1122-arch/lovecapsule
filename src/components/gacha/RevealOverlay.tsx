"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PullResult } from "@/lib/gacha";
import { RARITY_META, Rarity } from "@/lib/cards";
import CardView, { RarityBadge } from "./CardView";
import Capsule from "./Capsule";
import Confetti from "./Confetti";
import ShareButton from "./ShareButton";

function bestRarity(results: PullResult[]): Rarity {
  return results.reduce<Rarity>((best, r) => {
    return RARITY_META[r.card.rarity].rank > RARITY_META[best].rank ? r.card.rarity : best;
  }, "N");
}

export default function RevealOverlay({
  results,
  busy,
  onAgain,
  onClose,
}: {
  results: PullResult[];
  busy: boolean;
  onAgain: (count: 1 | 10) => void;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<"capsule" | "revealed">("capsule");
  const [flash, setFlash] = useState(false);
  const [confetti, setConfetti] = useState(false);

  const best = useMemo(() => bestRarity(results), [results]);
  const isTen = results.length > 1;
  const newCount = results.filter((r) => r.isNew).length;
  const special = RARITY_META[best].rank >= RARITY_META.SSR.rank;

  // reset when a new set of results arrives
  useEffect(() => {
    setPhase("capsule");
    setFlash(false);
    setConfetti(false);
  }, [results]);

  function open() {
    if (phase !== "capsule") return;
    setFlash(true);
    if (special) setConfetti(true);
    window.setTimeout(() => setPhase("revealed"), 420);
    window.setTimeout(() => setFlash(false), 700);
  }

  const m = RARITY_META[best];

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center">
      {/* dim backdrop */}
      <div className="absolute inset-0 bg-ink/80 backdrop-blur-md" />

      {/* rarity flash */}
      {flash && (
        <div
          className="animate-flash pointer-events-none absolute inset-0 z-[92]"
          style={{ background: `radial-gradient(circle at 50% 45%, ${m.glow}, ${m.via}00 70%)` }}
        />
      )}
      {confetti && phase === "revealed" && <Confetti count={special ? 80 : 0} />}

      {/* always-available close (so 收进图鉴 is never out of reach) */}
      {phase === "revealed" && (
        <button
          onClick={onClose}
          aria-label="收进图鉴"
          className="absolute right-4 top-4 z-[96] flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-lg font-bold text-white ring-1 ring-white/30 backdrop-blur transition active:scale-90"
        >
          ✕
        </button>
      )}

      {/* ---------- CAPSULE PHASE ---------- */}
      <AnimatePresence mode="wait">
        {phase === "capsule" && (
          <motion.button
            key="capsule"
            onClick={open}
            className="relative z-[93] flex flex-col items-center"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.3, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            <div className="animate-floaty">
              <div className={special ? "animate-shake" : ""}>
                <Capsule rarity={best} size={180} />
              </div>
            </div>
            <div className="mt-8 animate-pulse text-center text-white">
              <div className="text-lg font-black tracking-widest">点击开启</div>
              <div className="mt-1 text-xs text-white/60">
                {isTen ? "本次十连 · 共 10 颗扭蛋" : "你的命定TA 在里面"}
              </div>
            </div>
          </motion.button>
        )}

        {/* ---------- REVEALED PHASE ---------- */}
        {phase === "revealed" && (
          <motion.div
            key="revealed"
            className="no-scrollbar relative z-[93] flex max-h-[100dvh] w-full max-w-md flex-col items-center overflow-y-auto px-5 py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {isTen ? (
              <TenReveal results={results} best={best} newCount={newCount} />
            ) : (
              <SingleReveal result={results[0]} />
            )}

            {/* actions */}
            <div className="mt-5 grid w-full grid-cols-2 gap-3">
              <button
                onClick={() => onAgain(1)}
                disabled={busy}
                className="rounded-2xl bg-white/15 py-3 text-sm font-bold text-white ring-1 ring-white/30 backdrop-blur transition active:scale-95 disabled:opacity-50"
              >
                再单抽 ×1
              </button>
              <button
                onClick={() => onAgain(10)}
                disabled={busy}
                className="rounded-2xl py-3 text-sm font-black text-white shadow-lg transition active:scale-95 disabled:opacity-50"
                style={{ background: "linear-gradient(135deg,#ff7eb3,#a86bff)" }}
              >
                再十连 ×10
              </button>
            </div>
            <button
              onClick={onClose}
              className="mt-3 text-sm font-semibold text-white/70 underline-offset-4 transition hover:text-white hover:underline"
            >
              收进图鉴 →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SingleReveal({ result }: { result: PullResult }) {
  const { card, isNew } = result;
  return (
    <div className="flex flex-col items-center">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <span
          className="shimmer-text text-4xl font-black tracking-widest"
          style={{ filter: `drop-shadow(0 2px 10px ${RARITY_META[card.rarity].glow})` }}
        >
          {RARITY_META[card.rarity].label}
        </span>
      </motion.div>

      <div className="animate-card-rise mt-3 w-52">
        <CardView card={card} isNew={isNew} priority showName={false} />
      </div>

      <div className="mt-4 text-center text-white">
        <div className="flex items-center justify-center gap-2">
          <h2 className="text-2xl font-black">{card.nameZh}</h2>
          {isNew && (
            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-black tracking-widest">
              NEW
            </span>
          )}
        </div>
        <div className="mt-0.5 text-xs uppercase tracking-widest text-white/50">{card.nameEn}</div>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-white/85">
          「{card.tagline}」
        </p>
      </div>

      <ShareButton
        card={card}
        className="mt-4 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-lg transition active:scale-95"
      />
    </div>
  );
}

function TenReveal({
  results,
  best,
  newCount,
}: {
  results: PullResult[];
  best: Rarity;
  newCount: number;
}) {
  return (
    <div className="flex w-full flex-col items-center">
      <div className="flex items-center gap-2 text-white">
        <span className="text-lg font-black tracking-wide">十连结果</span>
        <RarityBadge rarity={best} size="lg" />
      </div>
      <div className="mt-1 text-xs text-white/60">
        本次获得 <b className="text-rose-300">{newCount}</b> 张新卡
      </div>

      <div className="mt-4 grid w-full grid-cols-5 gap-2">
        {results.map((r, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.5, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.05 * i, type: "spring", stiffness: 300, damping: 20 }}
          >
            <CardView card={r.card} isNew={r.isNew} showName={false} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
