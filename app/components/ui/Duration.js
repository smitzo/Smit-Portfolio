"use client";

import { useEffect, useState } from "react";

function formatDuration(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00`);
  const end = endDate ? new Date(`${endDate}T00:00:00`) : new Date();
  let totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    end.getMonth() -
    start.getMonth();
  if (end.getDate() < start.getDate()) totalMonths -= 1;
  totalMonths = Math.max(0, totalMonths);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (months) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  return parts.join(" ") || "Less than a month";
}

export function Duration({ startDate, endDate }) {
  const [duration, setDuration] = useState("");
  useEffect(() => {
    const update = () => setDuration(formatDuration(startDate, endDate));
    const frame = requestAnimationFrame(update);
    const timer = endDate ? null : setInterval(update, 86_400_000);
    return () => {
      cancelAnimationFrame(frame);
      if (timer !== null) clearInterval(timer);
    };
  }, [startDate, endDate]);
  return <small className="experience-duration">{duration}</small>;
}
