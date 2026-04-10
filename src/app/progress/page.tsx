"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { TrendingUp, Award, Calendar } from "lucide-react";
import { supabase } from "@/lib/supabase";

type SessionRow = { id: string; started_at: string; finished_at: string | null };

type SetRow = {
  weight_kg: number | null;
  reps: number | null;
  logged_at: string;
  exercise_id: string;
  exercises: { name: string } | null;
};

type PR = { name: string; weight: number; date: string };
type WeekBar = { label: string; volume: number };

// Returns the ISO date string (YYYY-MM-DD) of the Monday of the given date's week
function getMondayOf(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function buildWeekBars(sets: SetRow[]): WeekBar[] {
  const now = new Date();
  const bars: WeekBar[] = [];

  for (let i = 7; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i * 7);
    const weekStart = getMondayOf(d);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const volume = sets
      .filter((s) => {
        const t = s.logged_at.slice(0, 10);
        return t >= weekStart && t < weekEnd.toISOString().slice(0, 10);
      })
      .reduce((acc, s) => acc + (s.weight_kg ?? 0) * (s.reps ?? 0), 0);

    const monthLabel = new Date(weekStart).toLocaleDateString("en-US", {
      month: "short",
    });
    bars.push({ label: monthLabel, volume });
  }

  return bars;
}

function buildPRs(sets: SetRow[]): PR[] {
  const map = new Map<string, PR>();

  for (const s of sets) {
    if (!s.exercises?.name || !s.weight_kg) continue;
    const existing = map.get(s.exercise_id);
    if (!existing || s.weight_kg > existing.weight) {
      map.set(s.exercise_id, {
        name: s.exercises.name,
        weight: s.weight_kg,
        date: s.logged_at,
      });
    }
  }

  return Array.from(map.values())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
}

function formatPRDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return "1 week ago";
  return `${Math.floor(diffDays / 7)} weeks ago`;
}

function formatVolume(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)} t`;
  return `${Math.round(kg)} kg`;
}

export default function ProgressPage() {
  const [loading, setLoading] = useState(true);
  const [weekActivity, setWeekActivity] = useState<boolean[]>(Array(7).fill(false));
  const [weekDone, setWeekDone] = useState(0);
  const [weekBars, setWeekBars] = useState<WeekBar[]>([]);
  const [prs, setPRs] = useState<PR[]>([]);
  const [totalSessions, setTotalSessions] = useState(0);
  const [totalVolume, setTotalVolume] = useState(0);

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [sessionsRes, setsRes] = await Promise.all([
        supabase
          .from("workout_sessions")
          .select("id, started_at, finished_at")
          .eq("user_id", user.id)
          .not("finished_at", "is", null),

        supabase
          .from("session_sets")
          .select("weight_kg, reps, logged_at, exercise_id, exercises(name)")
          .not("weight_kg", "is", null),
      ]);

      const sessions: SessionRow[] = sessionsRes.data ?? [];
      const sets = (setsRes.data ?? []) as SetRow[];

      // Weekly activity (Mon–Sun of current week)
      const now = new Date();
      const monday = getMondayOf(now);
      const activity = Array(7).fill(false);
      let doneCount = 0;

      for (const s of sessions) {
        const date = s.started_at.slice(0, 10);
        if (date >= monday) {
          const dayOfWeek = new Date(s.started_at).getDay();
          const idx = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
          if (!activity[idx]) {
            activity[idx] = true;
            doneCount++;
          }
        }
      }

      setWeekActivity(activity);
      setWeekDone(doneCount);
      setTotalSessions(sessions.length);
      setWeekBars(buildWeekBars(sets));
      setPRs(buildPRs(sets));
      setTotalVolume(
        sets.reduce((acc, s) => acc + (s.weight_kg ?? 0) * (s.reps ?? 0), 0)
      );

      setLoading(false);
    };

    load();
  }, []);

  const weekDays = ["M", "T", "W", "T", "F", "S", "S"];
  const maxVol = Math.max(...weekBars.map((b) => b.volume), 1);

  // Volume trend: compare last week vs previous week
  const lastWeekVol = weekBars[7]?.volume ?? 0;
  const prevWeekVol = weekBars[6]?.volume ?? 0;
  const volTrend =
    prevWeekVol > 0
      ? Math.round(((lastWeekVol - prevWeekVol) / prevWeekVol) * 100)
      : null;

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
        <h1 className="text-3xl font-semibold tracking-tight mb-8">Progress</h1>

        {/* Weekly calendar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium">
              This week
            </h2>
            <span className="text-xs text-[#555]">{weekDone} workouts</span>
          </div>
          <div className="bg-[#111] border border-[#222] rounded-2xl p-4">
            <div className="flex justify-between">
              {weekDays.map((day, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <span className="text-[10px] text-[#444] uppercase">{day}</span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      weekActivity[i] ? "bg-white" : "border border-[#222]"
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
              Weekly volume
            </h2>
            {volTrend !== null && (
              <div
                className={`flex items-center gap-1 text-xs ${
                  volTrend >= 0 ? "text-white" : "text-[#555]"
                }`}
              >
                <TrendingUp size={12} />
                <span>
                  {volTrend >= 0 ? "+" : ""}
                  {volTrend}%
                </span>
              </div>
            )}
          </div>
          <div className="bg-[#111] border border-[#222] rounded-2xl p-4">
            <div className="flex items-end gap-1.5 h-24">
              {weekBars.map((bar, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-sm transition-all"
                  style={{
                    height: `${(bar.volume / maxVol) * 100}%`,
                    minHeight: "2px",
                    background:
                      i === weekBars.length - 1
                        ? "white"
                        : `rgba(255,255,255,${0.1 + (bar.volume / maxVol) * 0.3})`,
                  }}
                />
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[10px] text-[#444]">
                {weekBars[0]?.label}
              </span>
              <span className="text-[10px] text-[#444]">
                {weekBars[weekBars.length - 1]?.label}
              </span>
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
          {prs.length === 0 ? (
            <div className="bg-[#111] border border-[#222] rounded-xl px-4 py-5 text-center text-[#555] text-sm">
              No records yet — log your first workout!
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {prs.map((pr) => (
                <div
                  key={pr.name}
                  className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-sm">{pr.name}</p>
                    <p className="text-xs text-[#555] mt-0.5">
                      {formatPRDate(pr.date)}
                    </p>
                  </div>
                  <span className="text-white font-semibold text-sm">
                    {pr.weight} kg
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Total stats */}
        <div>
          <h2 className="text-xs text-[#555] uppercase tracking-widest mb-3 font-medium">
            All time
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Workouts",
                value: String(totalSessions),
                icon: Calendar,
              },
              {
                label: "Total volume",
                value: formatVolume(totalVolume),
                icon: TrendingUp,
              },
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
