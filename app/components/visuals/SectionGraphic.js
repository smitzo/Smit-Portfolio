export function SectionGraphic({ kind }) {
  return (
    <svg className={`section-graphic graphic-${kind}`} viewBox="0 0 100 54" fill="none" aria-hidden="true" focusable="false">
      {kind === "experience" ? <>
        <path className="graphic-route" d="M8 39H34V15H65V39H92" />
        <circle className="graphic-node node-one" cx="8" cy="39" r="4" />
        <circle className="graphic-node node-two" cx="49" cy="15" r="4" />
        <circle className="graphic-node node-three" cx="92" cy="39" r="4" />
      </> : kind === "projects" ? <>
        <rect className="graphic-frame" x="15" y="7" width="70" height="42" rx="5" />
        <path d="M15 18H85M23 12.5H25M30 12.5H32M37 12.5H39" />
        <path className="graphic-code" d="M39 27L31 33L39 39M61 27L69 33L61 39M54 25L47 41" />
      </> : kind === "writing" ? <>
        <path className="graphic-frame" d="M24 6H62L76 20V48H24Z" />
        <path d="M62 6V20H76" />
        <path className="graphic-code" d="M32 27H66M32 34H66M32 41H54" />
      </> : kind === "achievements" ? <>
        <g className="graphic-medal">
          <path d="M37 7L49 26L61 7M27 7H39L50 24L61 7H73L57 34H43Z" />
          <circle cx="50" cy="35" r="13" fill="var(--soft)" />
          <path d="M50 27L52.5 32L58 33L54 37L55 42L50 39.5L45 42L46 37L42 33L47.5 32Z" />
        </g>
        <path className="graphic-spark spark-one" d="M16 16V24M12 20H20" />
        <path className="graphic-spark spark-two" d="M84 31V39M80 35H88" />
      </> : <>
        <path className="graphic-route" d="M17 12L50 27L83 12M17 42L50 27L83 42" />
        <rect className="graphic-node node-one" x="10" y="5" width="14" height="14" rx="3" />
        <rect className="graphic-node node-two" x="10" y="35" width="14" height="14" rx="3" />
        <rect className="graphic-node node-two" x="76" y="5" width="14" height="14" rx="3" />
        <rect className="graphic-node node-three" x="76" y="35" width="14" height="14" rx="3" />
        <rect className="graphic-node node-three" x="40" y="17" width="20" height="20" rx="5" />
      </>}
    </svg>
  );
}
