import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { successResponse } from "@/lib/auth-middleware";

export async function POST(request: NextRequest) {
  try {
    // 1. Get the token from cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (token) {
      // 2. Delete the session from database
      await prisma.session.deleteMany({
        where: { token },
      });

      // 3. Optional: Write activity log if we can resolve user ID from token
      try {
        // Just extract header injected by middleware
        const userIdStr = request.headers.get("x-user-id");
        if (userIdStr) {
          const userId = parseInt(userIdStr, 10);
          await prisma.activityLog.create({
            data: {
              userId,
              action: "LOGOUT",
              entity: "USER",
              entityId: userId,
              ip: request.headers.get("x-forwarded-for") || "127.0.0.1",
              userAgent: request.headers.get("user-agent") || "Unknown",
            },
          });
        }
      } catch (err) {
        // Ignore logging error if user not authenticated
      }
    }

    // 4. Delete cookie
    cookieStore.delete("token");

    return successResponse(null, "Logged out successfully");
  } catch (error) {
    console.error("Logout API error:", error);
    // Even if it fails, delete the cookie
    const cookieStore = await cookies();
    cookieStore.delete("token");
    return successResponse(null, "Logged out successfully (with errors cleared)");
  }
}
