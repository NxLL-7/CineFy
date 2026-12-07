import { useEffect, useState, useMemo } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import {
  Search,
  X,
  RotateCw,
  Film,
  Loader2,
  Users,
  User as UserIcon,
  Award,
  ListMusic,
} from "lucide-react";
import { motion } from "framer-motion";
import SEO from "../components/SEO";
import { tmdb, endpoints, normalizeMediaItem } from "../services/tmdb";
import { API_URL } from "../config";
import MovieCard from "../components/MovieCard";
import Loader from "../components/Loader";

const SUGGESTED_QUERIES = [
  "Breaking Bad",
  "Interstellar",
  "Stranger Things",
  "Dune",
  "The Last of Us",
];

function mergeUniqueByUid(existing, incoming) {
  const seen = new Set(existing.map((item) => item.uid));
  const combined = [...existing];
  for (const item of incoming) {
    if (item && !seen.has(item.uid)) {
      seen.add(item.uid);
      combined.push(item);
    }
  }
  return combined;
}

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") || "";

  const [draft, setDraft] = useState({ forQuery: query, value: query });
  const inputValue = draft.forQuery === query ? draft.value : query;
  const setInputValue = (val) => setDraft({ forQuery: query, value: val });

  const [mediaFilter, setMediaFilter] = useState("all");
  const [loadingMore, setLoadingMore] = useState(false);

  const [result, setResult] = useState({
    loadedQuery: "",
    items: [],
    users: [],
    moviePage: 1,
    movieTotalPages: 1,
    tvPage: 1,
    tvTotalPages: 1,
    hasError: false,
  });
  const [retryCount, setRetryCount] = useState(0);

  const trimmedQuery = query.trim();
  const loading = Boolean(trimmedQuery) && result.loadedQuery !== trimmedQuery;
  const items = useMemo(
    () => (trimmedQuery ? result.items : []),
    [trimmedQuery, result.items]
  );
  const users = useMemo(
    () => (trimmedQuery ? result.users : []),
    [trimmedQuery, result.users]
  );
  const hasError = trimmedQuery ? result.hasError : false;

  const hasMore =
    Boolean(trimmedQuery) &&
    (result.moviePage < result.movieTotalPages ||
      result.tvPage < result.tvTotalPages);

  const handleRetry = () => {
    setResult((prev) => ({ ...prev, loadedQuery: "", hasError: false }));
    setRetryCount((c) => c + 1);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!trimmedQuery) return;
    let active = true;

    const cleanTitleQuery = trimmedQuery.replace(/^@+/, "");

    const fetchUsers = async () => {
      const response = await fetch(
        `${API_URL}/api/users/search?q=${encodeURIComponent(trimmedQuery)}`
      );
      if (!response.ok) {
        throw new Error(`User search failed (${response.status})`);
      }
      return response.json();
    };

    Promise.allSettled([
      cleanTitleQuery
        ? tmdb.get(endpoints.searchMovies(cleanTitleQuery, 1))
        : Promise.resolve({ data: { results: [], page: 1, total_pages: 1 } }),
      cleanTitleQuery
        ? tmdb.get(endpoints.searchSeries(cleanTitleQuery, 1))
        : Promise.resolve({ data: { results: [], page: 1, total_pages: 1 } }),
      fetchUsers(),
    ]).then(([movieRes, tvRes, userRes]) => {
      if (!active) return;

      const movieOk = movieRes.status === "fulfilled";
      const tvOk = tvRes.status === "fulfilled";
      const usersOk = userRes.status === "fulfilled";

      if (!movieOk && !tvOk && !usersOk) {
        setResult({
          loadedQuery: trimmedQuery,
          items: [],
          users: [],
          moviePage: 1,
          movieTotalPages: 1,
          tvPage: 1,
          tvTotalPages: 1,
          hasError: true,
        });
        return;
      }

      const movieItems = movieOk
        ? (movieRes.value.data?.results || []).map((m) =>
            normalizeMediaItem(m, "movie")
          )
        : [];
      const tvItems = tvOk
        ? (tvRes.value.data?.results || []).map((s) =>
            normalizeMediaItem(s, "tv")
          )
        : [];
      const matchedUsers =
        usersOk && Array.isArray(userRes.value?.users)
          ? userRes.value.users
          : [];

      const combined = [...movieItems, ...tvItems].sort(
        (a, b) => (b.popularity || 0) - (a.popularity || 0)
      );

      setResult({
        loadedQuery: trimmedQuery,
        items: mergeUniqueByUid([], combined),
        users: matchedUsers,
        moviePage: movieOk ? movieRes.value.data?.page || 1 : 1,
        movieTotalPages: movieOk ? movieRes.value.data?.total_pages || 1 : 1,
        tvPage: tvOk ? tvRes.value.data?.page || 1 : 1,
        tvTotalPages: tvOk ? tvRes.value.data?.total_pages || 1 : 1,
        hasError: false,
      });
    });

    return () => {
      active = false;
    };
  }, [trimmedQuery, retryCount]);

  const loadMore = async () => {
    if (loadingMore || !hasMore || !trimmedQuery) return;
    setLoadingMore(true);

    try {
      const nextMoviePage =
        result.moviePage < result.movieTotalPages ? result.moviePage + 1 : null;
      const nextTvPage =
        result.tvPage < result.tvTotalPages ? result.tvPage + 1 : null;

      const [movieRes, tvRes] = await Promise.all([
        nextMoviePage
          ? tmdb.get(endpoints.searchMovies(trimmedQuery, nextMoviePage))
          : Promise.resolve(null),
        nextTvPage
          ? tmdb.get(endpoints.searchSeries(trimmedQuery, nextTvPage))
          : Promise.resolve(null),
      ]);

      const nextMovieItems = movieRes
        ? (movieRes.data?.results || []).map((m) => normalizeMediaItem(m, "movie"))
        : [];
      const nextTvItems = tvRes
        ? (tvRes.data?.results || []).map((s) => normalizeMediaItem(s, "tv"))
        : [];

      const nextCombined = [...nextMovieItems, ...nextTvItems].sort(
        (a, b) => (b.popularity || 0) - (a.popularity || 0)
      );

      setResult((prev) => ({
        ...prev,
        items: mergeUniqueByUid(prev.items, nextCombined),
        moviePage: movieRes ? movieRes.data?.page || nextMoviePage : prev.moviePage,
        movieTotalPages: movieRes
          ? movieRes.data?.total_pages || prev.movieTotalPages
          : prev.movieTotalPages,
        tvPage: tvRes ? tvRes.data?.page || nextTvPage : prev.tvPage,
        tvTotalPages: tvRes
          ? tvRes.data?.total_pages || prev.tvTotalPages
          : prev.tvTotalPages,
      }));
    } catch (error) {
      console.error("Failed to load more search results:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const movieCount = useMemo(
    () => items.filter((i) => i.media_type === "movie").length,
    [items]
  );
  const tvCount = useMemo(
    () => items.filter((i) => i.media_type === "tv").length,
    [items]
  );

  const filteredItems = useMemo(() => {
    if (mediaFilter === "users") return [];
    if (mediaFilter === "all") return items;
    return items.filter((i) => i.media_type === mediaFilter);
  }, [items, mediaFilter]);

  const showUsersSection =
    users.length > 0 && (mediaFilter === "all" || mediaFilter === "users");
  const totalMatches = filteredItems.length + (showUsersSection ? users.length : 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setMediaFilter(inputValue.trim().startsWith("@") ? "users" : "all");
      navigate(`/search?q=${encodeURIComponent(inputValue.trim())}`);
    }
  };

  return (
    <div className="min-h-[100dvh] pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto text-white">
      <SEO
        title={query ? `Search: "${query}"` : "Search"}
        description={
          query
            ? `Found ${items.length} movie and TV series results for "${query}" on onVYBE.`
            : "Search for movies and TV series on onVYBE."
        }
      />

      {/* Search Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="glass glass-sheen rounded-3xl p-6 sm:p-8 mb-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-1.5">
              Search Titles &amp; People
            </h1>
            <p className="text-sm text-slate-400">
              {query ? (
                <>
                  Showing <span className="font-mono-num text-white">{totalMatches}</span>{" "}
                  matches for{" "}
                  <span className="text-secondary font-medium">"{query}"</span>
                </>
              ) : (
                "Find movies, TV series, or members by @username"
              )}
            </p>
          </div>

          {(items.length > 0 || users.length > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: `All (${items.length + users.length})` },
                { id: "users", label: `Users (${users.length})` },
                { id: "movie", label: `Movies (${movieCount})` },
                { id: "tv", label: `TV Series (${tvCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaFilter(tab.id)}
                  aria-pressed={mediaFilter === tab.id}
                  className={`pressable px-3.5 py-1.5 rounded-full text-xs font-mono-num font-semibold cursor-pointer ${
                    mediaFilter === tab.id
                      ? "bg-secondary text-slate-950"
                      : "glass-pill text-slate-300 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center glass-input rounded-2xl px-4 py-3 flex-1">
            <Search className="size-4 text-slate-400 shrink-0" />
            <input
              type="text"
              aria-label="Search movies, TV series, or @username"
              placeholder="Search titles or @username..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="bg-transparent outline-none flex-1 text-base text-white placeholder:text-slate-400 px-3"
            />
            {inputValue && (
              <button
                type="button"
                aria-label="Clear search input"
                onClick={() => setInputValue("")}
                className="text-slate-400 hover:text-white p-1 rounded-full cursor-pointer"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="pressable glass-primary-btn px-7 py-3.5 rounded-full bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold text-sm cursor-pointer min-h-[48px]"
          >
            Search
          </button>
        </form>

        {/* Quick Suggestions */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-white/10">
          <span className="text-xs text-slate-400 mr-1">Try:</span>
          {SUGGESTED_QUERIES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setMediaFilter("all");
                navigate(`/search?q=${encodeURIComponent(term)}`);
              }}
              className="pressable px-3 py-1 rounded-full glass-pill text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Results Area */}
      {loading ? (
        <Loader />
      ) : hasError ? (
        <div className="glass rounded-3xl p-12 text-center flex flex-col items-center gap-4">
          <p className="text-slate-300">Search failed. Please try again.</p>
          <button
            type="button"
            onClick={handleRetry}
            className="pressable inline-flex items-center gap-2 glass-pill px-6 py-3 rounded-full text-sm font-semibold text-white cursor-pointer"
          >
            <RotateCw className="size-4" />
            <span>Retry</span>
          </button>
        </div>
      ) : !query.trim() ? (
        <div className="glass rounded-3xl p-14 text-center flex flex-col items-center gap-3">
          <Search className="size-10 text-secondary/70" />
          <h2 className="font-display text-xl font-semibold text-white">
            Start typing to search
          </h2>
          <p className="text-sm text-slate-400 max-w-md">
            Enter a movie, TV series title, or member @username above to explore titles and public profiles.
          </p>
        </div>
      ) : filteredItems.length > 0 || showUsersSection ? (
        <div className="flex flex-col gap-8">
          {showUsersSection && (
            <section className="glass glass-sheen rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="size-8 rounded-xl glass-pill flex items-center justify-center text-secondary">
                    <Users className="size-4" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-white">
                    Matching Profiles
                  </h2>
                  <span className="font-mono-num text-xs px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300">
                    {users.length}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {users.map((u) => (
                  <Link
                    key={u.username}
                    to={`/u/${encodeURIComponent(u.username)}`}
                    className="group glass-pill rounded-2xl p-4 flex items-center gap-3.5 hover:border-secondary/45 transition-colors"
                  >
                    <div className="size-11 rounded-2xl bg-secondary/12 border border-secondary/30 flex items-center justify-center text-secondary shrink-0">
                      <UserIcon className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm sm:text-base font-bold text-white group-hover:text-secondary truncate transition-colors">
                        {u.fullName || u.username}
                      </p>
                      <p className="font-mono-num text-xs text-slate-400 truncate">
                        @{u.username}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-[11px] font-mono-num text-slate-300">
                        <span className="inline-flex items-center gap-1 text-amber-200/90">
                          <Award className="size-3" />
                          {u.topCount ?? 0}/3 Top Picks
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-300">
                          <ListMusic className="size-3 text-secondary" />
                          {u.publicPlaylistCount ?? 0} Public{" "}
                          {u.publicPlaylistCount === 1 ? "Playlist" : "Playlists"}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {filteredItems.length > 0 && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                {filteredItems.map((item, index) => (
                  <motion.div
                    key={item.uid}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min((index % 20) * 0.03, 0.35),
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  >
                    <MovieCard movie={item} compact={true} />
                  </motion.div>
                ))}
              </div>

              {hasMore && mediaFilter !== "users" && (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="pressable inline-flex items-center gap-2.5 glass-pill hover:bg-black/60 text-white px-8 py-3.5 rounded-full font-semibold text-sm disabled:opacity-50 cursor-pointer min-h-[48px]"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="size-4 animate-spin text-secondary" />
                        <span>Loading more matches...</span>
                      </>
                    ) : (
                      <span>Load More Matches</span>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="glass rounded-3xl p-14 text-center flex flex-col items-center gap-3">
          <Film className="size-10 text-slate-500" />
          <h2 className="font-display text-xl font-semibold text-white">
            No matches for "{query}"
          </h2>
          <p className="text-sm text-slate-400">
            Check your spelling or try switching filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
