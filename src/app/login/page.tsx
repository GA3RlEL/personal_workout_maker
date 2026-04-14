"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Dumbbell, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Tab = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("login");
  const [accountDeleted, setAccountDeleted] = useState(false);

  useEffect(() => {
    setAccountDeleted(new URLSearchParams(window.location.search).get("deleted") === "1");
  }, []);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState<string | null>(null);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    email: "",
    password: "",
    confirm: "",
  });

  const friendlyError = (msg: string): string => {
    const m = msg.toLowerCase();
    if (m.includes("invalid login credentials") || m.includes("invalid credentials") || m.includes("email not confirmed"))
      return "Incorrect email or password.";
    if (m.includes("email already") || m.includes("already registered") || m.includes("user already exists"))
      return "An account with this email already exists.";
    if (m.includes("rate limit") || m.includes("too many"))
      return "Too many attempts. Please wait a moment and try again.";
    if (m.includes("network") || m.includes("fetch"))
      return "Connection error. Check your internet and try again.";
    return msg;
  };

  const handleLogin = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginForm.email,
        password: loginForm.password,
      });

      if (error) {
        setError(friendlyError(error.message));
        return;
      }

      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);

    if (registerForm.password !== registerForm.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (registerForm.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: registerForm.email,
        password: registerForm.password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });

      if (error) {
        setError(friendlyError(error.message));
        return;
      }

      // Supabase returns 200 with empty identities when email already exists
      // (prevents email enumeration but we still want to inform the user)
      if (data.user && data.user.identities?.length === 0) {
        setError("An account with this email already exists. Try logging in.");
        return;
      }

      setRegistered(registerForm.email);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-5 py-12">
      {/* Logo */}
      <div className="flex flex-col items-center mb-10">
        <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center mb-4">
          <Dumbbell className="text-black w-7 h-7" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">WorkoutMaker</h1>
        <p className="text-[#555] text-sm mt-1">Track. Progress. Dominate.</p>
      </div>

      {accountDeleted && (
        <div className="w-full max-w-sm mb-4 px-4 py-3 bg-[#111] border border-[#222] rounded-xl text-[#888] text-sm text-center">
          Your account has been deleted.
        </div>
      )}

      {/* Card */}
      <div className="w-full max-w-sm bg-[#111] border border-[#222] rounded-2xl p-6">
        {registered ? (
          <div className="flex flex-col items-center text-center py-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-lg font-semibold mb-2">Check your inbox</h2>
            <p className="text-sm text-[#555] mb-1">We sent a confirmation link to</p>
            <p className="text-sm text-white font-medium mb-6">{registered}</p>
            <p className="text-xs text-[#444]">Click the link in the email to activate your account, then log in.</p>
            <button
              onClick={() => { setRegistered(null); setTab("login"); }}
              className="mt-6 text-xs text-[#555] hover:text-white transition-colors underline underline-offset-2"
            >
              Back to log in
            </button>
          </div>
        ) : (<>
        {/* Tab switcher */}
        <div className="flex bg-[#0a0a0a] border border-[#222] rounded-xl p-1 mb-6">
          <button
            onClick={() => { setTab("login"); setError(null); }}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === "login" ? "bg-white text-black" : "text-[#555] hover:text-white"
            }`}
          >
            Log in
          </button>
          <button
            onClick={() => { setTab("register"); setError(null); }}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === "register" ? "bg-white text-black" : "text-[#555] hover:text-white"
            }`}
          >
            Register
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        {tab === "login" ? (
          <form className="flex flex-col gap-4" onSubmit={handleLogin}>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={loginForm.email}
                onChange={(e) => { setLoginForm((f) => ({ ...f, email: e.target.value })); setError(null); }}
                required
                className={`bg-[#0a0a0a] border rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none transition-colors ${error ? "border-red-500/50 focus:border-red-500" : "border-[#222] focus:border-[#444]"}`}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Password</label>
              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={(e) => { setLoginForm((f) => ({ ...f, password: e.target.value })); setError(null); }}
                  required
                  className={`w-full bg-[#0a0a0a] border rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder:text-[#555] focus:outline-none transition-colors ${error ? "border-red-500/50 focus:border-red-500" : "border-[#222] focus:border-[#444]"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-white transition-colors"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="button"
              className="text-xs text-[#555] hover:text-white text-right transition-colors -mt-1 self-end"
            >
              Forgot password?
            </button>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors mt-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in…" : "Log in"}
            </button>
          </form>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={handleRegister}>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={registerForm.email}
                onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
                required
                className="bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Password</label>
              <div className="relative">
                <input
                  type={showRegisterPassword ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, password: e.target.value }))}
                  required
                  className="w-full bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowRegisterPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-white transition-colors"
                >
                  {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  placeholder="••••••••"
                  value={registerForm.confirm}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, confirm: e.target.value }))}
                  required
                  className="w-full bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-white transition-colors"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors mt-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>
        )}
        </>)}
      </div>

      <p className="text-[#555] text-xs mt-6 text-center max-w-xs">
        By continuing you agree to our{" "}
        <span className="text-white cursor-pointer hover:underline">Terms</span> and{" "}
        <span className="text-white cursor-pointer hover:underline">Privacy Policy</span>.
      </p>
    </div>
  );
}
