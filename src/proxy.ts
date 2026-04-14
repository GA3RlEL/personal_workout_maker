import { NextResponse, type NextRequest } from "next/server";
import { createMiddlewareClient } from "@/lib/supabase-middleware";

const PUBLIC_PATHS = ["/login", "/auth/confirm", "/auth/callback"];
const ONBOARDING_PATH = "/onboarding";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // API routes handle their own auth — skip middleware
  if (pathname.startsWith("/api/")) {
    return NextResponse.next({ request });
  }

  const response = NextResponse.next({ request });
  const supabase = createMiddlewareClient(request, response);

  const { data: { user } } = await supabase.auth.getUser();

  // Not logged in — allow only /login
  if (!user) {
    if (PUBLIC_PATHS.includes(pathname)) return response;
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Logged in, trying to access /login — redirect to app
  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Check onboarding status
  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed")
    .eq("id", user.id)
    .single();

  if (!profile?.onboarding_completed && pathname !== ONBOARDING_PATH) {
    return NextResponse.redirect(new URL(ONBOARDING_PATH, request.url));
  }

  if (profile?.onboarding_completed && pathname === ONBOARDING_PATH) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|icons|.*\\.png$).*)",
  ],
};
