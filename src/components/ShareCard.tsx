import { forwardRef } from "react";
import { SITE } from "@/lib/site";

/** Generic, data-driven share-card content (decoupled from any quiz logic). */
export interface ShareCardData {
  /** Big title, e.g. a result name */
  title: string;
  /** Optional small uppercase subtitle, e.g. an English label */
  subtitle?: string;
  /** Main image (character / illustration / photo) */
  imageSrc: string;
  /** One-line quote shown under the image */
  tagline: string;
  /** Gradient + readable text color */
  theme: { from: string; via: string; to: string; text: string };
}

interface ShareCardProps {
  data: ShareCardData;
  /** Top eyebrow text */
  headerEn?: string;
  headerZh?: string;
  /** Up to two stat chips, e.g. [{label:"匹配度", value:"89%"}, {label:"潜在面", value:"🐻 建设熊"}] */
  stats?: { label: string; value: string }[];
  /** Footer call-to-action line above the URL pill */
  ctaText?: string;
  /** Inline QR (data URL) that viewers can scan to open the site. */
  qrDataUrl?: string;
}

/**
 * Instagram-Story sized (1080 x 1920) share card.
 * Render it OFF-SCREEN, then capture to PNG with `generateCardImage` (lib/share.ts).
 * Inline styles + absolute px keep the export pixel-accurate.
 */
const ShareCard = forwardRef<HTMLDivElement, ShareCardProps>(function ShareCard(
  { data, headerEn = "My Result", headerZh = "我的结果", stats = [], ctaText = "👉 一起来测测你的", qrDataUrl },
  ref
) {
  const t = data.theme;
  return (
    <div
      ref={ref}
      style={{
        width: 1080,
        height: 1920,
        position: "relative",
        overflow: "hidden",
        background: `linear-gradient(160deg, ${t.from} 0%, ${t.via} 50%, ${t.to} 100%)`,
        color: t.text,
        fontFamily: 'ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif',
        display: "flex",
        flexDirection: "column",
        padding: "120px 90px",
        boxSizing: "border-box",
      }}
    >
      {/* decorative blobs */}
      <div style={{ position: "absolute", top: -200, right: -160, width: 620, height: 620, borderRadius: "50%", background: "rgba(255,255,255,0.16)", filter: "blur(10px)" }} />
      <div style={{ position: "absolute", bottom: -240, left: -200, width: 640, height: 640, borderRadius: "50%", background: "rgba(0,0,0,0.10)", filter: "blur(8px)" }} />

      {/* header */}
      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ fontSize: 30, letterSpacing: 8, textTransform: "uppercase", opacity: 0.85, fontWeight: 600 }}>
          {headerEn}
        </div>
        <div style={{ fontSize: 26, marginTop: 10, opacity: 0.75 }}>{headerZh}</div>
      </div>

      {/* main */}
      <div style={{ position: "relative", zIndex: 2, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={data.imageSrc}
          alt={data.title}
          width={520}
          height={833}
          style={{ width: 520, height: 833, objectFit: "cover", borderRadius: 40, boxShadow: "0 30px 90px rgba(0,0,0,0.35)", border: "6px solid rgba(255,255,255,0.5)" }}
        />

        {data.subtitle && (
          <div style={{ marginTop: 28, fontSize: 40, letterSpacing: 10, textTransform: "uppercase", opacity: 0.85, fontWeight: 600 }}>
            {data.subtitle}
          </div>
        )}

        <div style={{ marginTop: 40, maxWidth: 820, fontSize: 44, lineHeight: 1.5, fontWeight: 600, opacity: 0.98 }}>
          「{data.tagline}」
        </div>

        {stats.length > 0 && (
          <div style={{ display: "flex", gap: 24, marginTop: 64 }}>
            {stats.slice(0, 2).map((s) => (
              <div key={s.label} style={{ background: "rgba(255,255,255,0.18)", borderRadius: 28, padding: "26px 44px" }}>
                <div style={{ fontSize: 28, opacity: 0.8 }}>{s.label}</div>
                <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3, whiteSpace: "nowrap" }}>{s.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* footer — scannable QR + link so viewers can actually come to your site */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
        {qrDataUrl && (
          <div style={{ background: "#ffffff", borderRadius: 28, padding: 18, boxShadow: "0 16px 50px rgba(0,0,0,0.28)", flexShrink: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="QR" width={180} height={180} style={{ width: 180, height: 180, display: "block" }} />
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.95, lineHeight: 1.3 }}>
            {qrDataUrl ? "📷 扫码 / 点链接" : ctaText}
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, opacity: 0.95 }}>{ctaText}</div>
          <div style={{ background: "rgba(255,255,255,0.92)", color: "#1b1633", fontSize: 32, fontWeight: 800, letterSpacing: 1, padding: "16px 34px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12 }}>
            <span>💞</span>
            <span>{SITE.url.replace(/^https?:\/\//, "")}</span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ShareCard;
