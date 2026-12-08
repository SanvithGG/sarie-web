"use client";

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

let pendingResolve: (() => void) | null = null;
let lastTransitionSlug: string | null = null;

export function setLastTransitionSlug(slug: string | null) {
  lastTransitionSlug = slug;
}

export function getLastTransitionSlug(): string | null {
  return lastTransitionSlug;
}

export function notifyRouteRendered() {
  if (pendingResolve) {
    const resolve = pendingResolve;
    pendingResolve = null;

    // If navigating back to a list page, bind the matching card elements before resolving
    const targetSlug = lastTransitionSlug;
    let restoredImg: HTMLElement | null = null;
    let restoredTitle: HTMLElement | null = null;

    if (targetSlug && typeof document !== "undefined") {
      const hasDetailHero = document.getElementById("detail-heading");
      if (!hasDetailHero) {
        restoredImg = document.querySelector<HTMLElement>(
          `[data-saree-image="${CSS.escape(targetSlug)}"]`
        );
        restoredTitle = document.querySelector<HTMLElement>(
          `[data-saree-title="${CSS.escape(targetSlug)}"]`
        );
        if (restoredImg) {
          restoredImg.style.viewTransitionName = "saree-hero-image";
        }
        if (restoredTitle) {
          restoredTitle.style.viewTransitionName = "saree-hero-title";
        }
      }
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
        if (restoredImg || restoredTitle) {
          window.setTimeout(() => {
            if (restoredImg) restoredImg.style.viewTransitionName = "";
            if (restoredTitle) restoredTitle.style.viewTransitionName = "";
          }, 500);
        }
      });
    });
  }
}

export function navigateWithViewTransition(
  router: AppRouterInstance,
  href: string,
  options?: {
    slug?: string;
    imageEl?: HTMLElement | null;
    titleEl?: HTMLElement | null;
  }
) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (options?.slug) {
    setLastTransitionSlug(options.slug);
  }

  if (
    typeof document === "undefined" ||
    !document.startViewTransition ||
    prefersReduced
  ) {
    router.push(href);
    return;
  }

  const imageEl = options?.imageEl;
  const titleEl = options?.titleEl;

  if (imageEl) {
    imageEl.style.viewTransitionName = "saree-hero-image";
  }
  if (titleEl) {
    titleEl.style.viewTransitionName = "saree-hero-title";
  }

  const transition = document.startViewTransition(() => {
    return new Promise<void>((resolve) => {
      pendingResolve = resolve;
      router.push(href);
      window.setTimeout(() => {
        if (pendingResolve === resolve) {
          pendingResolve = null;
          resolve();
        }
      }, 600);
    });
  });

  transition.finished.finally(() => {
    if (imageEl) {
      imageEl.style.viewTransitionName = "";
    }
    if (titleEl) {
      titleEl.style.viewTransitionName = "";
    }
  });
}
