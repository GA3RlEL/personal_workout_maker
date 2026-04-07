"use client";

import { useState } from "react";
import { Eye, EyeOff, Dumbbell } from "lucide-react";

type Tab = "login" | "register";

export default function LoginPage() {
  const [tab, setTab] = useState<Tab>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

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
            onClick={() => setTab("login")}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === "login" ? "bg-white text-black" : "text-[#555] hover:text-white"
            }`}
          >
            Log in
          </button>
          <button
            onClick={() => setTab("register")}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === "register" ? "bg-white text-black" : "text-[#555] hover:text-white"
            }`}
          >
            Register
          </button>
        </div>

        {tab === "login" ? (
          <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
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
              className="w-full bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors mt-1"
            >
              Log in
            </button>
          </form>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Name</label>
              <input
                type="text"
                placeholder="John Doe"
                className="bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 8 characters"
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
              className="w-full bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors mt-1"
            >
              Create account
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
