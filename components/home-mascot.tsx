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

function MascotDrawing() {
  return <svg className="anyx-mascot-svg" viewBox="0 0 150 190" role="img" aria-label="ANYX Studio cartoon mascot">
    <ellipse cx="75" cy="181" rx="42" ry="6" fill="rgba(37,25,62,.15)"/>
    <g className="mascot-body">
      <path d="M35 117 Q21 130 22 170 L42 178 L108 178 L128 170 Q128 130 115 117 Q99 107 75 108 Q50 107 35 117Z" fill="#f4c9b5" stroke="#29212a" strokeWidth="4"/>
      <path d="M35 121 Q22 129 22 165 L43 171 L49 128Z M115 121 Q128 129 128 165 L107 171 L101 128Z" fill="#f59a16" stroke="#29212a" strokeWidth="4"/>
      <path d="M53 115 L75 142 L97 115" fill="#fff" stroke="#29212a" strokeWidth="3"/>
      <path d="M74 141 L74 178 M62 128 L62 144 M88 128 L88 144" stroke="#29212a" strokeWidth="3" strokeLinecap="round"/>
      <path d="M43 170 L63 170 L62 182 L39 182Z M87 170 L108 170 L111 182 L88 182Z" fill="#202027" stroke="#17151b" strokeWidth="3"/>
      <path d="M42 181 L64 181 L66 187 L37 187 Q34 184 42 181Z M87 181 L110 181 L115 187 L87 187 Q83 184 87 181Z" fill="#fff" stroke="#25212a" strokeWidth="3"/>
      <path d="M45 185 L60 185 M94 185 L108 185" stroke="#f59a16" strokeWidth="3"/>
    </g>
    <g className="mascot-head">
      <path d="M39 55 Q40 22 75 20 Q111 21 113 60 L108 103 Q100 121 75 122 Q49 121 41 103Z" fill="#ffc99f" stroke="#29212a" strokeWidth="4"/>
      <path d="M39 66 Q27 66 29 83 Q31 96 43 94 M111 66 Q124 66 121 83 Q119 96 108 94" fill="#ffc99f" stroke="#29212a" strokeWidth="4"/>
      <path d="M35 63 Q24 47 40 27 L31 35 Q41 8 61 16 L55 5 Q76 15 83 10 Q103 9 113 28 L124 21 Q126 43 115 58 L111 69 Q103 53 101 38 Q80 52 48 46Z" fill="#111116" stroke="#29212a" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M41 63 Q57 55 70 62 L72 80 L42 80Z M78 62 Q94 55 109 63 L108 80 L78 80Z" fill="#08090d" stroke="#17151b" strokeWidth="3"/>
      <path d="M52 61 L54 78 M94 61 L96 78" stroke="#fff" strokeWidth="5"/>
      <path d="M72 84 Q68 94 75 96" fill="none" stroke="#a95c3f" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M68 105 Q75 110 82 105" fill="none" stroke="#40252b" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M45 56 Q58 49 72 53 M79 53 Q95 49 107 57" stroke="#15151a" strokeWidth="5" strokeLinecap="round"/>
    </g>
  </svg>;
}

export function HomeMascot() {
  const [position, setPosition] = useState({ x: 12, y: 50 });
  const [facing, setFacing] = useState<1 | -1>(1);
  const [pose, setPose] = useState<Pose>("idle");
  const [message, setMessage] = useState(0);
  const [bubbleVisible, setBubbleVisible] = useState(true);

  useEffect(() => {
    const poses: Pose[] = ["walk", "walk", "idle", "jump", "think", "walk", "celebrate", "idle"];
    let poseIndex = 0;
    const moveTimer = window.setInterval(() => {
      if (document.hidden) return;
      setPosition((current) => {
        const nextX = 12 + Math.random() * 76;
        const nextY = 42 + Math.random() * 16;
        setFacing(nextX >= current.x ? 1 : -1);
        return { x: nextX, y: nextY };
      });
      setPose(poses[poseIndex % poses.length]);
      poseIndex += 1;
    }, 3100);
    const messageTimer = window.setInterval(() => {
      setBubbleVisible(false);
      window.setTimeout(() => {
        setMessage((current) => (current + 1) % HELP_LINES.length);
        setBubbleVisible(true);
      }, 450);
    }, 5200);
    return () => {
      window.clearInterval(moveTimer);
      window.clearInterval(messageTimer);
    };
  }, []);

  return <div className="anyx-home-mascot-zone" aria-label="ANYX Studio help mascot">
    <div className={"anyx-home-mascot " + pose} style={{ left: position.x + "%", top: position.y + "%" }}>
      <div className={"anyx-mascot-bubble " + (bubbleVisible ? "is-visible" : "")} aria-live="polite">{HELP_LINES[message]}</div>
      <div className={"anyx-mascot-character " + (facing === 1 ? "face-right" : "face-left")}>
        <MascotDrawing />
        <span className="anyx-mascot-shadow" />
      </div>
    </div>
  </div>;
}
