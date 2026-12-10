"use client";

// Scroll tracing concept: https://ui.aceternity.com/components/tracing-beam
import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";

export function TracingBeam({ children, className }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 65%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 35, restDelta: 0.001 });
  const top = useTransform(progress, [0, 1], ["0%", "100%"]);
  return (
    <div ref={ref} className={className}>
      <span className="timeline-track" aria-hidden="true">
        <motion.span className="timeline-fill" style={{ scaleY: progress }} />
        <motion.span className="timeline-head" style={{ top, opacity: progress }} />
      </span>
      {children}
    </div>
  );
}
