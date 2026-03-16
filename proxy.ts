import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "agency_token";
const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "fallback-secret-change-me-in-production"
);

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;

  // Public route — allow
  if (pathname === "/" || pathname.startsWith("/_next") || pathname.startsWith("/api/auth")) {
    // If logged in and trying to access login, redirect to dashboard
    if (pathname === "/" && token) {
      try {
        const { payload } = await jwtVerify(token, SECRET);
        const role = (payload as { role?: string }).role;
        if (role === "admin") return NextResponse.redirect(new URL("/admin", req.url));
        if (role === "client") return NextResponse.redirect(new URL("/client", req.url));
      } catch {
        // Invalid token — stay on login
      }
    }
    return NextResponse.next();
  }

  // Protected routes
  if (!token) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  try {
    const { payload } = await jwtVerify(token, SECRET);
    const role = (payload as { role?: string }).role;

    if (pathname.startsWith("/admin") && role !== "admin") {
      return NextResponse.redirect(new URL("/client", req.url));
    }
    if (pathname.startsWith("/client") && role !== "client") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    return NextResponse.next();
  } catch {
    const res = NextResponse.redirect(new URL("/", req.url));
    res.cookies.delete(COOKIE_NAME);
    return res;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
