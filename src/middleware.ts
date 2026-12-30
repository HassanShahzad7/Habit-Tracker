import { type NextRequest, NextResponse } from "next/server";
import { createSupabaseMiddlewareClient } from "@/lib/supabase/middleware";

/** Routes that require authentication */
const PROTECTED_PREFIXES = ["/today", "/habits", "/goals", "/insights", "/profile", "/onboarding"];
/** Routes that should redirect authenticated users away */
const AUTH_ROUTES = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  // Start with a pass-through response so cookies can be mutated
  const response = NextResponse.next({ request });

  // Create the Supabase middleware client — this is what refreshes the session
  const supabase = createSupabaseMiddlewareClient(request, response);

  // getUser() is the correct call: validates JWT, refreshes if near-expiry
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Redirect unauthenticated users away from protected routes
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from auth routes
  const isAuthRoute = AUTH_ROUTES.some((p) => pathname.startsWith(p));
  if (isAuthRoute && user) {
    const url = request.nextUrl.clone();
    url.pathname = "/today";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match everything except:
     * - _next/static and _next/image (Next.js internals)
     * - favicon.ico, manifest.json, icons
     * - API routes (they handle their own auth)
     */
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|icons|api/).*)",
  ],
};
