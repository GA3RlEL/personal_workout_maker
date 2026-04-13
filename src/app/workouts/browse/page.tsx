"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { ArrowLeft, Search, Clock, Dumbbell, Star } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type Difficulty = Database["public"]["Enums"]["difficulty_type"];
type MuscleGroup = Database["public"]["Enums"]["muscle_group_type"];

type PublicWorkout = {
  id: string;
  name: string;
  difficulty: Difficulty;
  estimated_duration_min: number | null;
  muscleGroups: MuscleGroup[];
  exerciseCount: number;
  starCount: number;
};

const MUSCLE_GROUPS: MuscleGroup[] = [
  "chest", "back", "shoulders", "biceps", "triceps",
  "legs", "glutes", "core", "cardio",
];

const DURATIONS = [
  { label: "< 30 min", max: 30 },
  { label: "30–45 min", min: 30, max: 45 },
  { label: "45–60 min", min: 45, max: 60 },
  { label: "60+ min", min: 60 },
];

const difficultyColor: Record<Difficulty, string> = {
  beginner: "text-green-400",
  intermediate: "text-yellow-400",
  advanced: "text-red-400",
};

export default function BrowsePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [allWorkouts, setAllWorkouts] = useState<PublicWorkout[]>([]);

  const [search, setSearch] = useState("");
  const [filterMuscles, setFilterMuscles] = useState<MuscleGroup[]>([]);
  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | null>(null);
  const [filterDuration, setFilterDuration] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("workout_templates")
        .select(`
          id, name, difficulty, estimated_duration_min,
          template_exercises ( exercises ( muscle_group ) )
        `)
        .eq("is_public", true)
        .order("created_at", { ascending: false });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: starsData } = await (supabase as any)
        .from("workout_stars")
        .select("template_id");
      const starsByTemplate: Record<string, number> = {};
      for (const s of (starsData as { template_id: string }[] | null) ?? []) {
        starsByTemplate[s.template_id] = (starsByTemplate[s.template_id] ?? 0) + 1;
      }

      if (data) {
        const workouts: PublicWorkout[] = data.map((w) => {
          const muscles = Array.from(
            new Set(
              (w.template_exercises as { exercises: { muscle_group: MuscleGroup } }[])
                .map((te) => te.exercises.muscle_group)
            )
          );
          return {
            id: w.id,
            name: w.name,
            difficulty: w.difficulty,
            estimated_duration_min: w.estimated_duration_min,
            muscleGroups: muscles,
            exerciseCount: w.template_exercises.length,
            starCount: starsByTemplate[w.id] ?? 0,
          };
        });
        setAllWorkouts(workouts);
      }
      setLoading(false);
    };
    load();
  }, []);

  const toggleMuscle = (m: MuscleGroup) =>
    setFilterMuscles((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    );

  const filtered = allWorkouts.filter((w) => {
    if (search && !w.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterDifficulty && w.difficulty !== filterDifficulty) return false;
    if (filterMuscles.length > 0 && !filterMuscles.every((m) => w.muscleGroups.includes(m))) return false;
    if (filterDuration !== null) {
      const dur = DURATIONS[filterDuration];
      const d = w.estimated_duration_min ?? 0;
      if (dur.min !== undefined && d < dur.min) return false;
      if (dur.max !== undefined && d >= dur.max) return false;
    }
    return true;
  });

  return (
    <AppShell>
      <div className="px-5 pt-12 pb-6">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-full border border-[#222] flex items-center justify-center text-[#555] hover:text-white hover:border-[#444] transition-colors flex-shrink-0"
          >
            <ArrowLeft size={16} />
          </button>
          <h1 className="text-2xl font-semibold tracking-tight">Browse Workouts</h1>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-[#111] border border-[#222] rounded-xl px-4 py-3 mb-5">
          <Search size={14} className="text-[#555] flex-shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-[#333] outline-none"
          />
        </div>

        {/* Difficulty filter */}
        <div className="mb-4">
          <p className="text-xs text-[#555] uppercase tracking-widest font-medium mb-2">Difficulty</p>
          <div className="flex gap-2">
            {(["beginner", "intermediate", "advanced"] as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => setFilterDifficulty(filterDifficulty === d ? null : d)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium transition-colors border capitalize ${
                  filterDifficulty === d
                    ? "bg-white text-black border-white"
                    : "border-[#222] text-[#555] hover:border-[#444]"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Duration filter */}
        <div className="mb-4">
          <p className="text-xs text-[#555] uppercase tracking-widest font-medium mb-2">Duration</p>
          <div className="flex gap-2 flex-wrap">
            {DURATIONS.map((d, i) => (
              <button
                key={i}
                onClick={() => setFilterDuration(filterDuration === i ? null : i)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  filterDuration === i
                    ? "bg-white text-black border-white"
                    : "border-[#222] text-[#555] hover:border-[#444]"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Muscle group filter */}
        <div className="mb-6">
          <p className="text-xs text-[#555] uppercase tracking-widest font-medium mb-2">Muscles</p>
          <div className="flex gap-2 flex-wrap">
            {MUSCLE_GROUPS.map((m) => (
              <button
                key={m}
                onClick={() => toggleMuscle(m)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border capitalize ${
                  filterMuscles.includes(m)
                    ? "bg-white text-black border-white"
                    : "border-[#222] text-[#555] hover:border-[#444]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div>
          <p className="text-xs text-[#555] uppercase tracking-widest font-medium mb-3">
            {loading ? "Loading..." : `${filtered.length} workout${filtered.length !== 1 ? "s" : ""}`}
          </p>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 rounded-full border-2 border-[#333] border-t-white animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-[#111] border border-[#222] rounded-xl px-4 py-6 text-center text-[#555] text-sm">
              No workouts match your filters.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map((w) => (
                <button
                  key={w.id}
                  onClick={() => router.push(`/workouts/${w.id}`)}
                  className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 text-left hover:border-[#333] transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-medium text-sm">{w.name}</p>
                    <span className={`text-xs font-medium capitalize ml-2 flex-shrink-0 ${difficultyColor[w.difficulty]}`}>
                      {w.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Dumbbell size={11} className="text-[#555]" />
                      <span className="text-xs text-[#555]">{w.exerciseCount} exercises</span>
                    </div>
                    {w.estimated_duration_min && (
                      <div className="flex items-center gap-1">
                        <Clock size={11} className="text-[#555]" />
                        <span className="text-xs text-[#555]">~{w.estimated_duration_min} min</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Star size={11} className="text-[#555]" />
                      <span className="text-xs text-[#555]">{w.starCount}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
