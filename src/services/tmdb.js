import axios from "axios";

export const tmdb = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  params: {
    api_key: import.meta.env.VITE_TMDB_API_KEY || "119437ee5e6efb948a4571acb435b60f",
  },
});

export const endpoints = {
  trending: `/trending/movie/week`,
  popular: `/movie/popular`,
  topRated: `/movie/top_rated`,
  upcoming: `/movie/upcoming`,

  movieDetails: (id) => `/movie/${id}`,
  movieVideos: (id) => `/movie/${id}/videos`,
  movieCredits: (id) => `/movie/${id}/credits`,
  similarMovies: (id) => `/movie/${id}/similar`,

  searchMovies: (query) => `/search/movie?query=${encodeURIComponent(query)}`,

  genres: `/genre/movie/list`,

  discoverByGenre: (genreId, page = 1) =>
    `/discover/movie?with_genres=${genreId}&page=${page}`,
};