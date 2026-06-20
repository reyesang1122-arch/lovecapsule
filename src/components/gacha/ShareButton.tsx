"use client";

import { useEffect, useRef, useState } from "react";
import ShareCard, { type ShareCardData } from "@/components/ShareCard";
import { generateCardImage, makeQrDataUrl, shareOrDownload, supportsNativeShare } from "@/lib/share";
import { track } from "@/lib/analytics";
import { trackShare } from "@/lib/metrics";
import { claimShare } from "@/lib/economy";
import { SITE } from "@/lib/site";
import { Card, RARITY_META, CATEGORY_META } from "@/lib/cards";

/** One-tap "share this card to IG Story" button. */
export default function ShareButton({
  card,
  className = "",
}: {
  card: Card;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState<string>("");
  const [hint, setHint] = useState(false);
  const m = RARITY_META[card.rarity];

  // Pre-render the QR once so it's already inside the off-screen card at capture time.
  useEffect(() => {
    let alive = true;
    makeQrDataUrl(SITE.url).then((d) => alive && setQr(d));
    return () => {
      alive = false;
    };
  }, []);
  const cat = CATEGORY_META[card.category];

  const data: ShareCardData = {
    title: card.nameZh,
    subtitle: m.label,
    imageSrc: card.file,
    tagline: card.tagline,
    theme: { from: m.from, via: m.via, to: m.to, text: "#ffffff" },
  };

  async function onClick() {
    if (busy) return;
    setBusy(true);
    try {
      const { dataUrl, file } = await generateCardImage(ref.current!, `lovecapsule-${card.id}.png`);
      trackShare();
      void track("share_card_generated", { metadata: { card: card.id, rarity: card.rarity } });
      // Copy the link so users can paste it as a tappable IG "link sticker".
      try {
        await navigator.clipboard?.writeText(SITE.url);
        setHint(true);
        window.setTimeout(() => setHint(false), 4000);
      } catch {
        /* clipboard may be blocked; QR on the card still works */
      }
      const outcome = await shareOrDownload({
        dataUrl,
        file,
        fileName: `lovecapsule-${card.id}.png`,
        title: `我抽到了「${card.nameZh}」`,
        text: "来 LoveCapsule 扭一发，看看你的命定TA 👉",
        url: SITE.url,
      });
      if (outcome !== "cancelled") claimShare(); // reward 爱心 (capped/day)
      void track("share_clicked", { metadata: { card: card.id, outcome } });
    } catch {
      /* ignore render/share failure */
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* off-screen 1080x1920 capture node */}
      <div style={{ position: "fixed", left: -99999, top: 0, pointerEvents: "none" }} aria-hidden>
        <ShareCard
          ref={ref}
          data={data}
          headerEn="LoveCapsule"
          headerZh="我的爱情扭蛋"
          stats={[
            { label: "稀有度", value: m.label },
            { label: "类型", value: `${cat.emoji} ${cat.label}` },
          ]}
          ctaText="👉 扭一发，遇见你的TA"
          qrDataUrl={qr}
        />
      </div>
      <button
        onClick={onClick}
        disabled={busy}
        className={className}
      >
        {busy ? "生成中…" : supportsNativeShare() ? "📲 分享到 IG 限动" : "📥 保存分享卡"}
      </button>
      {hint && (
        <div
          style={{ position: "fixed", left: "50%", bottom: 28, transform: "translateX(-50%)", zIndex: 9999 }}
          className="max-w-[88vw] rounded-2xl bg-ink/95 px-4 py-3 text-center text-xs font-semibold text-white shadow-xl"
        >
          🔗 链接已复制！在 IG 限动里加「链接贴纸」粘贴，粉丝就能一点跳过来（图里也有二维码可扫）
        </div>
      )}
    </>
  );
}
