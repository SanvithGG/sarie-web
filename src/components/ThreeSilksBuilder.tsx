"use client";

import { useMemo, useState } from "react";
import {
  buildBundleWhatsAppUrl,
  formatInr,
  type Saree,
} from "@/lib/types";

interface ThreeSilksBuilderProps {
  sarees: Saree[];
}

interface BundleSwatch {
  key: string;
  sareeId: string;
  sareeName: string;
  fabric: string;
  colourName: string;
  colourHex: string;
  imageUrl: string;
  priceInr: number;
}

const ROMAN_SLOTS = ["I", "II", "III"] as const;

export function ThreeSilksBuilder({ sarees }: ThreeSilksBuilderProps) {
  const swatches = useMemo<BundleSwatch[]>(() => {
    const list: BundleSwatch[] = [];
    for (const saree of sarees) {
      if (saree.is_sold_out) continue;
      for (const variant of saree.saree_variants ?? []) {
        if (variant.is_sold_out) continue;
        list.push({
          key: variant.id,
          sareeId: saree.id,
          sareeName: saree.name,
          fabric: saree.fabric,
          colourName: variant.colour_name,
          colourHex: variant.colour_hex,
          imageUrl: variant.image_url,
          priceInr: saree.price_inr,
        });
      }
    }
    return list.slice(0, 12);
  }, [sarees]);

  const [picks, setPicks] = useState<(BundleSwatch | null)[]>(() => [
    swatches[0] ?? null,
    null,
    null,
  ]);
  const [hoveredSwatch, setHoveredSwatch] = useState<BundleSwatch | null>(
    () => swatches[0] ?? null
  );

  const filledPicks = picks.filter((p): p is BundleSwatch => p !== null);
  const isComplete = filledPicks.length === 3;
  const subtotalInr = filledPicks.reduce((sum, p) => sum + p.priceInr, 0);
  const discountInr = isComplete ? Math.round(subtotalInr * 0.15) : 0;
  const finalInr = subtotalInr - discountInr;

  const handleSelectSwatch = (swatch: BundleSwatch) => {
    setHoveredSwatch(swatch);
    setPicks((prev) => {
      const next = [...prev];
      const emptyIdx = next.findIndex((slot) => slot === null);
      if (emptyIdx !== -1) {
        next[emptyIdx] = swatch;
      } else {
        next[0] = next[1];
        next[1] = next[2];
        next[2] = swatch;
      }
      return next;
    });
  };

  const clearSlot = (idx: number) => {
    setPicks((prev) => prev.map((item, i) => (i === idx ? null : item)));
  };

  const bundleWhatsappUrl = isComplete
    ? buildBundleWhatsAppUrl({
        picks: filledPicks.map((p) => ({
          sareeName: p.sareeName,
          fabric: p.fabric,
          colourName: p.colourName,
          priceInr: p.priceInr,
        })),
        subtotalInr,
        discountInr,
        finalInr,
      })
    : undefined;

  return (
    <section
      id="three-silks"
      tabIndex={-1}
      aria-labelledby="three-silks-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-12 scroll-mt-24 outline-none"
    >
      <div className="relative overflow-hidden rounded-3xl border border-[#d6c7b2] bg-gradient-to-b from-[#faf6f0] via-[#fffdf9] to-[#f2eadf]/75 p-5 sm:p-8 lg:p-12 shadow-sm space-y-8">
        {/* Sweeping Translucent Silk Ribbons SVG Braiding Across Canvas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="zari-sheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e5cc96" stopOpacity="0" />
              <stop offset="35%" stopColor="#e5cc96" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#b68938" stopOpacity="0.65" />
              <stop offset="65%" stopColor="#e5cc96" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#e5cc96" stopOpacity="0" />
            </linearGradient>
          </defs>

          {picks[0] && (
            <path
              key={`rib-0-${picks[0].key}`}
              d="M -40 70 C 260 20, 420 205, 600 155 C 780 105, 960 220, 1240 120"
              stroke={picks[0].colourHex}
              strokeOpacity="0.26"
              strokeWidth="44"
              strokeLinecap="round"
              className="silk-ribbon-sweep"
            />
          )}
          {picks[1] && (
            <path
              key={`rib-1-${picks[1].key}`}
              d="M -40 225 C 240 250, 430 95, 600 155 C 770 215, 960 80, 1240 190"
              stroke={picks[1].colourHex}
              strokeOpacity="0.24"
              strokeWidth="40"
              strokeLinecap="round"
              className="silk-ribbon-sweep"
            />
          )}
          {picks[2] && (
            <path
              key={`rib-2-${picks[2].key}`}
              d="M -40 150 C 280 110, 430 195, 600 155 C 770 115, 950 175, 1240 85"
              stroke={picks[2].colourHex}
              strokeOpacity="0.26"
              strokeWidth="36"
              strokeLinecap="round"
              className="silk-ribbon-sweep"
            />
          )}

          {isComplete && (
            <path
              d="M 120 155 C 340 115, 480 195, 600 155 C 720 115, 860 195, 1080 155"
              stroke="url(#zari-sheen)"
              strokeWidth="8"
              strokeLinecap="round"
              className="silk-ribbon-sweep"
            />
          )}
        </svg>

        {/* Top Row: Seer Varisai Label + Discount Pill + Live Bundle CTA */}
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5f544d]">
            Seer Varisai · Trousseau Builder
          </span>

          <span className="rounded-full border border-[#d6c7b2] bg-[#fffdf9] px-4 py-1.5 text-xs font-semibold text-[#8e1b2b]">
            Any three silks · 15% off
          </span>

          <div className="flex items-center gap-3">
            {isComplete && bundleWhatsappUrl ? (
              <a
                href={bundleWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#8e1b2b] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#6d1320] transition-colors"
              >
                Order Bundle on WhatsApp
              </a>
            ) : (
              <span className="inline-flex min-h-[44px] items-center rounded-full border border-[#d6c7b2] bg-[#f2eadf] px-5 py-2 text-xs font-semibold text-[#5f544d]">
                Pick {3 - filledPicks.length} more{" "}
                {3 - filledPicks.length === 1 ? "silk" : "silks"}
              </span>
            )}
          </div>
        </div>

        {/* Center Heading + Converging Thread Visual */}
        <div className="relative text-center py-4 space-y-3">
          <h2
            id="three-silks-heading"
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1f1916]"
          >
            {isComplete ? (
              <>
                Woven as{" "}
                <span className="italic font-medium text-[#8e1b2b]">one.</span>
              </>
            ) : (
              <>
                Three silks,{" "}
                <span className="italic font-medium text-[#8e1b2b]">
                  one weave.
                </span>
              </>
            )}
          </h2>
          <p className="text-sm text-[#5f544d] max-w-xl mx-auto">
            {isComplete
              ? "Your three silks are braided together with 15% trousseau savings ready for WhatsApp concierge."
              : "Choose three silks below to watch their silk ribbons braid together and unlock 15% bundle savings."}
          </p>

          {/* Converging Decorative Silk Threads */}
          <svg
            aria-hidden="true"
            viewBox="0 0 900 90"
            className="mx-auto w-full max-w-3xl h-16 sm:h-20 text-[#b68938]"
            fill="none"
          >
            <path
              d="M30 15 Q 240 65, 450 45 T 870 25"
              stroke={picks[0]?.colourHex ?? "currentColor"}
              strokeWidth={picks[0] ? "2.4" : "1.2"}
              strokeOpacity="0.75"
              className="silk-thread-active"
            />
            <path
              d="M30 55 Q 260 20, 450 45 T 870 65"
              stroke={picks[1]?.colourHex ?? "#8e1b2b"}
              strokeWidth={picks[1] ? "2.4" : "1.1"}
              strokeOpacity="0.7"
              className="silk-thread-active"
            />
            <path
              d="M30 78 Q 250 45, 450 45 T 870 42"
              stroke={picks[2]?.colourHex ?? "#5f544d"}
              strokeWidth={picks[2] ? "2.4" : "0.9"}
              strokeOpacity="0.65"
            />
          </svg>
        </div>

        {/* Bottom Interactive Grid: 3-Slot Tracker + Swatch Picker + Live Price */}
        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-end">
          {/* 3-Slot Tracker */}
          <div className="lg:col-span-4 space-y-2.5">
            {ROMAN_SLOTS.map((roman, idx) => {
              const pick = picks[idx];
              return (
                <div
                  key={roman}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors ${
                    pick
                      ? "border-[#b68938] bg-[#fffdf9]/95 shadow-2xs"
                      : "border-dashed border-[#d6c7b2] bg-[#faf6f0]/80"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-serif text-sm font-semibold text-[#8e1b2b] w-5 shrink-0">
                      {roman}
                    </span>
                    {pick ? (
                      <>
                        <img
                          src={pick.imageUrl}
                          alt=""
                          width={36}
                          height={48}
                          loading="lazy"
                          className="h-11 w-8 rounded-lg object-cover border border-[#e5dac9] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1f1916] truncate">
                            {pick.sareeName}
                          </p>
                          <p className="text-[11px] text-[#5f544d] truncate">
                            {pick.colourName} · {formatInr(pick.priceInr)}
                          </p>
                        </div>
                      </>
                    ) : (
                      <span className="text-xs italic text-[#5f544d]">
                        A thread, waiting
                      </span>
                    )}
                  </div>

                  {pick && (
                    <button
                      type="button"
                      onClick={() => clearSlot(idx)}
                      aria-label={`Remove slot ${roman}: ${pick.sareeName}`}
                      className="h-8 w-8 rounded-full text-xs text-[#5f544d] hover:bg-[#f2eadf] hover:text-[#8e1b2b] shrink-0"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Circular Silk Swatches */}
          <div className="lg:col-span-5 space-y-3 text-center">
            <p className="font-serif text-xl font-semibold text-[#1f1916]">
              {hoveredSwatch
                ? `${hoveredSwatch.sareeName} — ${hoveredSwatch.colourName}`
                : "Select three silks"}
            </p>
            <div
              className="flex flex-wrap justify-center gap-2.5"
              role="group"
              aria-label="Choose silks for your three-saree bundle"
            >
              {swatches.map((swatch) => {
                const count = picks.filter((p) => p?.key === swatch.key).length;
                return (
                  <div key={swatch.key} className="relative">
                    <button
                      type="button"
                      onClick={() => handleSelectSwatch(swatch)}
                      onMouseEnter={() => setHoveredSwatch(swatch)}
                      onFocus={() => setHoveredSwatch(swatch)}
                      aria-label={`Add ${swatch.sareeName} in ${swatch.colourName} (${formatInr(
                        swatch.priceInr
                      )})${count > 0 ? `, selected ${count} times` : ""}`}
                      className={`relative h-12 w-12 rounded-full overflow-hidden border-2 transition-transform hover:scale-110 ${
                        count > 0
                          ? "border-[#8e1b2b] ring-2 ring-[#b68938] ring-offset-2"
                          : "border-[#d6c7b2]"
                      }`}
                    >
                      <img
                        src={swatch.imageUrl}
                        alt=""
                        width={64}
                        height={64}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </button>
                    {count > 0 && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#8e1b2b] text-[10px] font-bold text-white shadow-xs"
                      >
                        {count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-[#5f544d]">
              Tap swatches to weave your 3-saree bundle
            </p>
          </div>

          {/* Live Pricing Summary */}
          <div className="lg:col-span-3 flex flex-col items-start lg:items-end justify-end gap-1.5 border-t lg:border-t-0 pt-4 lg:pt-0 border-[#e5dac9]">
            {isComplete ? (
              <div className="text-left lg:text-right">
                <p className="text-xs text-[#5f544d] line-through tabular-nums">
                  {formatInr(subtotalInr)}
                </p>
                <p className="font-serif text-3xl sm:text-4xl font-semibold tabular-nums text-[#1f1916]">
                  {formatInr(finalInr)}
                </p>
                <p className="text-xs font-semibold text-[#245c43]">
                  You save {formatInr(discountInr)} (15% off)
                </p>
              </div>
            ) : (
              <div className="text-left lg:text-right">
                <p className="text-xs text-[#5f544d]">Current selection</p>
                <p className="font-serif text-3xl font-semibold tabular-nums text-[#1f1916]">
                  {formatInr(subtotalInr)}
                </p>
                <p className="text-xs text-[#8e1b2b]">
                  Add {3 - filledPicks.length} more for 15% off
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
