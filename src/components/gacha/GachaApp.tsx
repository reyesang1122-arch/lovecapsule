"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PITY, PullResult, pullSingle, pullTen } from "@/lib/gacha";
import {
  SaveData,
  emptySave,
  loadSave,
  saveSave,
  ownedSet,
  recordCard,
} from "@/lib/collection";
import { track } from "@/lib/analytics";
import { trackVisit, trackPull } from "@/lib/metrics";
import { ECON, spend } from "@/lib/economy";
import Machine from "./Machine";
import RevealOverlay from "./RevealOverlay";
import Collection from "./Collection";
import RateModal from "./RateModal";
import HeartsBar from "./HeartsBar";
import HeartsSheet from "./HeartsSheet";
import ConversionCTA from "@/components/ConversionCTA";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function GachaApp() {
  const [mounted, setMounted] = useState(false);
  const [save, setSave] = useState<SaveData>(emptySave);
  const [rolling, setRolling] = useState(false);
  const [results, setResults] = useState<PullResult[] | null>(null);
  const [rateOpen, setRateOpen] = useState(false);
  const [heartsOpen, setHeartsOpen] = useState(false);

  // keep the latest save available inside the async pull (avoid stale closures
  // and React 18 StrictMode double-invoking a setState updater)
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const visitedRef = useRef(false);
  useEffect(() => {
    setSave(loadSave());
    setMounted(true);
    // guard against React StrictMode invoking this effect twice in dev,
    // so a single page load counts as exactly one visit
    if (!visitedRef.current) {
      visitedRef.current = true;
      trackVisit();
      void track("landing_view", { metadata: { app: "lovecapsule" } });
    }
  }, []);

  const pull = useCallback(
    async (count: 1 | 10) => {
      if (rolling) return;
      setResults(null);
      setRolling(true);
      trackPull(count);
      void track("test_started", { metadata: { count } });

      await sleep(950); // machine dispense animation

      const prev = saveRef.current;
      const pity = { ...prev.pity };
      const owned = ownedSet(prev);
      const drawn: PullResult[] =
        count === 10 ? pullTen(pity, owned) : [pullSingle(pity, owned)];

      const next: SaveData = {
        owned: { ...prev.owned },
        firstSeen: { ...prev.firstSeen },
        totalPulls: prev.totalPulls + drawn.length,
        pity,
      };
      for (const r of drawn) recordCard(next, r.card.id);

      saveRef.current = next;
      setSave(next);
      saveSave(next);
      setResults(drawn);
      setRolling(false);
      void track("test_completed", {
        metadata: {
          count,
          best: drawn.reduce((b, r) => (rank(r) > rank(b) ? r : b)).card.rarity,
        },
      });
    },
    [rolling]
  );

  // gate every pull behind the 爱心 economy; open the earn sheet if short
  const clickPull = useCallback(
    (count: 1 | 10) => {
      if (rolling) return;
      const w = spend(count);
      if (!w) {
        setHeartsOpen(true);
        return;
      }
      void pull(count);
    },
    [rolling, pull]
  );

  const ssrLeft = Math.max(0, PITY.ssr - save.pity.sinceSSR);
  const urLeft = Math.max(0, PITY.ur - save.pity.sinceUR);

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center px-4 pb-16 pt-8">
      {/* top bar: brand chip + hearts wallet */}
      <div className="flex w-full items-center justify-between">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/70 py-1 pl-1 pr-3 text-[11px] font-bold text-fuchsia-600 shadow-sm ring-1 ring-white/60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lovecapsule-logo-round.png" alt="" width={20} height={20} className="h-5 w-5" />
          命定恋爱扭蛋
        </div>
        {mounted && <HeartsBar onOpen={() => setHeartsOpen(true)} />}
      </div>

      {/* hero */}
      <header className="mt-5 text-center">
        <h1 className="text-3xl font-black tracking-tight text-ink">LoveCapsule</h1>
        <p className="mt-1 text-sm font-medium text-slate-500">
          扭一扭，遇见今天命中注定的TA
        </p>
      </header>

      {/* machine */}
      <div className="mt-6">
        <Machine rolling={rolling} />
      </div>

      {/* pull buttons */}
      <div className="mt-7 grid w-full grid-cols-2 gap-3">
        <button
          onClick={() => clickPull(1)}
          disabled={rolling}
          className="group relative overflow-hidden rounded-2xl bg-white py-3.5 text-base font-black text-fuchsia-600 shadow-lg ring-1 ring-fuchsia-100 transition active:scale-[0.97] disabled:opacity-60"
        >
          单抽 ×1
          <span className="block text-[11px] font-semibold text-slate-400">❤️ {ECON.COST_SINGLE}</span>
        </button>
        <button
          onClick={() => clickPull(10)}
          disabled={rolling}
          className="group relative overflow-hidden rounded-2xl py-3.5 text-base font-black text-white shadow-xl transition active:scale-[0.97] disabled:opacity-60"
          style={{ background: "linear-gradient(135deg,#ff7eb3 0%,#ff5e9a 45%,#a86bff 100%)" }}
        >
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition group-hover:translate-x-full" />
          十连 ×10
          <span className="block text-[11px] font-semibold text-white/80">❤️ {ECON.COST_TEN} · 必出 SR+</span>
        </button>
      </div>

      {/* pity + meta row */}
      {mounted && (
        <div className="mt-3 flex w-full items-center justify-between gap-2 text-[11px] text-slate-500">
          <button
            onClick={() => setRateOpen(true)}
            className="rounded-full bg-white/60 px-2.5 py-1 font-bold ring-1 ring-white/60 transition active:scale-95"
          >
            概率 & 保底
          </button>
          <div className="font-medium tabular-nums">
            已抽 <b className="text-ink">{save.totalPulls}</b> 次 · SSR保底 {ssrLeft} · UR保底 {urLeft}
          </div>
        </div>
      )}

      {/* collection */}
      <div className="mt-10 w-full">
        {mounted ? (
          <Collection save={save} />
        ) : (
          <div className="h-40 animate-pulse rounded-3xl bg-white/50" />
        )}
      </div>

      {/* 心语 conversion CTA (from kit) */}
      <div className="w-full">
        <ConversionCTA />
      </div>

      <footer className="mt-10 text-center text-[11px] text-slate-400">
        LoveCapsule · 仅供娱乐 · 由 心语 AI 情侣辅导师 出品
      </footer>

      {/* overlays */}
      {results && (
        <RevealOverlay
          results={results}
          busy={rolling}
          onAgain={(c) => clickPull(c)}
          onClose={() => setResults(null)}
        />
      )}
      <RateModal open={rateOpen} onClose={() => setRateOpen(false)} />
      <HeartsSheet
        open={heartsOpen}
        onClose={() => setHeartsOpen(false)}
        onWalletChange={() => {}}
      />
    </main>
  );
}

function rank(r: PullResult): number {
  // local import-free rarity rank
  const order: Record<string, number> = { N: 1, R: 2, SR: 3, SSR: 4, UR: 5 };
  return order[r.card.rarity] ?? 0;
}
