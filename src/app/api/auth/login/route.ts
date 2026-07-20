import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateAccessToken, generateRefreshToken } from "@/lib/jwt";
import { errorResponse, successResponse } from "@/lib/auth-middleware";

export async function POST(request: NextRequest) {
  try {
    const { email, password, rememberMe } = await request.json();

    // 1. Validation
    if (!email || !password) {
      return errorResponse("Email and password are required", 400);
    }

    // 2. Find user in database
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || !user.isActive) {
      return errorResponse("Invalid email or password", 401);
    }

    // 3. Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return errorResponse("Invalid email or password", 401);
    }

    // 4. Generate JWT Tokens
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role.name,
    };

    const accessToken = await generateAccessToken(payload);
    const refreshToken = await generateRefreshToken(payload);

    // 5. Save session to database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (rememberMe ? 7 : 1));

    await prisma.session.create({
      data: {
        userId: user.id,
        token: accessToken,
        refreshToken,
        expiresAt,
        ip: request.headers.get("x-forwarded-for") || "127.0.0.1",
        userAgent: request.headers.get("user-agent") || "Unknown",
      },
    });

    // 6. Set token in HTTP-only cookie
    const cookieStore = await cookies();
    cookieStore.set({
      name: "token",
      value: accessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24, // 7 days or 1 day
      path: "/",
    });

    // Write activity log
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "LOGIN",
        entity: "USER",
        entityId: user.id,
        ip: request.headers.get("x-forwarded-for") || "127.0.0.1",
        userAgent: request.headers.get("user-agent") || "Unknown",
      },
    });

    // 7. Return success response
    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role.name,
      },
      token: accessToken,
    }, "Login successful");
  } catch (error) {
    console.error("Login API error:", error);
    return errorResponse("Internal server error", 500);
  }
}
