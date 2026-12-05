import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useThemeStore } from "../store/themeStore";

/**
 * Ambient cinema atmosphere: layered radial CSS aurora washes that give
 * frosted-glass panels real depth to refract, plus a lightweight GPU-friendly
 * micro-starfield canvas that pauses when reduced-motion is preferred.
 */
const BlinkingDots = ({ dotSize = 1.6, dotCount = 90 }) => {
  const canvasRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    if (reduceMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const effectiveCount =
      window.innerWidth < 640
        ? Math.min(dotCount, 35)
        : window.innerWidth < 1024
        ? Math.min(dotCount, 60)
        : dotCount;

    const rgb = theme === "rose" ? "251, 113, 133" : "56, 189, 248";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: effectiveCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: dotSize * (0.6 + Math.random() * 0.8),
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.014,
      driftY: -0.06 - Math.random() * 0.1,
      maxAlpha: 0.15 + Math.random() * 0.4,
    }));

    let rafId;
    const render = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.speed;
        p.y += p.driftY;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        const alpha = ((Math.sin(p.phase) + 1) * 0.5) * p.maxAlpha;
        if (alpha > 0.02) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId);
    };
  }, [dotCount, dotSize, reduceMotion, theme]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Ambient refraction glows for glassmorphism depth */}
      <div
        className="absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full blur-[130px] opacity-25 transition-colors duration-700"
        style={{ background: "radial-gradient(circle, var(--color-secondary), transparent 70%)" }}
      />
      <div
        className="absolute top-[38%] -right-40 w-[520px] h-[520px] rounded-full blur-[140px] opacity-15"
        style={{ background: "radial-gradient(circle, #64748b, transparent 70%)" }}
      />
      <div
        className="absolute -bottom-48 left-[28%] w-[600px] h-[600px] rounded-full blur-[150px] opacity-15 transition-colors duration-700"
        style={{ background: "radial-gradient(circle, var(--color-secondary), transparent 72%)" }}
      />

      {!reduceMotion && (
        <canvas ref={canvasRef} className="absolute inset-0 opacity-85" />
      )}
    </div>
  );
};

export default BlinkingDots;
