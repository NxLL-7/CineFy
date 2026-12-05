import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, Eye, EyeOff, Loader2, Film, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";
import SEO from "../components/SEO";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            (response.status === 404
              ? "API endpoint not found (404). Check VITE_API_URL."
              : `Sign in failed (${response.status})`)
        );
      }

      if (!data?.token || !data?.user) {
        throw new Error("Unexpected response from server. Check VITE_API_URL.");
      }

      localStorage.setItem("token", data.token);
      login({ username: data.user.username, name: data.user.fullName });
      setMessage({ type: "success", text: "Signed in successfully. Redirecting..." });
      setTimeout(() => navigate("/profile"), 800);
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: error.message || "Sign in failed" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] pt-28 pb-16 px-4 flex items-center justify-center">
      <SEO
        title="Sign In"
        description="Sign in to your CineFy account to access your watchlist and favourites."
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-md glass-strong glass-sheen rounded-3xl p-7 sm:p-9"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <span className="size-12 rounded-2xl glass-pill flex items-center justify-center text-secondary mb-4">
            <Film className="size-5" />
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white mb-1.5">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-400">
            Sign in to sync your watchlist and favourites
          </p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="login-username"
              className="text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Username
            </label>
            <div className="relative flex items-center">
              <User className="size-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="Enter your username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="login-password"
              className="text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="size-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full glass-input rounded-xl py-3 pl-11 pr-12 text-sm text-white placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="pressable glass-primary-btn mt-1 w-full bg-secondary hover:bg-(--color-accent-hover) text-slate-950 font-semibold py-3.5 rounded-full text-sm disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>

        {message.text && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-5 p-3.5 rounded-2xl border text-center text-sm font-medium ${
              message.type === "success"
                ? "bg-emerald-950/50 border-emerald-500/35 text-emerald-300"
                : "bg-rose-950/50 border-rose-500/35 text-rose-300"
            }`}
          >
            {message.text}
          </motion.div>
        )}

        <p className="text-center text-slate-400 mt-6 text-sm">
          New to CineFy?{" "}
          <Link
            to="/register"
            className="text-secondary font-semibold hover:underline"
          >
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
