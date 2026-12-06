import { useId } from "react";

/**
 * Custom onVYBE geometric brand crest: an architectural sculpted "V" cinema beam
 * cradling an illuminated orbital "on" pulse node, tinted by active theme tokens.
 */
const OnVybeLogo = ({
  size = 34,
  showWordmark = true,
  wordmarkClassName = "text-lg md:text-[20px]",
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const bgId = `onvybe-bg-${uid}`;
  const rimId = `onvybe-rim-${uid}`;
  const leftBeamId = `onvybe-left-${uid}`;
  const rightBeamId = `onvybe-right-${uid}`;
  const haloId = `onvybe-halo-${uid}`;

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="block shrink-0 drop-shadow-[0_4px_14px_rgba(var(--color-accent-rgb),0.3)]"
      >
        <defs>
          <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#111827" />
            <stop offset="100%" stopColor="#04060a" />
          </linearGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--color-secondary)" stopOpacity="0.6" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="var(--color-secondary)" stopOpacity="0.32" />
          </linearGradient>
          <linearGradient id={leftBeamId} x1="17" y1="21" x2="33" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--color-tertiary)" />
            <stop offset="100%" stopColor="var(--color-secondary)" />
          </linearGradient>
          <linearGradient id={rightBeamId} x1="31" y1="47" x2="47" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>
          <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-secondary)" stopOpacity="0.42" />
            <stop offset="100%" stopColor="var(--color-secondary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Obsidian Architectural Crest Tile */}
        <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
        <rect
          x="2.75"
          y="2.75"
          width="58.5"
          height="58.5"
          rx="15.25"
          stroke={`url(#${rimId})`}
          strokeWidth="1.5"
        />

        {/* Ambient Inner Radial Aura */}
        <circle cx="32" cy="24" r="14" fill={`url(#${haloId})`} />

        {/* Orbital "on" Pulse Ring */}
        <circle
          cx="32"
          cy="22"
          r="5.6"
          stroke="var(--color-secondary)"
          strokeOpacity="0.55"
          strokeWidth="1.6"
        />
        <circle cx="32" cy="22" r="2.7" fill="#f8fafc" />

        {/* Dual-Facet Sculpted V Beam */}
        <path
          d="M17.5 22.5L32 47"
          stroke={`url(#${leftBeamId})`}
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        <path
          d="M32 47L46.5 22.5"
          stroke={`url(#${rightBeamId})`}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <circle cx="32" cy="47" r="2.3" fill="var(--color-tertiary)" />
      </svg>

      {showWordmark && (
        <span
          className={`inline-flex items-baseline leading-none select-none ${wordmarkClassName}`}
        >
          <span className="font-logo-accent italic font-medium text-white/95 tracking-tight pr-[1.5px] text-[0.98em]">
            on
          </span>
          <span className="font-brand font-bold tracking-[0.04em] text-secondary">
            VYBE
          </span>
        </span>
      )}
    </span>
  );
};

export default OnVybeLogo;
