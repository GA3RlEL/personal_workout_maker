"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Dumbbell } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Tab = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginForm.email,
      password: loginForm.password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Check if onboarding is completed
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", data.user.id)
      .single();

    router.push(profile?.onboarding_completed ? "/" : "/onboarding");
  };

  const handleRegister = async (e: React.FormEvent) => {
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

    const { data, error } = await supabase.auth.signUp({
      email: registerForm.email,
      password: registerForm.password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Save name into profile
    if (data.user && registerForm.name.trim()) {
      const parts = registerForm.name.trim().split(" ");
      await supabase
        .from("profiles")
        .update({
          first_name: parts[0] ?? null,
          last_name: parts.slice(1).join(" ") || null,
        })
        .eq("id", data.user.id);
    }

    router.push("/onboarding");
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

      {/* Card */}
      <div className="w-full max-w-sm bg-[#111] border border-[#222] rounded-2xl p-6">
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
                onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                required
                className="bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                  required
                  className="w-full bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={registerForm.name}
                onChange={(e) => setRegisterForm((f) => ({ ...f, name: e.target.value }))}
                className="bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
              />
            </div>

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
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, password: e.target.value }))}
                  required
                  className="w-full bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
      </div>

      <p className="text-[#555] text-xs mt-6 text-center max-w-xs">
        By continuing you agree to our{" "}
        <span className="text-white cursor-pointer hover:underline">Terms</span> and{" "}
        <span className="text-white cursor-pointer hover:underline">Privacy Policy</span>.
      </p>
    </div>
  );
}
