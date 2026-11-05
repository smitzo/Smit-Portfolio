const artworkLabels = {
  claimProcessor:
    "Illustration of PDF pages being transformed into structured output",
  databoom:
    "Illustration of connected relational, document, and graph datasets",
  urlShortener:
    "Illustration of a long URL becoming a short link with click analytics",
};

export function ProjectArtwork({ project }) {
  return (
    <svg
      className="project-artwork"
      viewBox="0 0 640 360"
      role="img"
      aria-label={
        artworkLabels[project.id] || `${project.title} concept illustration`
      }
    >
      <defs>
        <pattern
          id={`grid-${project.id}`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path d="M24 0H0V24" fill="none" stroke="#d7e0dd" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="#edf2f1" />
      <rect width="640" height="360" fill={`url(#grid-${project.id})`} />
      <path d="M45 53H595" stroke="#ccd7d3" />
      <text x="46" y="34" fill="#263b30" fontSize="14" fontWeight="700">
        {project.title}
      </text>
      <circle cx="571" cy="29" r="3" fill="#a8b8ae" />
      <circle cx="584" cy="29" r="3" fill="#a8b8ae" />
      <circle cx="597" cy="29" r="3" fill="#a8b8ae" />
      {project.id === "claimProcessor" ? (
        <DocumentArtwork />
      ) : project.id === "databoom" ? (
        <DataArtwork />
      ) : (
        <LinkArtwork />
      )}
      <text x="46" y="334" fill="#5f7167" fontSize="11">
        Concept illustration
      </text>
      <text x="595" y="334" textAnchor="end" fill="#5f7167" fontSize="11">
        {project.eyebrow}
      </text>
    </svg>
  );
}

function DocumentArtwork() {
  return (
    <g>
      <rect
        x="81"
        y="103"
        width="131"
        height="160"
        rx="9"
        fill="#dfe6da"
        stroke="#b0c0b3"
        transform="rotate(-8 147 183)"
      />
      <rect
        x="99"
        y="97"
        width="131"
        height="160"
        rx="9"
        fill="#fffdf9"
        stroke="#a8b7a0"
      />
      <rect x="115" y="115" width="41" height="20" rx="4" fill="#d8e7db" />
      <text x="125" y="129" fill="#327148" fontSize="11" fontWeight="700">
        PDF
      </text>
      <path
        d="M117 158H209M117 172H201M117 186H209M117 200H183M117 222H192"
        stroke="#ccd7cf"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M249 180H343M334 172L344 180L334 188"
        fill="none"
        stroke="#7a9584"
        strokeWidth="2"
      />
      <circle cx="295" cy="180" r="20" fill="#edf2f1" stroke="#acc1b2" />
      <path
        d="M288 180L293 185L303 174"
        fill="none"
        stroke="#67805b"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="367"
        y="109"
        width="179"
        height="139"
        rx="10"
        fill="#fffdf9"
        stroke="#a8b7a0"
      />
      <text x="385" y="139" fill="#49624f" fontSize="24" fontWeight="600">
        {"{ }"}
      </text>
      <path
        d="M387 160H423M435 160H520M387 178H445M457 178H506M387 196H430M442 196H520M387 214H468"
        stroke="#b3c7bb"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <text x="164" y="287" textAnchor="middle" fill="#596b5d" fontSize="12">
        Claim documents
      </text>
      <text x="457" y="287" textAnchor="middle" fill="#596b5d" fontSize="12">
        Structured output
      </text>
    </g>
  );
}

function DataArtwork() {
  return (
    <g>
      <path
        d="M215 171H258V145H376M215 205H258V241H434M378 145V208H435"
        fill="none"
        stroke="#819e8b"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <rect
        x="72"
        y="108"
        width="153"
        height="149"
        rx="10"
        fill="#fffdf9"
        stroke="#a8b7a0"
      />
      <path d="M72 144H225" stroke="#d4c7b6" />
      <text x="88" y="132" fill="#344d3c" fontSize="13" fontWeight="700">
        Relational data
      </text>
      <path
        d="M89 163H207M89 190H207M89 217H207M126 154V240M168 154V240"
        stroke="#d1ded5"
      />
      <circle cx="103" cy="175" r="3" fill="#a68057" />
      <circle cx="103" cy="203" r="3" fill="#a68057" />
      <circle cx="103" cy="230" r="3" fill="#a68057" />
      <rect
        x="373"
        y="93"
        width="166"
        height="95"
        rx="10"
        fill="#fffdf9"
        stroke="#a8b7a0"
      />
      <text x="389" y="117" fill="#344d3c" fontSize="12" fontWeight="700">
        Document data
      </text>
      <text x="391" y="150" fill="#49624f" fontSize="23">
        {"{ }"}
      </text>
      <path
        d="M432 139H517M432 151H501M432 163H512"
        stroke="#a6bfae"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="323" cy="186" r="35" fill="#dde5d8" stroke="#a8b7a0" />
      <path
        d="M305 181C305 173 341 173 341 181V194C341 202 305 202 305 194ZM305 181C305 189 341 189 341 181"
        fill="none"
        stroke="#8a6846"
        strokeWidth="2"
      />
      <path
        d="M441 220L478 244L525 218M478 244L510 279M441 220L445 278L510 279M478 244L445 278"
        stroke="#a68a6a"
        strokeWidth="2"
      />
      <circle cx="441" cy="220" r="9" fill="#aac9b3" stroke="#7da188" />
      <circle cx="478" cy="244" r="12" fill="#426c51" />
      <circle cx="525" cy="218" r="8" fill="#d2e0d4" stroke="#7da188" />
      <circle cx="510" cy="279" r="8" fill="#aac9b3" stroke="#7da188" />
      <circle cx="445" cy="278" r="7" fill="#d2e0d4" stroke="#7da188" />
      <text x="480" y="305" textAnchor="middle" fill="#596b5d" fontSize="12">
        Graph relationships
      </text>
    </g>
  );
}

function LinkArtwork() {
  return (
    <g>
      <rect
        x="74"
        y="105"
        width="264"
        height="59"
        rx="10"
        fill="#fffdf9"
        stroke="#bcc9b5"
      />
      <text x="91" y="130" fill="#49624f" fontSize="10" fontWeight="700">
        ORIGINAL URL
      </text>
      <path
        d="M93 146H310"
        stroke="#bdcfc3"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M357 135H390M382 128L391 135L382 142"
        fill="none"
        stroke="#7a9584"
        strokeWidth="2"
      />
      <rect
        x="412"
        y="105"
        width="154"
        height="59"
        rx="10"
        fill="#dde5d8"
        stroke="#a8b7a0"
      />
      <text x="430" y="130" fill="#49624f" fontSize="10" fontWeight="700">
        SHORT LINK
      </text>
      <text x="430" y="149" fill="#344d3c" fontSize="13" fontWeight="600">
        /your-link
      </text>
      <rect
        x="117"
        y="197"
        width="409"
        height="92"
        rx="10"
        fill="#fffdf9"
        stroke="#bcc9b5"
      />
      <text x="135" y="219" fill="#596b5d" fontSize="11">
        Click activity
      </text>
      <path d="M139 270H503" stroke="#d1ded5" />
      <path
        d="M142 258L193 253L244 260L295 242L346 247L397 228L448 237L499 217"
        fill="none"
        stroke="#55765c"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}
