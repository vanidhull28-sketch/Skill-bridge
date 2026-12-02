/**
 * Small hand-built 3D-style props for the hero stage: briefcase, magnifier,
 * verified badge, chat bubble, rupee coin and a cursor. Pure SVG with
 * gradients + contact shadows, so they stay crisp and on-palette.
 */

type ArtProps = { className?: string };

export function BriefcaseArt({ className }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 140 122" aria-hidden focusable="false">
      <defs>
        <linearGradient id="caseBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e4eefb" />
          <stop offset="0.46" stopColor="#a9cbe8" />
          <stop offset="1" stopColor="#5f85ac" />
        </linearGradient>
        <linearGradient id="caseLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe2f5" />
          <stop offset="1" stopColor="#8fb4d6" />
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="114" rx="46" ry="6.5" fill="#05070c" opacity="0.45" />
      <path
        d="M53 30v-7a13 13 0 0 1 13-13h8a13 13 0 0 1 13 13v7"
        fill="none"
        stroke="#8fb4d6"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <rect x="8" y="27" width="124" height="82" rx="19" fill="url(#caseBody)" />
      <rect x="8" y="27" width="124" height="40" rx="19" fill="#ffffff" opacity="0.2" />
      <path d="M8 58h124" stroke="#3f6288" strokeWidth="2" opacity="0.35" />
      <rect x="56" y="49" width="28" height="20" rx="6" fill="#ffb59a" />
      <rect x="63" y="56" width="14" height="6" rx="3" fill="#3d2218" opacity="0.45" />
      <path d="M20 44c15-7 36-10 55-10" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" opacity="0.55" fill="none" />
      <path d="M22 90c10 5 26 7 40 7" stroke="#3f6288" strokeWidth="3" strokeLinecap="round" opacity="0.25" fill="none" />
    </svg>
  );
}

export function LensArt({ className }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 124 124" aria-hidden focusable="false">
      <defs>
        <radialGradient id="lensGlass" cx="34%" cy="28%" r="78%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="0.5" stopColor="#bcd6ee" stopOpacity="0.6" />
          <stop offset="1" stopColor="#42658c" stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id="lensRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.52" stopColor="#b7d4ec" />
          <stop offset="1" stopColor="#4d7099" />
        </linearGradient>
        <linearGradient id="lensHandle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe2d3" />
          <stop offset="1" stopColor="#dd8462" />
        </linearGradient>
      </defs>
      <ellipse cx="58" cy="116" rx="34" ry="6" fill="#05070c" opacity="0.42" />
      <g transform="rotate(-45 82 94)">
        <rect x="72" y="70" width="21" height="46" rx="10" fill="url(#lensHandle)" />
        <rect x="75" y="74" width="6" height="34" rx="3" fill="#ffffff" opacity="0.4" />
      </g>
      <circle cx="53" cy="51" r="40" fill="url(#lensRim)" />
      <circle cx="53" cy="51" r="31" fill="url(#lensGlass)" />
      <path
        d="M33 40a25 25 0 0 1 17-12"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.4"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

export function CheckArt({ className }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 104 104" aria-hidden focusable="false">
      <defs>
        <linearGradient id="checkFace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe1d2" />
          <stop offset="0.55" stopColor="#ffb59a" />
          <stop offset="1" stopColor="#d97a59" />
        </linearGradient>
      </defs>
      <ellipse cx="52" cy="96" rx="26" ry="5.5" fill="#05070c" opacity="0.42" />
      <rect x="9" y="9" width="86" height="86" rx="27" fill="url(#checkFace)" />
      <rect x="9" y="9" width="86" height="40" rx="27" fill="#ffffff" opacity="0.26" />
      <path
        d="M34 53l13 13 24-26"
        fill="none"
        stroke="#131a24"
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.82"
      />
    </svg>
  );
}

export function ChatArt({ className }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 150 104" aria-hidden focusable="false">
      <defs>
        <linearGradient id="chatBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#26303f" />
          <stop offset="1" stopColor="#11161f" />
        </linearGradient>
      </defs>
      <ellipse cx="76" cy="96" rx="38" ry="5.5" fill="#05070c" opacity="0.4" />
      <path
        d="M22 8h106a16 16 0 0 1 16 16v40a16 16 0 0 1-16 16H64L42 96V80H22A16 16 0 0 1 6 64V24A16 16 0 0 1 22 8z"
        fill="url(#chatBody)"
        stroke="#a9cbe8"
        strokeOpacity="0.32"
        strokeWidth="1.6"
      />
      <circle cx="40" cy="42" r="13" fill="#a9cbe8" />
      <path d="M40 36.5a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zm0 10.6c4.1 0 7 2 7 4.4H33c0-2.4 2.9-4.4 7-4.4z" fill="#0d121a" />
      <rect x="62" y="32" width="70" height="7" rx="3.5" fill="#f4f2fb" opacity="0.82" />
      <rect x="62" y="46" width="46" height="7" rx="3.5" fill="#f4f2fb" opacity="0.35" />
      <circle cx="126" cy="24" r="7" fill="#ffb59a" />
    </svg>
  );
}

export function CoinArt({ className }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 92 92" aria-hidden focusable="false">
      <defs>
        <linearGradient id="coinFace" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#ffe3d4" />
          <stop offset="0.5" stopColor="#ffb59a" />
          <stop offset="1" stopColor="#c96c4c" />
        </linearGradient>
      </defs>
      <ellipse cx="46" cy="84" rx="23" ry="5" fill="#05070c" opacity="0.4" />
      <circle cx="46" cy="43" r="33" fill="url(#coinFace)" />
      <circle cx="46" cy="43" r="24.5" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2.6" />
      <path d="M36 32h20M36 40h20M44 32v22" stroke="#4a2417" strokeWidth="3.2" strokeLinecap="round" opacity="0.65" />
      <path d="M36 32c9 0 13 3.4 13 8" fill="none" stroke="#4a2417" strokeWidth="3.2" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

export function CursorArt({ className }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 46 56" aria-hidden focusable="false">
      <path
        d="M7 4.5l29.5 20-13.4 2.6 7.2 15.4-6.9 3.2-7.2-15.5L6.6 40z"
        fill="#f4f2fb"
        stroke="#0a0e15"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
