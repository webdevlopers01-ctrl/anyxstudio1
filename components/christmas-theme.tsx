"use client";

import { useEffect } from "react";

export function ChristmasTheme() {
  useEffect(() => {
    const updateTheme = () => {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(new Date());
      const date = Object.fromEntries(parts.map((part) => [part.type, part.value]));
      const active = date.year === "2026" && date.month === "12" && date.day === "25";
      document.body.classList.toggle("anyx-christmas", active);
    };

    updateTheme();
    const interval = window.setInterval(updateTheme, 30_000);
    return () => {
      window.clearInterval(interval);
      document.body.classList.remove("anyx-christmas");
    };
  }, []);

  return null;
}
