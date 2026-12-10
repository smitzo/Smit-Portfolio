"use client";

// Adapted from Magic UI Magic Card (MIT). See LICENSE.MagicUI.txt.
import { useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Reveal } from "./Reveal";

export function MagicCard({ children, className = "", delay = 0, ...props }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const smoothX = useSpring(x, { stiffness: 350, damping: 40 });
  const smoothY = useSpring(y, { stiffness: 350, damping: 40 });
  const background = useMotionTemplate`linear-gradient(var(--surface), var(--surface)) padding-box, radial-gradient(320px circle at ${smoothX}px ${smoothY}px, var(--accent-bright), var(--card-border) 80%) border-box`;

  function move(event) {
    if (reduced || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - rect.left);
    y.set(event.clientY - rect.top);
  }
  function leave() { x.set(-400); y.set(-400); }

  return (
    <Reveal as="article" className={`magic-card ${className}`} delay={delay}
      onPointerMove={move} onPointerLeave={leave}
      style={{ background }} {...props}>
      {children}
    </Reveal>
  );
}
