"use client";

import { useEffect, useState } from "react";

const HELP_LINES = [
  "Need help? I’m here! 👋",
  "Explore our GFX & VFX tools! 🎮",
  "Want something custom? Start a project! 🚀",
  "Looking for gaming assets? Check the Shop! ✨",
  "Need a custom poster or stream overlay? 💡",
];

type Pose = "idle" | "walk" | "jump" | "think" | "celebrate";

export function HomeMascot() {
  const [position, setPosition] = useState({ x: 18, y: 50 });
  const [facing, setFacing] = useState<1 | -1>(1);
  const [pose, setPose] = useState<Pose>("idle");
  const [message, setMessage] = useState(0);
  const [bubbleVisible, setBubbleVisible] = useState(true);

  useEffect(() => {
    let moveStep = 0;
    let poseTimer: number | undefined;
    let messageSwapTimer: number | undefined;

    const moveTimer = window.setInterval(() => {
      if (document.hidden) return;

      setPosition((current) => {
        const nextX = current.x < 50 ? 82 : 18;
        const nextY = [49, 53, 47, 51][moveStep % 4];
        setFacing(nextX > current.x ? 1 : -1);
        return { x: nextX, y: nextY };
      });

      setPose("walk");
      if (poseTimer) window.clearTimeout(poseTimer);
      poseTimer = window.setTimeout(() => setPose("idle"), 2850);
      moveStep += 1;
    }, 3500);

    const messageTimer = window.setInterval(() => {
      setBubbleVisible(false);
      if (messageSwapTimer) window.clearTimeout(messageSwapTimer);
      messageSwapTimer = window.setTimeout(() => {
        setMessage((current) => (current + 1) % HELP_LINES.length);
        setBubbleVisible(true);
      }, 380);
    }, 5600);

    return () => {
      window.clearInterval(moveTimer);
      window.clearInterval(messageTimer);
      if (poseTimer) window.clearTimeout(poseTimer);
      if (messageSwapTimer) window.clearTimeout(messageSwapTimer);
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
        <div className={"anyx-mascot-character " + (facing === 1 ? "face-right" : "face-left")}>
          <img
            className="anyx-mascot-art"
            src="/assets/team-lucid-mascot.webp"
            alt="ANYX Studio Team Lucid gaming mascot"
            draggable={false}
            decoding="async"
          />
          <span className="anyx-mascot-shadow" />
        </div>
      </div>
    </div>
  );
}
