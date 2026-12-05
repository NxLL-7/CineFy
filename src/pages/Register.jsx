import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  BadgeInfo,
  Eye,
  EyeOff,
  Loader2,
  Film,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { API_URL } from "../config";
import SEO from "../components/SEO";

const Register = () => {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, username, password }),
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
              : `Registration failed (${response.status})`)
        );
      }

      setMessage({
        type: "success",
        text: "Account created successfully. Redirecting to sign in...",
      });
      setTimeout(() => navigate("/login"), 1200);
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: error.message || "Registration failed" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] pt-28 pb-16 px-4 flex items-center justify-center">
      <SEO
        title="Create Account"
        description="Create your free CineFy account to track movies, build a watchlist, and save your favourites."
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
            Create Account
          </h1>
          <p className="text-sm text-slate-400">
            Build your personal film archive in seconds
          </p>
        </div>

        <form onSubmit={handleRegister} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="register-fullname"
              className="text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Full Name
            </label>
            <div className="relative flex items-center">
              <BadgeInfo className="size-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                id="register-fullname"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Jane Smith"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="register-username"
              className="text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Username
            </label>
            <div className="relative flex items-center">
              <User className="size-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                id="register-username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="Choose a username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="register-password"
              className="text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="size-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a password"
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
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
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
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-secondary font-semibold hover:underline"
          >
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
