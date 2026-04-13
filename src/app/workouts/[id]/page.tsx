"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import {
  ArrowLeft, Pencil, Share2, Trash2, Plus, X, Search,
  Loader, Check, Star,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { WgerExercise } from "@/lib/wger";
import type { Database } from "@/lib/database.types";

type MuscleGroup = Database["public"]["Enums"]["muscle_group_type"];
type Equipment = Database["public"]["Enums"]["equipment_type"];

type ExerciseRow = {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string;
  wger_id: number | null;
};

type TemplateExercise = {
  id: string;
  order_index: number;
  target_sets: number;
  target_reps_min: number;
  target_reps_max: number;
  exercises: ExerciseRow;
};

type WorkoutDetail = {
  id: string;
  name: string;
  is_public: boolean;
  template_exercises: TemplateExercise[];
};

type EditItem = {
  // either an existing template_exercise id or a temp key for new ones
  key: string;
  exercise_id: string | null; // null = new exercise not yet in DB
  wger_id: number;
  name: string;
  muscle_group: string;
  equipment: string;
  sets: number;
  reps_min: number;
  reps_max: number;
};

export default function WorkoutDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [workout, setWorkout] = useState<WorkoutDetail | null>(null);

  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState("");
  const [editItems, setEditItems] = useState<EditItem[]>([]);
  const [saving, setSaving] = useState(false);

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<WgerExercise[]>([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const [shared, setShared] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [cloning, setCloning] = useState(false);
  const [editPublic, setEditPublic] = useState(false);

  const [starCount, setStarCount] = useState(0);
  const [isStarred, setIsStarred] = useState(false);
  const [starring, setStarring] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Load workout
  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("workout_templates")
        .select(`
          id, name, is_public, user_id,
          template_exercises (
            id, order_index, target_sets, target_reps_min, target_reps_max,
            exercises ( id, name, muscle_group, equipment, wger_id )
          )
        `)
        .eq("id", id)
        .single();

      // Only allow access if owner or public
      if (!data || (!data.is_public && data.user_id !== user.id)) {
        router.push("/workouts");
        return;
      }

      const owner = data.user_id === user.id;
      setIsOwner(owner);
      setCurrentUserId(user.id);

      // Load stars separately (table not yet in generated types)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: starsData } = await (supabase as any)
        .from("workout_stars")
        .select("user_id")
        .eq("template_id", id);
      const stars = (starsData as { user_id: string }[] | null) ?? [];
      setStarCount(stars.length);
      setIsStarred(stars.some((s) => s.user_id === user.id));

      const sorted = [...(data.template_exercises as TemplateExercise[])].sort(
        (a, b) => a.order_index - b.order_index
      );

      setWorkout({ ...data, template_exercises: sorted } as WorkoutDetail);
      setLoading(false);
    };
    load();
  }, [id, router]);

  // Enter edit mode
  const startEdit = () => {
    if (!workout) return;
    setEditName(workout.name);
    setEditPublic(workout.is_public);
    setEditItems(
      workout.template_exercises.map((te) => ({
        key: te.id,
        exercise_id: te.exercises.id,
        wger_id: te.exercises.wger_id ?? 0,
        name: te.exercises.name,
        muscle_group: te.exercises.muscle_group,
        equipment: te.exercises.equipment,
        sets: te.target_sets,
        reps_min: te.target_reps_min,
        reps_max: te.target_reps_max,
      }))
    );
    setEditMode(true);
  };

  // Debounced search
  useEffect(() => {
    if (searchQuery.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/exercises/search?term=${encodeURIComponent(searchQuery)}`);
        const data = await res.json();
        setSearchResults(data.results ?? []);
      } catch { setSearchResults([]); }
      finally { setSearching(false); }
    }, 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Close search on outside click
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
    setEditItems((prev) => [
      ...prev,
      {
        key: `new-${Date.now()}`,
        exercise_id: null,
        wger_id: ex.wger_id,
        name: ex.name,
        muscle_group: ex.muscle_group,
        equipment: ex.equipment,
        sets: 3,
        reps_min: 8,
        reps_max: 12,
      },
    ]);
    setSearchQuery("");
    setSearchResults([]);
    setShowSearch(false);
  };

  const updateItem = (key: string, patch: Partial<EditItem>) =>
    setEditItems((prev) => prev.map((it) => (it.key === key ? { ...it, ...patch } : it)));

  const removeItem = (key: string) =>
    setEditItems((prev) => prev.filter((it) => it.key !== key));

  // Save edits
  const saveEdit = async () => {
    if (!workout || saving) return;
    setSaving(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }

    // Update name + visibility
    await supabase
      .from("workout_templates")
      .update({ name: editName.trim() || workout.name, is_public: editPublic })
      .eq("id", workout.id);

    // Resolve exercise IDs (upsert new ones)
    const resolvedIds: string[] = [];
    for (const item of editItems) {
      if (item.exercise_id) {
        resolvedIds.push(item.exercise_id);
      } else {
        const { data: existing } = await supabase
          .from("exercises")
          .select("id")
          .eq("user_id", user.id)
          .eq("wger_id", item.wger_id)
          .maybeSingle();

        if (existing) {
          resolvedIds.push(existing.id);
        } else {
          const { data: inserted } = await supabase
            .from("exercises")
            .insert({ user_id: user.id, name: item.name, muscle_group: item.muscle_group as MuscleGroup, equipment: item.equipment as Equipment, wger_id: item.wger_id })
            .select("id")
            .single();
          if (inserted) resolvedIds.push(inserted.id);
        }
      }
    }

    // Replace all template_exercises
    await supabase.from("template_exercises").delete().eq("template_id", workout.id);
    await supabase.from("template_exercises").insert(
      editItems.map((item, i) => ({
        template_id: workout.id,
        exercise_id: resolvedIds[i],
        order_index: i,
        target_sets: item.sets,
        target_reps_min: item.reps_min,
        target_reps_max: item.reps_max,
      }))
    );

    // Refresh
    const { data } = await supabase
      .from("workout_templates")
      .select(`
        id, name, is_public,
        template_exercises (
          id, order_index, target_sets, target_reps_min, target_reps_max,
          exercises ( id, name, muscle_group, equipment, wger_id )
        )
      `)
      .eq("id", workout.id)
      .single();

    if (data) {
      const sorted = [...(data.template_exercises as TemplateExercise[])].sort(
        (a, b) => a.order_index - b.order_index
      );
      setWorkout({ ...data, template_exercises: sorted } as WorkoutDetail);
    }

    setSaving(false);
    setEditMode(false);
  };

  // Clone workout to current user's library
  const cloneWorkout = async () => {
    if (!workout || cloning) return;
    setCloning(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setCloning(false); return; }

    const { data: template } = await supabase
      .from("workout_templates")
      .insert({ user_id: user.id, name: workout.name })
      .select("id")
      .single();

    if (!template) { setCloning(false); return; }

    const exerciseIds: string[] = [];
    for (const te of workout.template_exercises) {
      const ex = te.exercises;
      const { data: existing } = await supabase
        .from("exercises")
        .select("id")
        .eq("user_id", user.id)
        .eq("wger_id", ex.wger_id ?? -1)
        .maybeSingle();

      if (existing) {
        exerciseIds.push(existing.id);
      } else {
        const { data: inserted } = await supabase
          .from("exercises")
          .insert({ user_id: user.id, name: ex.name, muscle_group: ex.muscle_group as MuscleGroup, equipment: ex.equipment as Equipment, wger_id: ex.wger_id })
          .select("id")
          .single();
        if (inserted) exerciseIds.push(inserted.id);
      }
    }

    await supabase.from("template_exercises").insert(
      workout.template_exercises.map((te, i) => ({
        template_id: template.id,
        exercise_id: exerciseIds[i],
        order_index: te.order_index,
        target_sets: te.target_sets,
        target_reps_min: te.target_reps_min,
        target_reps_max: te.target_reps_max,
      }))
    );

    router.push(`/workouts/${template.id}`);
  };

  // Star toggle
  const toggleStar = async () => {
    if (!workout || starring || !currentUserId) return;
    setStarring(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;
    if (isStarred) {
      await sb.from("workout_stars").delete().eq("user_id", currentUserId).eq("template_id", workout.id);
      setIsStarred(false);
      setStarCount((c) => c - 1);
    } else {
      await sb.from("workout_stars").insert({ user_id: currentUserId, template_id: workout.id });
      setIsStarred(true);
      setStarCount((c) => c + 1);
    }
    setStarring(false);
  };

  // Share
  const handleShare = async () => {
    if (!workout) return;
    await supabase.from("workout_templates").update({ is_public: true }).eq("id", workout.id);
    setWorkout((w) => w ? { ...w, is_public: true } : w);
    await navigator.clipboard.writeText(`${window.location.origin}/workouts/${workout.id}`);
    setShared(true);
    setTimeout(() => setShared(false), 2500);
  };

  // Delete
  const handleDelete = async () => {
    if (!workout || deleting) return;
    setDeleting(true);
    await supabase.from("workout_templates").delete().eq("id", workout.id);
    router.push("/workouts");
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 rounded-full border-2 border-[#333] border-t-white animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (!workout) return null;

  const exercises = editMode ? editItems : workout.template_exercises;

  return (
    <AppShell>
      <div className="px-5 pt-12 pb-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => editMode ? setEditMode(false) : router.back()}
            className="w-9 h-9 rounded-full border border-[#222] flex items-center justify-center text-[#555] hover:text-white hover:border-[#444] transition-colors"
          >
            <ArrowLeft size={16} />
          </button>

          {!editMode && isOwner && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to delete this workout?")) {
                    handleDelete();
                  }
                }}
                disabled={deleting}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-red-900/20 border border-red-900/50 text-red-500 text-xs font-medium hover:bg-red-900/30 transition-colors disabled:opacity-50"
              >
                <Trash2 size={13} />
                Delete
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#222] text-xs font-medium text-[#555] hover:text-white hover:border-[#444] transition-colors"
              >
                {shared ? <Check size={13} /> : <Share2 size={13} />}
                {shared ? "Copied!" : "Share"}
              </button>
              <button
                onClick={startEdit}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-black text-xs font-medium hover:bg-neutral-200 transition-colors"
              >
                <Pencil size={13} />
                Edit
              </button>
            </div>
          )}

          {!editMode && !isOwner && (
            <div className="flex items-center gap-2">
              <button
                onClick={toggleStar}
                disabled={starring}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium transition-colors disabled:opacity-50 ${
                  isStarred
                    ? "bg-white text-black border-white"
                    : "border-[#222] text-[#555] hover:border-[#444] hover:text-white"
                }`}
              >
                <Star size={13} className={isStarred ? "fill-black" : ""} />
                {starCount}
              </button>
              <button
                onClick={cloneWorkout}
                disabled={cloning}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-black text-xs font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50"
              >
                {cloning ? <Loader size={13} className="animate-spin" /> : <Plus size={13} />}
                {cloning ? "Cloning..." : "Add to my workouts"}
              </button>
            </div>
          )}

          {editMode && (
            <button
              onClick={saveEdit}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors disabled:opacity-50"
            >
              {saving ? <Loader size={13} className="animate-spin" /> : <Check size={13} />}
              Save
            </button>
          )}
        </div>

        {/* Workout name */}
        {editMode ? (
          <input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="text-3xl font-semibold tracking-tight bg-transparent outline-none border-b border-[#333] pb-1 mb-8 w-full focus:border-white transition-colors"
          />
        ) : (
          <div className="mb-8">
            <h1 className="text-3xl font-semibold tracking-tight">{workout.name}</h1>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full ${
                workout.is_public
                  ? "bg-white/10 text-white"
                  : "bg-[#111] border border-[#222] text-[#555]"
              }`}>
                {workout.is_public ? "Public" : "Private"}
              </span>
              {isOwner && (
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-yellow-500/40 bg-yellow-500/10 text-yellow-400 text-xs font-medium">
                  <Star size={11} className="fill-yellow-400" />
                  {starCount}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Exercises */}
        <div>
          <h2 className="text-xs text-[#555] uppercase tracking-widest font-medium mb-3">
            Exercises · {editMode ? editItems.length : workout.template_exercises.length}
          </h2>

          <div className="flex flex-col gap-2">
            {editMode ? (
              <>
                {editItems.map((item) => (
                  <div key={item.key} className="bg-[#111] border border-[#222] rounded-xl px-4 py-3 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-[#555] mt-0.5 capitalize">{item.muscle_group} · {item.equipment}</p>
                    </div>

                    {/* Sets */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateItem(item.key, { sets: Math.max(1, item.sets - 1) })}
                        className="w-6 h-6 rounded-full border border-[#333] text-[#555] hover:text-white flex items-center justify-center text-sm"
                      >−</button>
                      <span className="text-sm w-6 text-center">{item.sets}</span>
                      <button
                        onClick={() => updateItem(item.key, { sets: item.sets + 1 })}
                        className="w-6 h-6 rounded-full border border-[#333] text-[#555] hover:text-white flex items-center justify-center text-sm"
                      >+</button>
                    </div>

                    {/* Reps */}
                    <div className="flex items-center gap-1 text-xs text-[#555]">
                      <input
                        type="number"
                        value={item.reps_min}
                        min={1}
                        onChange={(e) => updateItem(item.key, { reps_min: Number(e.target.value) })}
                        className="w-10 text-center bg-[#1a1a1a] rounded-lg py-1 text-sm text-white outline-none focus:bg-[#222]"
                      />
                      <span>–</span>
                      <input
                        type="number"
                        value={item.reps_max}
                        min={1}
                        onChange={(e) => updateItem(item.key, { reps_max: Number(e.target.value) })}
                        className="w-10 text-center bg-[#1a1a1a] rounded-lg py-1 text-sm text-white outline-none focus:bg-[#222]"
                      />
                    </div>

                    <button onClick={() => removeItem(item.key)} className="text-[#333] hover:text-white transition-colors ml-1">
                      <X size={16} />
                    </button>
                  </div>
                ))}

                {/* Visibility toggle */}
                <button
                  onClick={() => setEditPublic((v) => !v)}
                  className="flex items-center justify-between w-full bg-[#111] border border-[#222] rounded-xl px-4 py-3.5"
                >
                  <div>
                    <p className="text-sm font-medium text-left">Share with community</p>
                    <p className="text-xs text-[#555] text-left mt-0.5">Others can find and clone this workout</p>
                  </div>
                  <div className={`w-11 h-6 rounded-full transition-colors flex-shrink-0 flex items-center px-0.5 ${editPublic ? "bg-white" : "bg-[#333]"}`}>
                    <div className={`w-5 h-5 rounded-full transition-transform ${editPublic ? "translate-x-5 bg-black" : "translate-x-0 bg-[#666]"}`} />
                  </div>
                </button>

                {/* Add exercise search */}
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
                        {searching && <Loader size={14} className="text-[#555] animate-spin flex-shrink-0" />}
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
                              <span className="text-[10px] text-[#555] capitalize ml-3">{ex.muscle_group}</span>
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

              </>
            ) : (
              exercises.map((te) => {
                const item = te as TemplateExercise;
                return (
                  <div key={item.id} className="bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{item.exercises.name}</p>
                      <p className="text-xs text-[#555] mt-0.5 capitalize">
                        {item.exercises.muscle_group} · {item.exercises.equipment}
                      </p>
                    </div>
                    <span className="text-xs text-[#555]">
                      {item.target_sets} × {item.target_reps_min}–{item.target_reps_max}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
