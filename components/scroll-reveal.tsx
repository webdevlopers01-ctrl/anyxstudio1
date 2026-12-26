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

    const timers = new Map<HTMLElement, number>();
    let observer: IntersectionObserver;

    const reveal = (element: HTMLElement) => {
      element.classList.add("is-visible");
      observer.unobserve(element);
      const timer = timers.get(element);
      if (timer !== undefined) window.clearTimeout(timer);
      timers.delete(element);
    };

    const attach = (root: ParentNode) => {
      const matches = Array.from(root.querySelectorAll(REVEAL_SELECTOR));
      if (root instanceof HTMLElement && root.matches(REVEAL_SELECTOR)) matches.unshift(root);

      matches.forEach((node) => {
        if (!(node instanceof HTMLElement) || node.dataset.anyxRevealBound === "1") return;
        node.dataset.anyxRevealBound = "1";
        node.classList.add("anyx-scroll-reveal");
        const siblings = node.parentElement
          ? Array.from(node.parentElement.children).filter((child) => child.matches(REVEAL_SELECTOR))
          : [];
        node.style.setProperty("--anyx-reveal-delay", `${Math.max(0, siblings.indexOf(node)) % 5 * 75}ms`);
        observer.observe(node);
        timers.set(node, window.setTimeout(() => reveal(node), 6000));
      });
    };

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) reveal(entry.target);
      });
    }, { threshold: 0.05, rootMargin: "0px 0px 0px 0px" });

    document.documentElement.classList.add("anyx-scroll-reveal-enabled");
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
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      document.documentElement.classList.remove("anyx-scroll-reveal-enabled");
    };
  }, [pathname]);

  return null;
}
