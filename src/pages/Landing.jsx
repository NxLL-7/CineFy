import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  ListMusic,
  Share2,
  ListPlus,
  Palette,
  Sparkles,
  UserPlus,
  FolderPlus,
  ChevronRight,
} from "lucide-react";
import SEO from "../components/SEO";
import OnVybeLogo from "../components/OnVybeLogo";

const FEATURE_CARDS = [
  {
    icon: ListMusic,
    badge: "Up to 6",
    title: "Custom Playlists",
    points: [
      "Create up to 6 named playlists",
      "Rename or delete anytime",
      "Filter and sort every shelf",
    ],
  },
  {
    icon: ListPlus,
    badge: "Blurred Pop-Up",
    title: "One-Tap Save",
    points: [
      "Add from any movie or series page",
      "Toggle across multiple playlists",
      "Full-screen blurred picker modal",
    ],
  },
  {
    icon: Share2,
    badge: "Public Link",
    title: "Instant Sharing",
    points: [
      "Copy a direct link per playlist",
      "Displays your @username & cover",
      "No sign-in needed to view",
    ],
  },
  {
    icon: Palette,
    badge: "Ice & Rose",
    title: "Your Own Space",
    points: [
      "Switch Ice Cyan or Rose accents",
      "Movies & TV kept separate cleanly",
      "Manage everything in your Library",
    ],
  },
];

const FLOW_STEPS = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create Account",
    caption: "Join onVYBE and open your personal Library.",
  },
  {
    step: "02",
    icon: FolderPlus,
    title: "Name Playlists",
    caption: "Build up to 6 custom playlists for your vibe.",
  },
  {
    step: "03",
    icon: ListPlus,
    title: "Save via Pop-Up",
    caption: "Tap Add to Playlist on any movie or series.",
  },
  {
    step: "04",
    icon: Share2,
    title: "Share the Link",
    caption: "Copy your link and show off your @username.",
  },
];

