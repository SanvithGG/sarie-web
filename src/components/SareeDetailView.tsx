"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  buildWhatsAppOrderUrl,
  formatInr,
  type Saree,
} from "@/lib/types";
import {
  navigateWithViewTransition,
  notifyRouteRendered,
} from "@/lib/view-transition";
import { SareeCard } from "@/components/SareeCard";

interface SareeDetailViewProps {
  saree: Saree;
  initialColour?: string;
  relatedSarees: Saree[];
}

const emptySubscribe = () => () => {};

export function SareeDetailView({
  saree,
  initialColour,
  relatedSarees,
}: SareeDetailViewProps) {
  const router = useRouter();
  const variants = saree.saree_variants ?? [];
  const defaultIdx = initialColour
    ? Math.max(
        0,
        variants.findIndex(
          (v) => v.colour_name.toLowerCase() === initialColour.toLowerCase()
        )
      )
    : 0;

  const [activeIndex, setActiveIndex] = useState(defaultIdx);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [revealKey, setRevealKey] = useState(0);
  const [revealOrigin, setRevealOrigin] = useState({ x: "50%", y: "50%" });
  const [isZoomed, setIsZoomed] = useState(false);
  const [panOrigin, setPanOrigin] = useState({ x: 50, y: 50 });
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );

  const headingRef = useRef<HTMLHeadingElement>(null);
  const heroWrapRef = useRef<HTMLDivElement>(null);

  const activeVariant = variants[activeIndex] ?? variants[0];
  const prevVariant = prevIndex !== null ? variants[prevIndex] : null;
  const isVariantSoldOut =
    saree.is_sold_out || Boolean(activeVariant?.is_sold_out);
  const allVariantsSoldOut =
    variants.length > 0 && variants.every((v) => v.is_sold_out);
  const isCompletelySoldOut = saree.is_sold_out || allVariantsSoldOut;

  useEffect(() => {
    notifyRouteRendered();
    // Route focus to the newly revealed heading for accessibility
    const timer = window.setTimeout(() => {
      headingRef.current?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [saree.slug]);

  const handleSelectColour = (
    idx: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (idx === activeIndex) return;

    const btnRect = e.currentTarget.getBoundingClientRect();
    const wrapRect = heroWrapRef.current?.getBoundingClientRect();
    if (wrapRect) {
      const rx =
        ((btnRect.left + btnRect.width / 2 - wrapRect.left) / wrapRect.width) *
        100;
      const ry =
        ((btnRect.top + btnRect.height / 2 - wrapRect.top) / wrapRect.height) *
        100;
      setRevealOrigin({
        x: `${Math.min(100, Math.max(0, rx)).toFixed(1)}%`,
        y: `${Math.min(100, Math.max(0, ry)).toFixed(1)}%`,
      });
    } else {
      setRevealOrigin({ x: "50%", y: "75%" });
    }

    setPrevIndex(activeIndex);
    setActiveIndex(idx);
    setRevealKey((k) => k + 1);
    setIsZoomed(false);

    const chosen = variants[idx];
    if (chosen && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("colour", chosen.colour_name);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleImageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPanOrigin({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
    setIsZoomed((prev) => !prev);
  };

  const handleImagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPanOrigin({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
  };

  const shareUrl = origin
    ? `${origin}/sarees/${saree.slug}${
        activeVariant
          ? `?colour=${encodeURIComponent(activeVariant.colour_name)}`
          : ""
      }`
    : undefined;

  const whatsappHref = buildWhatsAppOrderUrl({
    sareeName: saree.name,
    colourName: activeVariant?.colour_name ?? "Signature Shade",
    priceInr: saree.price_inr,
    fabric: saree.fabric,
    sareeUrl: shareUrl,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-10 space-y-14">
      <nav aria-label="Breadcrumb">
        <button
          type="button"
          onClick={() =>
            navigateWithViewTransition(router, "/catalogue", {
              slug: saree.slug,
              imageEl: heroWrapRef.current,
              titleEl: headingRef.current,
            })
          }
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#e5dac9] bg-[#fffdf9] px-4 py-2 text-sm font-medium text-[#1f1916] hover:bg-[#f2eadf] transition-colors"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Catalogue</span>
        </button>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Interactive Saree Photo with Tap-to-Zoom & Circular Colour Reveal */}
        <div className="lg:col-span-6 space-y-3">
          <div
            ref={heroWrapRef}
            style={{ viewTransitionName: "saree-hero-image" }}
            onClick={handleImageTap}
            onPointerMove={handleImagePointerMove}
            className={`relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-[#e5dac9] bg-[#f2eadf] shadow-md select-none ${
              isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
            }`}
          >
            {prevVariant?.image_url && (
              <img
                src={prevVariant.image_url}
                alt=""
                width={900}
                height={1200}
                aria-hidden="true"
                className={`absolute inset-0 h-full w-full object-cover ${
                  isVariantSoldOut ? "grayscale-[35%] opacity-85" : ""
                }`}
              />
            )}

            {activeVariant?.image_url ? (
              <img
                key={`${activeVariant.id}-${revealKey}`}
                src={activeVariant.image_url}
                alt={`${saree.name} in ${activeVariant.colour_name}`}
                width={900}
                height={1200}
                fetchPriority="high"
                decoding="async"
                style={{
                  transformOrigin: `${panOrigin.x}% ${panOrigin.y}%`,
                  transform: isZoomed ? "scale(2.05)" : "scale(1)",
                  ...(revealKey > 0
                    ? ({
                        "--reveal-x": revealOrigin.x,
                        "--reveal-y": revealOrigin.y,
                      } as React.CSSProperties)
                    : {}),
                }}
                className={`relative h-full w-full object-cover transition-transform duration-300 ease-out motion-reduce:transition-none ${
                  revealKey > 0 ? "colour-reveal-active" : ""
                } ${isVariantSoldOut ? "grayscale-[35%] opacity-85" : ""}`}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#5f544d]">
                Photo coming soon
              </div>
            )}

            <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
              <span className="rounded-full bg-[#faf6f0]/92 px-3 py-1 text-xs font-semibold text-[#1f1916] border border-[#e5dac9] backdrop-blur-xs">
                {saree.fabric}
              </span>
              {isVariantSoldOut && (
                <span className="rounded-full bg-[#1f1916]/92 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#faf6f0]">
                  {isCompletelySoldOut ? "Sold Out" : "This Shade Sold Out"}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed((z) => !z);
              }}
              aria-pressed={isZoomed}
              className="absolute bottom-4 right-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1f1916]/80 px-3.5 py-1.5 text-xs font-medium text-[#faf6f0] backdrop-blur-sm hover:bg-[#1f1916]"
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
                {isZoomed ? (
                  <path d="M8 11h6" />
                ) : (
                  <path d="M11 8v6M8 11h6" />
                )}
              </svg>
              <span>{isZoomed ? "Reset zoom" : "Tap to zoom weave"}</span>
            </button>
          </div>

          {/* Thumbnail strip if multiple variants */}
          {variants.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {variants.map((variant, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={(e) => handleSelectColour(idx, e)}
                    aria-pressed={selected}
                    aria-label={`View ${variant.colour_name} thumbnail`}
                    className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      selected
                        ? "border-[#8e1b2b] ring-2 ring-[#b68938]/50"
                        : "border-[#e5dac9] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={variant.image_url}
                      alt=""
                      width={96}
                      height={128}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Saree Specifications & WhatsApp Order */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-[#e5dac9] pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
              {saree.fabric}
            </p>
            <h1
              ref={headingRef}
              id="detail-heading"
              tabIndex={-1}
              style={{
                viewTransitionName: "saree-hero-title",
                width: "fit-content",
              }}
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1f1916] leading-tight outline-none"
            >
              {saree.name}
            </h1>
            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="text-2xl sm:text-3xl font-semibold tabular-nums text-[#1f1916]">
                {formatInr(saree.price_inr)}
              </span>
              <span className="text-xs text-[#5f544d]">
                Inclusive of unstitched blouse piece &amp; insured shipping
              </span>
            </div>
          </div>

          {/* Colour Selector */}
          {variants.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5f544d]">
                  Selected Colour:{" "}
                  <strong className="text-[#1f1916]">
                    {activeVariant?.colour_name}
                  </strong>
                </span>
                {isVariantSoldOut ? (
                  <span className="text-xs font-semibold text-[#8e1b2b]">
                    Currently Sold Out
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-[#245c43]">
                    Ready to Dispatch
                  </span>
                )}
              </div>

              <div
                className="flex flex-wrap gap-2.5"
                role="group"
                aria-label="Choose saree colour"
              >
                {variants.map((variant, idx) => {
                  const selected = idx === activeIndex;
                  const out = saree.is_sold_out || variant.is_sold_out;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={(e) => handleSelectColour(idx, e)}
                      aria-pressed={selected}
                      className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all ${
                        selected
                          ? "border-[#1f1916] bg-[#1f1916] text-[#faf6f0] shadow-xs"
                          : "border-[#d6c7b2] bg-[#fffdf9] text-[#1f1916] hover:bg-[#f2eadf]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: variant.colour_hex }}
                      />
                      <span>{variant.colour_name}</span>
                      {out && (
                        <span className="text-[11px] opacity-80">
                          (Sold out)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Description & Weave Notes */}
          {saree.description && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5f544d]">
                About This Drape
              </h2>
              <p className="text-sm sm:text-base text-[#1f1916]/90 leading-relaxed">
                {saree.description}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-[#e5dac9] bg-[#f2eadf]/65 p-4 space-y-2 text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5f544d]">
              Weave &amp; Care Details
            </h2>
            <p className="text-[#1f1916] leading-relaxed">
              {saree.weave_notes ||
                "6.2 metres total length including 0.85m running unstitched blouse piece. Dry clean only; store wrapped in breathable muslin cloth."}
            </p>
          </div>

          {/* WhatsApp Ordering Action */}
          <div className="space-y-3 pt-2">
            {isVariantSoldOut ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled
                  className="w-full min-h-[52px] rounded-full bg-[#d6c7b2] px-6 py-3.5 text-sm font-semibold text-[#5f544d] cursor-not-allowed"
                >
                  Sold Out in {activeVariant?.colour_name ?? "Selected Shade"}
                </button>
                <a
                  href={`https://wa.me/${(
                    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210"
                  ).replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Namaste! Is "${saree.name}" in ${
                      activeVariant?.colour_name ?? "this shade"
                    } (${formatInr(
                      saree.price_inr
                    )}) likely to be woven again?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#245c43] bg-[#fffdf9] px-6 py-3 text-sm font-semibold text-[#245c43] hover:bg-[#245c43] hover:text-white transition-colors"
                >
                  Ask About Restock on WhatsApp
                </a>
              </div>
            ) : (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full min-h-[54px] items-center justify-center gap-3 rounded-full bg-[#245c43] px-7 py-3.5 text-base font-semibold text-white shadow-md hover:bg-[#1b4733] transition-colors"
              >
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12.04 2a9.9 9.9 0 0 0-8.48 15L2 22l5.15-1.51A9.92 9.92 0 1 0 12.04 2m5.81 13.97c-.25.7-1.45 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.45-.14-1.02-.33-1.75-.65-3.07-1.33-5.08-4.43-5.23-4.63-.15-.2-1.25-1.66-1.25-3.17s.79-2.25 1.07-2.56c.28-.31.61-.39.81-.39h.59c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.31.51-.15.18-.32.4-.46.54-.15.15-.31.32-.13.62.18.31.8 1.32 1.72 2.13 1.18 1.05 2.18 1.38 2.49 1.53.31.15.49.13.67-.08.18-.2.77-.9.97-1.21.21-.31.41-.26.69-.15.28.1 1.79.84 2.1 1 .31.15.51.23.59.36.08.13.08.76-.17 1.46Z" />
                </svg>
                <span>Order on WhatsApp</span>
              </a>
            )}
            <p className="text-center text-xs text-[#5f544d]">
              Opens WhatsApp pre-filled with{" "}
              <span className="font-medium text-[#1f1916]">{saree.name}</span>,{" "}
              <span className="font-medium text-[#1f1916]">
                {activeVariant?.colour_name ?? "selected shade"}
              </span>{" "}
              &amp;{" "}
              <span className="font-medium text-[#1f1916]">
                {formatInr(saree.price_inr)}
              </span>
              . No online payment required.
            </p>
          </div>
        </div>
      </div>

      {/* Related Sarees */}
      {relatedSarees.length > 0 && (
        <section className="border-t border-[#e5dac9] pt-10 space-y-5">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f1916]">
            You May Also Love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedSarees.map((item) => (
              <SareeCard key={item.id} saree={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
