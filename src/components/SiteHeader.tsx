"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { href: "/", label: "Home", sectionId: "hero-stage" },
  { href: "/#try-the-look", label: "Try the Look", sectionId: "try-the-look" },
  { href: "/#garment-rail", label: "The Rail", sectionId: "garment-rail" },
  { href: "/#three-silks", label: "3-Silk Bundle", sectionId: "three-silks" },
  { href: "/catalogue", label: "Catalogue" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLUListElement>(null);
  const [activeSection, setActiveSection] = useState<string>("hero-stage");

  useEffect(() => {
    if (
      typeof HTMLElement !== "undefined" &&
      !Object.hasOwn(HTMLElement.prototype, "popover")
    ) {
      import("@oddbird/popover-polyfill").catch(() => {});
    }
  }, []);

  useEffect(() => {
    const el = menuRef.current;
    if (el && typeof el.hidePopover === "function") {
      try {
        if (el.matches(":popover-open")) {
          el.hidePopover();
        }
      } catch {
        // Ignore
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;

    const sectionIds = ["hero-stage", "try-the-look", "garment-rail", "three-silks"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  const closePopover = () => {
    const el = menuRef.current;
    if (el && typeof el.hidePopover === "function") {
      try {
        if (el.matches(":popover-open")) {
          el.hidePopover();
        }
      } catch {
        // Ignore
      }
    }
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#1f1916] hover:opacity-90 transition-opacity shrink-0"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#b68938]/50 bg-[#8e1b2b] text-[#faf6f0] font-serif text-lg font-semibold shadow-sm"
          >
            K
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight">
              Kora &amp; Zari
            </span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#5f544d]">
              Handloom Atelier
            </span>
          </span>
        </Link>

        <nav className="site-nav scrollspy-nav" aria-label="Primary">
          <button
            type="button"
            className="menu-button inline-flex items-center gap-2 rounded-full border border-[#e5dac9] bg-[#fffdf9] px-3.5 py-2 text-sm font-medium text-[#1f1916] shadow-xs hover:bg-[#f2eadf]"
            popoverTarget="site-menu"
            popoverTargetAction="toggle"
            aria-controls="site-menu"
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <span>Menu</span>
          </button>

          <ul
            ref={menuRef}
            id="site-menu"
            className="site-menu"
            popover="auto"
          >
            {NAV_LINKS.map((item) => {
              const isRouteActive =
                item.href === "/"
                  ? pathname === "/" && activeSection === "hero-stage"
                  : !item.href.includes("#") && pathname.startsWith(item.href);

              const isScrollActive =
                pathname === "/" &&
                Boolean(item.sectionId) &&
                activeSection === item.sectionId;

              const active = isRouteActive || isScrollActive;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={closePopover}
                    className={`scrollspy-link flex items-center min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                      active
                        ? "target-current bg-[#8e1b2b] text-[#faf6f0] shadow-xs"
                        : "text-[#1f1916] hover:bg-[#f2eadf]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
