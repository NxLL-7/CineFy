import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { Flame, Award, Globe, CalendarClock, ArrowUpRight } from "lucide-react";
import Hero from "../components/Hero";
import RowSection from "../components/RowSection";
import SEO from "../components/SEO";
import { endpoints } from "../services/tmdb";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FEATURED_GENRES = [
  { id: 28, name: "Action" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
  { id: 18, name: "Drama" },
  { id: 35, name: "Comedy" },
  { id: 9648, name: "Mystery" },
  { id: 16, name: "Animation" },
  { id: 80, name: "Crime" },
];

const Home = () => {
  const genreSectionRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reduceMotion) return;
      gsap.from(".genre-chip", {
        y: 16,
        opacity: 0,
        scale: 0.96,
        duration: 0.45,
        stagger: 0.04,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: genreSectionRef.current,
          start: "top 90%",
          once: true,
        },
      });
    },
    { scope: genreSectionRef, dependencies: [reduceMotion] }
  );

  return (
    <div className="min-h-[100dvh] text-white">
      <SEO
        title="Home"
        description="Discover trending and top-rated movies. Browse curated collections, watch trailers, and build your personal watchlist on CineFy."
      />

      <Hero />

      {/* Genre Discovery Bar */}
      <section
        ref={genreSectionRef}
        aria-label="Browse by genre"
        className="px-4 md:px-8 max-w-7xl mx-auto pt-4 pb-2"
      >
        <div className="glass rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="shrink-0">
            <h2 className="font-display text-lg font-semibold text-white">
              Explore Genres
            </h2>
            <p className="text-xs text-slate-400">
              Jump directly into curated film categories
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FEATURED_GENRES.map((genre) => (
              <Link
                key={genre.id}
                to={`/category/${genre.id}/${encodeURIComponent(genre.name)}`}
                className="genre-chip pressable group inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-pill text-xs sm:text-sm font-medium text-slate-200 hover:text-white hover:border-secondary/45 transition-colors"
              >
                <span>{genre.name}</span>
                <ArrowUpRight className="size-3.5 text-slate-400 group-hover:text-secondary transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Collections */}
      <div className="relative z-10 py-4">
        <RowSection
          icon={<Flame className="size-5" />}
          title="Trending Movies"
          subtitle="What film lovers are watching right now"
          fetchUrl={endpoints.trending}
        />

        <RowSection
          icon={<Award className="size-5" />}
          title="Top Rated"
          subtitle="Critically acclaimed cinema across decades"
          fetchUrl={endpoints.topRated}
        />

        <RowSection
          icon={<Globe className="size-5" />}
          title="Popular Worldwide"
          subtitle="Box-office standouts and audience favorites"
          fetchUrl={endpoints.popular}
        />

        <RowSection
          icon={<CalendarClock className="size-5" />}
          title="Coming Soon"
          subtitle="Upcoming theatrical and streaming releases"
          fetchUrl={endpoints.upcoming}
        />
      </div>
    </div>
  );
};

export default Home;
