import { headers } from "next/headers";
import { NextResponse } from "next/server";

export interface AuthenticatedUser {
  id: number;
  email: string;
  role: string;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  try {
    const headersList = await headers();
    const userIdStr = headersList.get("x-user-id");
    const email = headersList.get("x-user-email");
    const role = headersList.get("x-user-role");

    if (!userIdStr || !email || !role) {
      return null;
    }

    return {
      id: parseInt(userIdStr, 10),
      email,
      role,
    };
  } catch (error) {
    console.error("Error getting authenticated user:", error);
    return null;
  }
}

export async function checkRole(allowedRoles: string[]): Promise<AuthenticatedUser | null> {
  const user = await getAuthenticatedUser();
  if (!user) return null;
  
  const hasRole = allowedRoles.map(r => r.toUpperCase()).includes(user.role.toUpperCase());
  if (!hasRole) return null;
  
  return user;
}

export function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, message: "Unauthorized access" },
    { status: 401 }
  );
}

export function forbiddenResponse() {
  return NextResponse.json(
    { success: false, message: "Forbidden access" },
    { status: 403 }
  );
}

export function errorResponse(message: string, status = 500) {
  return NextResponse.json(
    { success: false, message },
    { status }
  );
}

export function successResponse<T>(data: T, message = "Success", meta?: unknown) {
  return NextResponse.json(
    { success: true, message, data, meta },
    { status: 200 }
  );
}
