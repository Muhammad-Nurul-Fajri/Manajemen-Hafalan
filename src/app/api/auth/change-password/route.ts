import { NextRequest } from "next/server";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, successResponse, errorResponse } from "@/lib/auth-middleware";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return unauthorizedResponse();
    }

    const { oldPassword, newPassword } = await request.json();

    if (!oldPassword || !newPassword) {
      return errorResponse("Old password and new password are required fields", 400);
    }

    // 1. Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!user) {
      return errorResponse("User not found", 404);
    }

    // 2. Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      return errorResponse("Incorrect old password", 400);
    }

    // 3. Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 4. Update password in database
    await prisma.user.update({
      where: { id: authUser.id },
      data: { password: hashedPassword },
    });

    // 5. Invalidate existing sessions for this user (except maybe the current token, but security-wise it's best to clear all or just log)
    // For now we keep current session, but let's log the activity.
    await prisma.activityLog.create({
      data: {
        userId: authUser.id,
        action: "CHANGE_PASSWORD",
        entity: "USER",
        entityId: authUser.id,
        ip: request.headers.get("x-forwarded-for") || "127.0.0.1",
        userAgent: request.headers.get("user-agent") || "Unknown",
      },
    });

    return successResponse(null, "Password changed successfully");
  } catch (error) {
    console.error("Change Password API error:", error);
    return errorResponse("Internal server error", 500);
  }
}
