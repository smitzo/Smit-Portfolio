"use client";

import { useEffect, useRef } from "react";

export function ScrollEffects() {
  const progress = useRef(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const timeline = document.querySelector(".experience-list");
    const careerCards = [...document.querySelectorAll(".experience-item")];
    const headings = [...document.querySelectorAll(".section-heading")];
    const headingObserver = new IntersectionObserver((entries) => {
      for (const entry of entries)
        entry.target.setAttribute("data-in-view", String(entry.isIntersecting));
    });
    headings.forEach((heading) => headingObserver.observe(heading));
    let frame = 0;
    function update() {
      frame = 0;
      const distance = document.documentElement.scrollHeight - innerHeight;
      const ratio = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
      if (progress.current) progress.current.style.transform = `scaleX(${ratio})`;
      const readingLine = innerHeight * 0.65;
      const active = careerCards.findLastIndex((card) => card.getBoundingClientRect().top + 34 <= readingLine);
      careerCards.forEach((card, index) => {
        card.dataset.timelineState = motion.matches || index < active
          ? "passed" : index === active ? "current" : "upcoming";
      });
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    const resize = new ResizeObserver(schedule);
    if (timeline) resize.observe(timeline);
    resize.observe(document.documentElement);
    motion.addEventListener("change", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      headingObserver.disconnect();
      headings.forEach((heading) => heading.removeAttribute("data-in-view"));
      motion.removeEventListener("change", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      careerCards.forEach((card) => card.removeAttribute("data-timeline-state"));
    };
  }, []);
  return <div className="scroll-progress" aria-hidden="true"><span ref={progress} /></div>;
}
