"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ECON,
  Wallet,
  loadWallet,
  claimDaily,
  canClaimDaily,
  claimXinyu,
  canClaimXinyu,
  claimShare,
  shareLeft,
} from "@/lib/economy";
import { SITE } from "@/lib/site";
import { track } from "@/lib/analytics";
import { trackXinyuClick } from "@/lib/metrics";

export default function HeartsSheet({
  open,
  onClose,
  onWalletChange,
}: {
  open: boolean;
  onClose: () => void;
  onWalletChange: (w: Wallet) => void;
}) {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (open) setWallet(loadWallet());
  }, [open]);

  function apply(w: Wallet, amount: number) {
    setWallet(w);
    onWalletChange(w);
    if (amount > 0) {
      setToast(`+${amount} ❤️`);
      window.setTimeout(() => setToast(null), 1400);
    }
  }

  function onDaily() {
    const r = claimDaily();
    apply(r.wallet, r.amount);
  }

  function onXinyu() {
    const r = claimXinyu(); // grants once/day; opens 心语 either way
    trackXinyuClick();
    void track("xinyu_clicked", { metadata: { source: "hearts_reward" } });
    apply(r.wallet, r.amount);
    window.open(SITE.xinyuUrl, "_blank", "noopener,noreferrer");
  }

  async function onShare() {
    const before = wallet ? shareLeft(wallet) : 0;
    if (before <= 0) return;
    let didShare = false;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: "LoveCapsule 爱情扭蛋机",
          text: "来扭一发，看看你的命定TA 👉",
          url: SITE.url,
        });
        didShare = true;
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(SITE.url);
        didShare = true;
        setToast("链接已复制");
        window.setTimeout(() => setToast(null), 1200);
      }
    } catch {
      didShare = false; // user cancelled
    }
    if (didShare) {
      const r = claimShare();
      void track("share_clicked", { metadata: { source: "hearts_reward" } });
      apply(r.wallet, r.amount);
    }
  }

  const dailyOk = wallet ? canClaimDaily(wallet) : false;
  const xinyuOk = wallet ? canClaimXinyu(wallet) : false;
  const sLeft = wallet ? shareLeft(wallet) : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/55 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
          >
            {toast && (
              <div className="pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full bg-ink px-4 py-1.5 text-sm font-black text-white shadow-lg">
                {toast}
              </div>
            )}

            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-ink">获取爱心 ❤️</h3>
              <div className="rounded-full bg-rose-50 px-3 py-1 text-sm font-black tabular-nums text-rose-500">
                ❤️ {wallet?.hearts ?? 0}
              </div>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              单抽 {ECON.COST_SINGLE} · 十连 {ECON.COST_TEN} · 爱心会随时间自动恢复（上限 {ECON.CAP}）
            </p>

            <div className="mt-4 space-y-3">
              {/* 每日登录 */}
              <FaucetRow
                emoji="📅"
                title="每日登录"
                desc={`每天回来即可领 +${ECON.DAILY}`}
                action={
                  <ClaimBtn disabled={!dailyOk} onClick={onDaily}>
                    {dailyOk ? `领 +${ECON.DAILY}` : "今日已领"}
                  </ClaimBtn>
                }
              />

              {/* 体验心语 —— 最大方的奖励，对齐获客目标 */}
              <FaucetRow
                iconSrc="/logo-icon.png"
                title="体验心语 AI 情侣辅导师"
                desc={
                  xinyuOk
                    ? `前往体验，立领 +${ECON.XINYU}（每日 1 次）`
                    : "今日已领 · 仍可前往体验"
                }
                highlight
                action={
                  <ClaimBtn highlight onClick={onXinyu}>
                    {xinyuOk ? `领 +${ECON.XINYU} →` : "前往 →"}
                  </ClaimBtn>
                }
              />

              {/* 分享加速器 */}
              <FaucetRow
                emoji="📲"
                title="分享给朋友"
                desc={`分享得 +${ECON.SHARE} · 今日剩 ${sLeft}/${ECON.SHARE_CAP} 次`}
                action={
                  <ClaimBtn disabled={sLeft <= 0} onClick={onShare}>
                    {sLeft > 0 ? `分享 +${ECON.SHARE}` : "明日再来"}
                  </ClaimBtn>
                }
              />
            </div>

            <button
              onClick={onClose}
              className="mt-5 w-full rounded-2xl bg-slate-100 py-3 text-sm font-bold text-slate-500 transition active:scale-[0.98]"
            >
              关闭
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FaucetRow({
  emoji,
  iconSrc,
  title,
  desc,
  action,
  highlight = false,
}: {
  emoji?: string;
  iconSrc?: string;
  title: string;
  desc: string;
  action: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl p-3.5 ${
        highlight ? "bg-gradient-to-br from-fuchsia-50 to-indigo-50 ring-1 ring-fuchsia-100" : "bg-slate-50"
      }`}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center text-2xl">
        {iconSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={iconSrc} alt="" width={32} height={32} className="h-8 w-8 rounded-lg object-contain" />
        ) : (
          emoji
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold text-ink">{title}</div>
        <div className="truncate text-[11px] text-slate-500">{desc}</div>
      </div>
      {action}
    </div>
  );
}

function ClaimBtn({
  children,
  onClick,
  disabled = false,
  highlight = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  highlight?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-black transition active:scale-95 disabled:opacity-40 ${
        highlight
          ? "bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white shadow"
          : disabled
            ? "bg-slate-200 text-slate-400"
            : "bg-ink text-white"
      }`}
    >
      {children}
    </button>
  );
}
