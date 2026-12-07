import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ListMusic,
  FolderPlus,
  Plus,
  Pencil,
  Check,
  Palette,
  Loader2,
  Compass,
  LogOut,
  Search,
  X,
  ArrowUpDown,
  Trash2,
  Share2,
  Film,
  Sparkles,
  Award,
  Globe,
  Lock,
  ExternalLink,
  User as UserIcon,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { API_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import { useThemeStore } from "../store/themeStore";
import MovieCard from "../components/MovieCard";
import SEO from "../components/SEO";

gsap.registerPlugin(useGSAP);

const getMediaUid = (item) => {
  const type = item?.media_type === "tv" ? "tv" : "movie";
  return `${type}:${item?.id}`;
};

const SORT_OPTIONS = [
  { id: "recent", label: "Added Order" },
  { id: "rating", label: "Top Rated" },
  { id: "title", label: "Title A-Z" },
];

const filterAndSortItems = (items, query, sortBy) => {
  const list = Array.isArray(items) ? items : [];
  const q = query.trim().toLowerCase();
  const filtered = q
    ? list.filter((m) => (m.title || m.name || "").toLowerCase().includes(q))
    : [...list];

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
};

const Profile = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useThemeStore();
  const reduceMotion = useReducedMotion();
  const pageRef = useRef(null);

  const [playlists, setPlaylists] = useState([]);
  const [topMovies, setTopMovies] = useState([]);
  const [maxPlaylists, setMaxPlaylists] = useState(6);
  const [maxPlaylistItems, setMaxPlaylistItems] = useState(10);
  const [maxTopMovies, setMaxTopMovies] = useState(3);
  const [selectedView, setSelectedView] = useState(
    () => localStorage.getItem("profileSelectedView") || "all"
  );
  const [filterQuery, setFilterQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [isLoading, setIsLoading] = useState(true);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistPublic, setNewPlaylistPublic] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const [editingPlaylistId, setEditingPlaylistId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [updatingVisibilityId, setUpdatingVisibilityId] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingPlaylistId, setDeletingPlaylistId] = useState(null);
  const [removingKey, setRemovingKey] = useState(null);
  const [removingTopKey, setRemovingTopKey] = useState(null);
  const [copiedPlaylistId, setCopiedPlaylistId] = useState(null);

  useEffect(() => {
    localStorage.setItem("profileSelectedView", selectedView);
  }, [selectedView]);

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
          setPlaylists(Array.isArray(result.playlists) ? result.playlists : []);
          setTopMovies(Array.isArray(result.topMovies) ? result.topMovies : []);
          if (typeof result.maxPlaylists === "number") {
            setMaxPlaylists(result.maxPlaylists);
          }
          if (typeof result.maxPlaylistItems === "number") {
            setMaxPlaylistItems(result.maxPlaylistItems);
          }
          if (typeof result.maxTopMovies === "number") {
            setMaxTopMovies(result.maxTopMovies);
          }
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
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: pageRef, dependencies: [reduceMotion] }
  );

  const resolvedView = useMemo(() => {
    if (selectedView === "all") return "all";
    return playlists.some((p) => p._id === selectedView) ? selectedView : "all";
  }, [playlists, selectedView]);

  const visiblePlaylists = useMemo(() => {
    const scopeList =
      resolvedView === "all"
        ? playlists
        : playlists.filter((p) => p._id === resolvedView);

    return scopeList.map((pl) => ({
      ...pl,
      totalItems: pl.items?.length || 0,
      visibleItems: filterAndSortItems(pl.items, filterQuery, sortBy),
    }));
  }, [playlists, resolvedView, filterQuery, sortBy]);

  const totalSaved = useMemo(() => {
    const ids = new Set();
    playlists.forEach((pl) => {
      (pl.items || []).forEach((item) => {
        ids.add(getMediaUid(item));
      });
    });
    return ids.size;
  }, [playlists]);

  const featuredBackdropMovie = useMemo(() => {
    for (const pl of playlists) {
      const match = (pl.items || []).find((m) => m?.poster_path);
      if (match) return match;
    }
    return null;
  }, [playlists]);

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    const trimmed = newPlaylistName.trim();
    if (!trimmed || isCreating) return;
    if (playlists.length >= maxPlaylists) {
      toast.error(`You can create at most ${maxPlaylists} playlists.`);
      return;
    }

    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch(`${API_URL}/api/playlists`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: trimmed, isPublic: newPlaylistPublic }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) logout();
        else toast.error(data?.error || "Could not create playlist.");
        return;
      }

      if (Array.isArray(data?.playlists)) {
        setPlaylists(data.playlists);
      }
      setNewPlaylistName("");
      setNewPlaylistPublic(true);
      setShowCreateForm(false);
      toast.success(
        `Created ${newPlaylistPublic ? "public" : "private"} playlist "${trimmed}"`
      );
    } catch (error) {
      console.error(error);
      toast.error("Network error while creating playlist.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleRenameSubmit = async (e, playlistId) => {
    e.preventDefault();
    const trimmed = editingName.trim();
    if (!trimmed || isRenaming) return;

    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      return;
    }

    setIsRenaming(true);
    try {
      const response = await fetch(`${API_URL}/api/playlists/${playlistId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: trimmed }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) logout();
        else toast.error(data?.error || "Could not rename playlist.");
        return;
      }

      if (Array.isArray(data?.playlists)) {
        setPlaylists(data.playlists);
      }
      setEditingPlaylistId(null);
      setEditingName("");
      toast.success(`Renamed to "${trimmed}"`);
    } catch (error) {
      console.error(error);
      toast.error("Network error while renaming playlist.");
    } finally {
      setIsRenaming(false);
    }
  };

  const handleToggleVisibility = async (playlist) => {
    if (updatingVisibilityId) return;

    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      return;
    }

    const nextPublic = playlist.isPublic === false;
    setUpdatingVisibilityId(playlist._id);
    try {
      const response = await fetch(`${API_URL}/api/playlists/${playlist._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isPublic: nextPublic }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) logout();
        else toast.error(data?.error || "Could not update playlist visibility.");
        return;
      }

      if (Array.isArray(data?.playlists)) {
        setPlaylists(data.playlists);
      }
      toast.success(
        `"${playlist.name}" is now ${nextPublic ? "Public" : "Private"}`
      );
    } catch (error) {
      console.error(error);
      toast.error("Network error while updating visibility.");
    } finally {
      setUpdatingVisibilityId(null);
    }
  };

  const handleRemoveFromTop3 = async (e, movie) => {
    e.preventDefault();
    e.stopPropagation();

    const itemUid = getMediaUid(movie);
    if (removingTopKey === itemUid) return;

    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      return;
    }

    const previousTop = topMovies;
    const mediaType = movie.media_type === "tv" ? "tv" : "movie";
    const displayTitle = movie.title || movie.name || "Untitled";

    setRemovingTopKey(itemUid);
    setTopMovies((prev) => prev.filter((item) => getMediaUid(item) !== itemUid));

    try {
      const response = await fetch(`${API_URL}/api/top-movies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: movie.id, media_type: mediaType }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setTopMovies(previousTop);
        if (response.status === 401) logout();
        else toast.error(data?.error || "Could not update Top 3.");
        return;
      }

      if (Array.isArray(data?.topMovies)) {
        setTopMovies(data.topMovies);
      }
      toast.success(`Removed "${displayTitle}" from Top 3`);
    } catch (error) {
      console.error(error);
      setTopMovies(previousTop);
      toast.error("Network error while updating Top 3.");
    } finally {
      setRemovingTopKey(null);
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    if (deletingPlaylistId) return;

    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      return;
    }

    setDeletingPlaylistId(playlistId);
    try {
      const response = await fetch(`${API_URL}/api/playlists/${playlistId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) logout();
        else toast.error(data?.error || "Could not delete playlist.");
        return;
      }

      if (Array.isArray(data?.playlists)) {
        setPlaylists(data.playlists);
      }
      setConfirmDeleteId(null);
      if (selectedView === playlistId) {
        setSelectedView("all");
      }
      toast.success(data?.message || "Playlist deleted.");
    } catch (error) {
      console.error(error);
      toast.error("Network error while deleting playlist.");
    } finally {
      setDeletingPlaylistId(null);
    }
  };

  const handleRemoveFromPlaylist = async (e, playlistId, playlistName, movie) => {
    e.preventDefault();
    e.stopPropagation();

    const itemUid = getMediaUid(movie);
    const key = `${playlistId}:${itemUid}`;
    if (removingKey === key) return;

    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      logout();
      return;
    }

    setRemovingKey(key);
    const previousPlaylists = playlists;
    const mediaType = movie.media_type === "tv" ? "tv" : "movie";
    const displayTitle = movie.title || movie.name || "Untitled";

    setPlaylists((prev) =>
      prev.map((pl) =>
        pl._id === playlistId
          ? {
              ...pl,
              items: (pl.items || []).filter((m) => getMediaUid(m) !== itemUid),
            }
          : pl
      )
    );

    try {
      const response = await fetch(`${API_URL}/api/playlists/${playlistId}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: movie.id, media_type: mediaType }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setPlaylists(previousPlaylists);
        if (response.status === 401) logout();
        else toast.error(data?.error || "Could not update playlist.");
        return;
      }

      if (Array.isArray(data?.playlists)) {
        setPlaylists(data.playlists);
      }
      toast.success(`Removed "${displayTitle}" from ${playlistName}`);
    } catch (error) {
      console.error(error);
      setPlaylists(previousPlaylists);
      toast.error("Network error while removing title.");
    } finally {
      setRemovingKey(null);
    }
  };

  const cycleSort = () => {
    const idx = SORT_OPTIONS.findIndex((s) => s.id === sortBy);
    const next = SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length];
    setSortBy(next.id);
  };

  const handleSharePlaylist = async (playlist) => {
    if (playlist.isPublic === false) {
      toast.error("Private playlists cannot be shared by link. Switch it to Public first.");
      return;
    }
    const shareUrl = `${window.location.origin}/playlist/${playlist._id}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedPlaylistId(playlist._id);
        toast.success(`Share link copied for "${playlist.name}"`);
        setTimeout(() => {
          setCopiedPlaylistId((prev) => (prev === playlist._id ? null : prev));
        }, 2000);
        return;
      }
    } catch {
      // Fallback below
    }
    toast.info(`Share link: ${shareUrl}`);
  };

  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.id === sortBy)?.label || "Added Order";
  const limitReached = playlists.length >= maxPlaylists;

  return (
    <div
      ref={pageRef}
      className="min-h-[100dvh] max-w-7xl mx-auto px-4 md:px-8 pt-24 pb-20 text-white"
    >
      <SEO
        title={user?.username ? `${user.username}'s Library` : "My Library"}
        description="View your custom playlists, saved movies, and TV series on onVYBE."
      />

      {/* Sleek Compact Profile Header */}
      <section className="profile-entrance relative overflow-hidden glass-strong glass-sheen rounded-3xl p-5 sm:p-7 mb-6">
        {featuredBackdropMovie && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center opacity-20 blur-xl scale-110 pointer-events-none"
            style={{
              backgroundImage: `url(https://image.tmdb.org/t/p/w500${featuredBackdropMovie.poster_path})`,
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#05070b]/94 via-[#05070b]/82 to-[#05070b]/65 pointer-events-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="size-14 sm:size-16 rounded-2xl glass-pill flex items-center justify-center text-secondary shrink-0 border border-secondary/30">
              <UserIcon className="size-6 sm:size-7" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full glass-pill text-[11px] font-mono-num uppercase tracking-wider text-tertiary">
                  <Sparkles className="size-3 text-secondary" />
                  Library
                </span>
                <span className="font-mono-num text-[11px] text-amber-200 px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-300/25">
                  {topMovies.length} / {maxTopMovies} Top 3
                </span>
                <span className="font-mono-num text-[11px] text-slate-300 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10">
                  {playlists.length} / {maxPlaylists} Playlists
                </span>
                <span className="font-mono-num text-[11px] text-slate-300 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10">
                  {totalSaved} {totalSaved === 1 ? "Title" : "Titles"}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white truncate">
                {user?.name || user?.username || "onVYBE Member"}
              </h1>
              <p className="font-mono-num text-xs text-slate-400">
                @{user?.username || "member"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {user?.username && (
              <Link
                to={`/u/${encodeURIComponent(user.username)}`}
                className="pressable glass-pill inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium text-slate-100 hover:border-secondary/45 min-h-[42px]"
              >
                <ExternalLink className="size-4 text-secondary" />
                <span>Public Profile</span>
              </Link>
            )}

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
              <span>Browse</span>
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

      {/* My Top 3 Showcase */}
      <section className="profile-entrance glass glass-sheen rounded-3xl p-5 sm:p-7 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="size-10 rounded-2xl glass-pill flex items-center justify-center text-amber-300 shrink-0 border border-amber-300/25">
              <Award className="size-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  My Top 3
                </h2>
                <span className="font-mono-num text-[11px] px-2.5 py-0.5 rounded-full bg-amber-400/12 border border-amber-300/25 text-amber-200">
                  {topMovies.length} / {maxTopMovies} Slots
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Your signature picks, displayed on your public profile.
              </p>
            </div>
          </div>

          {topMovies.length < maxTopMovies && (
            <Link
              to="/search"
              className="pressable glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-secondary hover:border-secondary/45 min-h-[36px]"
            >
              <Plus className="size-3.5" />
              <span>Pick Titles</span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: maxTopMovies }, (_, idx) => {
            const item = topMovies[idx];
            if (!item) {
              return (
                <Link
                  key={`empty-top-${idx + 1}`}
                  to="/search"
                  className="group rounded-2xl border border-dashed border-white/15 hover:border-secondary/45 bg-white/[0.02] p-4 flex items-center gap-4 min-h-[116px] transition-colors"
                >
                  <div className="w-16 aspect-[2/3] rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 font-mono-num text-sm font-bold text-slate-500 group-hover:text-secondary">
                    #{idx + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-slate-300 group-hover:text-white">
                      Empty Top {idx + 1} Slot
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Open any movie or show and click Top 3 to pin it here.
                    </p>
                  </div>
                </Link>
              );
            }

            const itemType = item.media_type === "tv" ? "tv" : "movie";
            const itemTitle = item.title || item.name || "Untitled";
            const itemYear = item.release_date
              ? String(item.release_date).slice(0, 4)
              : "";
            const itemKey = getMediaUid(item);
            const isRemoving = removingTopKey === itemKey;

            return (
              <div
                key={itemKey}
                className="group relative rounded-2xl glass-pill p-3.5 flex items-center gap-3.5 hover:border-secondary/45 transition-colors"
              >
                <Link
                  to={`/${itemType}/${item.id}`}
                  className="relative w-16 sm:w-20 aspect-[2/3] rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-white/10"
                >
                  {item.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w200${item.poster_path}`}
                      alt={itemTitle}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500">
                      <Film className="size-5" />
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1 pr-6">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200">
                      #{idx + 1}
                    </span>
                    <span className="font-mono-num text-[10px] uppercase tracking-wider text-slate-400">
                      {itemType === "tv" ? "Series" : "Movie"}
                    </span>
                  </div>

                  <Link
                    to={`/${itemType}/${item.id}`}
                    className="block font-display text-sm sm:text-base font-bold text-white hover:text-secondary truncate transition-colors"
                  >
                    {itemTitle}
                  </Link>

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

                <button
                  type="button"
                  disabled={isRemoving}
                  aria-label={`Remove ${itemTitle} from Top 3`}
                  title="Remove from Top 3"
                  onClick={(e) => handleRemoveFromTop3(e, item)}
                  className="absolute top-2.5 right-2.5 size-7 rounded-full bg-black/75 border border-white/15 text-slate-300 hover:bg-rose-500 hover:border-rose-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Unified Playlist Filter, Search & New Playlist Bar */}
      <section className="profile-entrance glass rounded-3xl p-4 sm:p-5 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          {/* Playlist Tabs + New Button */}
          <div className="flex flex-wrap items-center gap-2">
            {playlists.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedView("all")}
                aria-pressed={resolvedView === "all"}
                className={`pressable px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium cursor-pointer transition-colors min-h-[38px] ${
                  resolvedView === "all"
                    ? "bg-secondary text-slate-950 font-semibold"
                    : "glass-pill text-slate-200 hover:text-white"
                }`}
              >
                All Playlists
              </button>
            )}

            {playlists.map((pl) => {
              const active = resolvedView === pl._id;
              return (
                <button
                  key={pl._id}
                  type="button"
                  onClick={() => setSelectedView(pl._id)}
                  aria-pressed={active}
                  className={`pressable inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium cursor-pointer transition-colors min-h-[38px] max-w-[200px] ${
                    active
                      ? "bg-secondary text-slate-950 font-semibold"
                      : "glass-pill text-slate-200 hover:text-white"
                  }`}
                >
                  <span className="truncate">{pl.name}</span>
                  <span
                    className={`font-mono-num text-[11px] px-1.5 py-0.2 rounded-full ${
                      active
                        ? "bg-black/20 text-slate-950"
                        : "bg-white/[0.08] text-slate-300"
                    }`}
                  >
                    {pl.items?.length || 0}
                  </span>
                </button>
              );
            })}

            {!limitReached ? (
              <button
                type="button"
                onClick={() => setShowCreateForm((prev) => !prev)}
                aria-expanded={showCreateForm}
                className={`pressable inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer min-h-[38px] border transition-colors ${
                  showCreateForm
                    ? "bg-secondary/20 border-secondary/50 text-secondary"
                    : "border-dashed border-white/25 text-slate-200 hover:border-secondary hover:text-white bg-white/[0.02]"
                }`}
              >
                {showCreateForm ? (
                  <>
                    <X className="size-3.5" />
                    <span>Cancel</span>
                  </>
                ) : (
                  <>
                    <Plus className="size-3.5 text-secondary" />
                    <span>New Playlist</span>
                  </>
                )}
              </button>
            ) : (
              <span className="font-mono-num text-xs px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-200">
                6 / 6 Limit
              </span>
            )}
          </div>

          {/* Search & Sort Controls */}
          {playlists.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="flex items-center glass-input rounded-full px-3.5 py-1.5 flex-1 sm:flex-none sm:w-52">
                <Search className="size-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  aria-label="Filter saved titles"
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
          )}
        </div>

        {/* Inline Expandable Create Playlist Form */}
        <AnimatePresence initial={false}>
          {showCreateForm && !limitReached && (
            <motion.form
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              onSubmit={handleCreatePlaylist}
              className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <input
                type="text"
                autoFocus
                aria-label="New playlist name"
                maxLength={40}
                placeholder="Enter playlist name (e.g. Late Night Thrillers)..."
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                className="glass-input rounded-full px-4 py-2.5 text-sm text-white placeholder:text-slate-500 flex-1"
              />
              <button
                type="button"
                aria-pressed={newPlaylistPublic}
                onClick={() => setNewPlaylistPublic((prev) => !prev)}
                className={`pressable inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer min-h-[42px] whitespace-nowrap border transition-colors ${
                  newPlaylistPublic
                    ? "glass-pill text-secondary border-secondary/35"
                    : "bg-white/[0.04] border-white/15 text-slate-300"
                }`}
              >
                {newPlaylistPublic ? (
                  <>
                    <Globe className="size-3.5" />
                    <span>Public</span>
                  </>
                ) : (
                  <>
                    <Lock className="size-3.5" />
                    <span>Private</span>
                  </>
                )}
              </button>
              <button
                type="submit"
                disabled={!newPlaylistName.trim() || isCreating}
                className="pressable glass-primary-btn inline-flex items-center justify-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-6 py-2.5 rounded-full text-xs sm:text-sm disabled:opacity-50 cursor-pointer min-h-[42px] whitespace-nowrap"
              >
                {isCreating ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="size-4" />
                    <span>Create Playlist</span>
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </section>

      {/* Main Content: Loading / Empty State / Playlist Shelves with Movie Cards */}
      {isLoading ? (
        <div className="glass rounded-3xl p-16 flex items-center justify-center">
          <Loader2 className="size-8 animate-spin text-secondary" />
        </div>
      ) : playlists.length === 0 ? (
        <section className="profile-entrance glass glass-sheen rounded-3xl p-10 sm:p-14 text-center flex flex-col items-center">
          <div className="size-16 rounded-2xl glass-pill flex items-center justify-center mb-5 text-secondary">
            <FolderPlus className="size-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">
            Create your first playlist
          </h2>
          <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
            Name up to {maxPlaylists} custom playlists, then open any movie or TV series and add it from the pop-up.
          </p>
          <form
            onSubmit={handleCreatePlaylist}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full max-w-md"
          >
            <input
              type="text"
              aria-label="First playlist name"
              maxLength={40}
              placeholder="e.g. Weekend Sci-Fi"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="glass-input rounded-full px-4 py-3 text-sm text-white placeholder:text-slate-500 flex-1"
            />
            <button
              type="submit"
              disabled={!newPlaylistName.trim() || isCreating}
              className="pressable glass-primary-btn inline-flex items-center justify-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-6 py-3 rounded-full text-sm disabled:opacity-50 cursor-pointer min-h-[46px] whitespace-nowrap"
            >
              {isCreating ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <Plus className="size-4" />
                  <span>Create</span>
                </>
              )}
            </button>
          </form>
        </section>
      ) : (
        <div className="flex flex-col gap-6">
          {visiblePlaylists.map((pl) => {
            const isEditing = editingPlaylistId === pl._id;
            const isConfirmingDelete = confirmDeleteId === pl._id;

            return (
              <section
                key={pl._id}
                aria-labelledby={`playlist-title-${pl._id}`}
                className="profile-entrance glass glass-sheen rounded-3xl p-5 sm:p-7"
              >
                {/* Playlist Shelf Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-white/10">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="size-10 rounded-2xl glass-pill flex items-center justify-center text-secondary shrink-0">
                      <ListMusic className="size-5" />
                    </span>

                    {isEditing ? (
                      <form
                        onSubmit={(e) => handleRenameSubmit(e, pl._id)}
                        className="flex items-center gap-2 flex-1 max-w-sm min-w-0"
                      >
                        <input
                          type="text"
                          autoFocus
                          maxLength={40}
                          aria-label="Edit playlist name"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="glass-input rounded-xl px-3 py-1.5 text-sm text-white flex-1 min-w-0"
                        />
                        <button
                          type="submit"
                          aria-label="Save playlist name"
                          disabled={isRenaming || !editingName.trim()}
                          className="size-8 rounded-xl bg-secondary text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Check className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Cancel rename"
                          onClick={() => setEditingPlaylistId(null)}
                          className="size-8 rounded-xl glass-pill text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <X className="size-4" />
                        </button>
                      </form>
                    ) : (
                      <div className="min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <h2
                          id={`playlist-title-${pl._id}`}
                          className="font-display text-lg sm:text-2xl font-bold tracking-tight text-white break-words"
                        >
                          {pl.name}
                        </h2>
                        <span
                          className={`font-mono-num text-xs px-2.5 py-0.5 rounded-full border shrink-0 ${
                            pl.totalItems >= maxPlaylistItems
                              ? "bg-amber-500/10 border-amber-400/25 text-amber-200"
                              : "bg-white/[0.06] border-white/10 text-slate-300"
                          }`}
                        >
                          {pl.totalItems} / {maxPlaylistItems} titles
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Playlist Actions: Rename & Delete */}
                  {!isEditing && (
                    <div className="flex items-center gap-2 shrink-0">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingPlaylistId === pl._id}
                            onClick={() => handleDeletePlaylist(pl._id)}
                            className="px-3.5 py-1.5 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-semibold cursor-pointer min-h-[36px]"
                          >
                            {deletingPlaylistId === pl._id
                              ? "Deleting..."
                              : "Confirm Delete"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 rounded-full glass-pill text-slate-300 text-xs cursor-pointer min-h-[36px]"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={updatingVisibilityId === pl._id}
                            aria-label={`Toggle ${pl.name} visibility`}
                            title={
                              pl.isPublic !== false
                                ? "Public: visible on your public profile. Click to make private."
                                : "Private: hidden from your public profile. Click to make public."
                            }
                            onClick={() => handleToggleVisibility(pl)}
                            className={`pressable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer min-h-[36px] border transition-colors disabled:opacity-50 ${
                              pl.isPublic !== false
                                ? "glass-pill text-secondary border-secondary/30"
                                : "bg-white/[0.04] border-white/15 text-slate-400 hover:text-white"
                            }`}
                          >
                            {pl.isPublic !== false ? (
                              <>
                                <Globe className="size-3.5" />
                                <span className="hidden sm:inline">Public</span>
                              </>
                            ) : (
                              <>
                                <Lock className="size-3.5" />
                                <span className="hidden sm:inline">Private</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            aria-label={`Share ${pl.name}`}
                            title={
                              pl.isPublic !== false
                                ? "Copy share link"
                                : "Make playlist Public to share link"
                            }
                            onClick={() => handleSharePlaylist(pl)}
                            className={`pressable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill text-xs font-medium cursor-pointer min-h-[36px] ${
                              pl.isPublic === false
                                ? "text-slate-500 opacity-65"
                                : "text-slate-300 hover:text-secondary"
                            }`}
                          >
                            {copiedPlaylistId === pl._id ? (
                              <>
                                <Check className="size-3.5 text-secondary" />
                                <span className="hidden sm:inline text-secondary">
                                  Copied
                                </span>
                              </>
                            ) : (
                              <>
                                <Share2 className="size-3.5" />
                                <span className="hidden sm:inline">Share</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={`Rename ${pl.name}`}
                            title="Rename playlist"
                            onClick={() => {
                              setEditingPlaylistId(pl._id);
                              setEditingName(pl.name);
                              setConfirmDeleteId(null);
                            }}
                            className="pressable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill text-xs font-medium text-slate-300 hover:text-white cursor-pointer min-h-[36px]"
                          >
                            <Pencil className="size-3.5" />
                            <span className="hidden sm:inline">Rename</span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${pl.name}`}
                            title="Delete playlist"
                            onClick={() => {
                              setConfirmDeleteId(pl._id);
                              setEditingPlaylistId(null);
                            }}
                            className="pressable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill text-xs font-medium text-slate-300 hover:text-rose-300 cursor-pointer min-h-[36px]"
                          >
                            <Trash2 className="size-3.5" />
                            <span className="hidden sm:inline">Delete</span>
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Movie & TV Cards inside this Playlist */}
                {pl.totalItems === 0 ? (
                  <div className="rounded-2xl bg-white/[0.02] border border-white/[0.07] px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-slate-400">
                      <Film className="size-5 text-slate-500 shrink-0" />
                      <p className="text-sm">
                        No titles in <span className="text-white font-medium">{pl.name}</span> yet.
                      </p>
                    </div>
                    <Link
                      to="/"
                      className="pressable inline-flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-xs font-semibold text-secondary hover:text-white shrink-0"
                    >
                      <Compass className="size-3.5" />
                      <span>Browse Titles</span>
                    </Link>
                  </div>
                ) : pl.visibleItems.length === 0 ? (
                  <div className="rounded-2xl bg-white/[0.02] border border-white/[0.07] px-5 py-6 flex items-center justify-between gap-4">
                    <p className="text-sm text-slate-400">
                      No titles matching &ldquo;{filterQuery}&rdquo; in {pl.name}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFilterQuery("")}
                      className="pressable px-3.5 py-1.5 rounded-full glass-pill text-xs font-semibold text-white cursor-pointer"
                    >
                      Clear Filter
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
                    {pl.visibleItems.map((movie) => {
                      const itemUid = getMediaUid(movie);
                      const removeKey = `${pl._id}:${itemUid}`;
                      const displayTitle = movie.title || movie.name || "Untitled";

                      return (
                        <div key={removeKey} className="relative group/item">
                          <MovieCard movie={movie} compact={true} />
                          <button
                            type="button"
                            onClick={(e) =>
                              handleRemoveFromPlaylist(e, pl._id, pl.name, movie)
                            }
                            disabled={removingKey === removeKey}
                            aria-label={`Remove ${displayTitle} from ${pl.name}`}
                            title={`Remove from ${pl.name}`}
                            className="pressable absolute bottom-3 right-3 z-30 size-8 rounded-full glass-pill flex items-center justify-center text-slate-200 hover:text-rose-300 opacity-0 group-hover/item:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 cursor-pointer"
                          >
                            {removingKey === removeKey ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="size-3.5" />
                            )}
                          </button>
                        </div>
                      );
                    })}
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

export default Profile;
