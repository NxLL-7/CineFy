import { useEffect, useState, useCallback, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { tmdb, normalizeMediaItem } from "../services/tmdb";
import MovieCard from "./MovieCard";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const RowSkeleton = () => (
  <section className="py-6 md:py-9 px-4 md:px-8 max-w-7xl mx-auto">
    <div className="h-7 w-52 rounded-full skeleton-shimmer mb-5" />
    <div className="flex gap-5 overflow-hidden">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="min-w-[180px] sm:min-w-[205px] lg:min-w-[232px] aspect-[2/3] rounded-2xl skeleton-shimmer shrink-0"
        />
      ))}
    </div>
  </section>
);

const RowSection = ({ icon, title, subtitle, fetchUrl, mediaType = "movie" }) => {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    tmdb
      .get(fetchUrl)
      .then((res) => {
        if (!active) return;
        const normalized = (res.data?.results || []).map((item) =>
          normalizeMediaItem(item, mediaType)
        );
        setMovies(normalized);
        setHasError(false);
      })
      .catch((error) => {
        console.error("Failed to fetch collection for row:", error);
        if (active) setHasError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchUrl, mediaType, retryCount]);

  useGSAP(
    () => {
      if (reduceMotion || isLoading || hasError || movies.length === 0) return;

      gsap.from(".row-header", {
        y: 18,
        opacity: 0,
        duration: 0.55,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 88%",
          once: true,
        },
      });

      gsap.from(".row-card-item", {
        y: 26,
        opacity: 0,
        scale: 0.96,
        duration: 0.55,
        stagger: 0.055,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: trackRef.current,
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [isLoading, hasError, movies.length, reduceMotion] }
  );

  const scrollTrack = (direction) => {
    if (!trackRef.current) return;
    const distance = Math.max(trackRef.current.clientWidth * 0.72, 300);
    trackRef.current.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  if (isLoading) return <RowSkeleton />;

  return (
    <section
      ref={sectionRef}
      className="py-6 md:py-10 px-4 md:px-8 max-w-7xl mx-auto"
    >
      {/* Row Header */}
      <div className="row-header flex items-end justify-between gap-4 mb-5">
        <div className="flex items-center gap-3.5">
          <div className="size-10 rounded-2xl glass-pill flex items-center justify-center text-secondary shrink-0">
            {icon}
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-400">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Scroll Controls or Retry */}
        {hasError ? (
          <button
            type="button"
            onClick={handleRetry}
            className="pressable flex items-center gap-2 text-sm text-slate-200 glass-pill px-4 py-2 rounded-full cursor-pointer min-h-[40px]"
          >
            <RotateCw className="size-3.5" />
            <span>Retry</span>
          </button>
        ) : (
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack("left")}
              aria-label={`Scroll ${title} left`}
              className="pressable size-9 rounded-full glass-pill flex items-center justify-center text-slate-200 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack("right")}
              aria-label={`Scroll ${title} right`}
              className="pressable size-9 rounded-full glass-pill flex items-center justify-center text-slate-200 hover:text-white cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* Track */}
      {hasError ? (
        <div className="glass rounded-2xl p-8 text-center text-slate-400 text-sm">
          Could not load this collection. Select Retry to try again.
        </div>
      ) : (
        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto py-3 px-1 scrollbar-hide snap-x snap-mandatory"
        >
          {movies.map((movie) => (
            <div key={movie.uid || `${movie.media_type || mediaType}-${movie.id}`} className="row-card-item snap-start shrink-0">
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default RowSection;