const Landing = () => {
  const reduceMotion = useReducedMotion();
  const flowRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);

  const { scrollYProgress } = useScroll({
    target: flowRef,
    offset: ["start 85%", "end 95%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (reduceMotion) return;
    if (latest < 0.22) setActiveStep(0);
    else if (latest < 0.48) setActiveStep(1);
    else if (latest < 0.74) setActiveStep(2);
    else setActiveStep(3);
  });

  const progressPercent = reduceMotion ? 100 : ((activeStep + 1) / FLOW_STEPS.length) * 100;

  return (
    <div className="relative min-h-[100dvh] text-white overflow-hidden">
      <SEO
        title="Welcome"
        description="onVYBE: Represents you & your personal vibe. Create custom playlists and share them with a link."
      />

      {/* Ambient Subtle Obsidian Crest Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_65%_55%_at_50%_18%,rgba(var(--color-accent-rgb),0.15),transparent_72%)]"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-8 pt-32 pb-20 sm:pt-36 sm:pb-24">
        {/* Hero Brand Lockup */}
        <motion.section
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="flex flex-col items-center text-center mb-16 sm:mb-20"
        >
          <div className="relative mb-7">
            <div
              aria-hidden="true"
              className="absolute -inset-5 rounded-full bg-secondary/20 blur-2xl pointer-events-none"
            />
            <OnVybeLogo size={72} showWordmark={false} className="relative" />
          </div>

          <h1 className="text-5xl sm:text-7xl lg:text-[86px] leading-none tracking-tight select-none mb-6 flex items-baseline justify-center">
            <span className="font-logo-accent italic font-medium text-white/95 pr-[2px]">
              on
            </span>
            <span className="font-brand font-bold tracking-[0.03em] text-secondary drop-shadow-[0_0_28px_rgba(var(--color-accent-rgb),0.28)]">
              VYBE
            </span>
          </h1>

          <p className="font-display text-lg sm:text-2xl lg:text-[26px] font-normal text-slate-200/90 tracking-[-0.015em] max-w-2xl text-balance mb-10">
            &ldquo;Represents you &amp; your personal vibe&rdquo;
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

        {/* Simplified What We Provide Section (Pointer Lists) */}
        <motion.section
          aria-labelledby="what-we-provide-heading"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
          className="mb-14 sm:mb-16"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 px-1">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] uppercase tracking-[0.2em] text-secondary mb-2">
                <Sparkles className="size-3.5" />
                What We Provide
              </span>
              <h2
                id="what-we-provide-heading"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
              >
                Built around your playlists
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="glass glass-sheen rounded-3xl p-6 border border-white/[0.08] hover:border-secondary/35 hover:shadow-[0_18px_48px_-14px_rgba(var(--color-accent-rgb),0.22)] transition-[border-color,box-shadow] duration-300"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="size-10 rounded-2xl glass-pill flex items-center justify-center text-secondary shadow-[0_0_20px_rgba(var(--color-accent-rgb),0.2)]">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-mono-num text-[11px] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-300">
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white mb-3">
                    {card.title}
                  </h3>

                  <ul className="space-y-2">
                    {card.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-slate-300"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 rounded-full bg-secondary shadow-[0_0_8px_rgba(var(--color-accent-rgb),0.8)] shrink-0"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* Scroll-Highlighted Glowing Flowchart */}
        <section
          ref={flowRef}
          aria-labelledby="how-it-works-heading"
          className="relative glass glass-sheen rounded-3xl p-6 sm:p-8 lg:p-10 border border-white/[0.08] overflow-hidden"
        >
          {/* Ambient radial glow tracking active step */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 inset-x-0 h-56 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(var(--color-accent-rgb),0.14),transparent_70%)]"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] uppercase tracking-[0.2em] text-secondary mb-2">
                Flowchart
              </span>
              <h2
                id="how-it-works-heading"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
              >
                How onVYBE works
              </h2>
            </div>
            <span className="font-mono-num text-xs text-slate-400">
              Step 0{activeStep + 1} / 0{FLOW_STEPS.length}
            </span>
          </div>

          {/* Glowing Desktop Connector Track */}
          <div
            aria-hidden="true"
            className="hidden md:block relative h-1 rounded-full bg-white/[0.07] mb-7 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-secondary/60 via-secondary to-tertiary shadow-[0_0_18px_rgba(var(--color-accent-rgb),0.85)] transition-[width] duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* 4-Node Flowchart Grid */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-4">
            {FLOW_STEPS.map((node, index) => {
              const Icon = node.icon;
              const isHighlighted = reduceMotion || index <= activeStep;
              const isCurrent = !reduceMotion && index === activeStep;

              return (
                <div key={node.step} className="relative flex items-stretch">
                  <button
                    type="button"
                    onClick={() => setActiveStep(index)}
                    className={`w-full text-left rounded-2xl p-5 border transition-[border-color,box-shadow,background-color,opacity] duration-300 cursor-pointer flex flex-col justify-between gap-4 ${
                      isCurrent
                        ? "bg-secondary/12 border-secondary/65 shadow-[0_0_32px_-6px_rgba(var(--color-accent-rgb),0.48)] opacity-100"
                        : isHighlighted
                        ? "bg-white/[0.04] border-secondary/30 shadow-[0_0_20px_-8px_rgba(var(--color-accent-rgb),0.25)] opacity-95"
                        : "bg-white/[0.02] border-white/[0.08] opacity-60 hover:opacity-85"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`size-10 rounded-xl flex items-center justify-center border transition-colors duration-300 ${
                          isCurrent
                            ? "bg-secondary text-slate-950 border-secondary shadow-[0_0_20px_rgba(var(--color-accent-rgb),0.7)]"
                            : isHighlighted
                            ? "bg-secondary/15 text-secondary border-secondary/35"
                            : "bg-white/[0.04] text-slate-400 border-white/10"
                        }`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span
                        className={`font-mono-num text-xs font-semibold ${
                          isHighlighted ? "text-secondary" : "text-slate-500"
                        }`}
                      >
                        {node.step}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-bold text-white mb-1">
                        {node.title}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {node.caption}
                      </p>
                    </div>
                  </button>

                  {index < FLOW_STEPS.length - 1 && (
                    <ChevronRight
                      aria-hidden="true"
                      className={`hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-20 size-5 transition-colors duration-300 ${
                        index < activeStep
                          ? "text-secondary drop-shadow-[0_0_8px_rgba(var(--color-accent-rgb),0.9)]"
                          : "text-slate-600"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Closing CTA */}
          <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-300 text-center sm:text-left">
              Ready to create your first playlist?
            </p>
            <Link
              to="/register"
              className="pressable glass-primary-btn inline-flex items-center gap-2 bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold px-6 py-3 rounded-full text-xs sm:text-sm min-h-[44px] whitespace-nowrap"
            >
              <span>Create Free Account</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Landing;
