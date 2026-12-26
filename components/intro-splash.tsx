"use client";

import { useEffect, useState } from "react";

export function IntroSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("anyx-intro-seen") === "1") return;
      sessionStorage.setItem("anyx-intro-seen", "1");
    } catch {}
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 2600);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="anyx-intro-splash" role="status" aria-label="ANYX Studio loading">
      <div className="anyx-intro-mark">
        <svg viewBox="0 0 420 440" role="img" aria-label="ANYX">
          <defs>
            <linearGradient id="anyxMetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f5eaff" />
              <stop offset=".28" stopColor="#a66bff" />
              <stop offset=".58" stopColor="#6722dc" />
              <stop offset=".82" stopColor="#d8baff" />
              <stop offset="1" stopColor="#6d28d9" />
            </linearGradient>
            <linearGradient id="anyxEdge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".95" />
              <stop offset="1" stopColor="#8b5cf6" stopOpacity=".35" />
            </linearGradient>
            <clipPath id="anyxRevealClip">
              <path d="M42 350 157 112 226 245 286 20 376 20 292 250 380 420 224 320 160 210 91 350Z" />
              <path d="M198 70 229 18 214 112Z" />
            </clipPath>
          </defs>
          <g className="anyx-intro-symbol" clipPath="url(#anyxRevealClip)">
            <path d="M42 350 157 112 226 245 286 20 376 20 292 250 380 420 224 320 160 210 91 350Z" fill="url(#anyxMetal)" stroke="url(#anyxEdge)" strokeWidth="4" strokeLinejoin="round" />
            <path d="M198 70 229 18 214 112Z" fill="#f7f0ff" stroke="#c4a5fd" strokeWidth="3" />
            <path d="M62 342 158 145 216 253" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
          </g>
          <text x="210" y="430" textAnchor="middle" fill="#fff" fontSize="43" fontWeight="800" letterSpacing="5" fontFamily="Arial, sans-serif">ANYX</text>
        </svg>
      </div>
      <style jsx>{`
        .anyx-intro-splash{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;background:rgba(7,3,18,.97);backdrop-filter:blur(8px);animation:intro-bg-out .65s ease 1.95s forwards;pointer-events:none}
        .anyx-intro-mark{width:min(64vw,390px);max-height:72vh;filter:drop-shadow(0 0 26px rgba(139,92,246,.42));animation:intro-mark-out .7s cubic-bezier(.7,0,.2,1) 1.85s forwards}
        .anyx-intro-mark svg{display:block;width:100%;height:auto;overflow:visible}
        .anyx-intro-symbol{transform-origin:center;animation:intro-cutout 1.35s cubic-bezier(.18,.75,.2,1) both}
        .anyx-intro-mark text{opacity:0;animation:intro-word .55s ease 1.05s forwards}
        @keyframes intro-cutout{0%{clip-path:inset(0 100% 0 0);transform:translateY(18px) scale(.94);filter:brightness(2.4)}65%{filter:brightness(1.4)}100%{clip-path:inset(0 0 0 0);transform:translateY(0) scale(1);filter:brightness(1)}}
        @keyframes intro-word{to{opacity:1}}
        @keyframes intro-mark-out{to{opacity:0;transform:scale(1.08);filter:blur(12px)}}
        @keyframes intro-bg-out{to{opacity:0;visibility:hidden}}
        @media(prefers-reduced-motion:reduce){.anyx-intro-splash,.anyx-intro-mark,.anyx-intro-symbol,.anyx-intro-mark text{animation:none!important}.anyx-intro-splash{display:none}}
      `}</style>
    </div>
  );
}
