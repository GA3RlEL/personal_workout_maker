"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, Armchair, Footprints, Bike, Dumbbell, TrendingDown, Minus, TrendingUp } from "lucide-react";
import { supabase } from "@/lib/supabase";

const TOTAL_STEPS = 4;

type ActivityLevel = "sedentary" | "light" | "moderate" | "active";
type Goal = "lose" | "maintain" | "gain";
type Gender = "male" | "female" | "other";

interface FormData {
  firstName: string;
  lastName: string;
  age: string;
  gender: Gender | "";
  weightKg: string;
  heightCm: string;
  activity: ActivityLevel | "";
  goal: Goal | "";
}

const activityOptions: { value: ActivityLevel; label: string; sub: string; icon: React.ReactNode }[] = [
  { value: "sedentary", label: "Sedentary", sub: "Desk job, little movement", icon: <Armchair className="w-5 h-5" /> },
  { value: "light", label: "Lightly active", sub: "1–3 workouts / week", icon: <Footprints className="w-5 h-5" /> },
  { value: "moderate", label: "Moderately active", sub: "3–5 workouts / week", icon: <Bike className="w-5 h-5" /> },
  { value: "active", label: "Very active", sub: "Daily intense training", icon: <Dumbbell className="w-5 h-5" /> },
];

