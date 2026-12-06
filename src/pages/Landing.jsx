import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SEO from "../components/SEO";
import OnVybeLogo from "../components/OnVybeLogo";

const Landing = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative min-h-[100dvh] text-white overflow-hidden">
      <SEO
        title="Welcome"
        description="onVYBE — Represents you & your personal vibe."
      />

      {/* Ambient Subtle Obsidian Crest Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_65%_55%_at_50%_18%,rgba(var(--color-accent-rgb),0.12),transparent_72%)]"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-8 pt-32 pb-20 sm:pt-40 sm:pb-24">
        {/* Hero Brand Lockup */}
        <motion.section
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="flex flex-col items-center text-center mb-16 sm:mb-20"
        >
          <OnVybeLogo size={68} showWordmark={false} className="mb-7" />

          <h1 className="text-5xl sm:text-7xl lg:text-[84px] leading-none tracking-tight select-none mb-6 flex items-baseline justify-center">
            <span className="font-logo-accent italic font-medium text-white/95 pr-[2px]">
              on
            </span>
            <span className="font-brand font-bold tracking-[0.03em] text-secondary">
              VYBE
            </span>
          </h1>

          <p className="font-display text-lg sm:text-2xl lg:text-[26px] font-normal text-slate-200/90 tracking-[-0.015em] max-w-2xl text-balance mb-10">
            &ldquo; Represents you &amp; your personal vibe &rdquo;
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/register"
              className="pressable glass-primary-btn inline-flex items-center gap-2.5 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 px-7 py-3.5 rounded-full font-semibold text-sm min-h-[48px] whitespace-nowrap"
            >
              <span>Get Started</span>
              <ArrowRight className="size-4" />
            </Link>

            <Link
              to="/login"
              className="pressable inline-flex items-center justify-center glass-pill hover:bg-black/60 text-white px-7 py-3.5 rounded-full font-semibold text-sm min-h-[48px] whitespace-nowrap"
            >
              Sign In
            </Link>
          </div>
        </motion.section>

        {/* What We Provide (intentionally left open for upcoming content) */}
        <motion.section
          aria-labelledby="what-we-provide-heading"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
        >
          <div className="glass glass-sheen rounded-3xl p-7 sm:p-10 min-h-[280px] sm:min-h-[340px] flex flex-col border border-white/[0.08]">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
              <h2
                id="what-we-provide-heading"
                className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white"
              >
                What We Provide
              </h2>
            </div>

            <div className="flex-1" />
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default Landing;
