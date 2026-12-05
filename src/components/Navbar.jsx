import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Menu,
  X,
  Film,
  User,
  LogOut,
  Compass,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { tmdb, endpoints } from "../services/tmdb";

const FALLBACK_GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 18, name: "Drama" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [openMenuRoute, setOpenMenuRoute] = useState(null);
  const [openGenresRoute, setOpenGenresRoute] = useState(null);
  const [genres, setGenres] = useState(FALLBACK_GENRES);
  const [isScrolled, setIsScrolled] = useState(false);

  const genresRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const routeKey = `${location.pathname}${location.search}`;
  const menuOpen = openMenuRoute === routeKey;
  const genresOpen = openGenresRoute === routeKey;
  const setMenuOpen = (next) => {
    setOpenMenuRoute((prev) => {
      const resolved = typeof next === "function" ? next(prev === routeKey) : next;
      return resolved ? routeKey : null;
    });
  };
  const setGenresOpen = (next) => {
    setOpenGenresRoute((prev) => {
      const resolved = typeof next === "function" ? next(prev === routeKey) : next;
      return resolved ? routeKey : null;
    });
  };
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 24;
    if (next !== isScrolled) setIsScrolled(next);
  });

  useEffect(() => {
    let active = true;
    tmdb
      .get(endpoints.genres)
      .then((res) => {
        if (active && Array.isArray(res.data?.genres) && res.data.genres.length > 0) {
          setGenres(res.data.genres.slice(0, 12));
        }
      })
      .catch(() => {
        // Keep fallback genres silently if TMDB is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  // Close genres popover on outside click or Escape
  useEffect(() => {
    if (!genresOpen) return;
    const handleClickOutside = (e) => {
      if (genresRef.current && !genresRef.current.contains(e.target)) {
        setOpenGenresRoute(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpenGenresRoute(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [genresOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setMenuOpen(false);
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[padding] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        isScrolled ? "py-2" : "py-3"
      }`}
    >
      {/* Hidden SVG optical lens filter so background light and imagery bend through the navbar glass */}
      <svg
        aria-hidden="true"
        style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
      >
        <defs>
          <filter
            id="cinefy-liquid-refract"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.006 0.014"
              numOctaves="2"
              seed="7"
              result="turbulence"
            />
            <feGaussianBlur in="turbulence" stdDeviation="4" result="smoothMap" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smoothMap"
              scale="28"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Ultra-light edge vignette keeping background light and imagery visible for refraction */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-16 bg-gradient-to-b from-[#05070b]/45 to-transparent"
      />
      <div className="max-w-7xl mx-auto px-4 md:px-8 relative">
        <div className="navbar-glass-wrap">
          <div className="navbar-glass-shadow" aria-hidden="true" />
          <nav
            aria-label="Main navigation"
            className={`navbar-liquid-glass flex items-center justify-between gap-3 px-4 md:px-5 h-13 ${
              isScrolled ? "navbar-liquid-glass--scrolled" : ""
            }`}
          >
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 group shrink-0 focus-visible:outline-2 focus-visible:outline-secondary rounded-full pr-1"
          >
            <span className="size-8 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-secondary">
              <Film className="size-3.5" strokeWidth={2} />
            </span>
            <span className="font-display text-base md:text-lg font-bold tracking-tight text-white">
              Cine<span className="text-secondary">Fy</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2.5 flex-1 justify-end">
            {/* Genres Popover Trigger */}
            <div className="relative" ref={genresRef}>
              <button
                type="button"
                onClick={() => setGenresOpen((prev) => !prev)}
                aria-expanded={genresOpen}
                aria-haspopup="true"
                className={`pressable flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                  genresOpen
                    ? "bg-white/10 text-white border border-white/15"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                }`}
              >
                <Compass className="size-3.5 text-secondary" strokeWidth={1.8} />
                <span>Genres</span>
                <ChevronDown
                  className={`size-3.5 transition-transform duration-200 ${
                    genresOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {genresOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    style={{ transformOrigin: "top center" }}
                    className="absolute -left-24 mt-4 w-[340px] glass-strong rounded-2xl p-4 shadow-2xl z-50"
                  >
                    <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400 px-2 mb-2.5">
                      Browse by Genre
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {genres.map((genre) => (
                        <Link
                          key={genre.id}
                          to={`/category/${genre.id}/${encodeURIComponent(genre.name)}`}
                          onClick={() => setGenresOpen(false)}
                          className="px-3 py-2 rounded-xl text-sm text-slate-200 hover:text-white hover:bg-white/10 transition-colors flex items-center justify-between group"
                        >
                          <span className="truncate">{genre.name}</span>
                          <span className="size-1.5 rounded-full bg-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Search Input */}
            <form
              onSubmit={handleSearch}
              className="flex items-center bg-[#05070b]/60 border border-white/10 focus-within:border-secondary rounded-full px-3 py-1 w-48 lg:w-60 transition-[width,border-color] duration-300 focus-within:w-64 lg:focus-within:w-72 group"
            >
              <Search className="size-3.5 text-slate-400 group-focus-within:text-secondary shrink-0 transition-colors" />
              <input
                type="text"
                aria-label="Search movies"
                placeholder="Search titles..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-transparent outline-none flex-1 text-xs sm:text-sm text-white placeholder:text-slate-400 px-2 py-0.5"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-white p-0.5 rounded-full cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </form>

            {/* Auth Controls */}
            <div className="flex items-center gap-1.5 pl-2 border-l border-white/10">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    className="pressable flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs sm:text-sm font-medium text-white hover:border-secondary/40 transition-colors"
                  >
                    <User className="size-3.5 text-secondary" />
                    <span className="hidden lg:inline max-w-[110px] truncate">
                      {user.username}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    aria-label="Sign out"
                    title="Sign out"
                    className="pressable size-8 rounded-full flex items-center justify-center text-slate-300 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="size-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="pressable px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="pressable glass-primary-btn px-4 py-1.5 rounded-full bg-secondary hover:bg-(--color-accent-hover) text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="md:hidden pressable size-9 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-white cursor-pointer"
          >
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </nav>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              style={{ transformOrigin: "top center" }}
              className="md:hidden mt-3 glass-strong rounded-3xl p-5 flex flex-col gap-5 shadow-2xl"
            >
              <form
                onSubmit={handleSearch}
                className="flex items-center glass-input rounded-2xl px-4 py-3"
              >
                <Search className="size-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  aria-label="Search movies"
                  placeholder="Search movies..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="bg-transparent outline-none flex-1 text-base text-white placeholder:text-slate-400 px-3"
                />
                <button
                  type="submit"
                  className="text-secondary font-semibold text-sm px-2 py-1 min-h-[36px] cursor-pointer"
                >
                  Go
                </button>
              </form>

              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400 mb-2.5">
                  Genres
                </p>
                <div className="flex flex-wrap gap-2">
                  {genres.slice(0, 8).map((genre) => (
                    <Link
                      key={genre.id}
                      to={`/category/${genre.id}/${encodeURIComponent(genre.name)}`}
                      onClick={() => setMenuOpen(false)}
                      className="px-3.5 py-2 rounded-full glass-pill text-xs font-medium text-slate-200 hover:text-white"
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex flex-col gap-2.5">
                {user ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="pressable flex items-center gap-3 px-4 py-3.5 rounded-2xl glass-pill text-white font-semibold"
                    >
                      <User className="size-5 text-secondary" />
                      <span>{user.username}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                      }}
                      className="pressable flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 font-semibold cursor-pointer"
                    >
                      <LogOut className="size-5" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/login"
                      onClick={() => setMenuOpen(false)}
                      className="pressable flex items-center justify-center py-3.5 rounded-2xl glass-pill text-white font-semibold min-h-[48px]"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMenuOpen(false)}
                      className="pressable flex items-center justify-center py-3.5 rounded-2xl bg-secondary text-slate-950 font-semibold min-h-[48px]"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Navbar;
