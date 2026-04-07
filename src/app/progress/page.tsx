import AppShell from "@/components/AppShell";
import { TrendingUp, Award, Calendar } from "lucide-react";

const weekDays = ["M", "T", "W", "T", "F", "S", "S"];
const weekActivity = [true, true, false, true, true, false, false];

const prs = [
  { exercise: "Bench Press", value: "100 kg", date: "2 days ago" },
  { exercise: "Squat", value: "130 kg", date: "1 week ago" },
  { exercise: "Deadlift", value: "160 kg", date: "2 weeks ago" },
];

const volumeData = [40, 55, 30, 70, 65, 80, 60, 75, 85, 70, 90, 78];
const maxVol = Math.max(...volumeData);

export default function ProgressPage() {
  return (
    <AppShell>
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-3xl font-semibold tracking-tight mb-8">Progress</h1>

        {/* Weekly calendar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium">
              This week
            </h2>
            <span className="text-xs text-[#555]">4 / 6 workouts</span>
          </div>
          <div className="bg-[#111] border border-[#222] rounded-2xl p-4">
            <div className="flex justify-between">
              {weekDays.map((day, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <span className="text-[10px] text-[#444] uppercase">{day}</span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      weekActivity[i]
                        ? "bg-white"
                        : "border border-[#222]"
                    }`}
                  >
                    {weekActivity[i] && (
                      <div className="w-2 h-2 rounded-full bg-black" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Volume chart */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium">
              Monthly volume
            </h2>
            <div className="flex items-center gap-1 text-xs text-white">
              <TrendingUp size={12} />
              <span>+12%</span>
            </div>
          </div>
          <div className="bg-[#111] border border-[#222] rounded-2xl p-4">
            <div className="flex items-end gap-1.5 h-24">
              {volumeData.map((v, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-sm transition-all"
                  style={{
                    height: `${(v / maxVol) * 100}%`,
                    background:
                      i === volumeData.length - 1
                        ? "white"
                        : `rgba(255,255,255,${0.1 + (v / maxVol) * 0.3})`,
                  }}
                />
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[10px] text-[#444]">Mar</span>
              <span className="text-[10px] text-[#444]">Apr</span>
            </div>
          </div>
        </div>

        {/* PRs */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Award size={12} className="text-[#555]" />
            <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium">
              Personal Records
            </h2>
          </div>
          <div className="flex flex-col gap-2">
            {prs.map((pr) => (
              <div
                key={pr.exercise}
                className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-sm">{pr.exercise}</p>
                  <p className="text-xs text-[#555] mt-0.5">{pr.date}</p>
                </div>
                <span className="text-white font-semibold text-sm">{pr.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Total stats */}
        <div>
          <h2 className="text-xs text-[#555] uppercase tracking-widest mb-3 font-medium">
            All time
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Workouts", value: "124", icon: Calendar },
              { label: "Total volume", value: "48 t", icon: TrendingUp },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="bg-[#111] border border-[#222] rounded-2xl p-4"
              >
                <Icon size={16} className="text-[#555] mb-2" />
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-[10px] text-[#555] uppercase tracking-wider mt-0.5">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
