/**
 * Generates a self-contained squircle convex-bevel normal map once in memory
 * so SVG feDisplacementMap refracts background light cleanly around card and
 * button edges without relying on external network assets.
 */
function buildConvexLensMapDataUrl() {
  if (typeof document === "undefined") return "";
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    const ny = (y / (size - 1)) * 2 - 1;
    for (let x = 0; x < size; x++) {
      const nx = (x / (size - 1)) * 2 - 1;
      const d = Math.pow(Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4), 0.25);

      let r = 128;
      let g = 128;

      if (d > 0.68) {
        const t = Math.min(1, (d - 0.68) / 0.32);
        const strength = Math.sin(t * Math.PI * 0.5);
        r = Math.max(0, Math.min(255, Math.round(128 + nx * strength * 105)));
        g = Math.max(0, Math.min(255, Math.round(128 + ny * strength * 105)));
      }

      const idx = (y * size + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

const LENS_MAP_DATA_URL = buildConvexLensMapDataUrl();

const LiquidGlassFilter = () => {
  if (!LENS_MAP_DATA_URL) return null;

  return (
    <svg
      aria-hidden="true"
      style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
    >
      <defs>
        <filter
          id="cinefy-card-glass"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={LENS_MAP_DATA_URL}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="lensMap"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="24"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
};

export default LiquidGlassFilter;
