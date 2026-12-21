import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { connectDB, isDatabaseConfigured } from "./db";
import Warden from "@/models/Warden";
import type { WardenDTO } from "./types";

export const AUTH_COOKIE_NAME = "qayam_token";

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  };
}

function verifyTokenString(token: string | null): { id?: string } | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || !token) return null;
  try {
    const decoded = jwt.verify(token, secret);
    if (typeof decoded === "object" && decoded !== null && "id" in decoded) {
      return decoded as { id?: string };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAuthenticatedWarden(
  request: NextRequest | Request | null
): Promise<WardenDTO | null> {
  let token: string | null = null;

  // 1. Check Authorization: Bearer header
  const authHeader = request?.headers?.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  }

  // 2. Fallback to HttpOnly cookie
  if (!token && request && "cookies" in request && request.cookies) {
    token = request.cookies.get(AUTH_COOKIE_NAME)?.value || null;
  }

  if (!token) {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get(AUTH_COOKIE_NAME)?.value || null;
    } catch {
      // ignore outside request context
    }
  }

  if (!token || !isDatabaseConfigured()) return null;

  const decoded = verifyTokenString(token);
  if (!decoded?.id) return null;

  try {
    await connectDB();
    const warden = await Warden.findById(decoded.id).lean();
    if (!warden) return null;
    return {
      _id: String(warden._id),
      name: warden.name,
      email: warden.email,
      createdAt: warden.createdAt ? new Date(warden.createdAt).toISOString() : null,
    };
  } catch {
    return null;
  }
}

export async function getServerWarden(): Promise<WardenDTO | null> {
  return getAuthenticatedWarden(null);
}
