"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  "main > section:not(.anyx-ref-hero)",
  "main > article",
  "main > div > section",
  "main [data-scrollfx]",
  "main [data-scrollfx-child]",
  "main section article",
  "main .anyx-showcase-head",
  "main .anyx-client-heading",
  "main .anyx-showcase-row",
  "main .anyx-showcase-card",
  "main .anyx-team-card",
  "main .anyx-ref-games > *",
].join(",");

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    let observer: IntersectionObserver;
    const fallbackTimers = new Map<HTMLElement, number>();

    const reveal = (element: HTMLElement) => {
      if (element.dataset.anyxRevealDone === "1") return;
      element.dataset.anyxRevealDone = "1";
      element.style.opacity = "1";
      element.style.transform = "translate3d(0, 0, 0)";
      element.style.filter = "blur(0)";
      element.style.willChange = "auto";
      observer.unobserve(element);
      const timer = fallbackTimers.get(element);
      if (timer !== undefined) window.clearTimeout(timer);
      fallbackTimers.delete(element);
    };

    const attach = (root: ParentNode) => {
      const matches = Array.from(root.querySelectorAll(REVEAL_SELECTOR));
      if (root instanceof HTMLElement && root.matches(REVEAL_SELECTOR)) matches.unshift(root);

      matches.forEach((node) => {
        if (!(node instanceof HTMLElement) || node.dataset.anyxRevealBound === "1") return;
        node.dataset.anyxRevealBound = "1";
        node.style.opacity = "0";
        node.style.transform = "translate3d(0, 30px, 0)";
        node.style.filter = "blur(3px)";
        node.style.transition = "opacity 720ms cubic-bezier(.16,1,.3,1), transform 720ms cubic-bezier(.16,1,.3,1), filter 720ms cubic-bezier(.16,1,.3,1)";
        node.style.willChange = "opacity, transform, filter";
        observer.observe(node);
        fallbackTimers.set(node, window.setTimeout(() => reveal(node), 8000));
      });
    };

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          const element = entry.target;
          window.requestAnimationFrame(() => reveal(element));
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -8% 0px" });

    attach(document);

    const mutation = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) attach(node);
        });
      });
    });
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
      fallbackTimers.forEach((timer) => window.clearTimeout(timer));
      fallbackTimers.clear();
    };
  }, [pathname]);

  return null;
}
