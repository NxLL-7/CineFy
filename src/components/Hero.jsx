import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Play, Info, Star, Calendar, RotateCw, Sparkles } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectCards } from "swiper/modules";
import { toast } from "sonner";
import { tmdb, endpoints, normalizeMediaItem } from "../services/tmdb";
import TrailerModal from "./TrailerModal";

import "swiper/css";
import "swiper/css/effect-cards";

gsap.registerPlugin(useGSAP);

const HeroSkeleton = () => (
  <section className="w-full pt-24 pb-6 px-4 md:px-8 max-w-7xl mx-auto">
    <div className="glass rounded-3xl p-6 sm:p-10 lg:p-14 min-h-[540px] flex flex-col-reverse md:flex-row items-center justify-between gap-10">
      <div className="w-full md:w-3/5 flex flex-col gap-5">
        <div className="h-6 w-40 rounded-full skeleton-shimmer" />
        <div className="h-14 w-4/5 rounded-2xl skeleton-shimmer" />
        <div className="h-7 w-44 rounded-full skeleton-shimmer" />
        <div className="h-20 w-full max-w-xl rounded-2xl skeleton-shimmer" />
        <div className="flex gap-4 pt-2">
          <div className="h-12 w-40 rounded-xl skeleton-shimmer" />
          <div className="h-12 w-36 rounded-xl skeleton-shimmer" />
        </div>
      </div>
      <div className="w-[190px] sm:w-[230px] lg:w-[270px] aspect-[2/3] rounded-2xl skeleton-shimmer shrink-0" />
    </div>
  </section>
);

const HeroError = ({ onRetry }) => (
  <section className="w-full pt-24 pb-6 px-4 md:px-8 max-w-7xl mx-auto">
    <div className="glass rounded-3xl min-h-[380px] flex flex-col items-center justify-center gap-5 p-8 text-center">
      <p className="text-slate-300 text-lg font-medium">
        Unable to load featured titles right now.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="pressable flex items-center gap-2 glass-pill text-white px-6 py-3 rounded-full font-semibold cursor-pointer min-h-[44px]"
      >
        <RotateCw className="size-4" />
        <span>Try Again</span>
      </button>
    </div>
  </section>
);

