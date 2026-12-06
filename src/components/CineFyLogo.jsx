import { useId } from "react";

/**
 * Custom CineFy geometric brand mark: an open cinema-aperture "C" arc
 * framing a crisp play prism, dynamically tinted with CSS theme tokens.
 */
const CineFyLogo = ({
  size = 34,
  showWordmark = true,
  wordmarkClassName = "text-base md:text-lg",
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const bgId = `cinefy-bg-${uid}`;
  const rimId = `cinefy-rim-${uid}`;

  return (
    <span className={`flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="block shrink-0 drop-shadow-[0_4px_14px_rgba(var(--color-accent-rgb),0.28)]"
      >
        <defs>
          <linearGradient id={bgId} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#05070b" />
          </linearGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--color-secondary)" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="100%" stopColor="var(--color-secondary)" stopOpacity="0.3" />
          </linearGradient>
        </defs>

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

        <path
          d="M44.5 19.5C41.2 16.4 36.8 14.5 32 14.5C22.335 14.5 14.5 22.335 14.5 32C14.5 41.665 22.335 49.5 32 49.5C36.8 49.5 41.2 47.6 44.5 44.5"
          stroke="var(--color-secondary)"
          strokeWidth="5.2"
          strokeLinecap="round"
        />

        <path
          d="M28.5 24.4C28.5 23.15 29.88 22.39 30.94 23.05L43.2 30.65C44.2 31.27 44.2 32.73 43.2 33.35L30.94 40.95C29.88 41.61 28.5 40.85 28.5 39.6V24.4Z"
          fill="#f8fafc"
        />

        <circle cx="46.5" cy="17.5" r="2.2" fill="var(--color-tertiary)" />
      </svg>

      {showWordmark && (
        <span
          className={`inline-flex items-center font-display font-bold tracking-tight text-white leading-tight ${wordmarkClassName}`}
        >
          Cine<span className="text-secondary">Fy</span>
        </span>
      )}
    </span>
  );
};

export default CineFyLogo;
