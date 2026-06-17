"use client";

import Image from "next/image";
import { Card, RARITY_META, CATEGORY_META } from "@/lib/cards";

export function RarityBadge({
  rarity,
  size = "md",
}: {
  rarity: Card["rarity"];
  size?: "sm" | "md" | "lg";
}) {
  const m = RARITY_META[rarity];
  const pad =
    size === "lg" ? "px-3 py-1 text-base" : size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs";
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md font-extrabold tracking-wider shadow-sm ${pad}`}
      style={{
        background: `linear-gradient(135deg, ${m.from}, ${m.via}, ${m.to})`,
        color: m.text,
        textShadow: "0 1px 0 rgba(255,255,255,0.35)",
      }}
    >
      {m.label}
    </span>
  );
}

/**
 * A single collectible card with rarity frame.
 * `locked` renders a mystery silhouette (for the 图鉴).
 */
export default function CardView({
  card,
  locked = false,
  count,
  isNew = false,
  showName = true,
  priority = false,
  className = "",
}: {
  card: Card;
  locked?: boolean;
  count?: number;
  isNew?: boolean;
  showName?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const m = RARITY_META[card.rarity];
  const cat = CATEGORY_META[card.category];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-[3px] shadow-lg transition ${className}`}
      style={{
        background: locked
          ? "linear-gradient(135deg, #d7dbe6, #c2c8d6)"
          : `linear-gradient(135deg, ${m.from}, ${m.via}, ${m.to})`,
        boxShadow: locked
          ? "0 6px 18px rgba(40,40,70,0.12)"
          : `0 8px 26px ${m.glow}77`,
      }}
    >
      <div className="relative overflow-hidden rounded-[14px] bg-white">
        {/* rarity badge */}
        <div className="absolute left-1.5 top-1.5 z-10">
          <RarityBadge rarity={card.rarity} size="sm" />
        </div>
        {/* category tag */}
        {!locked && (
          <div className="absolute right-1.5 top-1.5 z-10 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
            {cat.emoji}
          </div>
        )}
        {/* NEW flag */}
        {isNew && !locked && (
          <div className="absolute -right-7 top-2 z-10 rotate-45 bg-rose-500 px-7 py-0.5 text-[9px] font-black tracking-widest text-white shadow">
            NEW
          </div>
        )}

        <div className="relative aspect-[3/4] w-full">
          <Image
            src={card.file}
            alt={locked ? "未解锁" : card.nameZh}
            fill
            quality={92}
            sizes="(max-width: 640px) 50vw, 260px"
            priority={priority}
            className={`object-cover transition duration-500 ${
              locked ? "scale-105 brightness-0 opacity-25" : ""
            }`}
          />
          {locked && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-black text-slate-400/80">?</span>
            </div>
          )}
          {/* dupe count */}
          {!locked && count && count > 1 && (
            <div className="absolute bottom-1.5 right-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
              ×{count}
            </div>
          )}
        </div>

        {showName && (
          <div className="px-2 py-1.5 text-center">
            <div className="truncate text-[13px] font-bold text-ink">
              {locked ? "？？？" : card.nameZh}
            </div>
            {!locked && (
              <div className="truncate text-[10px] uppercase tracking-wide text-slate-400">
                {card.nameEn}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
