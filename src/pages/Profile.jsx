import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Bookmark,
  CheckCircle2,
  Heart,
  Palette,
  Loader2,
  Compass,
  LogOut,
  Search,
  X,
  ArrowUpDown,
  Trash2,
  Film,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { API_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import { useThemeStore } from "../store/themeStore";
import MovieCard from "../components/MovieCard";
import SEO from "../components/SEO";

gsap.registerPlugin(useGSAP);

const COLLECTIONS = [
  {
    id: "toWatch",
    apiKey: "toWatch",
    label: "Watchlist",
    subtitle: "Queued for your next movie night",
    icon: Bookmark,
    accentClass: "text-secondary",
    glowClass: "from-secondary/20",
  },
  {
    id: "watched",
    apiKey: "watched",
    label: "Watched",
    subtitle: "Films you have already seen",
    icon: CheckCircle2,
    accentClass: "text-emerald-400",
    glowClass: "from-emerald-500/20",
  },
  {
    id: "favourite",
    apiKey: "favourites",
    label: "Favourites",
    subtitle: "All-time personal standouts",
    icon: Heart,
    accentClass: "text-rose-400",
    glowClass: "from-rose-500/20",
  },
];

const SORT_OPTIONS = [
  { id: "recent", label: "Added Order" },
  { id: "rating", label: "Top Rated" },
  { id: "title", label: "Title A-Z" },
];

function getInitials(name, username) {
  const source = (name || username || "CF").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

const Profile = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useThemeStore();
  const reduceMotion = useReducedMotion();
  const pageRef = useRef(null);

  const [activeTab, setActiveTab] = useState(
    () => localStorage.getItem("profileActiveTab") || "toWatch"
  );
  const [filterQuery, setFilterQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    localStorage.setItem("profileActiveTab", activeTab);
  }, [activeTab]);

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token || token === "null") {
          logout();
          return;
        }

        const response = await fetch(`${API_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!active) return;

        if (response.ok) {
          const result = await response.json();
          setProfileData(result);
        } else if (response.status === 401) {
          logout();
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchProfile();
    return () => {
      active = false;
    };
  }, [logout]);

  useGSAP(
    () => {
      if (reduceMotion) return;
      gsap.from(".profile-entrance", {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: pageRef, dependencies: [reduceMotion] }
  );

  const activeCollection =
    COLLECTIONS.find((c) => c.id === activeTab) || COLLECTIONS[0];
  const ActiveIcon = activeCollection.icon;

  const rawMovies = useMemo(
    () => profileData?.[activeCollection.apiKey] || [],
    [profileData, activeCollection.apiKey]
  );

  const displayedMovies = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const filtered = q
      ? rawMovies.filter((m) => (m.title || "").toLowerCase().includes(q))
      : [...rawMovies];

    if (sortBy === "rating") {
      return [...filtered].sort(
        (a, b) => (b.vote_average || 0) - (a.vote_average || 0)
      );
    }
    if (sortBy === "title") {
      return [...filtered].sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    }
    return filtered;
  }, [rawMovies, filterQuery, sortBy]);

  const totalSaved = useMemo(() => {
    if (!profileData) return 0;
    const ids = new Set([
      ...(profileData.toWatch || []).map((m) => m.id),
      ...(profileData.watched || []).map((m) => m.id),
      ...(profileData.favourites || []).map((m) => m.id),
    ]);
    return ids.size;
  }, [profileData]);

  // Pull a featured poster from user's collections for ambient hero refraction
  const featuredBackdropMovie = useMemo(() => {
    const pool = [
      ...(profileData?.favourites || []),
      ...(profileData?.toWatch || []),
      ...(profileData?.watched || []),
    ];
    return pool.find((m) => m?.poster_path) || null;
  }, [profileData]);

  const handleRemoveFromList = async (e, movie) => {
    e.preventDefault();
    e.stopPropagation();
    if (removingId === movie.id) return;

    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      return;
    }

    setRemovingId(movie.id);
    const listKey = activeCollection.apiKey;
    const previousList = profileData?.[listKey] || [];

    // Optimistic removal
    setProfileData((prev) =>
      prev
        ? { ...prev, [listKey]: previousList.filter((m) => m.id !== movie.id) }
        : prev
    );

    try {
      const response = await fetch(`${API_URL}/api/movies/${listKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: movie.id }),
      });

      if (!response.ok) {
        setProfileData((prev) =>
          prev ? { ...prev, [listKey]: previousList } : prev
        );
        if (response.status === 401) logout();
        else toast.error("Could not update your collection.");
        return;
      }

      toast.success(`Removed "${movie.title}" from ${activeCollection.label}`);
    } catch (error) {
      console.error(error);
      setProfileData((prev) =>
        prev ? { ...prev, [listKey]: previousList } : prev
      );
      toast.error("Network error while removing movie.");
    } finally {
      setRemovingId(null);
    }
  };

  const cycleSort = () => {
    const idx = SORT_OPTIONS.findIndex((s) => s.id === sortBy);
    const next = SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length];
    setSortBy(next.id);
  };

  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.id === sortBy)?.label || "Added Order";

  const initials = getInitials(user?.name, user?.username);

  return (
    <div
      ref={pageRef}
      className="min-h-[100dvh] max-w-7xl mx-auto px-4 md:px-8 pt-24 pb-16 text-white"
    >
      <SEO
        title={user?.username ? `${user.username}'s Library` : "My Library"}
        description="View your Watchlist, Watched films, and Favourite movies on CineFy."
      />

      {/* Full-Width Cinema Profile Hero Banner */}
      <section className="profile-entrance relative overflow-hidden glass-strong glass-sheen rounded-3xl p-6 sm:p-8 lg:p-10 mb-6">
        {featuredBackdropMovie && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center opacity-25 blur-xl scale-110 pointer-events-none"
            style={{
              backgroundImage: `url(https://image.tmdb.org/t/p/w500${featuredBackdropMovie.poster_path})`,
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#05070b]/92 via-[#05070b]/78 to-[#05070b]/60 pointer-events-none"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Identity */}
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="size-16 sm:size-20 rounded-2xl p-[2px] bg-gradient-to-tr from-secondary via-white/30 to-secondary/40 shadow-[0_0_32px_rgba(var(--color-accent-rgb),0.28)] shrink-0">
              <div className="size-full rounded-[14px] bg-[#070a12]/90 flex items-center justify-center font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                {initials}
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill text-[11px] font-mono-num uppercase tracking-wider text-tertiary">
                  <Sparkles className="size-3 text-secondary" />
                  Personal Archive
                </span>
                <span className="font-mono-num text-xs text-slate-300 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10">
                  {totalSaved} unique {totalSaved === 1 ? "film" : "films"}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white truncate">
                {user?.name || user?.username || "CineFy Member"}
              </h1>
              <p className="font-mono-num text-xs sm:text-sm text-slate-400 mt-0.5">
                @{user?.username || "member"}
              </p>
            </div>
          </div>

          {/* Quick Header Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="pressable glass-pill inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium text-slate-100 cursor-pointer min-h-[42px]"
            >
              <Palette className="size-4 text-secondary" />
              <span>Theme:</span>
              <span className="font-mono-num uppercase text-secondary font-semibold">
                {theme === "rose" ? "Rose" : "Ice"}
              </span>
            </button>

            <Link
              to="/"
              className="pressable glass-primary-btn inline-flex items-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-5 py-2.5 rounded-full text-xs sm:text-sm min-h-[42px]"
            >
              <Compass className="size-4" />
              <span>Discover</span>
            </Link>

            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              title="Sign out"
              className="pressable glass-pill inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium text-slate-300 hover:text-rose-300 cursor-pointer min-h-[42px]"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive 3-Card Bento Collection Switcher (replaces left sidebar) */}
      <section
        aria-label="Movie collections"
        className="profile-entrance grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6"
      >
        {COLLECTIONS.map((col) => {
          const Icon = col.icon;
          const count = profileData?.[col.apiKey]?.length || 0;
          const isSelected = activeTab === col.id;

          return (
            <button
              key={col.id}
              type="button"
              onClick={() => setActiveTab(col.id)}
              aria-pressed={isSelected}
              className={`pressable glass-click-card relative overflow-hidden rounded-3xl p-5 sm:p-6 text-left cursor-pointer flex flex-col justify-between gap-4 transition-[border-color,box-shadow] duration-300 ${
                isSelected
                  ? "border-secondary/60 shadow-[0_20px_50px_-12px_rgba(var(--color-accent-rgb),0.32)]"
                  : "opacity-85 hover:opacity-100"
              }`}
            >
              {/* Active subtle inner glow */}
              {isSelected && (
                <motion.div
                  layoutId="profile-active-card-glow"
                  transition={{ type: "spring", stiffness: 280, damping: 28 }}
                  className={`absolute inset-0 bg-gradient-to-br ${col.glowClass} via-transparent to-transparent pointer-events-none`}
                />
              )}

              <div className="relative z-10 flex items-center justify-between w-full">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`size-9 rounded-xl flex items-center justify-center bg-white/[0.06] border border-white/15 ${col.accentClass}`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="font-display text-base sm:text-lg font-semibold text-white">
                    {col.label}
                  </span>
                </div>

                <span className="font-mono-num text-2xl sm:text-3xl font-bold text-white">
                  {count}
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between w-full">
                <span className="text-xs text-slate-400">{col.subtitle}</span>
                <span
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isSelected ? "w-6 bg-secondary" : "w-1.5 bg-white/25"
                  }`}
                />
              </div>
            </button>
          );
        })}
      </section>

      {/* Active Collection Gallery */}
      <section className="profile-entrance glass glass-sheen rounded-3xl p-5 sm:p-8 min-h-[440px] flex flex-col">
        {/* Toolbar: Title + Filter + Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span
              className={`size-10 rounded-2xl glass-pill flex items-center justify-center ${activeCollection.accentClass}`}
            >
              <ActiveIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {activeCollection.label}
              </h2>
              <p className="text-xs text-slate-400">
                Showing{" "}
                <span className="font-mono-num text-slate-200">
                  {displayedMovies.length}
                </span>{" "}
                of{" "}
                <span className="font-mono-num text-slate-200">
                  {rawMovies.length}
                </span>{" "}
                {rawMovies.length === 1 ? "title" : "titles"}
              </p>
            </div>
          </div>

          {rawMovies.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Inline Collection Search */}
              <div className="flex items-center glass-input rounded-full px-3.5 py-1.5 w-full sm:w-56">
                <Search className="size-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  aria-label={`Filter ${activeCollection.label}`}
                  placeholder={`Filter ${activeCollection.label.toLowerCase()}...`}
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="bg-transparent outline-none flex-1 text-xs sm:text-sm text-white placeholder:text-slate-500 px-2 py-0.5"
                />
                {filterQuery && (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => setFilterQuery("")}
                    className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              {/* Sort Cycle Button */}
              <button
                type="button"
                onClick={cycleSort}
                className="pressable glass-pill inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-slate-200 cursor-pointer min-h-[38px]"
              >
                <ArrowUpDown className="size-3.5 text-secondary" />
                <span>{currentSortLabel}</span>
              </button>
            </div>
          )}
        </div>

        {/* Grid / Loading / Empty */}
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <Loader2 className="size-8 animate-spin text-secondary" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {rawMovies.length === 0 ? (
              <motion.div
                key={activeTab + "-empty"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className="flex-1 flex flex-col items-center justify-center text-center max-w-md mx-auto py-14"
              >
                <div
                  className={`size-20 rounded-3xl glass-pill flex items-center justify-center mb-5 ${activeCollection.accentClass}`}
                >
                  <ActiveIcon className="size-8" />
                </div>
                <h3 className="font-display text-xl font-bold text-white mb-2">
                  Nothing in {activeCollection.label} yet
                </h3>
                <p className="text-sm text-slate-400 mb-7 leading-relaxed">
                  Browse trending and top-rated releases on CineFy to start curating your {activeCollection.label.toLowerCase()} collection.
                </p>
                <Link
                  to="/"
                  className="pressable glass-primary-btn inline-flex items-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-6 py-3 rounded-full text-sm"
                >
                  <Compass className="size-4" />
                  <span>Explore Movies</span>
                </Link>
              </motion.div>
            ) : displayedMovies.length === 0 ? (
              <motion.div
                key={activeTab + "-no-filter-match"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col items-center justify-center text-center py-14 gap-3"
              >
                <Film className="size-9 text-slate-500" />
                <p className="text-sm text-slate-300">
                  No titles match "{filterQuery}" in {activeCollection.label}.
                </p>
                <button
                  type="button"
                  onClick={() => setFilterQuery("")}
                  className="pressable glass-pill px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
                >
                  Clear Filter
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={activeTab + "-grid"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5"
              >
                {displayedMovies.map((movie) => (
                  <div key={movie.id} className="relative group/item">
                    <MovieCard movie={movie} compact={true} />
                    <button
                      type="button"
                      onClick={(e) => handleRemoveFromList(e, movie)}
                      disabled={removingId === movie.id}
                      aria-label={`Remove ${movie.title} from ${activeCollection.label}`}
                      title={`Remove from ${activeCollection.label}`}
                      className="pressable absolute top-3.5 left-3.5 z-30 size-8 rounded-full glass-pill flex items-center justify-center text-slate-200 hover:text-rose-300 opacity-0 group-hover/item:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 cursor-pointer"
                    >
                      {removingId === movie.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </section>
    </div>
  );
};

export default Profile;
