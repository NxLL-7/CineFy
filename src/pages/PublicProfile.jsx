import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  User as UserIcon,
  Award,
  ListMusic,
  Globe,
  Share2,
  Check,
  Compass,
  Search,
  Film,
  Loader2,
  Sparkles,
  ExternalLink,
  Lock,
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

const PublicProfile = () => {
  const { username } = useParams();
  const reduceMotion = useReducedMotion();

  const [profileUser, setProfileUser] = useState(null);
  const [topMovies, setTopMovies] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedProfile, setCopiedProfile] = useState(false);
  const [copiedPlaylistId, setCopiedPlaylistId] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchPublicProfile = async () => {
      setIsLoading(true);
      setErrorMsg("");
      try {
        const response = await fetch(
          `${API_URL}/api/users/${encodeURIComponent(username)}`
        );
        const data = await response.json().catch(() => null);
        if (!active) return;

        if (!response.ok) {
          setErrorMsg(data?.error || "User profile not found.");
          setProfileUser(null);
          setTopMovies([]);
          setPlaylists([]);
          return;
        }

        setProfileUser(data?.user || null);
        setTopMovies(Array.isArray(data?.topMovies) ? data.topMovies : []);
        setPlaylists(Array.isArray(data?.playlists) ? data.playlists : []);
      } catch (err) {
        console.error(err);
        if (active) {
          setErrorMsg("Network error while loading profile.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    if (username) fetchPublicProfile();
    return () => {
      active = false;
    };
  }, [username]);

  const backdropPoster = useMemo(() => {
    const topMatch = topMovies.find((m) => m?.poster_path);
    if (topMatch) return topMatch.poster_path;
    for (const pl of playlists) {
      const match = (pl.items || []).find((m) => m?.poster_path);
      if (match) return match.poster_path;
    }
    return null;
  }, [topMovies, playlists]);

  const handleCopyProfileLink = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopiedProfile(true);
        toast.success(`Profile link copied for @${profileUser?.username}`);
        setTimeout(() => setCopiedProfile(false), 2000);
        return;
      }
    } catch {
      // Fallback below
    }
    toast.info(`Profile link: ${url}`);
  };

  const handleCopyPlaylistLink = async (playlist) => {
    const shareUrl = `${window.location.origin}/playlist/${playlist._id}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedPlaylistId(playlist._id);
        toast.success(`Link copied for "${playlist.name}"`);
        setTimeout(() => {
          setCopiedPlaylistId((prev) => (prev === playlist._id ? null : prev));
        }, 2000);
        return;
      }
    } catch {
      // Fallback below
    }
    toast.info(`Playlist link: ${shareUrl}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] max-w-7xl mx-auto px-4 md:px-8 pt-28 pb-20 flex items-center justify-center text-white">
        <div className="glass rounded-3xl p-12 flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-secondary" />
          <p className="text-sm text-slate-300">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (errorMsg || !profileUser) {
    return (
      <div className="min-h-[100dvh] max-w-7xl mx-auto px-4 md:px-8 pt-28 pb-20 flex items-center justify-center text-white">
        <SEO title="Profile Not Found" description="User profile could not be found on onVYBE." />
        <div className="glass rounded-3xl p-10 sm:p-14 text-center flex flex-col items-center max-w-md w-full">
          <div className="size-16 rounded-2xl glass-pill flex items-center justify-center mb-5 text-slate-300">
            <UserIcon className="size-7" />
          </div>
          <h1 className="font-display text-2xl font-bold mb-2">Profile unavailable</h1>
          <p className="text-sm text-slate-400 mb-6 leading-relaxed">
            {errorMsg || "This user does not exist."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/search"
              className="pressable glass-primary-btn inline-flex items-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              <Search className="size-4" />
              <span>Search Users</span>
            </Link>
            <Link
              to="/"
              className="pressable glass-pill inline-flex items-center gap-2 text-white px-5 py-3 rounded-full text-sm font-medium min-h-[44px]"
            >
              <Compass className="size-4" />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] max-w-7xl mx-auto px-4 md:px-8 pt-24 pb-20 text-white">
      <SEO
        title={`@${profileUser.username}`}
        description={`Explore @${profileUser.username}'s Top 3 picks and public playlists on onVYBE.`}
      />

      {/* Curator Banner */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="relative overflow-hidden glass-strong glass-sheen rounded-3xl p-5 sm:p-7 mb-6"
      >
        {backdropPoster && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center opacity-20 blur-xl scale-110 pointer-events-none"
            style={{
              backgroundImage: `url(https://image.tmdb.org/t/p/w500${backdropPoster})`,
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#05070b]/94 via-[#05070b]/84 to-[#05070b]/68 pointer-events-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="size-14 sm:size-16 rounded-2xl glass-pill flex items-center justify-center text-secondary shrink-0 border border-secondary/30">
              <UserIcon className="size-6 sm:size-7" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full glass-pill text-[11px] font-mono-num uppercase tracking-wider text-tertiary">
                  <Sparkles className="size-3 text-secondary" />
                  Public Profile
                </span>
                <span className="font-mono-num text-[11px] text-amber-200 px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-300/25">
                  {topMovies.length} / 3 Top Picks
                </span>
                <span className="font-mono-num text-[11px] text-slate-300 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10">
                  {playlists.length} Public{" "}
                  {playlists.length === 1 ? "Playlist" : "Playlists"}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white truncate">
                {profileUser.fullName || profileUser.username}
              </h1>
              <p className="font-mono-num text-xs text-slate-400">
                @{profileUser.username}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyProfileLink}
              className="pressable glass-pill inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white hover:border-secondary/45 cursor-pointer min-h-[42px]"
            >
              {copiedProfile ? (
                <>
                  <Check className="size-4 text-secondary" />
                  <span className="text-secondary">Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="size-4 text-secondary" />
                  <span>Copy Profile Link</span>
                </>
              )}
            </button>

            <Link
              to="/"
              className="pressable glass-primary-btn inline-flex items-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-5 py-2.5 rounded-full text-xs sm:text-sm min-h-[42px]"
            >
              <Compass className="size-4" />
              <span>Explore onVYBE</span>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Top 3 Showcase */}
      <section className="glass glass-sheen rounded-3xl p-5 sm:p-7 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <span className="size-10 rounded-2xl glass-pill flex items-center justify-center text-amber-300 shrink-0 border border-amber-300/25">
              <Award className="size-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Top 3 Picks
                </h2>
                <span className="font-mono-num text-[11px] px-2.5 py-0.5 rounded-full bg-amber-400/12 border border-amber-300/25 text-amber-200">
                  {topMovies.length} / 3
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Signature favorites pinned by @{profileUser.username}
              </p>
            </div>
          </div>
        </div>

        {topMovies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 py-8 px-4 text-center">
            <p className="text-sm text-slate-400">
              @{profileUser.username} has not pinned Top 3 titles yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topMovies.map((item, idx) => {
              const itemType = item.media_type === "tv" ? "tv" : "movie";
              const itemTitle = item.title || item.name || "Untitled";
              const itemYear = item.release_date
                ? String(item.release_date).slice(0, 4)
                : "";

              return (
                <Link
                  key={getMediaUid(item)}
                  to={`/${itemType}/${item.id}`}
                  className="group rounded-2xl glass-pill p-3.5 flex items-center gap-3.5 hover:border-secondary/45 transition-colors"
                >
                  <div className="relative w-16 sm:w-20 aspect-[2/3] rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-white/10">
                    {item.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w200${item.poster_path}`}
                        alt={itemTitle}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500">
                        <Film className="size-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200">
                        #{idx + 1}
                      </span>
                      <span className="font-mono-num text-[10px] uppercase tracking-wider text-slate-400">
                        {itemType === "tv" ? "Series" : "Movie"}
                      </span>
                    </div>

                    <h3 className="font-display text-sm sm:text-base font-bold text-white group-hover:text-secondary truncate transition-colors">
                      {itemTitle}
                    </h3>

                    <div className="flex items-center gap-2 text-xs font-mono-num text-slate-400 mt-1">
                      {itemYear && <span>{itemYear}</span>}
                      {typeof item.vote_average === "number" &&
                        item.vote_average > 0 && (
                          <span>
                            {itemYear ? "· " : ""}★ {item.vote_average.toFixed(1)}
                          </span>
                        )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Public Playlists */}
      {playlists.length === 0 ? (
        <section className="glass glass-sheen rounded-3xl p-10 sm:p-14 text-center flex flex-col items-center">
          <div className="size-14 rounded-2xl glass-pill flex items-center justify-center mb-4 text-slate-400">
            <Lock className="size-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-white mb-1.5">
            No public playlists yet
          </h2>
          <p className="text-sm text-slate-400 max-w-md">
            Public playlists created by @{profileUser.username} will show up here. Private playlists remain hidden.
          </p>
        </section>
      ) : (
        <div className="flex flex-col gap-6">
          {playlists.map((pl) => {
            const items = Array.isArray(pl.items) ? pl.items : [];
            return (
              <section
                key={pl._id}
                aria-labelledby={`public-playlist-${pl._id}`}
                className="glass glass-sheen rounded-3xl p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-white/10">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="size-10 rounded-2xl glass-pill flex items-center justify-center text-secondary shrink-0">
                      <ListMusic className="size-5" />
                    </span>
                    <div className="min-w-0 flex items-center gap-2.5 flex-wrap">
                      <Link
                        id={`public-playlist-${pl._id}`}
                        to={`/playlist/${pl._id}`}
                        className="font-display text-lg sm:text-xl font-bold text-white hover:text-secondary truncate transition-colors"
                      >
                        {pl.name}
                      </Link>
                      <span className="font-mono-num text-xs text-slate-400 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10">
                        {items.length} / 10{" "}
                        {items.length === 1 ? "title" : "titles"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-num text-[11px] text-secondary px-2.5 py-0.5 rounded-full bg-secondary/10 border border-secondary/25">
                        <Globe className="size-3" />
                        Public
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyPlaylistLink(pl)}
                      className="pressable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill text-xs font-medium text-slate-300 hover:text-secondary cursor-pointer min-h-[36px]"
                    >
                      {copiedPlaylistId === pl._id ? (
                        <>
                          <Check className="size-3.5 text-secondary" />
                          <span className="text-secondary">Copied</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="size-3.5" />
                          <span className="hidden sm:inline">Share</span>
                        </>
                      )}
                    </button>

                    <Link
                      to={`/playlist/${pl._id}`}
                      className="pressable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill text-xs font-medium text-slate-200 hover:text-white min-h-[36px]"
                    >
                      <ExternalLink className="size-3.5 text-secondary" />
                      <span className="hidden sm:inline">Open</span>
                    </Link>
                  </div>
                </div>

                {items.length === 0 ? (
                  <div className="py-10 text-center rounded-2xl border border-dashed border-white/10">
                    <p className="text-sm text-slate-400">
                      This playlist does not have any titles yet.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {items.map((movie) => (
                      <MovieCard
                        key={getMediaUid(movie)}
                        movie={movie}
                        compact={true}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PublicProfile;
