"use client";

import { useEffect, useState } from "react";

const HELP_LINES = [
  "Need help? I’m here! 👋",
  "Explore our GFX & VFX tools! 🎮",
  "Want something custom? Start a project! 🚀",
  "Looking for gaming assets? Check the Shop! ✨",
  "Need a custom poster or stream overlay? 💡",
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
        <div className={"anyx-mascot-puppet " + (facing === 1 ? "face-right" : "face-left")} aria-label="Team Lucid mascot walking">
          <div className="anyx-mascot-upper" />
          <div className="anyx-mascot-leg anyx-mascot-leg-left" />
          <div className="anyx-mascot-leg anyx-mascot-leg-right" />
        </div>
        <span className="anyx-mascot-shadow" />
      </div>
    </div>
  );
}
