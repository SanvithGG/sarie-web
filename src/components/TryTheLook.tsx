"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  buildLookWhatsAppUrl,
  formatInr,
  type Saree,
} from "@/lib/types";

interface TryTheLookProps {
  sarees: Saree[];
}

interface LookAccessory {
  id: string;
  label: string;
  subtitle: string;
  priceInr: number;
  hotspot: { top: string; left: string };
}

const LOOK_ACCESSORIES: LookAccessory[] = [
  {
    id: "blouse",
    label: "Raw Silk Zari-Cuff Blouse",
    subtitle: "Tailored-to-measure · Contrast Silk",
    priceInr: 3200,
    hotspot: { top: "28%", left: "52%" },
  },
  {
    id: "necklace",
    label: "Antique Kempu Temple Haram",
    subtitle: "22k gold-dipped silver heritage piece",
    priceInr: 5800,
    hotspot: { top: "20%", left: "44%" },
  },
  {
    id: "jhumkas",
    label: "Temple Pearl Jhumkas",
    subtitle: "Hand-set South Indian drops",
    priceInr: 2400,
    hotspot: { top: "14%", left: "58%" },
  },
  {
    id: "clutch",
    label: "Korvai Zari Box Potli",
    subtitle: "Silk brocade evening clutch",
    priceInr: 1950,
    hotspot: { top: "68%", left: "66%" },
  },
];

