import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  X,
  Plus,
  Check,
  ListMusic,
  Loader2,
  FolderPlus,
  Film,
} from "lucide-react";

const PlaylistPickerModal = ({
  isOpen,
  onClose,
  mediaItem,
  playlists = [],
  maxPlaylists = 6,
  maxPlaylistItems = 10,
  onToggleItem,
  busyPlaylistId = null,
}) => {
  const modalRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modalRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const activeType = mediaItem?.media_type === "tv" ? "tv" : "movie";
  const targetId = mediaItem?.id ? String(mediaItem.id) : "";

  const isInPlaylist = (playlist) =>
    Array.isArray(playlist?.items) &&
    playlist.items.some(
      (item) =>
        String(item.id) === targetId &&
        (item.media_type === "tv" ? "tv" : "movie") === activeType
    );

  return (
    <AnimatePresence>
      {isOpen && mediaItem && (
        <motion.div
          ref={modalRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="playlist-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-6 outline-none"
        >
          <motion.div
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 14 }
            }
            animate={
              reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }
            }
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md glass-strong glass-sheen rounded-3xl p-6 sm:p-7 shadow-[0_32px_90px_rgba(0,0,0,0.9)] border border-white/12 text-white"
          >
            {/* Header with Show Summary */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-16 rounded-xl overflow-hidden bg-slate-900 border border-white/10 shrink-0 flex items-center justify-center">
                  {mediaItem.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w185${mediaItem.poster_path}`}
                      alt={mediaItem.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Film className="size-4 text-slate-500" />
                  )}
                </div>
                <div className="min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded-full glass-pill font-mono-num text-[10px] uppercase tracking-wider text-secondary mb-1">
                    {activeType === "tv" ? "TV Series" : "Movie"}
                  </span>
                  <h2
                    id="playlist-modal-title"
                    className="font-display text-lg sm:text-xl font-bold tracking-tight text-white truncate"
                  >
                    Add to Playlist
                  </h2>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {mediaItem.title}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close playlist modal"
                className="pressable size-10 rounded-full glass-pill flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Playlist Capacity Header */}
            <div className="flex items-center justify-between pt-4 pb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Select Playlist
              </span>
              <span className="font-mono-num text-xs px-2.5 py-0.5 rounded-full border bg-white/[0.04] border-white/10 text-slate-300">
                {playlists.length} / {maxPlaylists}
              </span>
            </div>

            {/* Existing Playlists */}
            {playlists.length > 0 ? (
              <div className="flex flex-col gap-2.5 max-h-[60vh] overflow-y-auto overflow-x-hidden scrollbar-hide p-0.5">
                {playlists.map((playlist) => {
                  const saved = isInPlaylist(playlist);
                  const isBusy = busyPlaylistId === playlist._id;
                  const count = playlist.items?.length || 0;
                  const isFull = !saved && count >= maxPlaylistItems;

                  return (
                    <button
                      key={playlist._id}
                      type="button"
                      disabled={isBusy || isFull}
                      onClick={() => onToggleItem(playlist._id)}
                      className={`transition-[border-color,background-color,transform] duration-200 w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-left min-h-[54px] ${
                        saved
                          ? "bg-secondary/15 border-secondary/45 text-white cursor-pointer active:scale-[0.99]"
                          : isFull
                          ? "bg-white/[0.02] border-white/[0.08] text-slate-400 opacity-65 cursor-not-allowed"
                          : "glass-pill text-slate-200 hover:text-white hover:border-secondary/45 active:scale-[0.99] cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${
                            saved
                              ? "bg-secondary text-slate-950"
                              : isFull
                              ? "bg-white/[0.04] text-slate-500"
                              : "bg-white/[0.06] text-secondary"
                          }`}
                        >
                          <ListMusic className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold truncate">
                            {playlist.name}
                          </p>
                          <p className="font-mono-num text-[11px] text-slate-400">
                            {count} / {maxPlaylistItems} titles
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${
                          saved
                            ? "bg-secondary text-slate-950"
                            : isFull
                            ? "bg-amber-500/10 text-amber-300 border border-amber-400/25"
                            : "bg-white/[0.06] text-slate-200 border border-white/10"
                        }`}
                      >
                        {isBusy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : saved ? (
                          <>
                            <Check className="size-3.5" />
                            <span>Saved</span>
                          </>
                        ) : isFull ? (
                          <span>Full</span>
                        ) : (
                          <>
                            <Plus className="size-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-center my-1">
                <FolderPlus className="size-7 text-secondary/80 mx-auto mb-2" />
                <p className="text-sm font-medium text-white">No playlists yet</p>
                <p className="text-xs text-slate-400 mt-1 mb-4">
                  Create a custom playlist in your Library first.
                </p>
                <Link
                  to="/profile"
                  onClick={onClose}
                  className="pressable inline-flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-xs font-semibold text-secondary hover:text-white"
                >
                  Go to Library
                </Link>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PlaylistPickerModal;
