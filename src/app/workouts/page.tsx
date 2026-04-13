"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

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

export default function WorkoutsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: templatesRes } = await supabase
        .from("workout_templates")
        .select("*, template_exercises(count)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (templatesRes) setTemplates(templatesRes as WorkoutTemplate[]);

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

        {/* All workouts */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium">
              My Workouts
            </h2>
            <button
              onClick={() => router.push("/workouts/browse")}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#444] text-xs text-white hover:bg-white hover:text-black transition-colors"
            >
              Browse community →
            </button>
          </div>
          {templates.length === 0 ? (
            <div className="bg-[#111] border border-[#222] rounded-xl px-4 py-5 text-center text-[#555] text-sm">
              No workouts yet — create your first one!
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => router.push(`/workouts/${t.id}`)}
                  className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 flex items-center justify-between w-full text-left hover:border-[#333] transition-colors"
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
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
