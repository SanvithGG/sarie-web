"use client";

import Link from "next/link";
import { formatInr, SAREE_FABRICS, type Saree } from "@/lib/types";

interface PickASilkDeckProps {
  sarees: Saree[];
}

const FABRIC_META: Record<
  string,
  {
    origin: string;
    bgHex: string;
    watermark: string;
    angle: string;
    fanY: string;
  }
> = {
  "Kanjeevaram Silk": {
    origin: "Kanchipuram",
    bgHex: "#7E1726",
    watermark: "KANCHI",
    angle: "-6deg",
    fanY: "18px",
  },
  "Banarasi Silk": {
    origin: "Varanasi",
    bgHex: "#1D2951",
    watermark: "KATAN",
    angle: "-3deg",
    fanY: "6px",
  },
  Chanderi: {
    origin: "Chanderi",
    bgHex: "#8F4A55",
    watermark: "TISSUE",
    angle: "-1deg",
    fanY: "0px",
  },
  Organza: {
    origin: "Atelier",
    bgHex: "#3C5A45",
    watermark: "BLOOM",
    angle: "1deg",
    fanY: "0px",
  },
  "Tussar Silk": {
    origin: "Bhagalpur",
    bgHex: "#87482E",
    watermark: "GHICHA",
    angle: "3deg",
    fanY: "6px",
  },
  "Cotton Silk": {
    origin: "Gadwal",
    bgHex: "#204A3B",
    watermark: "KOTPAD",
    angle: "6deg",
    fanY: "18px",
  },
};

export function PickASilkDeck({ sarees }: PickASilkDeckProps) {
  const handleTilt = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const ry = (0.5 - (e.clientY - rect.top) / rect.height) * 12;
    e.currentTarget.style.transform = `perspective(700px) rotateX(${ry.toFixed(
      1
    )}deg) rotateY(${rx.toFixed(1)}deg)`;
  };

  const resetTilt = (e: React.PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <section
      aria-labelledby="pick-a-silk-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
            Pick A Silk
          </p>
          <h2
            id="pick-a-silk-heading"
            className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1f1916]"
          >
            Six Heritage Weaves, Fanned for Touch
          </h2>
        </div>
        <p className="text-xs sm:text-sm italic text-[#5f544d]">
          Tilt a card, press it, feel the silk.
        </p>
      </div>

      {/* Curved fanned arc on both mobile swipe strip and desktop grid */}
      <div className="flex gap-3 overflow-x-auto pb-8 pt-4 px-4 snap-x snap-mandatory lg:grid lg:grid-cols-6 lg:overflow-visible lg:-space-x-2 lg:px-2">
        {SAREE_FABRICS.map((fabric) => {
          const meta = FABRIC_META[fabric] ?? {
            origin: "India",
            bgHex: "#8e1b2b",
            watermark: "SILK",
            angle: "0deg",
            fanY: "0px",
          };
          const sample = sarees.find((s) => s.fabric === fabric);
          const photoUrl = sample?.saree_variants[0]?.image_url;

          return (
            <Link
              key={fabric}
              href={`/catalogue?fabric=${encodeURIComponent(fabric)}`}
              onPointerMove={handleTilt}
              onPointerLeave={resetTilt}
              style={
                {
                  "--fan-rotate": meta.angle,
                  "--fan-y": meta.fanY,
                  backgroundColor: meta.bgHex,
                } as React.CSSProperties
              }
              className="silk-fan-card snap-center shrink-0 w-52 sm:w-56 lg:w-auto group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/20 p-3 shadow-lg hover:shadow-2xl active:scale-[0.95] focus-visible:outline-offset-4"
            >
              {/* Layered decorative SVG watermark behind image */}
              <svg
                aria-hidden="true"
                viewBox="0 0 200 48"
                className="pointer-events-none select-none w-full h-11"
              >
                <text
                  x="100"
                  y="38"
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.22)"
                  fontSize="36"
                  fontWeight="700"
                  fontFamily="serif"
                  letterSpacing="2"
                >
                  {meta.watermark}
                </text>
              </svg>

              <div className="relative -mt-3 aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-md bg-[#1f1916]/20">
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt={`${fabric} sample weave`}
                    width={450}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-[#faf6f0]/92 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#1f1916]">
                  {meta.origin}
                </span>
                <div className="absolute inset-x-3 bottom-3 text-left flex items-end justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-white leading-tight">
                      {fabric}
                    </h3>
                    {sample && (
                      <p className="text-xs font-medium tabular-nums text-[#e5cc96]">
                        From {formatInr(sample.price_inr)}
                      </p>
                    )}
                  </div>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1f1916] text-xs font-bold text-white group-hover:bg-[#e5cc96] group-hover:text-[#1f1916] transition-colors"
                  >
                    +
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
