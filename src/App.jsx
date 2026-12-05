import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import BlinkingDots from "./components/BlinkingDots";
import LiquidGlassFilter from "./components/LiquidGlassFilter";
import { useThemeStore } from "./store/themeStore";

const App = () => {
  const initTheme = useThemeStore((state) => state.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <MotionConfig reducedMotion="user">
      <LiquidGlassFilter />
      <Toaster
        position="top-center"
        theme="dark"
        offset="88px"
        richColors
        toastOptions={{
          classNames: {
            toast:
              "!bg-[#0b101b]/85 !backdrop-blur-2xl !border !border-white/15 !text-slate-100 !rounded-2xl !shadow-[0_20px_50px_rgba(0,0,0,0.65)]",
            title: "!font-medium !text-sm",
          },
        }}
      />
      <BlinkingDots dotSize={1.6} dotCount={90} />
      <div className="relative z-10 min-h-[100dvh] flex flex-col">
        <Navbar />
        <main className="flex-1">
          <AppRoutes />
        </main>
      </div>
    </MotionConfig>
  );
};

export default App;
