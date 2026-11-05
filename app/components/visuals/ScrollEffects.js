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
    const targets = [
      ...document.querySelectorAll(
        ".project-card, .experience-item, .education-card, .achievement-row, .achievement-moment, .stack-group, .about-section, .interests-section",
      ),
    ];
    let observer;
    function configure() {
      observer?.disconnect();
      if (motion.matches) {
        targets.forEach((target) => target.removeAttribute("data-reveal"));
        return;
      }
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              entry.target.setAttribute("data-reveal", "visible");
              observer.unobserve(entry.target);
            }
        },
        { threshold: 0.07, rootMargin: "0px 0px -20px 0px" },
      );
      for (const target of targets) {
        if (
          !target.checkVisibility() ||
          target.getBoundingClientRect().top > innerHeight
        )
          target.setAttribute("data-reveal", "pending");
        observer.observe(target);
      }
    }
    let frame = 0;
    function update() {
      frame = 0;
      const distance = document.documentElement.scrollHeight - innerHeight;
      const ratio =
        distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
      if (progress.current)
        progress.current.style.transform = `scaleX(${ratio})`;
      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        const readingLine = innerHeight * 0.65;
        const filled = motion.matches
          ? 1
          : Math.min(1, Math.max(0, (readingLine - rect.top - 34) / Math.max(1, rect.height - 68)));
        timeline.style.setProperty("--timeline-progress", String(filled));
        timeline.style.setProperty("--timeline-started", filled > 0 ? "1" : "0");
        const positions = careerCards.map((card) => card.getBoundingClientRect().top + 34);
        const active = positions.findLastIndex((position) => position <= readingLine);
        careerCards.forEach((card, index) => {
          card.dataset.timelineState = motion.matches || index < active
            ? "passed"
            : index === active ? "current" : "upcoming";
        });
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    configure();
    update();
    function motionChange() {
      configure();
      schedule();
    }
    const resize = new ResizeObserver(schedule);
    if (timeline) resize.observe(timeline);
    resize.observe(document.documentElement);
    motion.addEventListener("change", motionChange);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      resize.disconnect();
      headingObserver.disconnect();
      headings.forEach((heading) => heading.removeAttribute("data-in-view"));
      motion.removeEventListener("change", motionChange);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      targets.forEach((target) => target.removeAttribute("data-reveal"));
      timeline?.style.removeProperty("--timeline-progress");
      timeline?.style.removeProperty("--timeline-started");
      careerCards.forEach((card) => card.removeAttribute("data-timeline-state"));
    };
  }, []);
  return (
    <div className="scroll-progress" aria-hidden="true">
      <span ref={progress} />
    </div>
  );
}
