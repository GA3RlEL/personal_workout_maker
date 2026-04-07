import AppShell from "@/components/AppShell";
import { Dumbbell, Clock, ChevronRight, Zap } from "lucide-react";

const programs = [
  {
    name: "PPL — 6 Day Split",
    tag: "Hypertrophy",
    days: 6,
    weeks: 8,
    active: true,
  },
  {
    name: "Upper / Lower",
    tag: "Strength",
    days: 4,
    weeks: 12,
    active: false,
  },
];

const allWorkouts = [
  { name: "Push Day A", exercises: 6, duration: "~45 min", category: "Push" },
  { name: "Pull Day A", exercises: 7, duration: "~50 min", category: "Pull" },
  { name: "Leg Day A", exercises: 8, duration: "~60 min", category: "Legs" },
  { name: "Push Day B", exercises: 6, duration: "~40 min", category: "Push" },
  { name: "Pull Day B", exercises: 6, duration: "~45 min", category: "Pull" },
  { name: "Leg Day B", exercises: 7, duration: "~55 min", category: "Legs" },
];

const categoryColors: Record<string, string> = {
  Push: "text-white bg-white/10",
  Pull: "text-white bg-white/10",
  Legs: "text-white bg-white/10",
};

export default function WorkoutsPage() {
  return (
    <AppShell>
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-3xl font-semibold tracking-tight mb-8">Workouts</h1>

        {/* Active program */}
        <div className="mb-8">
          <h2 className="text-xs text-[#555] uppercase tracking-widest mb-3 font-medium">
            Active Program
          </h2>
          {programs
            .filter((p) => p.active)
            .map((p) => (
              <div
                key={p.name}
                className="bg-[#111] border border-[#333] rounded-2xl p-5 relative overflow-hidden"
              >
                {/* subtle glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.03] rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Zap size={12} className="text-white" />
                      <span className="text-[10px] text-white uppercase tracking-widest font-semibold">
                        Active
                      </span>
                    </div>
                    <p className="font-semibold text-lg">{p.name}</p>
                    <p className="text-[#555] text-xs mt-0.5">{p.tag}</p>
                  </div>
                  <ChevronRight size={18} className="text-[#444] mt-1" />
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5">
                    <Dumbbell size={12} className="text-[#555]" />
                    <span className="text-xs text-[#888]">{p.days} days/wk</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} className="text-[#555]" />
                    <span className="text-xs text-[#888]">{p.weeks} weeks</span>
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* All workouts */}
        <div>
          <h2 className="text-xs text-[#555] uppercase tracking-widest mb-3 font-medium">
            All Workouts
          </h2>
          <div className="flex flex-col gap-2">
            {allWorkouts.map((w) => (
              <div
                key={w.name}
                className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      categoryColors[w.category]
                    }`}
                  >
                    {w.category}
                  </span>
                  <div>
                    <p className="font-medium text-sm">{w.name}</p>
                    <p className="text-[#555] text-xs">
                      {w.exercises} exercises · {w.duration}
                    </p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#333]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
