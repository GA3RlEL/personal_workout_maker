import type { Database } from "./database.types";

type MuscleGroup = Database["public"]["Enums"]["muscle_group_type"];
type Equipment = Database["public"]["Enums"]["equipment_type"];

export type WgerExercise = {
  wger_id: number;
  name: string;
  muscle_group: MuscleGroup;
  equipment: Equipment;
  category_name: string;
};

// wger category name → our muscle_group enum
const CATEGORY_MAP: Record<string, MuscleGroup> = {
  Chest: "chest",
  Back: "back",
  Shoulders: "shoulders",
  Biceps: "biceps",
  Triceps: "triceps",
  Legs: "legs",
  Calves: "legs",
  Glutes: "glutes",
  Abs: "core",
  Cardio: "cardio",
  General: "other",
};

type WgerSearchSuggestion = {
  value: string;
  data: {
    id: number;
    base_id: number;
    name: string;
    category: string;
    equipment: string[];
  };
};

type WgerSearchResponse = {
  suggestions: WgerSearchSuggestion[];
};

// wger equipment label → our equipment enum (first match wins)
function mapEquipment(equipmentList: string[]): Equipment {
  for (const e of equipmentList) {
    const lower = e.toLowerCase();
    if (lower.includes("barbell")) return "barbell";
    if (lower.includes("dumbbell") || lower.includes("dumbbells")) return "dumbbell";
    if (lower.includes("cable")) return "cable";
    if (lower.includes("machine")) return "machine";
    if (lower.includes("body") || lower.includes("none") || lower.includes("pull-up") || lower.includes("mat")) return "bodyweight";
  }
  return "other";
}

export async function searchExercises(term: string): Promise<WgerExercise[]> {
  const url = `https://wger.de/api/v2/exercise/search/?term=${encodeURIComponent(term)}&language=english&format=json`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 }, // cache results for 1h (Next.js fetch cache)
  });

  if (!res.ok) {
    throw new Error(`wger API error: ${res.status}`);
  }

  const json: WgerSearchResponse = await res.json();

  const seen = new Set<number>();
  const results: WgerExercise[] = [];

  for (const s of json.suggestions) {
    if (seen.has(s.data.base_id)) continue;
    seen.add(s.data.base_id);
    results.push({
      wger_id: s.data.base_id,
      name: s.data.name,
      muscle_group: CATEGORY_MAP[s.data.category] ?? "other",
      equipment: mapEquipment(s.data.equipment ?? []),
      category_name: s.data.category,
    });
  }

  return results;
}
