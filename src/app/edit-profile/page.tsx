"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { ChevronLeft, Save, Armchair, Footprints, Bike, Dumbbell, TrendingDown, Minus, TrendingUp, User, UserRound, Users, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
type ActivityLevel = "sedentary" | "light" | "moderate" | "active";
type Goal = "lose" | "maintain" | "gain";
type Gender = "male" | "female" | "other";

const activityOptions: { value: ActivityLevel; label: string; icon: React.ReactNode }[] = [
  { value: "sedentary", label: "Sedentary", icon: <Armchair className="w-5 h-5" /> },
  { value: "light", label: "Light", icon: <Footprints className="w-5 h-5" /> },
  { value: "moderate", label: "Moderate", icon: <Bike className="w-5 h-5" /> },
  { value: "active", label: "Very active", icon: <Dumbbell className="w-5 h-5" /> },
];

const goalOptions: { value: Goal; label: string; icon: React.ReactNode }[] = [
  { value: "lose", label: "Lose weight", icon: <TrendingDown className="w-5 h-5" /> },
  { value: "maintain", label: "Maintain", icon: <Minus className="w-5 h-5" /> },
  { value: "gain", label: "Build muscle", icon: <TrendingUp className="w-5 h-5" /> },
];

interface FormState {
  firstName: string;
  lastName: string;
  age: string;
  gender: Gender | "";
  weightKg: string;
  heightCm: string;
  activity: ActivityLevel | "";
  goal: Goal | "";
}

const fieldError = (field: "age" | "weightKg" | "heightCm", value: string): string | null => {
  if (value === "") return null;
  const v = Number(value);
  if (field === "age" && (v < 1 || v > 120)) return "Valid range: 1–120";
  if (field === "weightKg" && (v < 20 || v > 500)) return "Valid range: 20–500 kg";
  if (field === "heightCm" && (v < 50 || v > 300)) return "Valid range: 50–300 cm";
  return null;
};

