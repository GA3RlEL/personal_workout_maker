"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import BodySilhouette, { MuscleGroup } from "@/components/BodySilhouette";
import { Sparkles, Plus, ChevronDown, X, Search, Loader } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { WgerExercise } from "@/lib/wger";
import type { Database } from "@/lib/database.types";

type Difficulty = Database["public"]["Enums"]["difficulty_type"];

type ExerciseItem = WgerExercise & {
  sets: number;
  reps_min: number;
  reps_max: number;
};


export default function CreatePage() {
  const router = useRouter();

  // shared
  const [aiMode, setAiMode] = useState(false);

  // manual mode
  const [name, setName] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<WgerExercise[]>([]);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // ai mode
  const [selected, setSelected] = useState<MuscleGroup[]>([]);
  const [aiGoal, setAiGoal] = useState("");
  const [aiDuration, setAiDuration] = useState(45);
  const [aiLevel, setAiLevel] = useState("intermediate");
  const [aiGenerating, setAiGenerating] = useState(false);

  const toggle = (g: MuscleGroup) =>
    setSelected((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );

  const generateWorkout = async () => {
    setAiGenerating(true);
    try {
      const res = await fetch("/api/workouts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: aiGoal,
          muscles: selected,
          duration: aiDuration,
          level: aiLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setName(data.name ?? "");
      setDifficulty(aiLevel as Difficulty);
      setExercises(
        (data.exercises ?? []).map((ex: ExerciseItem) => ({
          wger_id: 0,
          name: ex.name,
          muscle_group: ex.muscle_group,
          equipment: ex.equipment,
          category_name: "",
          sets: ex.sets ?? 3,
          reps_min: ex.reps_min ?? 8,
          reps_max: ex.reps_max ?? 12,
        }))
      );
      setAiMode(false);
    } catch (err) {
      console.error(err);
    } finally {
      setAiGenerating(false);
    }
  };

  // Debounced exercise search
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/exercises/search?term=${encodeURIComponent(searchQuery)}`
        );
        const data = await res.json();
        setSearchResults(data.results ?? []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
        setSearchQuery("");
        setSearchResults([]);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const addExercise = (ex: WgerExercise) => {
    setExercises((prev) => [...prev, { ...ex, sets: 3, reps_min: 8, reps_max: 12 }]);
    setSearchQuery("");
    setSearchResults([]);
    setShowSearch(false);
  };

  const removeExercise = (index: number) =>
    setExercises((prev) => prev.filter((_, i) => i !== index));

  const updateExercise = (index: number, patch: Partial<ExerciseItem>) =>
    setExercises((prev) =>
      prev.map((ex, i) => (i === index ? { ...ex, ...patch } : ex))
    );

  const saveWorkout = async () => {
    if (!name.trim() || exercises.length === 0 || saving) return;
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }

    // Upsert each exercise (by wger_id to avoid duplicates)
    const exerciseIds: string[] = [];
    for (const ex of exercises) {
      const { data: existing } = await supabase
        .from("exercises")
        .select("id")
        .eq("user_id", user.id)
        .eq("wger_id", ex.wger_id)
        .maybeSingle();

      if (existing) {
        exerciseIds.push(existing.id);
      } else {
        const { data: inserted } = await supabase
          .from("exercises")
          .insert({
            user_id: user.id,
            name: ex.name,
            muscle_group: ex.muscle_group,
            equipment: ex.equipment,
            wger_id: ex.wger_id,
          })
          .select("id")
          .single();
        if (inserted) exerciseIds.push(inserted.id);
      }
    }

    // Calculate estimated duration: total sets × 2.5 min, rounded to nearest 5
    const totalSets = exercises.reduce((sum, ex) => sum + ex.sets, 0);
    const estimated_duration_min = Math.max(5, Math.round((totalSets * 2.5) / 5) * 5);

    // Create workout template
    const { data: template } = await supabase
      .from("workout_templates")
      .insert({ user_id: user.id, name: name.trim(), difficulty, estimated_duration_min, is_public: isPublic })
      .select("id")
      .single();

    if (!template) { setSaving(false); return; }

    // Insert template exercises
    await supabase.from("template_exercises").insert(
      exercises.map((ex, i) => ({
        template_id: template.id,
        exercise_id: exerciseIds[i],
        order_index: i,
        target_sets: ex.sets,
        target_reps_min: ex.reps_min,
        target_reps_max: ex.reps_max,
      }))
    );

    router.push("/workouts");
  };

  return (
    <AppShell>
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-3xl font-semibold tracking-tight mb-2">
          Create Workout
        </h1>
        <p className="text-[#555] text-sm mb-8">
          Build manually or let AI do it for you.
        </p>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-8 bg-[#111] border border-[#222] rounded-2xl p-1">
          <button
            onClick={() => setAiMode(false)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              !aiMode ? "bg-white text-black" : "text-[#555]"
            }`}
          >
            Manual
          </button>
          <button
            onClick={() => setAiMode(true)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-1.5 ${
              aiMode ? "bg-white text-black" : "text-[#555]"
            }`}
          >
            <Sparkles size={14} />
            AI Generate
          </button>
        </div>

        {aiMode ? (
          /* ── AI Mode ── */
          <div className="flex flex-col gap-5">
            <div className="flex gap-3 items-start">
              <div className="flex-1 min-w-0">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                  Describe your goal
                </label>
                <textarea
                  rows={5}
                  value={aiGoal}
                  onChange={(e) => setAiGoal(e.target.value)}
                  placeholder="e.g. 45-min push day, intermediate, focused on upper body..."
                  className="w-full bg-[#111] border border-[#222] rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-[#333] outline-none resize-none focus:border-[#444] transition-colors"
                />
              </div>
              <div className="w-[130px] flex-shrink-0">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                  Muscles
                </label>
                <BodySilhouette selected={selected} onToggle={toggle} />
              </div>
            </div>

            {selected.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selected.map((g) => (
                  <button
                    key={g}
                    onClick={() => toggle(g)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white text-black"
                  >
                    {g} <X size={11} />
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                  Duration
                </label>
                <div className="relative bg-[#111] border border-[#222] rounded-xl px-4 py-3 flex items-center justify-between">
                  <select
                    value={aiDuration}
                    onChange={(e) => setAiDuration(Number(e.target.value))}
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  >
                    {[30, 45, 60, 75, 90].map((d) => (
                      <option key={d} value={d}>{d} min</option>
                    ))}
                  </select>
                  <span className="text-sm">{aiDuration} min</span>
                  <ChevronDown size={14} className="text-[#444]" />
                </div>
              </div>
              <div className="flex-1">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                  Level
                </label>
                <div className="relative bg-[#111] border border-[#222] rounded-xl px-4 py-3 flex items-center justify-between">
                  <select
                    value={aiLevel}
                    onChange={(e) => setAiLevel(e.target.value)}
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <span className="text-sm capitalize">{aiLevel}</span>
                  <ChevronDown size={14} className="text-[#444]" />
                </div>
              </div>
            </div>

            <button
              onClick={generateWorkout}
              disabled={aiGenerating}
              className="w-full bg-white text-black font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {aiGenerating ? (
                <Loader size={16} className="animate-spin" />
              ) : (
                <Sparkles size={16} />
              )}
              {aiGenerating ? "Generating..." : "Generate Workout"}
            </button>
          </div>
        ) : (
          /* ── Manual Mode ── */
          <div className="flex flex-col gap-6">
            {/* Workout name */}
            <div>
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                Workout name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Push Day A"
                className="w-full bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#333] outline-none focus:border-[#444] transition-colors"
              />
            </div>

            {/* Difficulty */}
            <div>
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                Difficulty
              </label>
              <div className="flex gap-2">
                {(["beginner", "intermediate", "advanced"] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium transition-colors border capitalize ${
                      difficulty === d
                        ? "bg-white text-black border-white"
                        : "border-[#222] text-[#555] hover:border-[#444]"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercises */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium">
                  Exercises
                </label>
                {exercises.length > 0 && (
                  <span className="flex items-center gap-1 bg-[#111] border border-[#222] rounded-full px-3 py-1 text-sm font-medium text-white">
                    ~{Math.max(5, Math.round((exercises.reduce((s, e) => s + e.sets, 0) * 2.5) / 5) * 5)} min
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-2 mt-0">
                {exercises.map((ex, i) => (
                  <div
                    key={i}
                    className="bg-[#111] border border-[#222] rounded-xl px-4 py-3 flex items-center gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{ex.name}</p>
                      <p className="text-xs text-[#555] mt-0.5 capitalize">
                        {ex.muscle_group} · {ex.equipment}
                      </p>
                    </div>

                    {/* Sets */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateExercise(i, { sets: Math.max(1, ex.sets - 1) })}
                        className="w-6 h-6 rounded-full border border-[#333] text-[#555] hover:text-white flex items-center justify-center text-sm leading-none"
                      >
                        −
                      </button>
                      <span className="text-sm w-6 text-center">{ex.sets}</span>
                      <button
                        onClick={() => updateExercise(i, { sets: ex.sets + 1 })}
                        className="w-6 h-6 rounded-full border border-[#333] text-[#555] hover:text-white flex items-center justify-center text-sm leading-none"
                      >
                        +
                      </button>
                    </div>

                    {/* Reps */}
                    <div className="flex items-center gap-1 text-xs text-[#555]">
                      <input
                        type="number"
                        value={ex.reps_min}
                        min={1}
                        onChange={(e) => updateExercise(i, { reps_min: Number(e.target.value) })}
                        className="w-10 text-center bg-[#1a1a1a] rounded-lg py-1 text-sm text-white outline-none focus:bg-[#222]"
                      />
                      <span>–</span>
                      <input
                        type="number"
                        value={ex.reps_max}
                        min={1}
                        onChange={(e) => updateExercise(i, { reps_max: Number(e.target.value) })}
                        className="w-10 text-center bg-[#1a1a1a] rounded-lg py-1 text-sm text-white outline-none focus:bg-[#222]"
                      />
                    </div>

                    <button
                      onClick={() => removeExercise(i)}
                      className="text-[#333] hover:text-white transition-colors ml-1"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                {/* Search / Add */}
                <div ref={searchRef} className="relative">
                  {showSearch ? (
                    <div className="bg-[#111] border border-[#333] rounded-xl overflow-hidden">
                      <div className="flex items-center gap-2 px-4 py-3 border-b border-[#1a1a1a]">
                        <Search size={14} className="text-[#555] flex-shrink-0" />
                        <input
                          autoFocus
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search exercises..."
                          className="flex-1 bg-transparent text-sm text-white placeholder:text-[#333] outline-none"
                        />
                        {searching && (
                          <Loader size={14} className="text-[#555] animate-spin flex-shrink-0" />
                        )}
                      </div>

                      {searchResults.length > 0 && (
                        <div className="max-h-52 overflow-y-auto">
                          {searchResults.map((ex) => (
                            <button
                              key={ex.wger_id}
                              onClick={() => addExercise(ex)}
                              className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/[0.04] transition-colors border-t border-[#1a1a1a] first:border-t-0 text-left"
                            >
                              <span className="text-sm">{ex.name}</span>
                              <span className="text-[10px] text-[#555] capitalize ml-3">
                                {ex.muscle_group}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
                        <p className="px-4 py-3 text-sm text-[#555]">No results for &quot;{searchQuery}&quot;</p>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowSearch(true)}
                      className="w-full border border-dashed border-[#333] rounded-xl px-4 py-3.5 flex items-center gap-2 text-[#444] hover:border-[#555] hover:text-[#666] transition-colors"
                    >
                      <Plus size={16} />
                      <span className="text-sm">Add exercise</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Share toggle */}
            <button
              onClick={() => setIsPublic((v) => !v)}
              className="flex items-center justify-between w-full bg-[#111] border border-[#222] rounded-xl px-4 py-3.5"
            >
              <div>
                <p className="text-sm font-medium text-left">Share with community</p>
                <p className="text-xs text-[#555] text-left mt-0.5">Others can find and clone this workout</p>
              </div>
              <div className={`w-11 h-6 rounded-full transition-colors flex-shrink-0 flex items-center px-0.5 ${isPublic ? "bg-white" : "bg-[#333]"}`}>
                <div className={`w-5 h-5 rounded-full transition-transform ${isPublic ? "translate-x-5 bg-black" : "translate-x-0 bg-[#666]"}`} />
              </div>
            </button>

            <button
              onClick={saveWorkout}
              disabled={!name.trim() || exercises.length === 0 || saving}
              className="w-full bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors mt-2 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving && <Loader size={16} className="animate-spin" />}
              Save Workout
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