const goalOptions: { value: Goal; label: string; sub: string; icon: React.ReactNode }[] = [
  { value: "lose", label: "Lose weight", sub: "Burn fat, lean out", icon: <TrendingDown className="w-5 h-5" /> },
  { value: "maintain", label: "Maintain", sub: "Stay fit and healthy", icon: <Minus className="w-5 h-5" /> },
  { value: "gain", label: "Build muscle", sub: "Gain strength and size", icon: <TrendingUp className="w-5 h-5" /> },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    age: "",
    gender: "",
    weightKg: "",
    heightCm: "",
    activity: "",
    goal: "",
  });

  const progress = (step / TOTAL_STEPS) * 100;

  const next = () => setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const stepTitles = ["About you", "Body stats", "Activity level", "Your goal"];
  const stepSubs = [
    "Let's start with the basics.",
    "Used to calculate your daily needs.",
    "How active are you day to day?",
    "What are you training for?",
  ];

  const handleFinish = async () => {
    setError(null);
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }

      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        first_name: form.firstName.trim() || null,
        last_name: form.lastName.trim() || null,
        age: Number(form.age),
        gender: form.gender || null,
        weight_kg: Number(form.weightKg),
        height_cm: Number(form.heightCm),
        activity_level: form.activity || null,
        goal: form.goal || null,
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      });

      if (error) {
        setError("Failed to save your data. Please try again.");
        return;
      }

      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const fieldError = (field: "age" | "weightKg" | "heightCm"): string | null => {
    const v = Number(form[field]);
    if (form[field] === "") return null;
    if (field === "age" && (v < 1 || v > 120)) return "Enter a valid age (1–120)";
    if (field === "weightKg" && (v < 20 || v > 500)) return "Enter a valid weight (20–500 kg)";
    if (field === "heightCm" && (v < 50 || v > 300)) return "Enter a valid height (50–300 cm)";
    return null;
  };

  const canContinue = () => {
    if (step === 1) return form.firstName.trim() !== "" && Number(form.age) >= 1 && Number(form.age) <= 120 && form.gender !== "";
    if (step === 2) return Number(form.weightKg) >= 20 && Number(form.weightKg) <= 500 && Number(form.heightCm) >= 50 && Number(form.heightCm) <= 300;
    if (step === 3) return form.activity !== "";
    if (step === 4) return form.goal !== "";
    return false;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col px-5 pt-12 pb-8">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs text-[#555] uppercase tracking-widest font-medium">
            Step {step} of {TOTAL_STEPS}
          </span>
          {step > 1 && (
            <button onClick={back} className="flex items-center gap-1 text-[#555] hover:text-white transition-colors text-sm">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}
        </div>
        <div className="h-1 w-full bg-[#222] rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Step heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight mb-1">{stepTitles[step - 1]}</h1>
        <p className="text-[#555] text-sm">{stepSubs[step - 1]}</p>
      </div>

      {/* Step content */}
      <div className="flex-1 flex flex-col gap-4">
        {step === 1 && (
          <>
            <div className="flex gap-3">
              <div className="flex flex-col gap-1 flex-1">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium">First name <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  placeholder="John"
                  value={form.firstName}
                  onChange={(e) => set("firstName", e.target.value)}
                  className="bg-[#111] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Last name</label>
                <input
                  type="text"
                  placeholder="Doe"
                  value={form.lastName}
                  onChange={(e) => set("lastName", e.target.value)}
                  className="bg-[#111] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Age <span className="text-red-400">*</span></label>
              <input
                type="number"
                inputMode="numeric"
                placeholder="e.g. 25"
                value={form.age}
                onChange={(e) => set("age", e.target.value)}
                className={`bg-[#111] border rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none transition-colors ${fieldError("age") ? "border-red-500/60 focus:border-red-500" : "border-[#222] focus:border-[#444]"}`}
              />
              {fieldError("age") && <p className="text-xs text-red-400 mt-0.5">{fieldError("age")}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Gender <span className="text-red-400">*</span></label>
              <div className="flex gap-3">
                {(["male", "female", "other"] as Gender[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => set("gender", g)}
                    className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-colors capitalize ${
                      form.gender === g
                        ? "bg-white text-black border-white"
                        : "bg-[#111] text-[#555] border-[#222] hover:text-white"
                    }`}
                  >
                    {g === "male" ? "Male" : g === "female" ? "Female" : "Other"}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Weight (kg) <span className="text-red-400">*</span></label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder="e.g. 75"
                  value={form.weightKg}
                  onChange={(e) => set("weightKg", e.target.value)}
                  className={`w-full bg-[#111] border rounded-xl px-4 py-3 pr-14 text-white text-sm placeholder:text-[#555] focus:outline-none transition-colors ${fieldError("weightKg") ? "border-red-500/60 focus:border-red-500" : "border-[#222] focus:border-[#444]"}`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] text-sm">kg</span>
              </div>
              {fieldError("weightKg") && <p className="text-xs text-red-400 mt-0.5">{fieldError("weightKg")}</p>}
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Height (cm) <span className="text-red-400">*</span></label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 178"
                  value={form.heightCm}
                  onChange={(e) => set("heightCm", e.target.value)}
                  className={`w-full bg-[#111] border rounded-xl px-4 py-3 pr-14 text-white text-sm placeholder:text-[#555] focus:outline-none transition-colors ${fieldError("heightCm") ? "border-red-500/60 focus:border-red-500" : "border-[#222] focus:border-[#444]"}`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] text-sm">cm</span>
              </div>
              {fieldError("heightCm") && <p className="text-xs text-red-400 mt-0.5">{fieldError("heightCm")}</p>}
            </div>

            {form.weightKg && form.heightCm && (
              <div className="bg-[#111] border border-[#222] rounded-2xl p-5 mt-1">
                <p className="text-xs text-[#555] uppercase tracking-widest font-medium mb-1">BMI estimate</p>
                <p className="text-2xl font-semibold">
                  {(
                    Number(form.weightKg) /
                    Math.pow(Number(form.heightCm) / 100, 2)
                  ).toFixed(1)}
                </p>
              </div>
            )}
          </>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-3">
            {activityOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => set("activity", opt.value)}
                className={`flex items-center gap-4 p-4 rounded-2xl border text-left transition-colors ${
                  form.activity === opt.value
                    ? "bg-white text-black border-white"
                    : "bg-[#111] text-white border-[#222] hover:border-[#444]"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  form.activity === opt.value ? "bg-black/10" : "bg-[#1a1a1a]"
                }`}>
                  {opt.icon}
                </div>
                <div>
                  <p className="font-medium text-sm">{opt.label}</p>
                  <p className={`text-xs mt-0.5 ${form.activity === opt.value ? "text-black/60" : "text-[#555]"}`}>
                    {opt.sub}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-3">
            {goalOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => set("goal", opt.value)}
                className={`flex items-center gap-4 p-4 rounded-2xl border text-left transition-colors ${
                  form.goal === opt.value
                    ? "bg-white text-black border-white"
                    : "bg-[#111] text-white border-[#222] hover:border-[#444]"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  form.goal === opt.value ? "bg-black/10" : "bg-[#1a1a1a]"
                }`}>
                  {opt.icon}
                </div>
                <div>
                  <p className="font-medium text-sm">{opt.label}</p>
                  <p className={`text-xs mt-0.5 ${form.goal === opt.value ? "text-black/60" : "text-[#555]"}`}>
                    {opt.sub}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* CTA */}
      <div className="mt-4">
        <button
          onClick={step < TOTAL_STEPS ? next : handleFinish}
          disabled={!canContinue() || loading}
          className="w-full bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {step < TOTAL_STEPS ? (
            <>Continue <ChevronRight className="w-4 h-4" /></>
          ) : loading ? (
            "Saving…"
          ) : (
            "Let's go"
          )}
        </button>
      </div>
    </div>
  );
}
