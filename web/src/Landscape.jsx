import React from "react";
export default function Landscape() {
  return (
    <svg className="scene" viewBox="0 0 700 300" aria-hidden="true">
      <defs>
        <linearGradient id="sky">
          <stop stopColor="#fff1dc" />
          <stop offset="1" stopColor="#ffd1ad" />
        </linearGradient>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".33" stopColor="white" />
        </linearGradient>
        <mask id="edge">
          <rect width="700" height="300" fill="url(#fade)" />
        </mask>
        <path
          id="pine"
          d="M0 0L-6 19L-3 18L-10 33L-6 31L-14 49L-9 47L-18 65L-3 63L-2 75H2L3 63L18 65L9 47L14 49L6 31L10 33L3 18L6 19Z"
        />
        <filter id="grain">
          <feTurbulence
            baseFrequency=".6"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <g mask="url(#edge)">
        <rect width="700" height="300" fill="url(#sky)" />
        <circle cx="438" cy="113" r="75" fill="#fff4cb" />
        <path
          fill="#fff6de"
          d="M180 93q24 -8 49 -7q23 -25 48 -4q20 -4 35 7l48 5zm320 -26q36 -4 48 -11q23 -14 46 2l70 9z"
        />
        <path
          fill="#f6b187"
          d="M0 160L137 140L199 157L265 121L290 126L366 91L390 109L415 114L490 153L626 94L700 105V300H0Z"
        />
        <path
          fill="#fff0ce"
          d="M288 127L366 91L390 109L371 102L355 113L358 105L331 116L335 110Z"
        />
        <path
          fill="#dc8667"
          d="M0 200L160 158L210 170L285 148L310 152L349 137L415 163L495 128L519 134L581 103L685 149L700 149V300H0Z"
        />
        <path
          fill="#a76e5c"
          d="M0 220Q190 146 290 186T491 165Q620 121 700 105V300H0Z"
        />
        <path
          fill="#61776a"
          d="M0 240Q120 170 238 203T487 190T700 143V300H0Z"
        />
        <g fill="#375950">
          {Array.from({ length: 62 }, (_, i) => (
            <use
              key={i}
              href="#pine"
              transform={`translate(${i * 12} ${199 + 22 * Math.sin(i / 10) - i * 0.57}) scale(${0.28 + ((i * 7) % 13) / 26})`}
            />
          ))}
        </g>
        <path
          fill="#31574d"
          d="M0 205Q230 200 320 228T560 209L700 167V300H0Z"
        />
        <path
          fill="#e89a53"
          d="M140 300Q280 221 429 201Q508 182 534 137Q564 132 602 159L700 226V300Z"
        />
        <path
          fill="#c5653f"
          d="M544 137Q582 151 550 177Q527 193 560 195L700 242V185Q581 135 544 137Z"
        />
        <path
          fill="#ffe0a3"
          d="M540 138Q542 165 482 190Q458 200 500 207Q646 231 384 269Q305 284 313 300H215Q235 265 366 251Q575 228 478 211Q428 201 477 185Q522 165 540 138Z"
        />
        <path fill="#163e39" d="M310 300Q470 258 554 225T700 179V300Z" />
        <g fill="#163e39">
          {[515, 546, 562, 578, 607, 637, 670, 692].map((x, i) => (
            <use
              key={x}
              href="#pine"
              transform={`translate(${x} ${[192, 202, 173, 191, 132, 156, 80, 121][i]}) scale(${[0.78, 0.6, 0.96, 0.6, 1.35, 1, 2, 1.35][i]})`}
            />
          ))}
        </g>
        <path d="M541 139V76" stroke="#353832" strokeWidth="3" />
        <path
          d="M542 77Q557 70 573 76T605 74L591 90L604 98Q590 105 572 99T542 101Z"
          fill="#f34d29"
        />
        <path
          d="M257 55q9 0 14 8q3 -10 15 -12M303 72q7 0 10 6q4 -7 12 -8M323 39q6 0 10 6q4 -8 13 -9"
          fill="none"
          stroke="#534c3c"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect
          width="700"
          height="300"
          filter="url(#grain)"
          opacity=".13"
          style={{ mixBlendMode: "multiply" }}
        />
      </g>
    </svg>
  );
}