export function TryTheLook({ sarees }: TryTheLookProps) {
  const curatedLooks = useMemo(() => {
    const active = sarees.filter(
      (s) => !s.is_sold_out && s.saree_variants.length > 0
    );
    return (active.length > 0 ? active : sarees).slice(0, 5);
  }, [sarees]);

  const [lookIndex, setLookIndex] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([
    "blouse",
    "necklace",
  ]);
  const [activeHotspot, setActiveHotspot] = useState<string>("saree");

  const leadSaree = curatedLooks[lookIndex] ?? curatedLooks[0];
  if (!leadSaree) return null;

  const prevSaree =
    curatedLooks[(lookIndex - 1 + curatedLooks.length) % curatedLooks.length];
  const nextSaree = curatedLooks[(lookIndex + 1) % curatedLooks.length];

  const variants = leadSaree.saree_variants ?? [];
  const activeVariant = variants[selectedVariantIdx] ?? variants[0];

  const switchLook = (nextIdx: number) => {
    const wrapped = (nextIdx + curatedLooks.length) % curatedLooks.length;
    setLookIndex(wrapped);
    setSelectedVariantIdx(0);
    setActiveHotspot("saree");
  };

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const chosenAccessories = LOOK_ACCESSORIES.filter((a) =>
    selectedExtras.includes(a.id)
  );
  const rawTotalInr =
    leadSaree.price_inr +
    chosenAccessories.reduce((sum, item) => sum + item.priceInr, 0);
  const lookDiscountInr =
    chosenAccessories.length > 0 ? Math.round(rawTotalInr * 0.1) : 0;
  const finalTotalInr = rawTotalInr - lookDiscountInr;

  const whatsappUrl = buildLookWhatsAppUrl({
    sareeName: leadSaree.name,
    colourName: activeVariant?.colour_name ?? "Signature",
    items: [
      {
        label: `${leadSaree.name} (${leadSaree.fabric})`,
        priceInr: leadSaree.price_inr,
      },
      ...chosenAccessories.map((a) => ({
        label: a.label,
        priceInr: a.priceInr,
      })),
    ],
    totalInr: finalTotalInr,
  });

  return (
    <section
      id="try-the-look"
      tabIndex={-1}
      aria-labelledby="try-the-look-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-12 scroll-mt-24 outline-none"
    >
      <div className="rounded-3xl border border-[#e5dac9] bg-[#fffdf9] p-5 sm:p-8 lg:p-10 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
              Try The Look
            </p>
            <h2
              id="try-the-look-heading"
              className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1f1916]"
            >
              Styled from Drape to Temple Gold
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-[#5f544d]">
              {lookIndex + 1} of {curatedLooks.length} ·{" "}
              <strong className="text-[#1f1916]">{leadSaree.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => switchLook(lookIndex - 1)}
              aria-label="Previous styled look"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c7b2] bg-[#faf6f0] text-[#1f1916] hover:bg-[#8e1b2b] hover:text-white transition-colors"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => switchLook(lookIndex + 1)}
              aria-label="Next styled look"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c7b2] bg-[#faf6f0] text-[#1f1916] hover:bg-[#8e1b2b] hover:text-white transition-colors"
            >
              →
            </button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* 3-Up Visual Stage Carousel: Blurred side looks flanking crisp center look */}
          <div className="lg:col-span-6">
            <div className="relative flex items-center justify-center py-2">
              {/* Left Blurred Neighbor Look */}
              {curatedLooks.length > 1 && prevSaree?.saree_variants[0]?.image_url && (
                <button
                  type="button"
                  onClick={() => switchLook(lookIndex - 1)}
                  aria-label={`Switch to previous look: ${prevSaree.name}`}
                  className="hidden sm:block absolute left-0 z-0 w-36 md:w-44 aspect-[3/4] overflow-hidden rounded-3xl border border-[#e5dac9] bg-[#f2eadf] -translate-x-4 scale-90 blur-[2px] opacity-60 hover:opacity-85 transition-all duration-500 motion-reduce:transition-none"
                >
                  <img
                    src={prevSaree.saree_variants[0].image_url}
                    alt=""
                    width={320}
                    height={426}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              )}

              {/* Right Blurred Neighbor Look */}
              {curatedLooks.length > 1 && nextSaree?.saree_variants[0]?.image_url && (
                <button
                  type="button"
                  onClick={() => switchLook(lookIndex + 1)}
                  aria-label={`Switch to next look: ${nextSaree.name}`}
                  className="hidden sm:block absolute right-0 z-0 w-36 md:w-44 aspect-[3/4] overflow-hidden rounded-3xl border border-[#e5dac9] bg-[#f2eadf] translate-x-4 scale-90 blur-[2px] opacity-60 hover:opacity-85 transition-all duration-500 motion-reduce:transition-none"
                >
                  <img
                    src={nextSaree.saree_variants[0].image_url}
                    alt=""
                    width={320}
                    height={426}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              )}

              {/* Center Crisp Stage Portrait */}
              <div className="relative z-10 w-full max-w-sm sm:max-w-md aspect-[3/4] overflow-hidden rounded-3xl border-2 border-[#d6c7b2] bg-[#f2eadf] shadow-xl">
                {activeVariant?.image_url && (
                  <img
                    key={`${leadSaree.id}-${activeVariant.id}`}
                    src={activeVariant.image_url}
                    alt={`${leadSaree.name} styled in ${activeVariant.colour_name}`}
                    width={750}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover colour-reveal-active"
                  />
                )}

                {/* Lead Saree Hotspot */}
                <button
                  type="button"
                  onClick={() => setActiveHotspot("saree")}
                  aria-label={`Highlight ${leadSaree.name}`}
                  aria-pressed={activeHotspot === "saree"}
                  style={{ top: "54%", left: "44%" }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full border-2 border-white flex items-center justify-center shadow-lg transition-transform ${
                    activeHotspot === "saree"
                      ? "bg-[#8e1b2b] scale-115 ring-4 ring-[#e5cc96]/80"
                      : "bg-[#1f1916]/85 hover:scale-110"
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[#faf6f0] motion-safe:animate-ping" />
                </button>

                {/* Accessory Hotspots */}
                {LOOK_ACCESSORIES.map((acc) => {
                  const active = activeHotspot === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setActiveHotspot(acc.id);
                        if (!selectedExtras.includes(acc.id)) {
                          toggleExtra(acc.id);
                        }
                      }}
                      aria-label={`Inspect ${acc.label}`}
                      aria-pressed={active}
                      style={{ top: acc.hotspot.top, left: acc.hotspot.left }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 h-7 w-7 rounded-full border-2 border-white flex items-center justify-center shadow-md transition-transform ${
                        active
                          ? "bg-[#b68938] scale-115 ring-4 ring-white/70"
                          : "bg-[#1f1916]/80 hover:scale-110"
                      }`}
                    >
                      <span className="h-2 w-2 rounded-full bg-white" />
                    </button>
                  );
                })}

                {/* Shade Quick Switcher Overlay */}
                {variants.length > 1 && (
                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e5dac9]/80 bg-[#faf6f0]/92 px-3 py-2 backdrop-blur-md">
                    <span className="text-xs font-semibold text-[#1f1916]">
                      Shade: {activeVariant?.colour_name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {variants.map((v, idx) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantIdx(idx)}
                          aria-label={`Preview ${v.colour_name}`}
                          aria-pressed={idx === selectedVariantIdx}
                          className={`h-6 w-6 rounded-full border ${
                            idx === selectedVariantIdx
                              ? "border-[#1f1916] ring-2 ring-[#b68938] ring-offset-1 scale-110"
                              : "border-[#d6c7b2]"
                          }`}
                          style={{ backgroundColor: v.colour_hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* "In This Look" Breakdown Panel */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#e5dac9] pb-3">
              <h3 className="font-serif text-2xl font-semibold text-[#1f1916]">
                In This Look
              </h3>
              <span className="rounded-full bg-[#f2eadf] px-3 py-1 text-xs font-semibold text-[#8e1b2b]">
                {1 + chosenAccessories.length} Pieces ·{" "}
                {lookDiscountInr > 0 ? "10% Look Savings" : "Select pairings"}
              </span>
            </div>

            <div className="space-y-3">
              {/* Lead Saree Row */}
              <div
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                  activeHotspot === "saree"
                    ? "border-[#8e1b2b] bg-[#8e1b2b]/5"
                    : "border-[#e5dac9] bg-[#faf6f0]/60"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {activeVariant?.image_url && (
                    <img
                      src={activeVariant.image_url}
                      alt=""
                      width={52}
                      height={68}
                      loading="lazy"
                      className="h-16 w-12 rounded-xl object-cover border border-[#e5dac9] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e1b2b]">
                      Centrepiece Saree
                    </p>
                    <Link
                      href={`/sarees/${leadSaree.slug}?colour=${encodeURIComponent(
                        activeVariant?.colour_name ?? ""
                      )}`}
                      className="font-serif text-lg font-semibold text-[#1f1916] hover:text-[#8e1b2b] hover:underline truncate block"
                    >
                      {leadSaree.name}
                    </Link>
                    <p className="text-xs text-[#5f544d]">
                      {leadSaree.fabric} · {activeVariant?.colour_name}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums text-[#1f1916] shrink-0">
                  {formatInr(leadSaree.price_inr)}
                </span>
              </div>

              {/* Selectable Styling Pieces */}
              {LOOK_ACCESSORIES.map((acc) => {
                const checked = selectedExtras.includes(acc.id);
                const highlighted = activeHotspot === acc.id;
                return (
                  <label
                    key={acc.id}
                    onMouseEnter={() => setActiveHotspot(acc.id)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 cursor-pointer transition-colors ${
                      highlighted
                        ? "border-[#b68938] bg-[#e5cc96]/15"
                        : checked
                        ? "border-[#d6c7b2] bg-[#fffdf9]"
                        : "border-[#e5dac9] bg-[#faf6f0]/80"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleExtra(acc.id)}
                        className="h-5 w-5 accent-[#8e1b2b] rounded shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-[#1f1916]">
                          {acc.label}
                        </span>
                        <span className="block text-xs text-[#5f544d]">
                          {acc.subtitle}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-[#1f1916] shrink-0">
                      {formatInr(acc.priceInr)}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="rounded-2xl border border-[#e5dac9] bg-[#f2eadf]/75 p-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#5f544d]">
                    Curated Look Total
                  </span>
                  {lookDiscountInr > 0 && (
                    <span className="text-xs font-semibold text-[#245c43]">
                      Includes 10% pairing discount (-
                      {formatInr(lookDiscountInr)})
                    </span>
                  )}
                </div>
                <div className="text-right">
                  {lookDiscountInr > 0 && (
                    <span className="block text-xs text-[#5f544d] line-through tabular-nums">
                      {formatInr(rawTotalInr)}
                    </span>
                  )}
                  <span className="font-serif text-3xl font-semibold tabular-nums text-[#1f1916]">
                    {formatInr(finalTotalInr)}
                  </span>
                </div>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#245c43] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1b4733] transition-colors"
              >
                Request Full Look on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
