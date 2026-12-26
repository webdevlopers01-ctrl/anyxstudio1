"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  "main > section:not(.anyx-ref-hero)",
  "main > article",
  "main > div > section",
  "main section [data-scrollfx]",
  "main > section [data-scrollfx]",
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
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || typeof IntersectionObserver === "undefined") return;

    const pending = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
    let observer: IntersectionObserver;

    const show = (el: HTMLElement) => {
      el.classList.add("is-visible");
      observer.unobserve(el);
      const timer = pending.get(el);
      if (timer) clearTimeout(timer);
      pending.delete(el);
    };

    const attach = (root: ParentNode) => {
      const nodes = Array.from(root.querySelectorAll(REVEAL_SELECTOR));
      if (root instanceof HTMLElement && root.matches(REVEAL_SELECTOR)) nodes.unshift(root);
      nodes.forEach((node) => {
        if (!(node instanceof HTMLElement) || node.dataset.anyxRevealBound) return;
        node.dataset.anyxRevealBound = "1";
        node.classList.add("anyx-scroll-reveal");
        const siblings = node.parentElement
          ? Array.from(node.parentElement.children).filter((item) => item.matches(REVEAL_SELECTOR))
          : [];
        node.style.setProperty("--anyx-reveal-delay", `${Math.min(Math.max(0, siblings.indexOf(node)), 4) * 75}ms`);
        observer.observe(node);
        pending.set(node, window.setTimeout(() => show(node), 4500));
      });
    };

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) show(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -8% 0px" });

    document.documentElement.classList.add("anyx-scroll-reveal-enabled");
    attach(document);
    const mutation = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) attach(node);
      }));
    });
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
      pending.forEach((timer) => clearTimeout(timer));
      pending.clear();
      document.documentElement.classList.remove("anyx-scroll-reveal-enabled");
    };
  }, [pathname]);

  return null;
}
