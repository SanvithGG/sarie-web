"use client";

import Link from "next/link";
import { useState } from "react";

const TICKER_ITEMS = [
  {
    tag: "THE RACK",
    text: "Browse the full rail of pure handloom silks",
    href: "/#garment-rail",
  },
  {
    tag: "TRY THE LOOK",
    text: "Complete Kanjeevaram & temple jewellery pairings",
    href: "/#try-the-look",
  },
  {
    tag: "THREE SILKS",
    text: "Curate any 3 silks for 15% Seer Varisai bundle savings",
    href: "/#three-silks",
  },
  {
    tag: "PURE ZARI",
    text: "Silk Mark certified weaves · Direct WhatsApp concierge",
    href: "/catalogue",
  },
];

export function HeritageTicker() {
  const [paused, setPaused] = useState(false);

  return (
    <div
      className="heritage-ticker relative flex items-center border-b border-[#6d1320] bg-[#8e1b2b] text-[#faf6f0] overflow-hidden pt-2 pb-1.5"
      role="region"
      aria-label="Atelier highlights"
    >
      <div className="flex-1 overflow-hidden">
        <div
          className={`heritage-ticker-track ${paused ? "" : "is-running"}`}
        >
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? "true" : undefined}
              className="flex shrink-0 items-center gap-8 px-4"
            >
              {TICKER_ITEMS.map((item) => (
                <Link
                  key={`${dup}-${item.tag}`}
                  href={item.href}
                  tabIndex={dup === 1 ? -1 : undefined}
                  className="inline-flex min-h-[32px] py-1.5 items-center gap-2.5 text-xs whitespace-nowrap hover:underline underline-offset-4"
                >
                  <span className="rounded-full bg-[#e5cc96] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1f1916]">
                    {item.tag}
                  </span>
                  <span className="font-medium text-[#faf6f0]/95">
                    {item.text}
                  </span>
                  <span aria-hidden="true" className="text-[#e5cc96]/70 pl-2">
                    ✦
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="shrink-0 mr-2 sm:mr-4 inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[#faf6f0]/35 bg-[#6d1320] px-3 py-1 text-[11px] font-semibold text-[#faf6f0] hover:bg-[#1f1916] transition-colors"
      >
        <span aria-hidden="true">{paused ? "▶" : "❚❚"}</span>
        <span>{paused ? "Play" : "Pause"}</span>
      </button>
    </div>
  );
}
