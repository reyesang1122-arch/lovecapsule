"use client";

import { motion, AnimatePresence } from "framer-motion";
import { RATE_TABLE, PITY } from "@/lib/gacha";
import { RARITY_META } from "@/lib/cards";
import { RarityBadge } from "./CardView";

export default function RateModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
          >
            <h3 className="text-lg font-black text-ink">概率公示</h3>
            <p className="mt-1 text-xs text-slate-500">单抽各稀有度基础概率</p>

            <div className="mt-4 space-y-2">
              {RATE_TABLE.map(({ rarity, pct }) => {
                const m = RARITY_META[rarity];
                return (
                  <div key={rarity} className="flex items-center gap-3">
                    <RarityBadge rarity={rarity} />
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(Number(pct), 3)}%`,
                          background: `linear-gradient(90deg, ${m.via}, ${m.to})`,
                        }}
                      />
                    </div>
                    <div className="w-12 text-right text-sm font-bold tabular-nums text-ink">
                      {pct}%
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 rounded-2xl bg-fuchsia-50 p-4 text-sm leading-relaxed text-fuchsia-900">
              <div className="font-bold">保底机制</div>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[13px]">
                <li>十连必出 <b>SR</b> 或以上</li>
                <li>累计 <b>{PITY.ssr}</b> 抽未出 SSR+，下一抽必为 <b>SSR</b></li>
                <li>累计 <b>{PITY.ur}</b> 抽未出 UR，下一抽必为 <b>UR</b></li>
              </ul>
            </div>

            <button
              onClick={onClose}
              className="mt-5 w-full rounded-2xl bg-ink py-3 text-sm font-bold text-white transition active:scale-[0.98]"
            >
              知道了
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
