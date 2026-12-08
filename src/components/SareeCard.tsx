"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { formatInr, type Saree } from "@/lib/types";
import {
  navigateWithViewTransition,
  notifyRouteRendered,
} from "@/lib/view-transition";

interface SareeCardProps {
  saree: Saree;
  priority?: boolean;
  initialColour?: string;
}

export function SareeCard({
  saree,
  priority = false,
  initialColour,
}: SareeCardProps) {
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
  const [revealOrigin, setRevealOrigin] = useState({ x: "50%", y: "85%" });

  const cardRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    notifyRouteRendered();
  }, []);

  const activeVariant = variants[activeIndex] ?? variants[0];
  const prevVariant = prevIndex !== null ? variants[prevIndex] : null;
  const allVariantsSoldOut =
    variants.length > 0 && variants.every((v) => v.is_sold_out);
  const isSoldOut = saree.is_sold_out || allVariantsSoldOut;
  const activeVariantSoldOut =
    saree.is_sold_out || Boolean(activeVariant?.is_sold_out);

  const detailHref = activeVariant
    ? `/sarees/${saree.slug}?colour=${encodeURIComponent(
        activeVariant.colour_name
      )}`
    : `/sarees/${saree.slug}`;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * 8;
    const rotateX = (0.5 - y) * 8;

    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(
      2
    )}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
    card.style.setProperty("--shine-x", `${(x * 100).toFixed(1)}%`);
    card.style.setProperty("--shine-y", `${(y * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = "";
  };

  const handleSwatchClick = (
    idx: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (idx === activeIndex) return;

    const wrap = imageWrapRef.current;
    if (wrap) {
      const wrapRect = wrap.getBoundingClientRect();
      const btnRect = e.currentTarget.getBoundingClientRect();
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
    }

    setPrevIndex(activeIndex);
    setActiveIndex(idx);
    setRevealKey((k) => k + 1);
  };

  const handleOpenDetail = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigateWithViewTransition(router, detailHref, {
      slug: saree.slug,
      imageEl: imageWrapRef.current,
      titleEl: titleRef.current,
    });
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="reveal-card silk-card group flex flex-col rounded-2xl border border-[#e5dac9] bg-[#fffdf9] overflow-hidden shadow-xs hover:shadow-lg"
    >
      <a
        href={detailHref}
        onClick={handleOpenDetail}
        className="block relative focus-visible:outline-offset-[-3px]"
      >
        <div
          ref={imageWrapRef}
          data-saree-image={saree.slug}
          className="relative aspect-[3/4] w-full overflow-hidden bg-[#f2eadf]"
        >
          {prevVariant?.image_url && (
            <img
              src={prevVariant.image_url}
              alt=""
              width={600}
              height={800}
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full object-cover ${
                isSoldOut ? "grayscale-[35%] opacity-80" : ""
              }`}
            />
          )}

          {activeVariant?.image_url ? (
            <img
              key={`${activeVariant.id}-${revealKey}`}
              src={activeVariant.image_url}
              alt={`${saree.name} in ${activeVariant.colour_name}`}
              width={600}
              height={800}
              loading={priority ? undefined : "lazy"}
              fetchPriority={priority ? "high" : undefined}
              decoding="async"
              style={
                revealKey > 0
                  ? ({
                      "--reveal-x": revealOrigin.x,
                      "--reveal-y": revealOrigin.y,
                    } as React.CSSProperties)
                  : undefined
              }
              className={`relative h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.03] ${
                revealKey > 0 ? "colour-reveal-active" : ""
              } ${isSoldOut ? "grayscale-[35%] opacity-80" : ""}`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-[#5f544d]">
              No photo uploaded
            </div>
          )}

          <div className="silk-shine-overlay" aria-hidden="true" />

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-[#faf6f0]/92 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#1f1916] backdrop-blur-xs border border-[#e5dac9]">
              {saree.fabric}
            </span>
            {isSoldOut ? (
              <span className="rounded-full bg-[#1f1916]/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#faf6f0]">
                Sold Out
              </span>
            ) : activeVariantSoldOut ? (
              <span className="rounded-full bg-[#8e1b2b]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                Shade Sold Out
              </span>
            ) : null}
          </div>
        </div>
      </a>

      <div className="flex flex-1 flex-col justify-between p-4 gap-3">
        <div>
          <a
            href={detailHref}
            onClick={handleOpenDetail}
            className="block group-hover:text-[#8e1b2b] transition-colors"
          >
            <h3
              ref={titleRef}
              data-saree-title={saree.slug}
              className="font-serif text-xl font-semibold leading-snug text-[#1f1916] w-fit"
            >
              {saree.name}
            </h3>
          </a>
          <p className="mt-1 text-xs text-[#5f544d]">
            {activeVariant ? activeVariant.colour_name : "Classic Weave"}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e5dac9]/70">
          <span className="text-base font-semibold tabular-nums text-[#1f1916]">
            {formatInr(saree.price_inr)}
          </span>

          {variants.length > 0 && (
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label={`Colour options for ${saree.name}`}
            >
              {variants.map((variant, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={(e) => handleSwatchClick(idx, e)}
                    aria-label={`${variant.colour_name}${
                      variant.is_sold_out ? " (Sold out)" : ""
                    }`}
                    aria-pressed={selected}
                    className={`relative h-7 w-7 rounded-full border transition-transform ${
                      selected
                        ? "scale-110 border-[#1f1916] ring-2 ring-[#b68938] ring-offset-1"
                        : "border-[#d6c7b2] hover:scale-105"
                    }`}
                    style={{ backgroundColor: variant.colour_hex }}
                  >
                    {variant.is_sold_out && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <span className="h-[1.5px] w-4 rotate-45 bg-white shadow-xs" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
