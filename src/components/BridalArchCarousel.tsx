"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { buildWhatsAppOrderUrl, formatInr, type Saree } from "@/lib/types";
import { navigateWithViewTransition } from "@/lib/view-transition";

interface BridalArchCarouselProps {
  sarees: Saree[];
}

export function BridalArchCarousel({ sarees }: BridalArchCarouselProps) {
  const router = useRouter();
  const bridalSarees = sarees.filter(
    (s) =>
      s.fabric === "Kanjeevaram Silk" ||
      s.fabric === "Banarasi Silk" ||
      s.price_inr >= 14000
  );
  const items = bridalSarees.length >= 3 ? bridalSarees : sarees;
  const [activeIdx, setActiveIdx] = useState(0);

  if (items.length === 0) return null;

  const currentSaree = items[activeIdx % items.length];
  const currentLead = currentSaree.saree_variants[0];

  const step = (delta: number) => {
    setActiveIdx((prev) => (prev + delta + items.length) % items.length);
  };

  return (
    <section
      aria-labelledby="bridal-collection-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-12 overflow-hidden"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
            For the Muhurtham &amp; Every Vow After
          </p>
          <h2
            id="bridal-collection-heading"
            className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1f1916]"
          >
            The Bridal Collection
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#5f544d] mr-1 tabular-nums">
            {(activeIdx % items.length) + 1} / {items.length}
          </span>
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous bridal saree"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c7b2] bg-[#fffdf9] text-[#1f1916] hover:bg-[#8e1b2b] hover:text-white transition-colors"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next bridal saree"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c7b2] bg-[#fffdf9] text-[#1f1916] hover:bg-[#8e1b2b] hover:text-white transition-colors"
          >
            →
          </button>
        </div>
      </div>

      {/* 3D Curved Stage */}
      <div
        className="relative flex items-center justify-center min-h-[25rem] sm:min-h-[30rem]"
        style={{ perspective: "1200px" }}
      >
        {items.map((saree, idx) => {
          const total = items.length;
          let offset = idx - (activeIdx % total);
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;

          const isVisible = Math.abs(offset) <= 2;
          if (!isVisible) return null;

          const isCenter = offset === 0;
          const lead = saree.saree_variants[0];
          const href = lead
            ? `/sarees/${saree.slug}?colour=${encodeURIComponent(
                lead.colour_name
              )}`
            : `/sarees/${saree.slug}`;

          const translateX = offset * 175;
          const translateZ = -Math.abs(offset) * 90;
          const rotateY = offset * -18;
          const scale = isCenter ? 1 : Math.abs(offset) === 1 ? 0.84 : 0.7;
          const zIndex = 30 - Math.abs(offset) * 10;

          return (
            <div
              key={saree.id}
              style={{
                transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                zIndex,
              }}
              className={`absolute w-56 sm:w-68 transition-all duration-500 ease-out motion-reduce:transition-none ${
                isCenter ? "opacity-100" : "opacity-80 sm:opacity-90"
              }`}
            >
              {isCenter ? (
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
                    const imgWrap =
                      e.currentTarget.querySelector<HTMLElement>("[data-arch-img]");
                    navigateWithViewTransition(router, href, {
                      slug: saree.slug,
                      imageEl: imgWrap,
                    });
                  }}
                  className="block group focus-visible:outline-offset-4"
                >
                  <div
                    data-arch-img
                    className="relative aspect-[3/4.2] w-full overflow-hidden rounded-t-full rounded-b-2xl border-2 border-[#b68938] bg-[#f2eadf] p-1.5 shadow-2xl"
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-t-full rounded-b-xl">
                      {lead?.image_url && (
                        <img
                          src={lead.image_url}
                          alt={`${saree.name} bridal weave`}
                          width={540}
                          height={750}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105"
                        />
                      )}
                    </div>
                  </div>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Focus ${saree.name}`}
                  className="block w-full focus-visible:outline-offset-4"
                >
                  <div className="relative aspect-[3/4.2] w-full overflow-hidden rounded-t-full rounded-b-2xl border border-[#d6c7b2] bg-[#f2eadf] p-1 shadow-lg">
                    <div className="relative h-full w-full overflow-hidden rounded-t-full rounded-b-xl">
                      {lead?.image_url && (
                        <img
                          src={lead.image_url}
                          alt=""
                          width={400}
                          height={560}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Center Bridal Saree Caption & CTA */}
      <div className="mt-4 text-center space-y-2 max-w-md mx-auto">
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f1916]">
          {currentSaree.name}
        </h3>
        <p className="text-xs sm:text-sm text-[#5f544d]">
          {currentSaree.fabric} · {currentLead?.colour_name ?? "Pure Zari"}
        </p>
        <p className="text-xl font-semibold tabular-nums text-[#7d510e]">
          {formatInr(currentSaree.price_inr)}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() =>
              navigateWithViewTransition(
                router,
                currentLead
                  ? `/sarees/${currentSaree.slug}?colour=${encodeURIComponent(
                      currentLead.colour_name
                    )}`
                  : `/sarees/${currentSaree.slug}`,
                { slug: currentSaree.slug }
              )
            }
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#1f1916] bg-[#fffdf9] px-5 py-2 text-xs sm:text-sm font-semibold text-[#1f1916] hover:bg-[#f2eadf]"
          >
            Inspect Weave
          </button>
          {!currentSaree.is_sold_out && (
            <a
              href={buildWhatsAppOrderUrl({
                sareeName: currentSaree.name,
                colourName: currentLead?.colour_name ?? "Signature",
                priceInr: currentSaree.price_inr,
                fabric: currentSaree.fabric,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#8e1b2b] px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#6d1320]"
            >
              Order on WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
