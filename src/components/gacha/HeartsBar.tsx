"use client";

import { useEffect, useState } from "react";
import { ECON, Wallet, loadWallet, nextRegenSeconds, subscribeWallet } from "@/lib/economy";

function fmt(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Self-contained hearts balance + regen ticker. Owns its own 1s interval so the
 *  rest of the app doesn't re-render every second. */
export default function HeartsBar({ onOpen }: { onOpen: () => void }) {
  const [wallet, setWallet] = useState<Wallet | null>(null);

  useEffect(() => {
    const refresh = () => setWallet(loadWallet());
    refresh();
    const id = window.setInterval(refresh, 1000);
    const unsub = subscribeWallet(refresh);
    return () => {
      window.clearInterval(id);
      unsub();
    };
  }, []);

  const hearts = wallet?.hearts ?? 0;
  const regen = wallet ? nextRegenSeconds(wallet) : null;
  const full = hearts >= ECON.CAP;

  return (
    <button
      onClick={onOpen}
      className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 shadow-sm ring-1 ring-white/60 backdrop-blur transition active:scale-95"
    >
      <span className="text-base leading-none">❤️</span>
      <span className="text-base font-black tabular-nums text-ink">{hearts}</span>
      {!full && regen != null && (
        <span className="text-[10px] font-semibold text-slate-400">+1 · {fmt(regen)}</span>
      )}
      <span className="ml-0.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-2 py-0.5 text-[11px] font-black text-white">
        + 获取
      </span>
    </button>
  );
}
