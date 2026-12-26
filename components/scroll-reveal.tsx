"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  "main > section:not(.anyx-ref-hero)",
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

    let observer: IntersectionObserver;
    let mutationObserver: MutationObserver;

    const attach = (root: ParentNode) => {
      const elements = root.querySelectorAll(REVEAL_SELECTOR);
      const candidates = Array.from(elements);
      if (root instanceof HTMLElement && root.matches(REVEAL_SELECTOR)) candidates.unshift(root);
      candidates.forEach((element) => {
        if (!(element instanceof HTMLElement) || element.dataset.scrollRevealAttached) return;
        element.dataset.scrollRevealAttached = "true";
        element.classList.add("anyx-scroll-reveal");
        const siblings = element.parentElement
          ? Array.from(element.parentElement.children).filter((child) => child.matches(REVEAL_SELECTOR))
          : [];
        element.style.setProperty("--anyx-reveal-delay", `${Math.min(siblings.indexOf(element), 5) * 75}ms`);
        observer.observe(element);
      });
    };

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px 0px 0px" });

    attach(document);
    document.documentElement.classList.add("anyx-scroll-reveal-enabled");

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
      document.documentElement.classList.remove("anyx-scroll-reveal-enabled");
    };
  }, [pathname]);

  return null;
}
