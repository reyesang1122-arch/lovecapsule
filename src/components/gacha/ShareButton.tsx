"use client";

import { useRef, useState } from "react";
import ShareCard, { type ShareCardData } from "@/components/ShareCard";
import { generateCardImage, shareOrDownload, supportsNativeShare } from "@/lib/share";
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
  const m = RARITY_META[card.rarity];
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
        />
      </div>
      <button
        onClick={onClick}
        disabled={busy}
        className={className}
      >
        {busy ? "生成中…" : supportsNativeShare() ? "📲 分享到 IG 限动" : "📥 保存分享卡"}
      </button>
    </>
  );
}
