import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "subulussalam-hafalan-jwt-secret-key-2024-very-secure"
);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Exclude public assets and static files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.includes(".") // files in public directory (e.g. globe.svg)
  ) {
    return NextResponse.next();
  }

  // 1b. Exclude public authentication API routes
  if (
    pathname === "/api/auth/login" || 
    pathname === "/api/auth/register" || 
    pathname === "/api/auth/logout"
  ) {
    return NextResponse.next();
  }

  // 2. Retrieve the token from cookies or authorization header
  let token = request.cookies.get("token")?.value;

  if (!token) {
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }

  // 3. Define public routes that don't require login
  const publicRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  // 4. Handle cases when token is missing
  if (!token) {
    if (isPublicRoute || pathname === "/") {
      return NextResponse.next();
    }
    // Redirect to login page and preserve the redirect URL
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 5. If token exists, verify it
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const userId = Number(payload.userId);

    // Verify user exists in database
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true }
    });

    if (!dbUser || !dbUser.isActive) {
      const response = NextResponse.redirect(new URL("/login?error=SessionExpired", request.url));
      response.cookies.delete("token");
      return response;
    }

    const userRole = dbUser.role.name.toUpperCase();

    // If logged-in user tries to visit login/register, redirect them to dashboard
    if (isPublicRoute || pathname === "/") {
      if (userRole === "ADMIN") {
        return NextResponse.redirect(new URL("/admin", request.url));
      } else if (userRole === "USTADZ") {
        return NextResponse.redirect(new URL("/ustadz", request.url));
      } else if (userRole === "PARENT") {
        return NextResponse.redirect(new URL("/parent", request.url));
      }
    }

    // Role-based access control (RBAC)
    if (pathname.startsWith("/admin") && userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/login?error=Unauthorized", request.url));
    }

    if (pathname.startsWith("/ustadz") && userRole !== "USTADZ") {
      return NextResponse.redirect(new URL("/login?error=Unauthorized", request.url));
    }

    if (pathname.startsWith("/parent") && userRole !== "PARENT") {
      return NextResponse.redirect(new URL("/login?error=Unauthorized", request.url));
    }

    // Pass user info downstream in headers for route handlers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-user-id", String(dbUser.id));
    requestHeaders.set("x-user-email", dbUser.email);
    requestHeaders.set("x-user-role", dbUser.role.name);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    console.error("Middleware validation error:", error);
    // Invalidate invalid token cookie
    const response = NextResponse.redirect(new URL("/login?error=SessionExpired", request.url));
    response.cookies.delete("token");
    return response;
  }
}

export const config = {
  // Apply middleware to all routes except api, _next/static, _next/image, favicon.ico, and images
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};
