"use client";

import { Rarity, RARITY_META } from "@/lib/cards";

/** A glossy 3D gachapon capsule, tinted by rarity. */
export default function Capsule({
  rarity,
  size = 120,
  className = "",
  glow = true,
}: {
  rarity: Rarity;
  size?: number;
  className?: string;
  glow?: boolean;
}) {
  const m = RARITY_META[rarity];
  const seam = Math.max(7, size * 0.085);

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      {/* rarity halo */}
      {glow && (
        <span
          className="absolute rounded-full blur-2xl"
          style={{ inset: "-14%", background: m.glow, opacity: 0.6 }}
        />
      )}
      {/* ground shadow */}
      <span
        className="absolute rounded-[50%] bg-black/25 blur-md"
        style={{ bottom: "-7%", left: "16%", width: "68%", height: "12%" }}
      />

      {/* sphere */}
      <div
        className="absolute inset-0 overflow-hidden rounded-full"
        style={{
          boxShadow: `0 ${size * 0.06}px ${size * 0.18}px ${m.glow}99`,
        }}
      >
        {/* bottom: frosted white half */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 100% at 50% 18%, #ffffff 0%, #f3f4fb 52%, #d9dcea 100%)",
          }}
        />
        {/* top: colored dome */}
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: "50%",
            background: `radial-gradient(130% 130% at 32% 22%, ${m.from} 0%, ${m.via} 48%, ${m.to} 100%)`,
          }}
        />
        {/* dome inner sheen */}
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: "50%",
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.08) 38%, rgba(0,0,0,0.10) 100%)",
          }}
        />

        {/* seam band */}
        <div
          className="absolute inset-x-0 top-1/2"
          style={{
            height: seam,
            transform: "translateY(-50%)",
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, #e7e9f4 22%, #c4c8db 55%, #aeb2c8 100%)",
            boxShadow:
              "0 1px 0 rgba(255,255,255,0.7), inset 0 1px 1px rgba(255,255,255,0.6), 0 2px 4px rgba(0,0,0,0.22)",
          }}
        />
        {/* twist seam notch */}
        <div
          className="absolute left-1/2 top-1/2 rounded-full"
          style={{
            width: size * 0.12,
            height: size * 0.12,
            transform: "translate(-50%,-50%)",
            background: "radial-gradient(circle at 38% 32%, #ffffff, #c2c6d8)",
            boxShadow: "inset 0 -1px 2px rgba(0,0,0,0.25), 0 1px 1px rgba(255,255,255,0.6)",
          }}
        />

        {/* overall spherical shading + gloss */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 34% 26%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 42%), radial-gradient(circle at 70% 82%, rgba(0,0,0,0.20) 0%, rgba(0,0,0,0) 46%)",
          }}
        />
        {/* inner rim */}
        <div
          className="absolute inset-0 rounded-full"
          style={{ boxShadow: "inset 0 2px 5px rgba(255,255,255,0.55), inset 0 -6px 14px rgba(0,0,0,0.18)" }}
        />

        {/* specular highlights */}
        <span
          className="absolute rounded-full bg-white blur-[1px]"
          style={{ width: size * 0.26, height: size * 0.16, left: size * 0.2, top: size * 0.13, opacity: 0.85, transform: "rotate(-22deg)" }}
        />
        <span
          className="absolute rounded-full bg-white"
          style={{ width: size * 0.07, height: size * 0.07, left: size * 0.34, top: size * 0.3, opacity: 0.85 }}
        />
      </div>
    </div>
  );
}
