"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  "main > section:not(.anyx-ref-hero)",
  "main > article",
  "main > div > section",
  "main > section article",
  "main > section .anyx-showcase-head",
  "main > section .anyx-client-heading",
  "main > section .anyx-showcase-row",
  "main > section .anyx-showcase-card",
  "main > section .anyx-team-card",
  "main > section .anyx-ref-games > *",
].join(",");

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const pendingFallbacks = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
    let observer: IntersectionObserver;
    let mutationObserver: MutationObserver;

    const reveal = (element: HTMLElement) => {
      element.classList.add("is-visible");
      observer.unobserve(element);
      const fallback = pendingFallbacks.get(element);
      if (fallback) clearTimeout(fallback);
      pendingFallbacks.delete(element);
    };

    const attach = (root: ParentNode) => {
      const candidates = Array.from(root.querySelectorAll(REVEAL_SELECTOR));
      if (root instanceof HTMLElement && root.matches(REVEAL_SELECTOR)) candidates.unshift(root);

      candidates.forEach((element) => {
        if (!(element instanceof HTMLElement) || element.dataset.scrollRevealAttached) return;
        element.dataset.scrollRevealAttached = "true";
        element.classList.add("anyx-scroll-reveal");

        const siblings = element.parentElement
          ? Array.from(element.parentElement.children).filter((child) => child.matches(REVEAL_SELECTOR))
          : [];
        const siblingIndex = Math.max(0, siblings.indexOf(element));
        element.style.setProperty("--anyx-reveal-delay", `${Math.min(siblingIndex, 5) * 65}ms`);

        observer.observe(element);
        // Fail open: never leave page content hidden if an observer callback is missed.
        pendingFallbacks.set(element, setTimeout(() => reveal(element), 5000));
      });
    };

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) reveal(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px 120px 0px" });

    document.documentElement.classList.add("anyx-scroll-reveal-enabled");
    attach(document);

    mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) attach(node);
        });
      });
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      pendingFallbacks.forEach((timer) => clearTimeout(timer));
      pendingFallbacks.clear();
      document.documentElement.classList.remove("anyx-scroll-reveal-enabled");
    };
  }, [pathname]);

  return null;
}
