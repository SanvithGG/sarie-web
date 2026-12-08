"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  buildWhatsAppOrderUrl,
  formatInr,
  SAREE_FABRICS,
  type Saree,
} from "@/lib/types";
import { navigateWithViewTransition } from "@/lib/view-transition";

interface SareeGarmentRailProps {
  sarees: Saree[];
}

export function SareeGarmentRail({ sarees }: SareeGarmentRailProps) {
  const router = useRouter();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rackDialogRef = useRef<HTMLDialogElement>(null);

  const [selectedFabric, setSelectedFabric] = useState<string>("All");
  const [inspectedIndex, setInspectedIndex] = useState<number | null>(null);
  const [inspectedVariantIdx, setInspectedVariantIdx] = useState(0);

  const fabricCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of sarees) {
      map.set(s.fabric, (map.get(s.fabric) ?? 0) + 1);
    }
    return map;
  }, [sarees]);

  const railSarees = useMemo(() => {
    if (selectedFabric === "All") return sarees;
    return sarees.filter((s) => s.fabric === selectedFabric);
  }, [sarees, selectedFabric]);

  const inspectedSaree =
    inspectedIndex !== null ? railSarees[inspectedIndex] ?? null : null;
  const inspectedVariant =
    inspectedSaree?.saree_variants[inspectedVariantIdx] ??
    inspectedSaree?.saree_variants[0];

  const scrollRail = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * 280,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  const openRackLift = (idx: number) => {
    setInspectedIndex(idx);
    setInspectedVariantIdx(0);
    rackDialogRef.current?.showModal();
  };

  const closeRackLift = async () => {
    const dialog = rackDialogRef.current;
    if (!dialog || !dialog.open) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const supportsTopLayerExit =
      typeof CSS !== "undefined" &&
      CSS.supports("overlay", "auto") &&
      CSS.supports("transition-behavior", "allow-discrete");

    if (!prefersReduced && !supportsTopLayerExit) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => window.setTimeout(r, 450)),
        ]);
      }
      dialog.removeAttribute("data-closing");
    }

    dialog.close();
  };

  const stepRackLift = (delta: -1 | 1) => {
    if (inspectedIndex === null || railSarees.length === 0) return;
    const next = (inspectedIndex + delta + railSarees.length) % railSarees.length;
    setInspectedIndex(next);
    setInspectedVariantIdx(0);
  };

  return (
    <section
      id="garment-rail"
      tabIndex={-1}
      aria-labelledby="garment-rail-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-12 scroll-mt-24 outline-none"
    >
      <div className="rounded-3xl border border-[#d6c7b2] bg-gradient-to-b from-[#f2eadf]/90 to-[#faf6f0] pt-8 pb-10 shadow-sm overflow-hidden">
        <div className="px-5 sm:px-8 flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
              The Rack · Explore the collection · {sarees.length} pieces
            </p>
            <h2
              id="garment-rail-heading"
              className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1f1916]"
            >
              Every silk, on the rail.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Scroll rail left"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c7b2] bg-[#fffdf9] text-[#1f1916] hover:bg-[#8e1b2b] hover:text-white transition-colors"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Scroll rail right"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c7b2] bg-[#fffdf9] text-[#1f1916] hover:bg-[#8e1b2b] hover:text-white transition-colors"
            >
              →
            </button>
          </div>
        </div>

        {/* Category Filter Chips with Counts */}
        <div className="px-5 sm:px-8 flex gap-2 overflow-x-auto pb-5">
          {["All", ...SAREE_FABRICS].map((chip) => {
            const active = selectedFabric === chip;
            const count =
              chip === "All" ? sarees.length : fabricCounts.get(chip) ?? 0;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setSelectedFabric(chip)}
                aria-pressed={active}
                className={`shrink-0 inline-flex items-center gap-1.5 min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-[#1f1916] text-[#faf6f0] border-[#1f1916]"
                    : "bg-[#fffdf9] text-[#1f1916] border-[#d6c7b2] hover:bg-[#e5cc96]/30"
                }`}
              >
                <span>{chip === "All" ? "All pieces" : chip}</span>
                <span className="opacity-70 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Brushed-Brass Horizontal Rail Bar */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="mx-3 sm:mx-6 h-3 rounded-full bg-gradient-to-b from-[#e5cc96] via-[#b68938] to-[#74551d] shadow-md border border-[#5a4115]/40"
          />

          <div
            ref={scrollerRef}
            tabIndex={0}
            aria-label="Saree garment rail"
            className="garment-rail-scroller -mt-1.5"
          >
            {railSarees.map((saree, idx) => {
              const leadVariant = saree.saree_variants[0];
              const href = leadVariant
                ? `/sarees/${saree.slug}?colour=${encodeURIComponent(
                    leadVariant.colour_name
                  )}`
                : `/sarees/${saree.slug}`;

              return (
                <article
                  key={`${selectedFabric}-${saree.id}`}
                  style={{ animationDelay: `${Math.min(idx * 45, 240)}ms` }}
                  className="garment-rail-item group flex flex-col items-center"
                >
                  {/* Brass Hanger Hook & Shoulder Bar */}
                  <div
                    aria-hidden="true"
                    className="flex flex-col items-center pointer-events-none"
                  >
                    <div className="h-5 w-3.5 rounded-t-full border-2 border-b-0 border-[#6e4f1a]" />
                    <div className="h-2.5 w-24 rounded-t-full bg-gradient-to-r from-[#8b6327] via-[#c89e52] to-[#8b6327] shadow-xs" />
                  </div>

                  {/* Suspended Saree Card */}
                  <div className="w-full rounded-2xl border border-[#d6c7b2] bg-[#fffdf9] p-2.5 shadow-md hover:shadow-xl transition-shadow">
                    <button
                      type="button"
                      onClick={() => openRackLift(idx)}
                      aria-label={`Lift ${saree.name} off the rail for quick inspection`}
                      className="block w-full text-left"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#f2eadf]">
                        {leadVariant?.image_url && (
                          <img
                            src={leadVariant.image_url}
                            alt={`${saree.name} on garment rail`}
                            width={480}
                            height={640}
                            loading="lazy"
                            decoding="async"
                            className={`h-full w-full object-cover ${
                              saree.is_sold_out ? "grayscale-[40%] opacity-80" : ""
                            }`}
                          />
                        )}
                        <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-[#1f1916]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#faf6f0] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                          Lift from rail
                        </span>
                        {saree.is_sold_out && (
                          <span className="absolute top-2.5 right-2.5 rounded-full bg-[#1f1916]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </button>

                    <div className="pt-3 px-1 space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e1b2b]">
                        {saree.fabric}
                      </p>
                      <a
                        href={href}
                        onClick={(e) => {
                          if (
                            e.metaKey ||
                            e.ctrlKey ||
                            e.shiftKey ||
                            e.altKey ||
                            e.button !== 0
                          ) {
                            return;
                          }
                          e.preventDefault();
                          navigateWithViewTransition(router, href, {
                            slug: saree.slug,
                          });
                        }}
                        className="block hover:text-[#8e1b2b]"
                      >
                        <h3 className="font-serif text-lg font-semibold text-[#1f1916] leading-snug">
                          {saree.name}
                        </h3>
                      </a>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-sm font-semibold tabular-nums text-[#1f1916]">
                          {formatInr(saree.price_inr)}
                        </span>
                        <button
                          type="button"
                          onClick={() => openRackLift(idx)}
                          className="min-h-[32px] px-2 text-xs font-semibold text-[#8e1b2b] hover:underline"
                        >
                          Quick inspect
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Animated Top-Layer Rack Detail Lift Modal */}
      <dialog
        ref={rackDialogRef}
        aria-labelledby="rack-modal-title"
        onCancel={(e) => {
          if (e.cancelable) {
            e.preventDefault();
            closeRackLift();
          }
        }}
        onClick={(e) => {
          if (e.target === rackDialogRef.current) {
            closeRackLift();
          }
        }}
        onClose={() => setInspectedIndex(null)}
        className="rack-lift-dialog m-auto w-[min(94dvw,48rem)] max-h-[90dvh] rounded-3xl border border-[#d6c7b2] bg-[#fffdf9] p-0 shadow-2xl overflow-y-auto"
      >
        {inspectedSaree && (
          <div className="grid sm:grid-cols-12">
            <div className="sm:col-span-6 relative aspect-[3/4] bg-[#f2eadf]">
              {inspectedVariant?.image_url && (
                <img
                  key={inspectedVariant.id}
                  src={inspectedVariant.image_url}
                  alt={`${inspectedSaree.name} in ${inspectedVariant.colour_name}`}
                  width={600}
                  height={800}
                  className="h-full w-full object-cover colour-reveal-active"
                />
              )}
              <div className="absolute top-3 left-3 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => stepRackLift(-1)}
                  aria-label="Previous hanger"
                  className="h-10 w-10 rounded-full bg-[#faf6f0]/92 text-[#1f1916] font-bold shadow-xs hover:bg-white"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => stepRackLift(1)}
                  aria-label="Next hanger"
                  className="h-10 w-10 rounded-full bg-[#faf6f0]/92 text-[#1f1916] font-bold shadow-xs hover:bg-white"
                >
                  →
                </button>
              </div>
            </div>

            <div className="sm:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
                      {inspectedSaree.fabric}
                    </p>
                    <h3
                      id="rack-modal-title"
                      className="mt-1 font-serif text-2xl sm:text-3xl font-semibold uppercase tracking-wide text-[#1f1916]"
                    >
                      {inspectedSaree.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={closeRackLift}
                    aria-label="Close rail inspection"
                    className="h-10 w-10 shrink-0 rounded-full border border-[#d6c7b2] bg-[#faf6f0] text-[#1f1916] hover:bg-[#f2eadf]"
                  >
                    ✕
                  </button>
                </div>

                <p className="text-2xl font-semibold tabular-nums text-[#1f1916]">
                  {formatInr(inspectedSaree.price_inr)}
                </p>

                <p className="text-xs sm:text-sm text-[#5f544d] leading-relaxed">
                  {inspectedSaree.description}
                </p>

                {inspectedSaree.saree_variants.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5f544d]">
                      Shade: {inspectedVariant?.colour_name}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {inspectedSaree.saree_variants.map((v, vIdx) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setInspectedVariantIdx(vIdx)}
                          aria-pressed={vIdx === inspectedVariantIdx}
                          aria-label={v.colour_name}
                          className={`h-8 w-8 rounded-full border ${
                            vIdx === inspectedVariantIdx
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

              <div className="space-y-2.5 pt-2 border-t border-[#e5dac9]">
                <a
                  href={`/sarees/${inspectedSaree.slug}?colour=${encodeURIComponent(
                    inspectedVariant?.colour_name ?? ""
                  )}`}
                  className="inline-flex w-full min-h-[44px] items-center justify-center rounded-full border border-[#1f1916] px-5 py-2 text-sm font-semibold text-[#1f1916] hover:bg-[#f2eadf] transition-colors"
                >
                  Open Full Saree Details →
                </a>
                {!inspectedSaree.is_sold_out && !inspectedVariant?.is_sold_out && (
                  <a
                    href={buildWhatsAppOrderUrl({
                      sareeName: inspectedSaree.name,
                      colourName: inspectedVariant?.colour_name ?? "Signature",
                      priceInr: inspectedSaree.price_inr,
                      fabric: inspectedSaree.fabric,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full min-h-[44px] items-center justify-center rounded-full bg-[#245c43] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1b4733] transition-colors"
                  >
                    Order on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
