"use client";

/* eslint-disable @next/next/no-img-element */

/** Gachapon machine artwork. Uses the supplied /capsule.png image.
 *  Same on-screen footprint as before; bobs idly and shakes while dispensing. */
export default function Machine({ rolling }: { rolling: boolean }) {
  return (
    <div className="relative mx-auto w-[260px] select-none sm:w-[300px]">
      <div className={rolling ? "animate-shake" : "animate-floaty"}>
        {/* capsule-clean.png = white background flood-filled to transparent,
            so the machine blends seamlessly on any background */}
        <img
          src="/capsule-clean.png"
          alt="LoveCapsule 扭蛋机"
          width={300}
          height={412}
          draggable={false}
          className="mx-auto h-auto w-full drop-shadow-[0_16px_26px_rgba(150,110,180,0.22)]"
        />
      </div>
    </div>
  );
}
