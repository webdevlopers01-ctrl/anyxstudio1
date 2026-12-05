"use client";

import { useEffect } from "react";

// Desktop-only wheel smoothing. Touch devices keep the browser's fast native scroll.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth <= 720) return;

    let target = window.scrollY;
    let frame = 0;
    let animating = false;

    const animate = () => {
      const current = window.scrollY;
      // Keep the wheel response close to native speed while easing the motion.
      const next = current + (target - current) * 0.34;
      if (Math.abs(target - current) < 0.6) {
        window.scrollTo(0, target);
        frame = 0;
        animating = false;
        return;
      }
      window.scrollTo(0, next);
      frame = window.requestAnimationFrame(animate);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY) return;
      const element = event.target as HTMLElement | null;
      if (element?.closest("input, textarea, select, [data-native-scroll]")) return;
      event.preventDefault();
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      target = Math.max(0, Math.min(maxScroll, target + event.deltaY));
      if (!frame) { animating = true; frame = window.requestAnimationFrame(animate); }
    };

    const syncTarget = () => { if (!animating) target = window.scrollY; };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", syncTarget, { passive: true });
    return () => { window.removeEventListener("wheel", onWheel); window.removeEventListener("scroll", syncTarget); if (frame) window.cancelAnimationFrame(frame); };
  }, []);

  return null;
}
