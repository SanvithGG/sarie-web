"use client";

import Link from "next/link";
import { useState } from "react";
import type { Saree } from "@/lib/types";

interface MuseCounterScrollProps {
  sarees: Saree[];
}

export function MuseCounterScroll({ sarees }: MuseCounterScrollProps) {
  const [paused, setPaused] = useState(false);

  const photos = sarees.flatMap((s) =>
    s.saree_variants.map((v) => ({
      id: v.id,
      slug: s.slug,
      name: s.name,
      colour: v.colour_name,
      url: v.image_url,
    }))
  );

  const leftCol = photos.slice(0, 4);
  const rightCol = photos.slice(4, 8).length > 0 ? photos.slice(4, 8) : photos.slice(0, 4);
  const centerPhoto = photos[0];

  if (photos.length === 0) return null;

  return (
    <section
      aria-labelledby="muse-drape-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-12"
    >
      <div className="muse-showcase relative overflow-hidden rounded-3xl border border-[#d6c7b2] bg-[#fffdf9] text-[#1f1916] p-5 sm:p-10 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-4 lg:mb-0 lg:absolute lg:top-5 lg:right-6 lg:z-20">
          <span className="lg:hidden text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
            The Muse · Silk in Motion
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-1 text-xs font-semibold text-[#1f1916] hover:bg-[#f2eadf] transition-colors"
          >
            <span aria-hidden="true">{paused ? "▶" : "❚❚"}</span>
            <span>{paused ? "Play" : "Pause"}</span>
          </button>
        </div>

        {/* Mobile Counter-Scrolling Strip (Top - glides left) */}
        <div className="lg:hidden muse-fade-mask-x overflow-hidden mb-5">
          <div className={`muse-track-left ${paused ? "" : "is-running"}`}>
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1 ? "true" : undefined}
                className="flex shrink-0 gap-3"
              >
                {leftCol.map((item) => (
                  <Link
                    key={`m-top-${dup}-${item.id}`}
                    href={`/sarees/${item.slug}?colour=${encodeURIComponent(
                      item.colour
                    )}`}
                    tabIndex={dup === 1 ? -1 : undefined}
                    className="w-24 aspect-[3/4] shrink-0 overflow-hidden rounded-xl border border-[#e5dac9] bg-[#f2eadf]"
                  >
                    <img
                      src={item.url}
                      alt={dup === 0 ? `${item.name} in ${item.colour}` : ""}
                      width={192}
                      height={256}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Desktop Left Continuous Upward-Scrolling Column */}
          <div className="hidden lg:block lg:col-span-3 muse-fade-mask overflow-hidden h-[34rem]">
            <div className={`muse-track-up ${paused ? "" : "is-running"}`}>
              {[0, 1].map((dup) => (
                <div
                  key={dup}
                  aria-hidden={dup === 1 ? "true" : undefined}
                  className="flex flex-col gap-4"
                >
                  {leftCol.map((item) => (
                    <Link
                      key={`d-left-${dup}-${item.id}`}
                      href={`/sarees/${item.slug}?colour=${encodeURIComponent(
                        item.colour
                      )}`}
                      tabIndex={dup === 1 ? -1 : undefined}
                      className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#e5dac9] bg-[#f2eadf]"
                    >
                      <img
                        src={item.url}
                        alt={dup === 0 ? `${item.name} in ${item.colour}` : ""}
                        width={360}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105"
                      />
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Center Editorial "Feel the drape" Showcase with Gold Corner Brackets */}
          <div className="lg:col-span-6 text-center space-y-5 py-2">
            <div className="space-y-2">
              <p className="hidden lg:block text-xs font-semibold uppercase tracking-[0.24em] text-[#8e1b2b]">
                The Muse · Silk in Motion
              </p>
              <h2
                id="muse-drape-heading"
                className="font-serif text-4xl sm:text-5xl font-semibold text-loom-gradient leading-tight"
              >
                Feel the drape
              </h2>
              <p className="mx-auto max-w-md text-sm text-[#5f544d] leading-relaxed">
                From crisp temple-border pleats to fluid handspun pallus, every
                six-yard weave moves effortlessly from dawn rituals to twilight
                receptions.
              </p>
            </div>

            {centerPhoto && (
              <div className="relative mx-auto max-w-sm p-3">
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 h-7 w-7 border-t-2 border-l-2 border-[#b68938] rounded-tl-xl"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 h-7 w-7 border-t-2 border-r-2 border-[#b68938] rounded-tr-xl"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-[#b68938] rounded-bl-xl"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 h-7 w-7 border-b-2 border-r-2 border-[#b68938] rounded-br-xl"
                />

                <div className="overflow-hidden rounded-2xl border border-[#b68938]/55 bg-[#f2eadf] shadow-xl aspect-[4/5]">
                  <img
                    src={centerPhoto.url}
                    alt={`${centerPhoto.name} editorial drape`}
                    width={540}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            )}

            <div>
              <Link
                href="/catalogue"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#8e1b2b] px-7 py-3 text-sm font-semibold text-[#faf6f0] shadow-md hover:bg-[#6d1320] transition-colors"
              >
                Purchase the Collection
              </Link>
            </div>
          </div>

          {/* Desktop Right Continuous Downward-Scrolling Column */}
          <div className="hidden lg:block lg:col-span-3 muse-fade-mask overflow-hidden h-[34rem]">
            <div className={`muse-track-down ${paused ? "" : "is-running"}`}>
              {[0, 1].map((dup) => (
                <div
                  key={dup}
                  aria-hidden={dup === 1 ? "true" : undefined}
                  className="flex flex-col gap-4"
                >
                  {rightCol.map((item) => (
                    <Link
                      key={`d-right-${dup}-${item.id}`}
                      href={`/sarees/${item.slug}?colour=${encodeURIComponent(
                        item.colour
                      )}`}
                      tabIndex={dup === 1 ? -1 : undefined}
                      className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#e5dac9] bg-[#f2eadf]"
                    >
                      <img
                        src={item.url}
                        alt={dup === 0 ? `${item.name} in ${item.colour}` : ""}
                        width={360}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105"
                      />
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Counter-Scrolling Strip (Bottom - glides right) */}
        <div className="lg:hidden muse-fade-mask-x overflow-hidden mt-5">
          <div className={`muse-track-right ${paused ? "" : "is-running"}`}>
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1 ? "true" : undefined}
                className="flex shrink-0 gap-3"
              >
                {rightCol.map((item) => (
                  <Link
                    key={`m-bot-${dup}-${item.id}`}
                    href={`/sarees/${item.slug}?colour=${encodeURIComponent(
                      item.colour
                    )}`}
                    tabIndex={dup === 1 ? -1 : undefined}
                    className="w-24 aspect-[3/4] shrink-0 overflow-hidden rounded-xl border border-[#e5dac9] bg-[#f2eadf]"
                  >
                    <img
                      src={item.url}
                      alt={dup === 0 ? `${item.name} in ${item.colour}` : ""}
                      width={192}
                      height={256}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
