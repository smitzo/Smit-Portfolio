"use client";

// Adapted from Magic UI Blur Fade (MIT). See LICENSE.MagicUI.txt.
import { useEffect, useRef } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

export function Reveal({ as = "div", delay = 0, children, ...props }) {
  const ref = useRef(null);
  const state = useRef("idle");
  const visible = useInView(ref, { once: true, margin: "0px 0px -24px 0px" });
  const reduced = useReducedMotion();
  const Element = motion[as];

  // Hide only content that starts below the fold, so nothing on screen blinks out after hydration.
  useEffect(() => {
    const element = ref.current;
    if (!element || reduced || state.current !== "idle") return;
    if (element.getBoundingClientRect().top > innerHeight) {
      state.current = "pending";
      animate(element, { opacity: 0, y: 14 }, { duration: 0 });
    } else {
      state.current = "done";
    }
  }, [reduced]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (reduced) {
      state.current = "done";
      animate(element, { opacity: 1, y: 0 }, { duration: 0 });
      return;
    }
    if (!visible || state.current !== "pending") return;
    state.current = "done";
    // Opacity and transform stay on the compositor; a blur filter would repaint every frame.
    const animation = animate(element, { opacity: 1, y: 0 }, { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] });
    // On a route change the element is already detached; completing would animate a removed node.
    return () => (element.isConnected ? animation.complete() : animation.stop());
  }, [visible, reduced, delay]);

  // Server-rendered content stays visible when JavaScript is unavailable.
  return <Element ref={ref} initial={false} {...props}>{children}</Element>;
}
