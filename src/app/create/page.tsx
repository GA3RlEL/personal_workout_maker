"use client";

import AppShell from "@/components/AppShell";
import BodySilhouette, { MuscleGroup } from "@/components/BodySilhouette";
import { Sparkles, Plus, ChevronDown, X } from "lucide-react";
import { useState } from "react";

const muscleGroups: MuscleGroup[] = [
  "Chest", "Back", "Shoulders", "Biceps", "Triceps", "Legs", "Core", "Glutes",
];

export default function CreatePage() {
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<MuscleGroup[]>([]);
  const [aiMode, setAiMode] = useState(false);

  const toggle = (g: MuscleGroup) =>
    setSelected((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );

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
          /* AI Mode */
          <div className="flex flex-col gap-5">
            {/* Description + silhouette side by side */}
            <div className="flex gap-3 items-start">
              {/* Left: textarea */}
              <div className="flex-1 min-w-0">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                  Describe your goal
                </label>
                <textarea
                  rows={5}
                  placeholder={"e.g. 45-min push day, intermediate, focused on upper body..."}
                  className="w-full bg-[#111] border border-[#222] rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-[#333] outline-none resize-none focus:border-[#444] transition-colors"
                />
              </div>

              {/* Right: body silhouette */}
              <div className="w-[130px] flex-shrink-0">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                  Muscles
                </label>
                <BodySilhouette selected={selected} onToggle={toggle} />
              </div>
            </div>

            {/* Selected muscles chips */}
            {selected.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selected.map((g) => (
                  <button
                    key={g}
                    onClick={() => toggle(g)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white text-black"
                  >
                    {g}
                    <X size={11} />
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                  Duration
                </label>
                <div className="bg-[#111] border border-[#222] rounded-xl px-4 py-3 flex items-center justify-between">
                  <span className="text-sm">45 min</span>
                  <ChevronDown size={14} className="text-[#444]" />
                </div>
              </div>
              <div className="flex-1">
                <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                  Level
                </label>
                <div className="bg-[#111] border border-[#222] rounded-xl px-4 py-3 flex items-center justify-between">
                  <span className="text-sm">Intermediate</span>
                  <ChevronDown size={14} className="text-[#444]" />
                </div>
              </div>
            </div>

            <button className="w-full bg-white text-black font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors mt-2">
              <Sparkles size={16} />
              Generate Workout
            </button>
          </div>
        ) : (
          /* Manual Mode */
          <div className="flex flex-col gap-5">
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

            <div>
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                Target muscles
              </label>
              <div className="flex flex-wrap gap-2">
                {muscleGroups.map((g) => (
                  <button
                    key={g}
                    onClick={() => toggle(g)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                      selected.includes(g)
                        ? "bg-white text-black border-white"
                        : "border-[#222] text-[#555] hover:border-[#444]"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercises placeholder */}
            <div>
              <label className="text-xs text-[#555] uppercase tracking-widest font-medium block mb-2">
                Exercises
              </label>
              <div className="flex flex-col gap-2">
                {["Bench Press", "Incline DB Press"].map((ex) => (
                  <div
                    key={ex}
                    className="bg-[#111] border border-[#222] rounded-xl px-4 py-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium">{ex}</p>
                      <p className="text-xs text-[#555]">4 sets · 8–12 reps</p>
                    </div>
                    <button className="text-[#333] hover:text-white transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <button className="border border-dashed border-[#333] rounded-xl px-4 py-3.5 flex items-center gap-2 text-[#444] hover:border-[#555] hover:text-[#666] transition-colors">
                  <Plus size={16} />
                  <span className="text-sm">Add exercise</span>
                </button>
              </div>
            </div>

            <button className="w-full bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors mt-2">
              Save Workout
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
