import AppShell from "@/components/AppShell";
import { Flame, TrendingUp, Clock, ChevronRight } from "lucide-react";

const recentWorkouts = [
  { name: "Push Day A", duration: "42 min", date: "Today", sets: 18 },
  { name: "Leg Press Focus", duration: "55 min", date: "Yesterday", sets: 22 },
  { name: "Pull Day B", duration: "38 min", date: "Mon", sets: 16 },
];

const stats = [
  { label: "Streak", value: "7", unit: "days", icon: Flame },
  { label: "This week", value: "4", unit: "workouts", icon: TrendingUp },
  { label: "Avg time", value: "48", unit: "min", icon: Clock },
];

export default function HomePage() {
  return (
    <AppShell>
      <div className="px-5 pt-12 pb-4">
        {/* Header */}
        <div className="mb-8">
          <p className="text-[#555] text-sm font-medium tracking-widest uppercase mb-1">
            Monday, 7 Apr
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Hey, Gabriel 👋
          </h1>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {stats.map(({ label, value, unit, icon: Icon }) => (
            <div
              key={label}
              className="bg-[#111] border border-[#222] rounded-2xl p-4 flex flex-col gap-1"
            >
              <Icon size={16} className="text-[#555]" />
              <span className="text-2xl font-bold">{value}</span>
              <span className="text-[10px] text-[#555] uppercase tracking-wider leading-tight">
                {unit}
              </span>
            </div>
          ))}
        </div>

        {/* Today's plan */}
        <div className="mb-8">
          <h2 className="text-xs text-[#555] uppercase tracking-widest mb-3 font-medium">
            Today&apos;s plan
          </h2>
          <div className="bg-[#111] border border-[#222] rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="font-semibold text-lg">Push Day A</p>
              <p className="text-[#555] text-sm mt-0.5">6 exercises · ~45 min</p>
            </div>
            <button className="bg-white text-black text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-neutral-200 transition-colors">
              Start
            </button>
          </div>
        </div>

        {/* Recent workouts */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium">
              Recent
            </h2>
            <button className="text-xs text-[#555] flex items-center gap-0.5 hover:text-white transition-colors">
              See all <ChevronRight size={12} />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {recentWorkouts.map((w) => (
              <div
                key={w.name}
                className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-sm">{w.name}</p>
                  <p className="text-[#555] text-xs mt-0.5">
                    {w.sets} sets · {w.duration}
                  </p>
                </div>
                <span className="text-[#444] text-xs">{w.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
