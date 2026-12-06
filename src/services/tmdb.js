import axios from "axios";

export const tmdb = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  params: {
    api_key: import.meta.env.VITE_TMDB_API_KEY || "119437ee5e6efb948a4571acb435b60f",
  },
});

// Maps TMDB Movie Genre IDs to matching TMDB TV Genre IDs where they differ
export const MOVIE_TO_TV_GENRE = {
  28: 10759, // Action -> Action & Adventure
  12: 10759, // Adventure -> Action & Adventure
  16: 16, // Animation
  35: 35, // Comedy
  80: 80, // Crime
  99: 99, // Documentary
  18: 18, // Drama
  10751: 10751, // Family
  14: 10765, // Fantasy -> Sci-Fi & Fantasy
  27: 9648, // Horror -> Mystery (closest TV equivalent)
  9648: 9648, // Mystery
  878: 10765, // Sci-Fi -> Sci-Fi & Fantasy
  53: 80, // Thriller -> Crime/Drama fallback
  10752: 10768, // War -> War & Politics
  37: 37, // Western
};

export function normalizeMediaItem(item, fallbackType = "movie") {
  if (!item) return null;
  const mediaType =
    item.media_type === "tv" ||
    (item.media_type !== "movie" && (fallbackType === "tv" || (!item.title && Boolean(item.name))))
      ? "tv"
      : "movie";

  return {
    ...item,
    media_type: mediaType,
    uid: `${mediaType}:${item.id}`,
    title: item.title || item.name || "Untitled",
    release_date: item.release_date || item.first_air_date || "",
  };
}

export const endpoints = {
  // Movies + Mixed Trending
  trendingAll: `/trending/all/week`,
  trending: `/trending/movie/week`,
  popular: `/movie/popular`,
  topRated: `/movie/top_rated`,
  upcoming: `/movie/upcoming`,

  // TV Series
  trendingSeries: `/trending/tv/week`,
  popularSeries: `/tv/popular`,
  topRatedSeries: `/tv/top_rated`,
  onTheAirSeries: `/tv/on_the_air`,

  // Unified Media Details (movie or tv)
  mediaDetails: (type, id) => `/${type === "tv" ? "tv" : "movie"}/${id}`,
  mediaVideos: (type, id) => `/${type === "tv" ? "tv" : "movie"}/${id}/videos`,
  mediaCredits: (type, id) => `/${type === "tv" ? "tv" : "movie"}/${id}/credits`,
  similarMedia: (type, id) => `/${type === "tv" ? "tv" : "movie"}/${id}/similar`,

  // Explicit Movie & TV helpers
  movieDetails: (id) => `/movie/${id}`,
  movieVideos: (id) => `/movie/${id}/videos`,
  movieCredits: (id) => `/movie/${id}/credits`,
  similarMovies: (id) => `/movie/${id}/similar`,

  tvDetails: (id) => `/tv/${id}`,
  tvVideos: (id) => `/tv/${id}/videos`,
  tvCredits: (id) => `/tv/${id}/credits`,
  similarTv: (id) => `/tv/${id}/similar`,

  // Search (both URLs)
  searchMovies: (query, page = 1) =>
    `/search/movie?query=${encodeURIComponent(query)}&page=${page}`,
  searchSeries: (query, page = 1) =>
    `/search/tv?query=${encodeURIComponent(query)}&page=${page}`,

  // Genres & Discovery
  genres: `/genre/movie/list`,
  tvGenres: `/genre/tv/list`,

  discoverByGenre: (genreId, page = 1) =>
    `/discover/movie?with_genres=${genreId}&page=${page}`,
  discoverSeriesByGenre: (genreId, page = 1) =>
    `/discover/tv?with_genres=${genreId}&page=${page}`,
};
