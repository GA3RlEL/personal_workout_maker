"use client";

import { useState } from "react";
import { ChevronLeft, Check, ChevronDown, Timer } from "lucide-react";
import Link from "next/link";

const exercises = [
  {
    name: "Bench Press",
    sets: [
      { reps: 10, weight: 80, done: true },
      { reps: 10, weight: 80, done: true },
      { reps: 8, weight: 82.5, done: false },
      { reps: 8, weight: 82.5, done: false },
    ],
  },
  {
    name: "Incline DB Press",
    sets: [
      { reps: 12, weight: 30, done: false },
      { reps: 12, weight: 30, done: false },
      { reps: 12, weight: 30, done: false },
    ],
  },
  {
    name: "Cable Fly",
    sets: [
      { reps: 15, weight: 15, done: false },
      { reps: 15, weight: 15, done: false },
      { reps: 15, weight: 15, done: false },
    ],
  },
];

export default function SessionPage() {
  const [activeExercise, setActiveExercise] = useState(0);

  const totalSets = exercises.reduce((acc, e) => acc + e.sets.length, 0);
  const doneSets = exercises.reduce(
    (acc, e) => acc + e.sets.filter((s) => s.done).length,
    0
  );
  const progress = (doneSets / totalSets) * 100;

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-4">
        <Link href="/" className="text-[#555] hover:text-white transition-colors">
          <ChevronLeft size={22} />
        </Link>
        <div className="text-center">
          <p className="font-semibold text-sm">Push Day A</p>
          <p className="text-[#555] text-xs">Exercise {activeExercise + 1} of {exercises.length}</p>
        </div>
        <div className="flex items-center gap-1.5 text-[#555]">
          <Timer size={14} />
          <span className="text-sm font-mono">24:13</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mx-5 mb-6 h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
        <div
          className="h-full bg-white rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Exercise selector */}
      <div className="flex gap-2 px-5 mb-6 overflow-x-auto pb-1 scrollbar-hide">
        {exercises.map((ex, i) => {
          const allDone = ex.sets.every((s) => s.done);
          const someDone = ex.sets.some((s) => s.done);
          return (
            <button
              key={ex.name}
              onClick={() => setActiveExercise(i)}
              className={`flex-shrink-0 px-3.5 py-2 rounded-full text-xs font-medium transition-colors border ${
                i === activeExercise
                  ? "bg-white text-black border-white"
                  : allDone
                  ? "border-[#333] text-[#555] bg-[#1a1a1a]"
                  : someDone
                  ? "border-[#333] text-[#888]"
                  : "border-[#222] text-[#555]"
              }`}
            >
              {allDone && i !== activeExercise ? "✓ " : ""}
              {ex.name}
            </button>
          );
        })}
      </div>

      {/* Current exercise */}
      <div className="flex-1 overflow-y-auto px-5">
        <div className="mb-5">
          <h2 className="text-2xl font-semibold mb-0.5">
            {exercises[activeExercise].name}
          </h2>
          <button className="flex items-center gap-1 text-xs text-[#555]">
            How to perform <ChevronDown size={12} />
          </button>
        </div>

        {/* Sets table */}
        <div className="bg-[#111] border border-[#222] rounded-2xl overflow-hidden mb-6">
          <div className="grid grid-cols-4 px-4 py-2.5 border-b border-[#1a1a1a]">
            {["Set", "Prev", "kg", "Reps"].map((h) => (
              <span key={h} className="text-[10px] text-[#444] uppercase tracking-widest text-center font-medium">
                {h}
              </span>
            ))}
          </div>
          {exercises[activeExercise].sets.map((set, i) => (
            <div
              key={i}
              className={`grid grid-cols-4 px-4 py-3.5 items-center ${
                i !== 0 ? "border-t border-[#1a1a1a]" : ""
              } ${set.done ? "opacity-40" : ""}`}
            >
              <span className="text-sm text-center text-[#555]">{i + 1}</span>
              <span className="text-xs text-center text-[#444]">
                {set.weight}×{set.reps}
              </span>
              <div className="flex justify-center">
                <input
                  defaultValue={set.weight}
                  className="w-14 text-center bg-[#1a1a1a] rounded-lg py-1.5 text-sm outline-none focus:bg-[#222]"
                />
              </div>
              <div className="flex justify-center">
                <input
                  defaultValue={set.reps}
                  className="w-14 text-center bg-[#1a1a1a] rounded-lg py-1.5 text-sm outline-none focus:bg-[#222]"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Complete set button */}
        <button className="w-full bg-white text-black font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors mb-4">
          <Check size={18} strokeWidth={2.5} />
          Log Set 3
        </button>

        {/* Rest timer hint */}
        <p className="text-center text-xs text-[#444] mb-8">
          Rest timer starts automatically after logging
        </p>
      </div>
    </div>
  );
}
