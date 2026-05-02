import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const protectedPrefixes = ["/dashboard", "/portal", "/post-login"];

/** Paths that must never touch Supabase in middleware (marketing + auth forms). */
function isPublicWithoutSession(pathname: string): boolean {
  if (pathname === "/") return true;
  if (pathname.startsWith("/auth/")) return true;
  const prefixes = ["/about", "/contact", "/pricing", "/finprep", "/landing-v2"];
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  try {
    const pathname = request.nextUrl.pathname;

    if (isPublicWithoutSession(pathname)) {
      return NextResponse.next();
    }

    let session: Awaited<ReturnType<typeof updateSession>>;
    try {
      session = await updateSession(request);
    } catch {
      return NextResponse.next();
    }
    const { response, user } = session;

    const isProtected = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));

    if (!isProtected) {
      return response;
    }

    if (!user) {
      return NextResponse.redirect(new URL("/auth/sign-in", request.url));
    }

    return response;
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    /*
     * Skip /api so POST bodies (e.g. auth sign-up form) are not run through this chain.
     * Session refresh still runs on page navigations.
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ]
};
