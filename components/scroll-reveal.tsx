"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Scroll reveals are intentionally limited to the homepage. Other routes use
// normal document flow and must never be hidden by a global animation observer.
const REVEAL_SELECTOR = [
  "main.anyx-reference-home > section:not(.anyx-ref-hero)",
  "main.anyx-reference-home [data-scrollfx]",
  "main.anyx-reference-home [data-scrollfx-child]",
].join(",");

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/" || typeof IntersectionObserver === "undefined") return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    if (!elements.length) return;

    let observer: IntersectionObserver | null = null;
    const timers = new Map<HTMLElement, number>();

    const reveal = (element: HTMLElement) => {
      if (element.dataset.anyxRevealDone === "1") return;
      element.dataset.anyxRevealDone = "1";
      element.style.opacity = "1";
      element.style.transform = "translate3d(0,0,0)";
      element.style.filter = "none";
      element.style.willChange = "auto";
      observer?.unobserve(element);
      const timer = timers.get(element);
      if (timer !== undefined) window.clearTimeout(timer);
      timers.delete(element);
    };

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          window.requestAnimationFrame(() => reveal(entry.target as HTMLElement));
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });

    // Only hide elements after the observer is ready, and guarantee that every
    // element becomes visible quickly even if a browser fails to report it.
    elements.forEach((element) => {
      if (element.dataset.anyxRevealBound === "1") return;
      element.dataset.anyxRevealBound = "1";
      element.style.opacity = "0";
      element.style.transform = "translate3d(0,24px,0)";
      element.style.filter = "blur(2px)";
      element.style.transition = "opacity 650ms cubic-bezier(.16,1,.3,1), transform 650ms cubic-bezier(.16,1,.3,1), filter 650ms cubic-bezier(.16,1,.3,1)";
      element.style.willChange = "opacity, transform, filter";
      observer?.observe(element);
      timers.set(element, window.setTimeout(() => reveal(element), 2500));
    });

    return () => {
      observer?.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      // Route changes/unmounts must never leave content hidden.
      elements.forEach((element) => {
        element.style.opacity = "";
        element.style.transform = "";
        element.style.filter = "";
        element.style.transition = "";
        element.style.willChange = "";
      });
    };
  }, [pathname]);

  return null;
}
