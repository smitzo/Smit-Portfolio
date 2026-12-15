"use client";

import { useEffect, useRef, useState } from "react";

const actions = [
  ["crash", "Crash server"],
  ["launch", "Launch rocket"],
  ["wave", "Say hi"],
];

export function DeveloperWorkbench() {
  const host = useRef(null);
  const scene = useRef(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    import("./workbench-scene")
      .then(({ createWorkbench }) => {
        if (cancelled) return;
        scene.current = createWorkbench(element, { onStatus: setStatus });
        setReady(Boolean(scene.current));
      })
      .catch(() => {
        // The static workbench remains visible if WebGL or its chunk is unavailable.
      });
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <div className="workbench">
      <div className="workbench-stage" ref={host}>
        <svg
          className="workbench-fallback"
          viewBox="0 0 600 420"
          role="img"
          aria-label="Block-built desk with a programmer, a server rack and a small rocket"
        >
          <path
            d="M80 300L300 390L540 280L320 190Z"
            fill="#e1e8e5"
            stroke="#c1cdc6"
          />
          <path
            d="M130 200L350 280L480 210L260 135Z"
            fill="#e9ddbd"
            stroke="#bdad88"
          />
          <path
            d="M140 206V305M345 280V370M470 216V311"
            stroke="#596b63"
            strokeWidth="14"
          />
          <path
            d="M240 115L360 155V244L240 201Z"
            fill="#15221c"
            stroke="#5b7666"
            strokeWidth="7"
          />
          <path
            d="M257 143L336 169M257 162L318 181M257 181L330 207"
            stroke="#56c78a"
            strokeWidth="5"
          />
          <path
            d="M380 133L441 156V216L380 194Z"
            fill="#33483c"
            stroke="#6e8a79"
            strokeWidth="4"
          />
          <path
            d="M392 158L427 171M392 175L427 188"
            stroke="#55c589"
            strokeWidth="5"
          />
          <g transform="translate(410 145)">
            <path d="M-8 0V-14H-6V-23H6V-14H8V0Z" fill="#eee5ce" stroke="#405c50" strokeWidth="2" />
            <path d="M-4-24V-30H0V-34H3V-30H5V-24ZM-8-11L-14 1H-8ZM8-11L14 1H8Z" fill="#ca7348" />
            <path d="M-3-16H3V-10H-3Z" fill="#368477" />
          </g>
          <circle cx="215" cy="250" r="24" fill="#d9b58b" />
          <path d="M198 280L235 294V335L198 321Z" fill="#273c31" />
        </svg>
      </div>
      <div className="workbench-controls" data-ready={ready}>
        <p className="workbench-status" role="status">{status}</p>
        <p className="workbench-hint" hidden={Boolean(status)}>Try clicking the server.</p>
        <div>
          {actions.map(([name, label]) => (
            <button key={name} type="button" onClick={() => scene.current?.run(name)}>{label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
