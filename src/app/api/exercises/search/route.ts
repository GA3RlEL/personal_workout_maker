import { NextRequest, NextResponse } from "next/server";
import { createMiddlewareClient } from "@/lib/supabase-middleware";
import { searchExercises } from "@/lib/wger";

export async function GET(req: NextRequest) {
  const response = NextResponse.next();
  const supabase = createMiddlewareClient(req, response);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const term = req.nextUrl.searchParams.get("term")?.trim();

  if (!term || term.length < 2) {
    return NextResponse.json(
      { error: "Query param 'term' is required and must be at least 2 characters." },
      { status: 400 }
    );
  }

  try {
    const exercises = await searchExercises(term);
    return NextResponse.json({ results: exercises, count: exercises.length });
  } catch (err) {
    console.error("[exercises/search]", err);
    return NextResponse.json(
      { error: "Failed to fetch exercises from wger.de" },
      { status: 502 }
    );
  }
}
