"use client";

// Adapted from Magic UI Blur Fade (MIT). See LICENSE.MagicUI.txt.
import { useEffect, useRef } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

export function Reveal({ as = "div", delay = 0, children, ...props }) {
  const ref = useRef(null);
  const played = useRef(false);
  const visible = useInView(ref, { once: true, margin: "0px 0px -24px 0px" });
  const reduced = useReducedMotion();
  const Element = motion[as];

  useEffect(() => {
    if (reduced) {
      if (ref.current) animate(ref.current, { opacity: 1, y: 0, filter: "blur(0px)" }, { duration: 0 });
      return;
    }
    if (!visible || played.current) return;
    played.current = true;
    const animation = animate(ref.current, {
      opacity: [0, 1],
      y: [14, 0],
      filter: ["blur(4px)", "blur(0px)"],
    }, { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] });
    return () => animation.complete();
  }, [visible, reduced, delay]);

  // Server-rendered content stays visible when JavaScript is unavailable.
  return <Element ref={ref} initial={false} {...props}>{children}</Element>;
}
