"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";

// The cover always shows first. A project with an intro video reveals a play
// button on hover (CSS), and plays the video in place of the cover.
export function ProjectPreview({ title, walkthrough, cover, linked }) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (playing) videoRef.current?.focus();
  }, [playing]);

  return (
    <div className="project-preview">
      {playing ? (
        <video
          ref={videoRef}
          className="project-walkthrough"
          src={walkthrough.src}
          poster={walkthrough.poster}
          controls
          autoPlay
          playsInline
          preload="auto"
          aria-label={`${title} intro video`}
          onEnded={() => setPlaying(false)}
        />
      ) : (
        <>
          {cover}
          {walkthrough ? (
            <button
              type="button"
              className="project-play"
              onClick={() => setPlaying(true)}
              aria-label={`Play ${title} intro video`}
            >
              <Play size={22} aria-hidden="true" />
            </button>
          ) : null}
        </>
      )}
      {linked && !playing ? (
        <span className="project-open" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      ) : null}
    </div>
  );
}
