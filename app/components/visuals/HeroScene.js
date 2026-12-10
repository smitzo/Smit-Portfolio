"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { DeveloperWorkbench } from "./DeveloperWorkbench";

export function HeroScene() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 28]);
  return <motion.div ref={ref} className="hero-art" style={{ y: reduced ? 0 : y }}><DeveloperWorkbench /></motion.div>;
}