const Hero = () => {
  const [movies, setMovies] = useState([]);
  const [activeMovieIndex, setActiveMovieIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTrailer, setSelectedTrailer] = useState(null);
  const [trailerTitle, setTrailerTitle] = useState("Official Trailer");

  const heroRef = useRef(null);
  const swiperRef = useRef(null);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const handleTrailer = async (movie) => {
    try {
      const res = await tmdb.get(endpoints.mediaVideos(movie.media_type, movie.id));
      const videos = res.data?.results || [];
      const trailer =
        videos.find((v) => v.type === "Trailer" && v.site === "YouTube") ||
        videos.find((v) => v.site === "YouTube");

      if (trailer) {
        setSelectedTrailer(trailer.key);
        setTrailerTitle(`${movie.title} | Trailer`);
        setIsModalOpen(true);
      } else {
        toast.error("No trailer available for this title.");
      }
    } catch (error) {
      console.error("Failed to fetch trailer:", error);
      toast.error("Could not load trailer.");
    }
  };

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    tmdb
      .get(endpoints.trendingAll)
      .then((res) => {
        if (!active) return;
        const results = (res.data?.results || [])
          .filter(
            (m) =>
              (m.media_type === "movie" || m.media_type === "tv") && m.poster_path
          )
          .map((m) => normalizeMediaItem(m));
        setMovies(results.slice(0, 5));
        setHasError(false);
      })
      .catch((error) => {
        console.error("Failed to fetch hero titles:", error);
        if (active) setHasError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  useGSAP(
    () => {
      if (reduceMotion || isLoading || hasError || movies.length === 0) return;

      gsap.from(".hero-stage", {
        opacity: 0,
        y: 22,
        scale: 0.985,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.from(".hero-deck", {
        opacity: 0,
        scale: 0.94,
        y: 18,
        duration: 0.8,
        delay: 0.15,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: heroRef, dependencies: [isLoading, hasError, movies.length, reduceMotion] }
  );

  if (isLoading) return <HeroSkeleton />;
  if (hasError) return <HeroError onRetry={handleRetry} />;
  if (movies.length === 0) return null;

  const activeMovie = movies[activeMovieIndex] || movies[0];
  const backdropUrl = activeMovie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${activeMovie.backdrop_path}`
    : null;
  const releaseYear = activeMovie.release_date
    ? activeMovie.release_date.slice(0, 4)
    : "TBA";

  return (
    <section
      ref={heroRef}
      className="w-full pt-24 pb-6 px-4 md:px-8 max-w-7xl mx-auto"
    >
      <div className="hero-stage relative w-full min-h-[540px] lg:min-h-[580px] rounded-3xl overflow-hidden glass-strong glass-sheen p-6 sm:p-10 lg:p-14 flex items-center">
        {/* Dynamic Backdrop Refraction Layer */}
        <AnimatePresence mode="sync">
          {backdropUrl && (
            <motion.div
              key={`${activeMovie.uid}-bg`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.34 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
              className="absolute inset-0 bg-cover bg-center scale-105 blur-sm pointer-events-none"
              style={{ backgroundImage: `url(${backdropUrl})` }}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>

        {/* Deep Vignette Overlay for High Text Contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#05070b]/95 via-[#05070b]/78 to-[#05070b]/45 pointer-events-none"
          aria-hidden="true"
        />

        {/* Content Grid */}
        <div className="relative z-10 w-full flex flex-col-reverse md:flex-row items-center justify-between gap-10 lg:gap-12">
          {/* Left Copy Column (max 4 text elements) */}
          <div className="w-full md:w-3/5 flex flex-col items-start">
            {/* Element 1: Eyebrow */}
            <div className="flex items-center gap-3 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-pill text-xs font-medium text-tertiary">
                <Sparkles className="size-3.5 text-secondary" />
                Trending This Week
              </span>
              <span className="px-2.5 py-1 rounded-full glass-pill font-mono-num text-[11px] uppercase tracking-wider text-secondary">
                {activeMovie.media_type === "tv" ? "TV Series" : "Movie"}
              </span>
              <span className="font-mono-num text-xs text-slate-400">
                0{activeMovieIndex + 1} / 0{movies.length}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeMovie.uid}-copy`}
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16, filter: "blur(6px)" }
                }
                animate={
                  reduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, filter: "blur(0px)" }
                }
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -12, filter: "blur(4px)" }
                }
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                className="flex flex-col items-start w-full"
              >
                {/* Element 2: Headline */}
                <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.06] text-white mb-5 line-clamp-2">
                  {activeMovie.title}
                </h1>

                {/* Metadata Chips */}
                <div className="flex flex-wrap items-center gap-2.5 mb-5">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-pill text-xs font-mono-num font-semibold text-white">
                    <Star className="size-3.5 text-amber-400 fill-amber-400" />
                    {activeMovie.vote_average
                      ? activeMovie.vote_average.toFixed(1)
                      : "NR"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-pill text-xs font-mono-num text-slate-200">
                    <Calendar className="size-3.5 text-secondary" />
                    {releaseYear}
                  </span>
                </div>

                {/* Element 3: Subtext */}
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-7 line-clamp-3 max-w-xl">
                  {activeMovie.overview}
                </p>

                {/* Element 4: CTAs */}
                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleTrailer(activeMovie)}
                    className="pressable glass-primary-btn inline-flex items-center gap-2.5 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 px-6 py-3.5 rounded-full font-semibold text-sm cursor-pointer min-h-[48px] whitespace-nowrap"
                  >
                    <Play className="size-4 fill-slate-950" />
                    <span>Watch Trailer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(`/${activeMovie.media_type}/${activeMovie.id}`)}
                    className="pressable inline-flex items-center gap-2.5 glass-pill hover:bg-black/60 text-white px-6 py-3.5 rounded-full font-semibold text-sm cursor-pointer min-h-[48px] whitespace-nowrap"
                  >
                    <Info className="size-4 text-secondary" />
                    <span>View Details</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Deck Column */}
          <div className="hero-deck w-full md:w-2/5 flex flex-col items-center md:items-end gap-5">
            <div className="w-[185px] sm:w-[225px] lg:w-[265px]">
              <Swiper
                effect="cards"
                grabCursor={true}
                modules={[EffectCards, Autoplay]}
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
                onSlideChange={(swiper) => setActiveMovieIndex(swiper.realIndex)}
                autoplay={
                  reduceMotion
                    ? false
                    : {
                        delay: 4800,
                        disableOnInteraction: false,
                      }
                }
                loop={true}
                className="w-full aspect-[2/3]"
              >
                {movies.map((movie, index) => (
                  <SwiperSlide
                    key={movie.uid}
                    className="rounded-2xl overflow-hidden shadow-[0_24px_48px_rgba(0,0,0,0.65)] bg-slate-900 cursor-grab active:cursor-grabbing"
                  >
                    <div className="w-full h-full relative">
                      <img
                        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                        alt={movie.title}
                        loading={index === 0 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        decoding="async"
                        width={500}
                        height={750}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 rounded-2xl border border-white/10 pointer-events-none" />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            {/* Interactive Slide Indicator Pills */}
            <div
              className="flex items-center gap-2 glass-pill px-3 py-2 rounded-full"
              role="tablist"
              aria-label="Featured movies"
            >
              {movies.map((movie, index) => {
                const isActive = index === activeMovieIndex;
                return (
                  <button
                    key={movie.uid}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show ${movie.title}`}
                    onClick={() => swiperRef.current?.slideToLoop(index)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-7 bg-secondary shadow-[0_0_12px_rgba(var(--color-accent-rgb),0.7)]"
                        : "w-2 bg-white/30 hover:bg-white/60"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <TrailerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        trailerKey={selectedTrailer}
        title={trailerTitle}
      />
    </section>
  );
};

export default Hero;
