"use client";

import { useEffect, useState } from "react";

const HELP_LINES = [
  "Your competitors came here to learn. 💀",
  "We create. They recreate. 😂",
  "Stay jealous, we're just getting started. 🔥",
  "Too creative to compete. 😈",
  "Your competition called. They're still loading. ⏳",
  "We don't do ordinary. Try somewhere else. 😏",
  "Built different. Copied by everyone. 👀",
  "Don't hate the player, hate the portfolio. 🎮",
  "Warning: May cause competitor insecurity. 💀",
  "If excellence hurts, look away. 😎",
  "Copy karne aaye ho ya seekhne? 😂",
  "Competition so raha hai, hum chha rahe hain. 🔥",
  "Jalne wale jalte raho, pixels hum banayenge. 💀",
  "Unka best, hamara normal hai. 😎",
  "Bhai design chahiye ya competitor ko sadma? 😂",
  "Humse comparison? Pehle level toh match karo. 😈",
  "Trend tum follow karo, trend hum banayenge. 🚀",
  "Dusron ka clone nahi, ANYX ka zone hai. 💜",
  "Competitor online hai, par level offline hai. 💀",
  "Naam yaad rakhna, neend udd sakti hai. 😂",
];

type Pose = "idle" | "walk";

export function HomeMascot() {
  const [position, setPosition] = useState({ x: 16, y: 50 });
  const [facing, setFacing] = useState<1 | -1>(1);
  const [pose, setPose] = useState<Pose>("idle");
  const [message, setMessage] = useState(0);
  const [bubbleVisible, setBubbleVisible] = useState(true);

  useEffect(() => {
    let movingRight = true;
    let walkStopTimer: number | undefined;
    let bubbleSwapTimer: number | undefined;

    const walkAcrossHero = () => {
      if (document.hidden) return;

      const nextX = movingRight ? 84 : 16;
      setFacing(movingRight ? 1 : -1);
      setPose("walk");
      setPosition({ x: nextX, y: movingRight ? 49 : 51 });

      if (walkStopTimer) window.clearTimeout(walkStopTimer);
      walkStopTimer = window.setTimeout(() => setPose("idle"), 3050);
      movingRight = !movingRight;
    };

    const firstWalk = window.setTimeout(walkAcrossHero, 900);
    const movementTimer = window.setInterval(walkAcrossHero, 3900);

    const messageTimer = window.setInterval(() => {
      setBubbleVisible(false);
      if (bubbleSwapTimer) window.clearTimeout(bubbleSwapTimer);
      bubbleSwapTimer = window.setTimeout(() => {
        setMessage((current) => (current + 1) % HELP_LINES.length);
        setBubbleVisible(true);
      }, 380);
    }, 5600);

    return () => {
      window.clearTimeout(firstWalk);
      window.clearInterval(movementTimer);
      window.clearInterval(messageTimer);
      if (walkStopTimer) window.clearTimeout(walkStopTimer);
      if (bubbleSwapTimer) window.clearTimeout(bubbleSwapTimer);
    };
  }, []);

  return (
    <div className="anyx-home-mascot-zone" aria-label="ANYX Studio help mascot">
      <div
        className={"anyx-home-mascot " + pose}
        style={{ left: position.x + "%", top: position.y + "%" }}
      >
        <div className={"anyx-mascot-bubble " + (bubbleVisible ? "is-visible" : "")} aria-live="polite">
          {HELP_LINES[message]}
        </div>
        <div className={"anyx-mascot-puppet " + (facing === 1 ? "face-right" : "face-left")} aria-label="ANYX mascot walking">
          <div className="anyx-mascot-upper" />
          <div className="anyx-mascot-arm anyx-mascot-arm-left" />
          <div className="anyx-mascot-arm anyx-mascot-arm-right" />
          <div className="anyx-mascot-hip" />
          <div className="anyx-mascot-leg anyx-mascot-leg-left" />
          <div className="anyx-mascot-leg anyx-mascot-leg-right" />
        </div>
        <span className="anyx-mascot-shadow" />
      </div>
    </div>
  );
}
