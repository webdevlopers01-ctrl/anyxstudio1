"use client";
import { useEffect, useState } from "react";

export function ChristmasGlobalSanta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const date = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    if (date.year !== "2026" || date.month !== "12" || date.day !== "25") return;

    let hideTimer: number | undefined;
    const show = () => {
      setVisible(true);
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setVisible(false), 14000);
    };

    const first = window.setTimeout(show, 10000);
    const repeat = window.setInterval(show, 15000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(repeat);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="anyx-christmas-global-santa" aria-hidden="true">
      <img
        className="anyx-christmas-global-santa-image"
        src="/christmas-santa-sleigh.svg"
        alt=""
      />
    </div>
  );
}
