import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Compass, RotateCw, Loader2, Film } from "lucide-react";
import { tmdb, endpoints } from "../services/tmdb";
import MovieCard from "../components/MovieCard";
import Loader from "../components/Loader";
import SEO from "../components/SEO";

const GENRE_LINKS = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 18, name: "Drama" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 9648, name: "Mystery" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
];

const CategoryPage = () => {
  const { id, name } = useParams();
  const decodedName = name ? decodeURIComponent(name) : "Category";

  const [state, setState] = useState({
    loadedId: null,
    movies: [],
    page: 1,
    hasMore: true,
    hasError: false,
  });
  const [loadingMore, setLoadingMore] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const loading = state.loadedId !== id;
  const { movies, page, hasMore, hasError } = state;

  const handleRetry = useCallback(() => {
    setState((prev) => ({ ...prev, loadedId: null, hasError: false }));
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    if (!id) return;
    window.scrollTo(0, 0);
    let active = true;

    tmdb
      .get(endpoints.discoverByGenre(id, 1))
      .then((res) => {
        if (!active) return;
        setState({
          loadedId: id,
          movies: res.data?.results || [],
          page: 1,
          hasMore: res.data.page < res.data.total_pages,
          hasError: false,
        });
      })
      .catch((error) => {
        console.error("Failed to fetch category movies", error);
        if (!active) return;
        setState({
          loadedId: id,
          movies: [],
          page: 1,
          hasMore: false,
          hasError: true,
        });
      });

    return () => {
      active = false;
    };
  }, [id, retryCount]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await tmdb.get(endpoints.discoverByGenre(id, nextPage));
      setState((prev) => ({
        ...prev,
        movies: [...prev.movies, ...(res.data?.results || [])],
        page: nextPage,
        hasMore: res.data.page < res.data.total_pages,
      }));
    } catch (error) {
      console.error("Failed to load more movies", error);
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-[100dvh] pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto text-white">
      <SEO
        title={`${decodedName} Movies`}
        description={`Explore the best ${decodedName.toLowerCase()} movies. Browse curated films and add favourites to your watchlist.`}
      />

      {/* Category Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="glass glass-sheen rounded-3xl p-6 sm:p-8 mb-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3.5">
            <div className="size-11 rounded-2xl glass-pill flex items-center justify-center text-secondary shrink-0">
              <Compass className="size-5" />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight capitalize">
                {decodedName} Movies
              </h1>
              <p className="text-sm text-slate-400">
                Curated {decodedName.toLowerCase()} titles sorted by popularity
              </p>
            </div>
          </div>

          <span className="font-mono-num text-xs px-3.5 py-1.5 rounded-full glass-pill text-slate-200 w-fit">
            {movies.length} titles loaded
          </span>
        </div>

        {/* Genre Switcher Strip */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
          {GENRE_LINKS.map((genre) => {
            const isCurrent = String(genre.id) === String(id);
            return (
              <Link
                key={genre.id}
                to={`/category/${genre.id}/${encodeURIComponent(genre.name)}`}
                className={`pressable px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  isCurrent
                    ? "bg-secondary text-slate-950 font-semibold shadow-[0_0_18px_rgba(var(--color-accent-rgb),0.4)]"
                    : "glass-pill text-slate-300 hover:text-white"
                }`}
              >
                {genre.name}
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* Error State */}
      {hasError && movies.length === 0 ? (
        <div className="glass rounded-3xl p-12 flex flex-col items-center justify-center text-center gap-4">
          <p className="text-slate-300 text-lg">Failed to load movies for this genre.</p>
          <button
            type="button"
            onClick={handleRetry}
            className="pressable inline-flex items-center gap-2 glass-pill px-6 py-3 rounded-full text-sm font-semibold text-white cursor-pointer"
          >
            <RotateCw className="size-4" />
            <span>Try Again</span>
          </button>
        </div>
      ) : movies.length === 0 ? (
        <div className="glass rounded-3xl p-12 flex flex-col items-center justify-center text-center gap-3">
          <Film className="size-10 text-slate-500" />
          <p className="text-slate-300 font-medium">No titles found in this category.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {movies.map((movie, index) => (
              <motion.div
                key={`${movie.id}-${index}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min((index % 20) * 0.03, 0.35),
                  ease: [0.23, 1, 0.32, 1],
                }}
              >
                <MovieCard movie={movie} compact={true} />
              </motion.div>
            ))}
          </div>

          {hasMore && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="pressable inline-flex items-center gap-2.5 glass-pill hover:bg-white/15 text-white px-8 py-3.5 rounded-full font-semibold text-sm disabled:opacity-50 cursor-pointer min-h-[48px]"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="size-4 animate-spin text-secondary" />
                    <span>Loading more...</span>
                  </>
                ) : (
                  <span>Load More Titles</span>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CategoryPage;
