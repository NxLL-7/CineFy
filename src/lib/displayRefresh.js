import gsap from "gsap";

const STANDARD_RATES = [60, 75, 90, 120, 144, 165, 240];

function snapRefreshRate(fps) {
  let closest = 60;
  let minDiff = Infinity;
  for (const rate of STANDARD_RATES) {
    const diff = Math.abs(fps - rate);
    if (diff < minDiff) {
      minDiff = diff;
      closest = rate;
    }
  }
  // If within 12% of a standard bucket, snap cleanly; otherwise round measured Hz
  return minDiff / closest <= 0.12 ? closest : Math.max(30, Math.round(fps));
}

export function detectHardwareTier() {
  if (typeof navigator === "undefined") return "balanced";

  const saveData = navigator.connection?.saveData === true;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 8;

  if (saveData || cores <= 2 || memory <= 2) return "eco";
  if (cores <= 4 || memory <= 4) return "balanced";
  return "high";
}

function applyDisplayAttributes(refreshRate, hardwareTier) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-refresh-rate", String(refreshRate));
  root.setAttribute("data-hardware-tier", hardwareTier);
  root.style.setProperty("--refresh-rate", String(refreshRate));
  root.style.setProperty("--frame-duration", `${(1000 / refreshRate).toFixed(2)}ms`);
}

function sampleRefreshRate(onMeasured) {
  if (typeof window === "undefined") return () => {};
  const deltas = [];
  let lastTime = 0;
  let rafId = 0;
  let cancelled = false;

  const step = (now) => {
    if (cancelled) return;
    if (lastTime > 0) {
      const dt = now - lastTime;
      // Ignore outliers caused by tab backgrounding or initial mount stall
      if (dt >= 3 && dt <= 35) {
        deltas.push(dt);
      }
    }
    lastTime = now;

    if (deltas.length < 18) {
      rafId = requestAnimationFrame(step);
    } else {
      const sorted = [...deltas].sort((a, b) => a - b);
      const medianDt = sorted[Math.floor(sorted.length / 2)];
      const estimated = snapRefreshRate(1000 / medianDt);
      onMeasured(estimated);
    }
  };

  rafId = requestAnimationFrame(step);
  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
  };
}

/**
 * Configures GSAP for GPU-accelerated native-rAF compositing (60/90/120/144Hz+)
 * and dynamically measures the active monitor refresh rate & hardware tier.
 */
export function initDisplaySync(onUpdate) {
  gsap.config({
    force3D: true,
    nullTargetWarn: false,
  });
  gsap.ticker.lagSmoothing(500, 33);

  const hardwareTier = detectHardwareTier();
  let currentRate = 60;
  applyDisplayAttributes(currentRate, hardwareTier);
  onUpdate?.({ refreshRate: currentRate, hardwareTier });

  let stopSampling = sampleRefreshRate((rate) => {
    currentRate = rate;
    applyDisplayAttributes(rate, hardwareTier);
    onUpdate?.({ refreshRate: rate, hardwareTier });
  });

  // Re-sample if user moves window across monitors or returns to tab
  let resizeTimer = null;
  const resample = () => {
    if (document.hidden) return;
    stopSampling();
    stopSampling = sampleRefreshRate((rate) => {
      if (rate !== currentRate) {
        currentRate = rate;
        applyDisplayAttributes(rate, hardwareTier);
        onUpdate?.({ refreshRate: rate, hardwareTier });
      }
    });
  };

  const handleResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resample, 400);
  };

  const handleVisibility = () => {
    if (!document.hidden) resample();
  };

  window.addEventListener("resize", handleResize);
  document.addEventListener("visibilitychange", handleVisibility);

  return () => {
    stopSampling();
    clearTimeout(resizeTimer);
    window.removeEventListener("resize", handleResize);
    document.removeEventListener("visibilitychange", handleVisibility);
  };
}