export default function EditProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>({
    firstName: "",
    lastName: "",
    age: "",
    gender: "",
    weightKg: "",
    heightCm: "",
    activity: "",
    goal: "",
  });

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setUserId(user.id);

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) {
        setForm({
          firstName: data.first_name ?? "",
          lastName: data.last_name ?? "",
          age: data.age?.toString() ?? "",
          gender: (data.gender as Gender) ?? "",
          weightKg: data.weight_kg?.toString() ?? "",
          heightCm: data.height_cm?.toString() ?? "",
          activity: (data.activity_level as ActivityLevel) ?? "",
          goal: (data.goal as Goal) ?? "",
        });
      }

      setLoading(false);
    };

    load();
  }, []);

  const hasErrors =
    !!fieldError("age", form.age) ||
    !!fieldError("weightKg", form.weightKg) ||
    !!fieldError("heightCm", form.heightCm);

  const handleSave = async () => {
    if (!userId || hasErrors) return;
    setSaving(true);
    setError(null);

    const update: ProfileUpdate = {
      first_name: form.firstName.trim() || null,
      last_name: form.lastName.trim() || null,
      age: form.age ? Number(form.age) : null,
      gender: form.gender || null,
      weight_kg: form.weightKg ? Number(form.weightKg) : null,
      height_cm: form.heightCm ? Number(form.heightCm) : null,
      activity_level: form.activity || null,
      goal: form.goal || null,
    };

    const { error } = await supabase.from("profiles").update(update).eq("id", userId);

    if (error) {
      setError("Failed to save changes. Please try again.");
    } else {
      router.push("/profile");
    }

    setSaving(false);
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure you want to delete your account? This cannot be undone.")) return;
    setDeleting(true);
    const res = await fetch("/api/account/delete", { method: "DELETE" });
    if (res.ok) {
      await supabase.auth.signOut();
      router.push("/login?deleted=1");
    } else {
      setError("Failed to delete account. Please try again.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 rounded-full border-2 border-[#333] border-t-white animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="px-5 pt-12 pb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 text-[#555] hover:text-white transition-colors text-sm"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-lg font-semibold">Edit Profile</h1>
          <button
            onClick={handleSave}
            disabled={saving || hasErrors}
            className="flex items-center gap-1.5 bg-white text-black text-sm font-semibold px-4 py-2 rounded-full hover:bg-neutral-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving…" : "Save"}
          </button>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Personal info */}
        <div className="mb-6">
          <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium mb-3 px-1">Personal</h2>
          <div className="bg-[#111] border border-[#222] rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex flex-col gap-1 flex-1">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium">First name</label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => set("firstName", e.target.value)}
                  placeholder="John"
                  className="bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Last name</label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => set("lastName", e.target.value)}
                  placeholder="Doe"
                  className="bg-[#0a0a0a] border border-[#222] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none focus:border-[#444] transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Age</label>
              <input
                type="number"
                inputMode="numeric"
                value={form.age}
                onChange={(e) => set("age", e.target.value)}
                placeholder="e.g. 25"
                className={`bg-[#0a0a0a] border rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#555] focus:outline-none transition-colors ${fieldError("age", form.age) ? "border-red-500/60 focus:border-red-500" : "border-[#222] focus:border-[#444]"}`}
              />
              {fieldError("age", form.age) && <p className="text-xs text-red-400 mt-0.5">{fieldError("age", form.age)}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Gender</label>
              <div className="flex gap-3">
                {([
                  { value: "male", label: "Male", icon: <User className="w-5 h-5" /> },
                  { value: "female", label: "Female", icon: <UserRound className="w-5 h-5" /> },
                  { value: "other", label: "Other", icon: <Users className="w-5 h-5" /> },
                ] as { value: Gender; label: string; icon: React.ReactNode }[]).map(({ value: g, label, icon }) => {
                  const active = form.gender === g;
                  return (
                    <button
                      key={g}
                      onClick={() => set("gender", g)}
                      className={`flex-1 flex flex-col items-center gap-2 py-4 rounded-2xl border transition-colors ${
                        active ? "bg-white text-black border-white" : "bg-[#0a0a0a] text-[#555] border-[#222] hover:text-white hover:border-[#444]"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${active ? "bg-black/10" : "bg-[#1a1a1a]"}`}>
                        {icon}
                      </div>
                      <span className="text-[11px] font-medium">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Body stats */}
        <div className="mb-6">
          <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium mb-3 px-1">Body stats</h2>
          <div className="bg-[#111] border border-[#222] rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Weight (kg)</label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  value={form.weightKg}
                  onChange={(e) => set("weightKg", e.target.value)}
                  placeholder="e.g. 75"
                  className={`w-full bg-[#0a0a0a] border rounded-xl px-4 py-3 pr-14 text-white text-sm placeholder:text-[#555] focus:outline-none transition-colors ${fieldError("weightKg", form.weightKg) ? "border-red-500/60 focus:border-red-500" : "border-[#222] focus:border-[#444]"}`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] text-sm">kg</span>
              </div>
              {fieldError("weightKg", form.weightKg) && <p className="text-xs text-red-400 mt-0.5">{fieldError("weightKg", form.weightKg)}</p>}
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium">Height (cm)</label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  value={form.heightCm}
                  onChange={(e) => set("heightCm", e.target.value)}
                  placeholder="e.g. 178"
                  className={`w-full bg-[#0a0a0a] border rounded-xl px-4 py-3 pr-14 text-white text-sm placeholder:text-[#555] focus:outline-none transition-colors ${fieldError("heightCm", form.heightCm) ? "border-red-500/60 focus:border-red-500" : "border-[#222] focus:border-[#444]"}`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] text-sm">cm</span>
              </div>
              {fieldError("heightCm", form.heightCm) && <p className="text-xs text-red-400 mt-0.5">{fieldError("heightCm", form.heightCm)}</p>}
            </div>
          </div>
        </div>

        {/* Activity */}
        <div className="mb-6">
          <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium mb-3 px-1">Activity level</h2>
          <div className="grid grid-cols-4 gap-3">
            {activityOptions.map(({ value, label, icon }) => {
              const active = form.activity === value;
              return (
                <button
                  key={value}
                  onClick={() => set("activity", value)}
                  className={`flex flex-col items-center gap-2 py-4 rounded-2xl border transition-colors ${
                    active ? "bg-white text-black border-white" : "bg-[#111] text-[#555] border-[#222] hover:text-white hover:border-[#444]"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${active ? "bg-black/10" : "bg-[#1a1a1a]"}`}>
                    {icon}
                  </div>
                  <span className="text-[11px] font-medium leading-tight text-center px-1">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Goal */}
        <div className="mb-6">
          <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium mb-3 px-1">Goal</h2>
          <div className="grid grid-cols-3 gap-3">
            {goalOptions.map(({ value, label, icon }) => {
              const active = form.goal === value;
              return (
                <button
                  key={value}
                  onClick={() => set("goal", value)}
                  className={`flex flex-col items-center gap-2 py-4 rounded-2xl border transition-colors ${
                    active ? "bg-white text-black border-white" : "bg-[#111] text-[#555] border-[#222] hover:text-white hover:border-[#444]"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${active ? "bg-black/10" : "bg-[#1a1a1a]"}`}>
                    {icon}
                  </div>
                  <span className="text-[11px] font-medium leading-tight text-center px-1">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving || hasErrors}
          className="w-full bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2 mb-3"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving…" : "Save changes"}
        </button>

        {/* Delete account */}
        <button
          onClick={handleDeleteAccount}
          disabled={deleting}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-red-900/20 border border-red-900/50 text-red-500 text-sm font-medium hover:bg-red-900/30 transition-colors disabled:opacity-50 mb-4"
        >
          <Trash2 size={14} />
          {deleting ? "Deleting…" : "Delete account"}
        </button>
      </div>
    </AppShell>
  );
}
