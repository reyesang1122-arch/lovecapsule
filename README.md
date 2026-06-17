# LoveCapsule — 心语 获客组件包 (Growth Kit)

Reusable, **心语 (Xinyu)**-related growth pieces extracted from LoveType, for your 2nd
acquisition system. No quiz / archetype logic — just the conversion machinery:

1. **浮窗球** — draggable AssistiveTouch-style floating Xinyu widget (all pages)
2. **卡片分享** — Instagram-Story share card + one-tap share-to-IG logic
3. **底部心语通道** — bottom Xinyu conversion CTA (with the 心语 logo)

## Files

```
src/
  components/
    XinyuWidget.tsx     # floating ball (drag, slogans, expand, persist position)
    ConversionCTA.tsx   # bottom 心语 channel block (logo + CTA)
    XinyuButton.tsx     # tracked link to 心语 (used by the two above)
    ShareCard.tsx       # 1080x1920 share card — generic, data-driven
  lib/
    site.ts             # site + 心语 config (edit name/url; keep xinyu*)
    share.ts            # generateCardImage() + shareOrDownload() (IG Story logic)
    analytics.ts        # track() events -> Supabase event_logs (optional)
    supabase.ts         # anon client (no-ops if env missing)
public/
  logo-icon.png         # 心语 logo
```

## Install into a Next.js (App Router) project

```bash
npm i next react react-dom html-to-image @supabase/supabase-js
```

Requirements:
- **TailwindCSS** (components use Tailwind classes — same setup as LoveType).
- **`@/*` path alias → `src/*`** in `tsconfig.json` (Next default).
- Copy `src/` and `public/` into your project.

## 1) 浮窗球 — global widget

Add once in your root layout so it shows on every page:

```tsx
// app/layout.tsx
import XinyuWidget from "@/components/XinyuWidget";

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>
        {children}
        <XinyuWidget />
      </body>
    </html>
  );
}
```

## 2) 底部心语通道

```tsx
import ConversionCTA from "@/components/ConversionCTA";
// ...at the bottom of any result/landing page:
<ConversionCTA />
```

## 3) 卡片分享 — share to IG Story

Render the card OFF-SCREEN, capture it, then share. The card is data-driven so
plug in whatever your new system produces:

```tsx
"use client";
import { useRef, useState } from "react";
import ShareCard, { type ShareCardData } from "@/components/ShareCard";
import { generateCardImage, shareOrDownload } from "@/lib/share";
import { track } from "@/lib/analytics";
import { SITE } from "@/lib/site";

const data: ShareCardData = {
  title: "守护狐",
  subtitle: "Guardian Fox",
  imageSrc: "/your-image.png",
  tagline: "我用稳定与忠诚，把爱守成一座港湾。",
  theme: { from: "#2b5876", via: "#4e7ea8", to: "#7db9d6", text: "#ffffff" },
};

export function ShareButton() {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  async function onClick() {
    if (busy) return;
    setBusy(true);
    try {
      const { dataUrl, file } = await generateCardImage(ref.current!, "love-card.png");
      void track("share_card_generated");
      await shareOrDownload({
        dataUrl, file, fileName: "love-card.png",
        title: "我的结果", text: "快来测测你的 👉", url: SITE.url,
      });
      void track("share_clicked");
    } finally { setBusy(false); }
  }

  return (
    <>
      {/* off-screen capture node */}
      <div style={{ position: "fixed", left: -99999, top: 0, pointerEvents: "none" }}>
        <ShareCard
          ref={ref}
          data={data}
          headerEn="My Love Spirit"
          headerZh="我的爱情守护灵"
          stats={[{ label: "匹配度", value: "89%" }, { label: "潜在面", value: "🐻 建设熊" }]}
          ctaText="👉 一起来测测你的"
        />
      </div>
      <button onClick={onClick} disabled={busy}>📲 一键生成 IG 分享卡</button>
    </>
  );
}
```

> ⚠️ The native share sheet (→ Instagram → Story) only works on a **real phone over HTTPS**
> (localhost is also OK for dev). Over plain http it falls back to a download.

## Env vars

```
NEXT_PUBLIC_SITE_URL=https://your-domain
NEXT_PUBLIC_XINYU_URL=https://love.smartflowaimalaysia.com
# optional analytics:
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Analytics is best-effort — everything works without Supabase (it just no-ops).
If you do use it, create the `event_logs` table (same schema as LoveType).
