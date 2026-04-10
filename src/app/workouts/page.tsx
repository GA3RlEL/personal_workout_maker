"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Dumbbell, Clock, ChevronRight, Zap } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type Program = Database["public"]["Tables"]["programs"]["Row"];

type WorkoutTemplate = Database["public"]["Tables"]["workout_templates"]["Row"] & {
  template_exercises: { count: number }[];
};

const categoryLabel: Record<string, string> = {
  push: "Push",
  pull: "Pull",
  legs: "Legs",
  upper: "Upper",
  lower: "Lower",
  full_body: "Full Body",
  cardio: "Cardio",
  other: "Other",
};

const tagLabel: Record<string, string> = {
  hypertrophy: "Hypertrophy",
  strength: "Strength",
  endurance: "Endurance",
  weight_loss: "Weight Loss",
  maintenance: "Maintenance",
  other: "Other",
};

export default function WorkoutsPage() {
  const [loading, setLoading] = useState(true);
  const [activeProgram, setActiveProgram] = useState<Program | null>(null);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [programRes, templatesRes] = await Promise.all([
        supabase
          .from("programs")
          .select("*")
          .eq("user_id", user.id)
          .eq("is_active", true)
          .maybeSingle(),

        supabase
          .from("workout_templates")
          .select("*, template_exercises(count)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ]);

      if (programRes.data) setActiveProgram(programRes.data);
      if (templatesRes.data) setTemplates(templatesRes.data as WorkoutTemplate[]);

      setLoading(false);
    };

    load();
  }, []);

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
        <h1 className="text-3xl font-semibold tracking-tight mb-8">Workouts</h1>

        {/* Active program */}
        <div className="mb-8">
          <h2 className="text-xs text-[#555] uppercase tracking-widest mb-3 font-medium">
            Active Program
          </h2>
          {activeProgram ? (
            <div className="bg-[#111] border border-[#333] rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.03] rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Zap size={12} className="text-white" />
                    <span className="text-[10px] text-white uppercase tracking-widest font-semibold">
                      Active
                    </span>
                  </div>
                  <p className="font-semibold text-lg">{activeProgram.name}</p>
                  <p className="text-[#555] text-xs mt-0.5">
                    {tagLabel[activeProgram.tag] ?? activeProgram.tag}
                  </p>
                </div>
                <ChevronRight size={18} className="text-[#444] mt-1" />
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-1.5">
                  <Dumbbell size={12} className="text-[#555]" />
                  <span className="text-xs text-[#888]">
                    {activeProgram.days_per_week} days/wk
                  </span>
                </div>
                {activeProgram.duration_weeks && (
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} className="text-[#555]" />
                    <span className="text-xs text-[#888]">
                      {activeProgram.duration_weeks} weeks
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#111] border border-[#222] rounded-2xl p-5 flex items-center justify-between">
              <p className="text-[#555] text-sm">No active program</p>
              <button className="border border-[#333] text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:border-[#555] transition-colors">
                Browse
              </button>
            </div>
          )}
        </div>

        {/* All workouts */}
        <div>
          <h2 className="text-xs text-[#555] uppercase tracking-widest mb-3 font-medium">
            All Workouts
          </h2>
          {templates.length === 0 ? (
            <div className="bg-[#111] border border-[#222] rounded-xl px-4 py-5 text-center text-[#555] text-sm">
              No workouts yet — create your first one!
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {templates.map((t) => (
                <div
                  key={t.id}
                  className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider text-white bg-white/10">
                      {categoryLabel[t.category] ?? t.category}
                    </span>
                    <div>
                      <p className="font-medium text-sm">{t.name}</p>
                      <p className="text-[#555] text-xs">
                        {t.template_exercises?.[0]?.count ?? 0} exercises
                        {t.estimated_duration_min
                          ? ` · ~${t.estimated_duration_min} min`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-[#333]" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
