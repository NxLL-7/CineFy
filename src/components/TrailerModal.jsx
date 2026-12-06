import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import OnVybeLogo from "./OnVybeLogo";

const TrailerModal = ({ isOpen, onClose, trailerKey, title = "Official Trailer" }) => {
  const modalRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    modalRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && trailerKey && (
        <motion.div
          ref={modalRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 md:p-10 outline-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl glass-strong rounded-3xl overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <OnVybeLogo size={22} showWordmark={false} />
                <span className="font-display font-semibold text-sm md:text-base text-white truncate">
                  {title}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:inline-flex font-mono-num text-[11px] uppercase tracking-wider text-slate-400 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                  ESC to close
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close trailer"
                  className="pressable size-10 rounded-full glass-pill flex items-center justify-center text-slate-200 hover:text-white cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Video Container */}
            <div className="aspect-video bg-black relative">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TrailerModal;
