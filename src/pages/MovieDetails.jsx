import { useEffect, useState, useRef, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Star,
  Calendar,
  Clock,
  Play,
  ListPlus,
  ListChecks,
  Award,
  Users,
  Film,
  Globe,
  RotateCw,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import MovieCard from "../components/MovieCard";
import TrailerModal from "../components/TrailerModal";
import PlaylistPickerModal from "../components/PlaylistPickerModal";
import SEO from "../components/SEO";
import { tmdb, endpoints, normalizeMediaItem } from "../services/tmdb";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

gsap.registerPlugin(useGSAP);

const MovieDetails = ({ mediaType = "movie" }) => {
  const { id } = useParams();
  const activeType = mediaType === "tv" ? "tv" : "movie";

  const [movie, setMovie] = useState(null);
  const [trailer, setTrailer] = useState(null);
  const [cast, setCast] = useState([]);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [showCast, setShowCast] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);
  const [hasError, setHasError] = useState(false);

  const { user, logout } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [topMovies, setTopMovies] = useState([]);
  const [maxPlaylists, setMaxPlaylists] = useState(6);
  const [maxPlaylistItems, setMaxPlaylistItems] = useState(10);
  const [maxTopMovies, setMaxTopMovies] = useState(3);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [busyPlaylistId, setBusyPlaylistId] = useState(null);
  const [isUpdatingTop, setIsUpdatingTop] = useState(false);

  const [retryCount, setRetryCount] = useState(0);
  const pageRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const handleRetry = useCallback(() => {
    setHasError(false);
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;

    Promise.all([
      tmdb.get(endpoints.mediaDetails(activeType, id)),
      tmdb.get(endpoints.mediaVideos(activeType, id)),
      tmdb.get(endpoints.mediaCredits(activeType, id)),
      tmdb.get(endpoints.similarMedia(activeType, id)),
    ])
      .then(([detailsRes, videoRes, castRes, similarRes]) => {
        if (!active) return;

        setMovie(normalizeMediaItem(detailsRes.data, activeType));
        setHasError(false);

        const videos = videoRes.data?.results || [];
        const trailerData =
          videos.find((v) => v.type === "Trailer" && v.site === "YouTube") ||
          videos.find((v) => v.site === "YouTube");
        setTrailer(trailerData || null);

        setCast(
          (castRes.data?.cast || []).filter((a) => a.profile_path).slice(0, 12)
        );
        setSimilarMovies(
          (similarRes.data?.results || []).map((item) =>
            normalizeMediaItem(item, activeType)
          )
        );
      })
      .catch((error) => {
        console.error("Failed to fetch media details:", error);
        if (active) setHasError(true);
      });

    return () => {
      active = false;
    };
  }, [activeType, id, retryCount]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const fetchLists = async () => {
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
          const data = await response.json();
          setPlaylists(Array.isArray(data.playlists) ? data.playlists : []);
          setTopMovies(Array.isArray(data.topMovies) ? data.topMovies : []);
          if (typeof data.maxPlaylists === "number") {
            setMaxPlaylists(data.maxPlaylists);
          }
          if (typeof data.maxPlaylistItems === "number") {
            setMaxPlaylistItems(data.maxPlaylistItems);
          }
          if (typeof data.maxTopMovies === "number") {
            setMaxTopMovies(data.maxTopMovies);
          }
        } else if (response.status === 401) {
          logout();
        }
      } catch (e) {
        console.error("Failed to fetch playlists", e);
      }
    };

    fetchLists();
    return () => {
      active = false;
    };
  }, [user, logout]);

  const isLoadingCurrentMovie =
    !movie || String(movie.id) !== String(id) || movie.media_type !== activeType;

  useGSAP(
    () => {
      if (reduceMotion || isLoadingCurrentMovie || hasError) return;

      gsap.from(".detail-animate", {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: pageRef, dependencies: [id, isLoadingCurrentMovie, hasError, reduceMotion] }
  );

  const buildMediaPayload = () => ({
    id: movie.id,
    media_type: activeType,
    uid: `${activeType}:${movie.id}`,
    title: movie.title,
    poster_path: movie.poster_path,
    vote_average: movie.vote_average,
    overview: movie.overview,
    release_date: movie.release_date,
  });

  const handleOpenPlaylistModal = () => {
    if (!user) {
      toast.error("Sign in to save titles to custom playlists.");
      return;
    }
    setShowPlaylistModal(true);
  };

  const handleTogglePlaylistItem = async (playlistId) => {
    if (busyPlaylistId) return;
    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      setShowPlaylistModal(false);
      return;
    }

    setBusyPlaylistId(playlistId);
    try {
      const response = await fetch(`${API_URL}/api/playlists/${playlistId}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(buildMediaPayload()),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) {
          logout();
          setShowPlaylistModal(false);
        } else {
          toast.error(data?.error || "Could not update playlist.");
        }
        return;
      }

      if (Array.isArray(data?.playlists)) {
        setPlaylists(data.playlists);
      }
      toast.success(data?.message || "Playlist updated.");
    } catch (e) {
      console.error(e);
      toast.error("Network error while updating playlist.");
    } finally {
      setBusyPlaylistId(null);
    }
  };

  const handleToggleTopMovie = async () => {
    if (!user) {
      toast.error("Sign in to curate your Top 3.");
      return;
    }
    if (isUpdatingTop || !movie) return;

    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      return;
    }

    setIsUpdatingTop(true);
    try {
      const response = await fetch(`${API_URL}/api/top-movies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(buildMediaPayload(movie)),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) logout();
        else toast.error(data?.error || "Could not update your Top 3.");
        return;
      }

      if (Array.isArray(data?.topMovies)) {
        setTopMovies(data.topMovies);
      }
      toast.success(
        data?.message ||
          (data?.added ? "Added to your Top 3." : "Removed from your Top 3.")
      );
    } catch (err) {
      console.error(err);
      toast.error("Network error while updating Top 3.");
    } finally {
      setIsUpdatingTop(false);
    }
  };

  const isInTop3 = topMovies.some(
    (item) =>
      String(item.id) === String(id) &&
      (item.media_type === "tv" ? "tv" : "movie") === activeType
  );

  const savedPlaylistCount = playlists.filter(
    (pl) =>
      Array.isArray(pl.items) &&
      pl.items.some(
        (item) =>
          String(item.id) === String(id) &&
          (item.media_type === "tv" ? "tv" : "movie") === activeType
      )
  ).length;

  if (hasError) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center text-white px-4 pt-24">
        <div className="glass rounded-3xl p-10 text-center flex flex-col items-center gap-4 max-w-md">
          <p className="text-slate-300 text-lg font-medium">
            Could not load movie details.
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="pressable inline-flex items-center gap-2 glass-pill px-6 py-3 rounded-full font-semibold text-sm text-white cursor-pointer"
          >
            <RotateCw className="size-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  if (isLoadingCurrentMovie) {
    return (
      <div className="min-h-[100dvh] pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="glass rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row gap-8">
          <div className="w-full max-w-[280px] aspect-[2/3] rounded-2xl skeleton-shimmer mx-auto md:mx-0 shrink-0" />
          <div className="flex-1 flex flex-col gap-5">
            <div className="h-10 w-3/4 rounded-2xl skeleton-shimmer" />
            <div className="h-5 w-1/2 rounded-full skeleton-shimmer" />
            <div className="h-28 w-full rounded-2xl skeleton-shimmer" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 rounded-2xl skeleton-shimmer" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const runtimeHours = movie.runtime ? Math.floor(movie.runtime / 60) : 0;
  const runtimeMins = movie.runtime ? movie.runtime % 60 : 0;
  const formattedDuration =
    activeType === "tv"
      ? movie.number_of_seasons
        ? `${movie.number_of_seasons}S${
            movie.number_of_episodes ? ` · ${movie.number_of_episodes} Ep` : ""
          }`
        : "Series"
      : movie.runtime
      ? `${runtimeHours > 0 ? `${runtimeHours}h ` : ""}${runtimeMins}m`
      : "TBA";

  return (
    <div ref={pageRef} className="min-h-[100dvh] text-white">
      <SEO
        title={movie.title}
        description={
          movie.overview?.slice(0, 155) ||
          `Watch ${movie.title} details, trailer, cast and similar titles on onVYBE.`
        }
        image={
          movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : undefined
        }
      />

      {/* Backdrop Banner */}
      <div className="relative overflow-hidden pt-28 pb-14">
        {movie.backdrop_path && (
          <div
            className="absolute inset-0 bg-cover bg-center scale-105 opacity-35 blur-sm pointer-events-none"
            style={{
              backgroundImage: `url(https://image.tmdb.org/t/p/w1280${movie.backdrop_path})`,
            }}
            aria-hidden="true"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#05070b]/75 via-[#05070b]/85 to-[#05070b] pointer-events-none"
          aria-hidden="true"
        />

        {/* Main Hero Details Layout */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 flex flex-col lg:flex-row gap-8 items-center lg:items-stretch">
          {/* Poster Glass Card */}
          <Card className="detail-animate w-full max-w-[300px] glass-strong p-3 rounded-3xl shrink-0 flex flex-col justify-between">
            <CardContent className="p-0">
              <div className="relative rounded-2xl overflow-hidden aspect-[2/3] bg-slate-900">
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500">
                    <Film className="size-10" />
                  </div>
                )}
                <div className="absolute inset-0 rounded-2xl border border-white/10 pointer-events-none" />
              </div>
            </CardContent>
            <CardHeader className="text-center p-4 pb-2 gap-1.5">
              <CardTitle className="text-lg font-bold text-white">
                {movie.title}
              </CardTitle>
              <CardDescription className="text-secondary flex items-center justify-center gap-1.5 font-mono-num font-semibold text-sm">
                <Star className="size-4 text-amber-400 fill-amber-400" />
                {movie.vote_average ? movie.vote_average.toFixed(1) : "NR"} / 10
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Details Glass Panel */}
          <div className="detail-animate flex-1 w-full glass-strong glass-sheen rounded-3xl p-6 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                <span className="px-2.5 py-0.5 rounded-full glass-pill font-mono-num text-[11px] uppercase tracking-wider text-secondary">
                  {activeType === "tv" ? "TV Series" : "Movie"}
                </span>
                {movie.tagline && (
                  <p className="text-xs font-mono-num uppercase tracking-[0.2em] text-slate-300">
                    {movie.tagline}
                  </p>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white mb-4">
                {movie.title}
              </h1>

              {/* Genre Chips */}
              {movie.genres?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {movie.genres.map((genre) => (
                    <Link
                      key={genre.id}
                      to={`/category/${genre.id}/${encodeURIComponent(genre.name)}`}
                      className="pressable px-3.5 py-1.5 rounded-full glass-pill text-xs font-medium text-slate-200 hover:text-white hover:border-secondary/45 transition-colors"
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              )}

              <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl">
                {movie.overview || "No synopsis available for this title."}
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="glass-pill rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1 min-w-0">
                <span className="text-[11px] font-mono-num uppercase tracking-wider text-slate-400">
                  Release
                </span>
                <span className="text-xs xl:text-sm font-semibold text-white flex items-center gap-1.5 font-mono-num whitespace-nowrap">
                  <Calendar className="size-3.5 xl:size-4 text-secondary shrink-0" />
                  {movie.release_date
                    ? new Date(movie.release_date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "TBA"}
                </span>
              </div>

              <div className="glass-pill rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1 min-w-0">
                <span className="text-[11px] font-mono-num uppercase tracking-wider text-slate-400">
                  {activeType === "tv" ? "Seasons" : "Runtime"}
                </span>
                <span className="text-xs xl:text-sm font-semibold text-white flex items-center gap-1.5 font-mono-num whitespace-nowrap">
                  <Clock className="size-3.5 xl:size-4 text-secondary shrink-0" />
                  {formattedDuration}
                </span>
              </div>

              <div className="glass-pill rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1 min-w-0">
                <span className="text-[11px] font-mono-num uppercase tracking-wider text-slate-400">
                  Score
                </span>
                <span className="text-xs xl:text-sm font-semibold text-white flex items-center gap-1.5 font-mono-num whitespace-nowrap">
                  <Star className="size-3.5 xl:size-4 text-amber-400 fill-amber-400 shrink-0" />
                  {movie.vote_average ? movie.vote_average.toFixed(1) : "NR"}
                </span>
              </div>

              <div className="glass-pill rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1 min-w-0">
                <span className="text-[11px] font-mono-num uppercase tracking-wider text-slate-400">
                  Language
                </span>
                <span className="text-xs xl:text-sm font-semibold text-white flex items-center gap-1.5 uppercase font-mono-num whitespace-nowrap">
                  <Globe className="size-3.5 xl:size-4 text-secondary shrink-0" />
                  {movie.original_language || "EN"}
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  onClick={handleOpenPlaylistModal}
                  className={`pressable inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-full text-sm font-semibold cursor-pointer min-h-[44px] whitespace-nowrap ${
                    savedPlaylistCount > 0
                      ? "bg-secondary/20 border border-secondary/50 text-secondary"
                      : "glass-pill text-white hover:border-secondary/45"
                  }`}
                >
                  {savedPlaylistCount > 0 ? (
                    <>
                      <ListChecks className="size-4" />
                      <span>
                        In {savedPlaylistCount}{" "}
                        {savedPlaylistCount === 1 ? "Playlist" : "Playlists"}
                      </span>
                    </>
                  ) : (
                    <>
                      <ListPlus className="size-4 text-secondary" />
                      <span>Add to Playlist</span>
                    </>
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  disabled={isUpdatingTop}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  onClick={handleToggleTopMovie}
                  className={`pressable inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold cursor-pointer min-h-[44px] whitespace-nowrap disabled:opacity-60 ${
                    isInTop3
                      ? "bg-amber-400/18 border border-amber-300/50 text-amber-200"
                      : "glass-pill text-white hover:border-amber-300/45"
                  }`}
                >
                  <Award
                    className={`size-4 ${
                      isInTop3 ? "text-amber-300" : "text-secondary"
                    }`}
                  />
                  <span>
                    {isInTop3
                      ? `In Top 3 (${topMovies.length}/${maxTopMovies})`
                      : user
                      ? `Top 3 (${topMovies.length}/${maxTopMovies})`
                      : "Top 3"}
                  </span>
                </motion.button>
              </div>

              {trailer && (
                <button
                  type="button"
                  onClick={() => setShowTrailer(true)}
                  className="pressable glass-primary-btn inline-flex items-center justify-center gap-2.5 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 px-6 py-3 rounded-full font-semibold text-sm cursor-pointer min-h-[44px] shrink-0 whitespace-nowrap"
                >
                  <Play className="size-4 fill-slate-950" />
                  <span>Watch Trailer</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Background Blurred Playlist Picker Modal */}
      <PlaylistPickerModal
        isOpen={showPlaylistModal}
        onClose={() => setShowPlaylistModal(false)}
        mediaItem={movie}
        playlists={playlists}
        maxPlaylists={maxPlaylists}
        maxPlaylistItems={maxPlaylistItems}
        onToggleItem={handleTogglePlaylistItem}
        busyPlaylistId={busyPlaylistId}
      />

      {/* Shared Glass Trailer Modal */}
      <TrailerModal
        isOpen={showTrailer}
        onClose={() => setShowTrailer(false)}
        trailerKey={trailer?.key}
        title={`${movie.title} | Official Trailer`}
      />

      {/* Top Cast Section */}
      {cast.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="size-10 rounded-2xl glass-pill flex items-center justify-center text-secondary">
                <Users className="size-5" />
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Top Cast
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowCast((prev) => !prev)}
              className="pressable inline-flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-xs sm:text-sm font-semibold text-slate-200 hover:text-white cursor-pointer"
            >
              <span>{showCast ? "Hide Cast" : "Show Cast"}</span>
              <ChevronDown
                className={`size-4 transition-transform duration-200 ${
                  showCast ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showCast && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x"
              >
                {cast.map((actor) => (
                  <div
                    key={actor.id}
                    className="glass rounded-2xl p-2.5 min-w-[138px] max-w-[138px] shrink-0 snap-start flex flex-col gap-2"
                  >
                    <div className="rounded-xl overflow-hidden aspect-[2/3] bg-slate-900">
                      <img
                        src={`https://image.tmdb.org/t/p/w300${actor.profile_path}`}
                        alt={actor.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-0.5">
                      <h3 className="font-display font-semibold text-xs sm:text-sm text-white line-clamp-1">
                        {actor.name}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-1">
                        {actor.character}
                      </p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      )}

      {/* Similar Movies */}
      {similarMovies.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="size-10 rounded-2xl glass-pill flex items-center justify-center text-secondary">
              <Film className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {activeType === "tv" ? "Similar Series" : "Similar Movies"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                {activeType === "tv"
                  ? "Shows with matching tone and themes"
                  : "Films with matching tone and themes"}
              </p>
            </div>
          </div>

          <div className="flex gap-5 overflow-x-auto py-3 px-1 scrollbar-hide snap-x snap-mandatory">
            {similarMovies.map((item) => (
              <div key={item.uid || `${activeType}-${item.id}`} className="snap-start shrink-0">
                <MovieCard movie={item} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default MovieDetails;
