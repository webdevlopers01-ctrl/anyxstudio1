"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

type Flake = { left:number; size:number; duration:number; delay:number; drift:number; glyph:string };

export function ChristmasTheme() {
  const [flakes,setFlakes]=useState<Flake[]>([]);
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
      if(active) setFlakes(Array.from({length:42},(_,i)=>({
        left:Math.random()*100,
        size:12+Math.random()*17,
        duration:7+Math.random()*10,
        delay:-Math.random()*16,
        drift:Math.random()*100-50,
        glyph:["❄","✻","❅","✧","✦"][i%5],
      })));
      else setFlakes([]);
    };

    updateTheme();
    const interval = window.setInterval(updateTheme, 30_000);
    return () => {
      window.clearInterval(interval);
      document.body.classList.remove("anyx-christmas");
    };
  }, []);

  return <div className="anyx-christmas-snowfall" aria-hidden="true">
    {flakes.map((flake,i)=>{
      const style={
        left:`${flake.left}%`,
        fontSize:`${flake.size}px`,
        animationDuration:`${flake.duration}s`,
        animationDelay:`${flake.delay}s`,
        "--snow-drift":`${flake.drift}px`,
      } as CSSProperties;
      return <span key={i} style={style}>{flake.glyph}</span>;
    })}
  </div>;
}
