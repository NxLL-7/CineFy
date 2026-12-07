import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ListMusic,
  User as UserIcon,
  Share2,
  Check,
  Search,
  X,
  ArrowUpDown,
  Film,
  Compass,
  Loader2,
  Star,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { API_URL } from "../config";
import MovieCard from "../components/MovieCard";
import SEO from "../components/SEO";

const getMediaUid = (item) => {
  const type = item?.media_type === "tv" ? "tv" : "movie";
  return `${type}:${item?.id}`;
};

const getMediaType = (item) => (item?.media_type === "tv" ? "tv" : "movie");

const SORT_OPTIONS = [
  { id: "recent", label: "Added Order" },
  { id: "rating", label: "Top Rated" },
  { id: "title", label: "Title A-Z" },
];

const SharedPlaylist = () => {
  const { playlistId } = useParams();
  const reduceMotion = useReducedMotion();

  const [owner, setOwner] = useState(null);
  const [playlist, setPlaylist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [mediaFilter, setMediaFilter] = useState("all");
  const [filterQuery, setFilterQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchSharedPlaylist = async () => {
      setIsLoading(true);
      setErrorMsg("");
      try {
        const response = await fetch(
          `${API_URL}/api/playlists/shared/${encodeURIComponent(playlistId)}`
        );
        const data = await response.json().catch(() => null);
        if (!active) return;

        if (!response.ok) {
          setErrorMsg(data?.error || "Could not load this shared playlist.");
          setOwner(null);
          setPlaylist(null);
          return;
        }

        setOwner(data?.owner || null);
        setPlaylist(data?.playlist || null);
      } catch (err) {
        console.error(err);
        if (active) {
          setErrorMsg("Network error while loading this playlist.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    if (playlistId) fetchSharedPlaylist();
    return () => {
      active = false;
    };
  }, [playlistId]);

  const items = useMemo(() => playlist?.items || [], [playlist]);

  const movieCount = useMemo(
    () => items.filter((m) => getMediaType(m) === "movie").length,
    [items]
  );
  const tvCount = useMemo(
    () => items.filter((m) => getMediaType(m) === "tv").length,
    [items]
  );

  const avgRating = useMemo(() => {
    const rated = items.filter((m) => typeof m.vote_average === "number" && m.vote_average > 0);
    if (rated.length === 0) return null;
    const sum = rated.reduce((acc, m) => acc + m.vote_average, 0);
    return (sum / rated.length).toFixed(1);
  }, [items]);

  const coverPosters = useMemo(
    () => items.filter((m) => m?.poster_path).slice(0, 4),
    [items]
  );

  const displayedItems = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const filtered = items.filter((m) => {
      if (mediaFilter !== "all" && getMediaType(m) !== mediaFilter) return false;
      if (!q) return true;
      return (m.title || m.name || "").toLowerCase().includes(q);
    });

    if (sortBy === "rating") {
      return [...filtered].sort(
        (a, b) => (b.vote_average || 0) - (a.vote_average || 0)
      );
    }
    if (sortBy === "title") {
      return [...filtered].sort((a, b) =>
        (a.title || a.name || "").localeCompare(b.title || b.name || "")
      );
    }
    return filtered;
  }, [items, mediaFilter, filterQuery, sortBy]);

  const featuredBackdrop = coverPosters[0]?.poster_path || null;

  const cycleSort = () => {
    const idx = SORT_OPTIONS.findIndex((s) => s.id === sortBy);
    setSortBy(SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length].id);
  };

  const handleCopyLink = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast.success("Share link copied to clipboard.");
        setTimeout(() => setCopied(false), 2000);
        return;
      }
    } catch {
      // Fallback below
    }
    toast.info(`Share link: ${shareUrl}`);
  };

  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.id === sortBy)?.label || "Added Order";

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] pt-28 pb-16 px-4 flex items-center justify-center text-white">
        <Loader2 className="size-8 animate-spin text-secondary" />
      </div>
    );
  }

  if (errorMsg || !playlist) {
    return (
      <div className="min-h-[100dvh] pt-28 pb-16 px-4 flex items-center justify-center text-white">
        <SEO title="Playlist Unavailable" />
        <div className="glass-strong rounded-3xl p-8 sm:p-10 max-w-md w-full text-center flex flex-col items-center gap-4">
          <div className="size-16 rounded-2xl glass-pill flex items-center justify-center text-slate-400">
            <ListMusic className="size-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            Playlist Unavailable
          </h1>
          <p className="text-sm text-slate-400">
            {errorMsg || "This playlist may have been deleted or the link is invalid."}
          </p>
          <Link
            to="/"
            className="pressable glass-primary-btn inline-flex items-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-6 py-3 rounded-full text-sm mt-2"
          >
            <Compass className="size-4" />
            <span>Back to onVYBE</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] max-w-7xl mx-auto px-4 md:px-8 pt-24 pb-20 text-white">
      <SEO
        title={
          owner?.username
            ? `${playlist.name} by @${owner.username}`
            : playlist.name
        }
        description={`Shared playlist "${playlist.name}" curated by @${
          owner?.username || "member"
        } on onVYBE.`}
      />

      {/* Editorial Mixtape Header: Cover Mosaic + Playlist Title + Unified Curator Lockup */}
      <motion.section
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="relative overflow-hidden glass-strong glass-sheen rounded-3xl p-6 sm:p-8 lg:p-10 mb-6"
      >
        {featuredBackdrop && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center opacity-25 blur-2xl scale-110 pointer-events-none"
            style={{
              backgroundImage: `url(https://image.tmdb.org/t/p/w500${featuredBackdrop})`,
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#05070b]/95 via-[#05070b]/84 to-[#05070b]/68 pointer-events-none"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6 lg:gap-9">
          {/* 2x2 Poster Mosaic Artwork Cover */}
          <div className="w-36 h-36 sm:w-44 sm:h-44 lg:w-52 lg:h-52 rounded-3xl overflow-hidden glass-pill border border-white/12 shadow-[0_24px_54px_rgba(0,0,0,0.7)] shrink-0">
            {coverPosters.length >= 4 ? (
              <div className="grid grid-cols-2 grid-rows-2 w-full h-full gap-0.5 bg-[#05070b]">
                {coverPosters.map((item) => (
                  <img
                    key={getMediaUid(item)}
                    src={`https://image.tmdb.org/t/p/w342${item.poster_path}`}
                    alt={item.title || "Playlist cover"}
                    className="w-full h-full object-cover"
                  />
                ))}
              </div>
            ) : coverPosters.length > 0 ? (
              <img
                src={`https://image.tmdb.org/t/p/w500${coverPosters[0].poster_path}`}
                alt={coverPosters[0].title || playlist.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-900/80 text-secondary/75">
                <ListMusic className="size-12" />
              </div>
            )}
          </div>

          {/* Playlist Info + Unified UserID/Name Lockup */}
          <div className="flex-1 min-w-0 flex flex-col items-start">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill font-mono-num text-[11px] uppercase tracking-[0.16em] text-secondary">
                <ListMusic className="size-3.5" />
                Shared Playlist
              </span>
              <span className="font-mono-num text-xs px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-slate-300">
                {items.length} {items.length === 1 ? "Title" : "Titles"}
              </span>
              {avgRating && (
                <span className="inline-flex items-center gap-1 font-mono-num text-xs px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-white">
                  <Star className="size-3 text-amber-400 fill-amber-400" />
                  {avgRating} avg
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-[-0.025em] leading-[1.08] text-white break-words mb-4">
              {playlist.name}
            </h1>

            {/* Unified Curator Identity Chip (Full Name + @userid together) */}
            {owner?.username ? (
              <Link
                to={`/u/${encodeURIComponent(owner.username)}`}
                className="group inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-secondary/45 mb-5 max-w-full transition-colors"
              >
                <span className="size-9 rounded-xl bg-secondary/15 border border-secondary/30 flex items-center justify-center text-secondary shrink-0">
                  <UserIcon className="size-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    {owner.fullName && (
                      <span className="font-display text-sm sm:text-base font-semibold text-white group-hover:text-secondary truncate transition-colors">
                        {owner.fullName}
                      </span>
                    )}
                    <span className="font-mono-num text-xs sm:text-sm font-medium text-secondary">
                      @{owner.username}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    View public profile &amp; Top 3
                  </p>
                </div>
              </Link>
            ) : (
              <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 mb-5 max-w-full">
                <span className="size-9 rounded-xl bg-secondary/15 border border-secondary/30 flex items-center justify-center text-secondary shrink-0">
                  <UserIcon className="size-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-mono-num text-xs sm:text-sm font-medium text-secondary">
                      @member
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Curator on onVYBE
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyLink}
                className="pressable glass-pill inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white hover:border-secondary/45 cursor-pointer min-h-[44px]"
              >
                {copied ? (
                  <>
                    <Check className="size-4 text-secondary" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="size-4 text-secondary" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <Link
                to="/"
                className="pressable glass-primary-btn inline-flex items-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-5 py-2.5 rounded-full text-xs sm:text-sm min-h-[44px]"
              >
                <Compass className="size-4" />
                <span>Explore onVYBE</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Shared Playlist Collection Grid */}
      <section className="glass glass-sheen rounded-3xl p-5 sm:p-8 min-h-[340px] flex flex-col">
        {items.length > 0 && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-6 mb-6 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              {movieCount > 0 && tvCount > 0 ? (
                [
                  { id: "all", label: `All (${items.length})` },
                  { id: "movie", label: `Movies (${movieCount})` },
                  { id: "tv", label: `TV Series (${tvCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMediaFilter(tab.id)}
                    className={`pressable px-3.5 py-1.5 rounded-full text-xs font-mono-num font-semibold cursor-pointer min-h-[36px] ${
                      mediaFilter === tab.id
                        ? "bg-secondary text-slate-950"
                        : "glass-pill text-slate-300 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))
              ) : (
                <p className="text-xs sm:text-sm text-slate-400">
                  Showing{" "}
                  <span className="font-mono-num text-white">
                    {displayedItems.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-mono-num text-white">{items.length}</span>{" "}
                  {items.length === 1 ? "title" : "titles"}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center glass-input rounded-full px-3.5 py-1.5 flex-1 sm:flex-none sm:w-52">
                <Search className="size-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  aria-label="Filter playlist titles"
                  placeholder="Filter titles..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="bg-transparent outline-none flex-1 min-w-0 text-xs sm:text-sm text-white placeholder:text-slate-500 px-2 py-0.5"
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

              <button
                type="button"
                onClick={cycleSort}
                className="pressable glass-pill inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium text-slate-200 cursor-pointer min-h-[38px]"
              >
                <ArrowUpDown className="size-3.5 text-secondary" />
                <span>{currentSortLabel}</span>
              </button>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-3">
            <Film className="size-9 text-slate-500" />
            <h2 className="font-display text-xl font-semibold text-white">
              This playlist is empty
            </h2>
            <p className="text-sm text-slate-400">
              @{owner?.username || "The creator"} has not added any titles yet.
            </p>
          </div>
        ) : displayedItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-3">
            <Film className="size-9 text-slate-500" />
            <p className="text-sm text-slate-300">
              No titles match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterQuery("");
                setMediaFilter("all");
              }}
              className="pressable glass-pill px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {displayedItems.map((movie) => (
              <MovieCard key={getMediaUid(movie)} movie={movie} compact={true} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SharedPlaylist;
