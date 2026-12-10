"use client";

// Scroll tracing concept: https://ui.aceternity.com/components/tracing-beam
import { useLayoutEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";

// Distance from an item's top edge to the centre of its timeline node (see .experience-item::before).
const NODE_OFFSET = 34;

export function TracingBeam({ children, className }) {
  const ref = useRef(null);
  const track = useRef(null);
  const [bounds, setBounds] = useState(null);

  // The rail runs from the first node to the last node, not to the bottom of the last card.
  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    function measure() {
      const items = list.querySelectorAll(":scope > .experience-item");
      if (!items.length) return;
      const top = items[0].offsetTop + NODE_OFFSET;
      const end = items[items.length - 1].offsetTop + NODE_OFFSET;
      setBounds((current) => (current?.top === top && current?.height === end - top ? current : { top, height: end - top }));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list.querySelectorAll(":scope > .experience-item").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  // Progress follows the rail itself, so the fill reaches each node as that node crosses the reading line.
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 65%", "end 65%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 35, restDelta: 0.001 });
  const top = useTransform(progress, [0, 1], ["0%", "100%"]);
  return (
    <div ref={ref} className={className}>
      <span ref={track} className="timeline-track" aria-hidden="true" style={bounds ? { top: bounds.top, height: bounds.height, bottom: "auto" } : undefined}>
        <motion.span className="timeline-fill" style={{ scaleY: progress }} />
        <motion.span className="timeline-head" style={{ top, opacity: progress }} />
      </span>
      {children}
    </div>
  );
}
