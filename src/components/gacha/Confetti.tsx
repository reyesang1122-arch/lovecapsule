"use client";

import { useMemo } from "react";

const COLORS = ["#ff8fb1", "#ffd76b", "#a86bff", "#7fc0ff", "#ffffff", "#ff5e9a"];

/** Lightweight CSS confetti burst (no deps). Mount it to fire once. */
export default function Confetti({ count = 60 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.6 + Math.random() * 1.6,
        color: COLORS[i % COLORS.length],
        size: 6 + Math.random() * 7,
        rot: Math.random() * 360,
        round: Math.random() > 0.6,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            top: "-6vh",
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 0.5,
            background: p.color,
            borderRadius: p.round ? "9999px" : "2px",
            transform: `rotate(${p.rot}deg)`,
            animation: `confetti-fall ${p.duration}s ${p.delay}s cubic-bezier(0.3,0.6,0.5,1) forwards`,
          }}
        />
      ))}
    </div>
  );
}
