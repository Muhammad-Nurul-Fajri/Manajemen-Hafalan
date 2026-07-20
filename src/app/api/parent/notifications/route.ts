import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, errorResponse, successResponse } from "@/lib/auth-middleware";

export async function GET(_request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "PARENT") return errorResponse("Unauthorized", 401);

    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 50 // Limit to 50 recent notifications
    });

    return successResponse(notifications, "Notifications retrieved");
  } catch (error) {
    console.error("API /parent/notifications GET error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "PARENT") return errorResponse("Unauthorized", 401);

    const data = await request.json();
    const { id, action } = data; // action can be "MARK_READ_ALL" or "MARK_READ" with id

    if (action === "MARK_READ_ALL") {
      await prisma.notification.updateMany({
        where: { userId: user.id, isRead: false },
        data: { isRead: true }
      });
      return successResponse(null, "All notifications marked as read");
    }

    if (id) {
      await prisma.notification.updateMany({
        where: { id: Number(id), userId: user.id },
        data: { isRead: true }
      });
      return successResponse(null, "Notification marked as read");
    }

    return errorResponse("Invalid request", 400);
  } catch (error) {
    console.error("API /parent/notifications PUT error:", error);
    return errorResponse("Internal server error", 500);
  }
}
