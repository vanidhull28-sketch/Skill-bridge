type LogoProps = {
  size?: number;
  withWordmark?: boolean;
  className?: string;
};

export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      className="logo__mark"
      width={(size * 64) / 40}
      height={size}
      viewBox="0 0 64 40"
      role="img"
      aria-label="SkillBridge"
    >
      <defs>
        <linearGradient id="logoArch" x1="0" y1="1" x2="1" y2="0.1">
          <stop offset="0" stopColor="#e2eefb" />
          <stop offset="0.5" stopColor="#a9cbe8" />
          <stop offset="1" stopColor="#ffb59a" />
        </linearGradient>
      </defs>
      <path
        d="M6.5 34.5c0-14.1 11.4-25.5 25.5-25.5s25.5 11.4 25.5 25.5"
        fill="none"
        stroke="url(#logoArch)"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <circle cx="13.2" cy="19.6" r="4.9" fill="#f4f2fb" />
      <circle cx="51.2" cy="17.4" r="4.4" fill="#ffb59a" />
    </svg>
  );
}

export default function Logo({ size = 26, withWordmark = true, className = "" }: LogoProps) {
  return (
    <span className={`logo ${className}`.trim()}>
      <LogoMark size={size} />
      {withWordmark && (
        <span className="logo__text">
          Skill<em>Bridge</em>
        </span>
      )}
    </span>
  );
}
