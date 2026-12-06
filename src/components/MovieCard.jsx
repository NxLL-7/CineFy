import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { Star, Film } from "lucide-react";

const MovieCard = ({ movie, compact = false }) => {
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 240, damping: 26, mass: 0.55 });
  const smoothY = useSpring(mouseY, { stiffness: 240, damping: 26, mass: 0.55 });

  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);
  const glareBackground = useTransform(
    [smoothX, smoothY],
    ([x, y]) =>
      `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(var(--color-accent-rgb), 0.14), transparent 55%)`
  );

  if (!movie || !movie.id) return null;

  const mediaType =
    movie.media_type === "tv" || (!movie.title && Boolean(movie.name))
      ? "tv"
      : "movie";
  const displayTitle = movie.title || movie.name || "Untitled";
  const displayDate = movie.release_date || movie.first_air_date || "";

  const posterSrc = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;

  const rating =
    typeof movie.vote_average === "number" && movie.vote_average > 0
      ? movie.vote_average.toFixed(1)
      : "NR";

  const year = displayDate ? displayDate.slice(0, 4) : null;

  const handleMouseMove = (e) => {
    if (reduceMotion) return;
    if (e.pointerType && e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      style={
        reduceMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: "preserve-3d",
            }
      }
      className={
        compact
          ? "group relative w-full hover:will-change-transform"
          : "group relative w-[180px] sm:w-[205px] lg:w-[228px] shrink-0 hover:z-30 hover:will-change-transform"
      }
    >
      <Link
        to={`/${mediaType}/${movie.id}`}
        className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-secondary"
      >
        <div className="glass-click-card pressable rounded-2xl p-1.5 group-hover:border-secondary/45 group-hover:shadow-[0_24px_48px_-12px_rgba(var(--color-accent-rgb),0.28)]">
          <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-slate-900">
            {posterSrc ? (
              <img
                src={posterSrc}
                alt={`${displayTitle} poster`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-500 bg-slate-900/90 p-4 text-center">
                <Film className="size-8 opacity-50" />
                <span className="text-xs font-medium">{displayTitle}</span>
              </div>
            )}

            {/* Pointer-tracked glass specular glare */}
            {!reduceMotion && (
              <motion.div
                style={{ background: glareBackground }}
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10"
              />
            )}

            {/* TV Series Pill */}
            {mediaType === "tv" && (
              <div className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded-full glass-pill text-[10px] font-mono-num uppercase tracking-wider font-semibold text-secondary">
                TV
              </div>
            )}

            {/* Rating Pill */}
            <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full glass-pill text-xs font-mono-num font-semibold text-white">
              <Star className="size-3 text-amber-400 fill-amber-400" />
              <span>{rating}</span>
            </div>

            {/* Bottom Frosted Caption Scrim */}
            <div className="absolute inset-x-0 bottom-0 z-20 p-3 pt-12 bg-gradient-to-t from-[#05070b] via-[#05070b]/85 to-transparent flex flex-col gap-1">
              <h3
                className={`font-display font-semibold tracking-tight text-white leading-snug line-clamp-1 ${
                  compact ? "text-sm" : "text-base"
                }`}
              >
                {displayTitle}
              </h3>

              {compact ? (
                year && (
                  <span className="font-mono-num text-[11px] text-slate-300">
                    {year}
                  </span>
                )
              ) : (
                <div className="flex flex-col gap-1">
                  {movie.overview && (
                    <p className="text-xs text-slate-300/90 line-clamp-2 leading-relaxed">
                      {movie.overview}
                    </p>
                  )}
                  {year && (
                    <span className="font-mono-num text-[11px] text-secondary/90 mt-0.5">
                      {year}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
};

export default MovieCard;
