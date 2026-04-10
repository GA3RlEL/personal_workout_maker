"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Flame, TrendingUp, Clock, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Session = {
  id: string;
  name: string | null;
  started_at: string;
  finished_at: string | null;
  session_sets: { count: number }[];
};

type TodayWorkout = {
  name: string;
  estimated_duration_min: number | null;
  template_exercises: { count: number }[];
};

function calcStreak(sessions: Session[]): number {
  const doneDates = new Set(
    sessions
      .filter((s) => s.finished_at)
      .map((s) => s.started_at.slice(0, 10))
  );

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    if (doneDates.has(dateStr)) {
      streak++;
    } else {
      if (i === 0) continue; // no workout today yet — check yesterday before breaking
      break;
    }
  }

  return streak;
}

function formatDate(startedAt: string): string {
  const d = new Date(startedAt);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

function formatDuration(startedAt: string, finishedAt: string): string {
  const ms = new Date(finishedAt).getTime() - new Date(startedAt).getTime();
  return `${Math.round(ms / 60000)} min`;
}

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [weekWorkouts, setWeekWorkouts] = useState(0);
  const [avgTime, setAvgTime] = useState<number | null>(null);
  const [recentSessions, setRecentSessions] = useState<Session[]>([]);
  const [todayWorkout, setTodayWorkout] = useState<TodayWorkout | null>(null);

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, sessionsRes, programRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("first_name")
          .eq("id", user.id)
          .single(),

        supabase
          .from("workout_sessions")
          .select("id, name, started_at, finished_at, session_sets(count)")
          .eq("user_id", user.id)
          .order("started_at", { ascending: false })
          .limit(60),

        supabase
          .from("programs")
          .select(
            "id, program_workouts(day_order, workout_templates(name, estimated_duration_min, template_exercises(count)))"
          )
          .eq("user_id", user.id)
          .eq("is_active", true)
          .maybeSingle(),
      ]);

      if (profileRes.data) {
        setFirstName(profileRes.data.first_name);
      }

      if (sessionsRes.data) {
        const sessions = sessionsRes.data as Session[];
        setRecentSessions(sessions.slice(0, 3));
        setStreak(calcStreak(sessions));

        const now = new Date();
        const dayOfWeek = now.getDay();
        const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        const monday = new Date(now);
        monday.setDate(now.getDate() - mondayOffset);
        monday.setHours(0, 0, 0, 0);

        setWeekWorkouts(
          sessions.filter(
            (s) => s.finished_at && new Date(s.started_at) >= monday
          ).length
        );

        const finished = sessions.filter((s) => s.finished_at);
        if (finished.length > 0) {
          const totalMin = finished.reduce((acc, s) => {
            const ms =
              new Date(s.finished_at!).getTime() -
              new Date(s.started_at).getTime();
            return acc + ms / 60000;
          }, 0);
          setAvgTime(Math.round(totalMin / finished.length));
        }
      }

      if (programRes.data) {
        const workouts = (
          programRes.data.program_workouts as {
            day_order: number;
            workout_templates: TodayWorkout | null;
          }[]
        )
          .sort((a, b) => a.day_order - b.day_order)
          .map((pw) => pw.workout_templates)
          .filter(Boolean) as TodayWorkout[];

        if (workouts.length > 0) setTodayWorkout(workouts[0]);
      }

      setLoading(false);
    };

    load();
  }, []);

  const today = new Date();
  const dayName = today.toLocaleDateString("en-US", { weekday: "long" });
  const dateStr = today.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });

  const stats = [
    { label: "Streak", value: String(streak), unit: "days", icon: Flame },
    {
      label: "This week",
      value: String(weekWorkouts),
      unit: "workouts",
      icon: TrendingUp,
    },
    {
      label: "Avg time",
      value: avgTime !== null ? String(avgTime) : "—",
      unit: "min",
      icon: Clock,
    },
  ];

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
        {/* Header */}
        <div className="mb-8">
          <p className="text-[#555] text-sm font-medium tracking-widest uppercase mb-1">
            {dayName}, {dateStr}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Hey, {firstName ?? "there"} 👋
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
          {todayWorkout ? (
            <div className="bg-[#111] border border-[#222] rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-lg">{todayWorkout.name}</p>
                <p className="text-[#555] text-sm mt-0.5">
                  {todayWorkout.template_exercises?.[0]?.count ?? 0} exercises
                  {todayWorkout.estimated_duration_min
                    ? ` · ~${todayWorkout.estimated_duration_min} min`
                    : ""}
                </p>
              </div>
              <button className="bg-white text-black text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-neutral-200 transition-colors">
                Start
              </button>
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
          {recentSessions.length === 0 ? (
            <div className="bg-[#111] border border-[#222] rounded-xl px-4 py-5 text-center text-[#555] text-sm">
              No workouts yet — start your first session!
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {recentSessions.map((s) => (
                <div
                  key={s.id}
                  className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-sm">{s.name ?? "Workout"}</p>
                    <p className="text-[#555] text-xs mt-0.5">
                      {s.session_sets?.[0]?.count ?? 0} sets
                      {s.finished_at
                        ? ` · ${formatDuration(s.started_at, s.finished_at)}`
                        : " · In progress"}
                    </p>
                  </div>
                  <span className="text-[#444] text-xs">
                    {formatDate(s.started_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
