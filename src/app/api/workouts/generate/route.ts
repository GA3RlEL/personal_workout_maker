import { NextRequest, NextResponse } from "next/server";
import { createMiddlewareClient } from "@/lib/supabase-middleware";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

type GeneratedExercise = {
  name: string;
  muscle_group: string;
  equipment: string;
  sets: number;
  reps_min: number;
  reps_max: number;
};

type GeneratedWorkout = {
  name: string;
  exercises: GeneratedExercise[];
};

export async function POST(req: NextRequest) {
  const response = NextResponse.next();
  const supabase = createMiddlewareClient(req, response);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { goal, muscles, duration, level } = body;

  const muscleList = muscles?.length > 0 ? muscles.join(", ") : "full body";
  const durationMin = duration ?? 45;
  const fitnessLevel = level ?? "intermediate";

  const prompt = `You are a professional fitness coach. Generate a workout plan based on:
- Goal: ${goal || "general fitness"}
- Target muscles: ${muscleList}
- Duration: ${durationMin} minutes
- Level: ${fitnessLevel}

Return a JSON object with this exact structure:
{
  "name": "short descriptive workout name",
  "exercises": [
    {
      "name": "exercise name",
      "muscle_group": "one of: chest|back|shoulders|biceps|triceps|legs|glutes|core|cardio|other",
      "equipment": "one of: barbell|dumbbell|cable|machine|bodyweight|other",
      "sets": 3,
      "reps_min": 8,
      "reps_max": 12
    }
  ]
}

Include 4-8 exercises suitable for the duration and level. Only return valid JSON, no extra text.`;

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" },
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const workout: GeneratedWorkout = JSON.parse(text);

    if (!workout.name || !Array.isArray(workout.exercises)) {
      throw new Error("Invalid response shape from Gemini");
    }

    return NextResponse.json(workout);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[workouts/generate]", message);
    return NextResponse.json(
      { error: message },
      { status: 502 }
    );
  }
}
