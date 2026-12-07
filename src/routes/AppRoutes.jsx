import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Loader from "../components/Loader";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";

// Route-level code splitting: each page is a separate JS chunk loaded on demand.
// This dramatically reduces the initial bundle size, improving FCP and TTI scores.
const Landing = lazy(() => import("../pages/Landing"));
const Home = lazy(() => import("../pages/Home"));
const MovieDetails = lazy(() => import("../pages/MovieDetails"));
const SearchPage = lazy(() => import("../pages/SearchPage"));
const CategoryPage = lazy(() => import("../pages/CategoryPage"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const Profile = lazy(() => import("../pages/Profile"));
const PublicProfile = lazy(() => import("../pages/PublicProfile"));
const SharedPlaylist = lazy(() => import("../pages/SharedPlaylist"));

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/" element={user ? <Home /> : <Landing />} />
        <Route path="/movie/:id" element={<MovieDetails mediaType="movie" />} />
        <Route path="/tv/:id" element={<MovieDetails mediaType="tv" />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/category/:id/:name" element={<CategoryPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/playlist/:playlistId" element={<SharedPlaylist />} />
        <Route path="/u/:username" element={<PublicProfile />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;