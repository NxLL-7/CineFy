import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Search, X, RotateCw, Film } from "lucide-react";
import { motion } from "framer-motion";
import SEO from "../components/SEO";
import { tmdb, endpoints } from "../services/tmdb";
import MovieCard from "../components/MovieCard";
import Loader from "../components/Loader";

const SUGGESTED_QUERIES = [
  "Interstellar",
  "Dune",
  "Oppenheimer",
  "Inception",
  "Blade Runner",
];

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") || "";

  const [draft, setDraft] = useState({ forQuery: query, value: query });
  const inputValue = draft.forQuery === query ? draft.value : query;
  const setInputValue = (val) => setDraft({ forQuery: query, value: val });

  const [result, setResult] = useState({
    loadedQuery: "",
    movies: [],
    hasError: false,
  });
  const [retryCount, setRetryCount] = useState(0);

  const trimmedQuery = query.trim();
  const loading = Boolean(trimmedQuery) && result.loadedQuery !== trimmedQuery;
  const movies = trimmedQuery ? result.movies : [];
  const hasError = trimmedQuery ? result.hasError : false;

  const handleRetry = () => {
    setResult((prev) => ({ ...prev, loadedQuery: "", hasError: false }));
    setRetryCount((c) => c + 1);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!trimmedQuery) return;
    let active = true;

    tmdb
      .get(endpoints.searchMovies(trimmedQuery))
      .then((res) => {
        if (!active) return;
        setResult({
          loadedQuery: trimmedQuery,
          movies: res.data?.results || [],
          hasError: false,
        });
      })
      .catch((error) => {
        console.error("Search failed:", error);
        if (!active) return;
        setResult({
          loadedQuery: trimmedQuery,
          movies: [],
          hasError: true,
        });
      });

    return () => {
      active = false;
    };
  }, [trimmedQuery, retryCount]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      navigate(`/search?q=${encodeURIComponent(inputValue.trim())}`);
    }
  };

  return (
    <div className="min-h-[100dvh] pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto text-white">
      <SEO
        title={query ? `Search: "${query}"` : "Search"}
        description={
          query
            ? `Found ${movies.length} results for "${query}" on CineFy.`
            : "Search for movies on CineFy."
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
              Search Cinema
            </h1>
            <p className="text-sm text-slate-400">
              {query ? (
                <>
                  Showing <span className="font-mono-num text-white">{movies.length}</span>{" "}
                  results for <span className="text-secondary font-medium">"{query}"</span>
                </>
              ) : (
                "Find films by title, franchise, or keyword"
              )}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center glass-input rounded-2xl px-4 py-3 flex-1">
            <Search className="size-4 text-slate-400 shrink-0" />
            <input
              type="text"
              aria-label="Search movies"
              placeholder="Search for a movie..."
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
              onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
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
            Enter a movie title above or pick one of the suggested films to explore details and trailers.
          </p>
        </div>
      ) : movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {movies.map((movie, index) => (
            <motion.div
              key={movie.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: Math.min(index * 0.03, 0.35),
                ease: [0.23, 1, 0.32, 1],
              }}
            >
              <MovieCard movie={movie} compact={true} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-3xl p-14 text-center flex flex-col items-center gap-3">
          <Film className="size-10 text-slate-500" />
          <h2 className="font-display text-xl font-semibold text-white">
            No matches for "{query}"
          </h2>
          <p className="text-sm text-slate-400">
            Check your spelling or try searching with a shorter keyword.
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
