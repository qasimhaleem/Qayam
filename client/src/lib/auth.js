import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { connectDB, isDatabaseConfigured } from './db';
import Warden from '@/models/Warden';

export const AUTH_COOKIE_NAME = 'qayam_token';

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  };
}

function verifyTokenString(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret || !token) return null;
  try {
    return jwt.verify(token, secret);
  } catch {
    return null;
  }
}

export async function getAuthenticatedWarden(request) {
  let token = null;

  // 1. Check Authorization: Bearer header
  const authHeader = request?.headers?.get('authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  }

  // 2. Fallback to HttpOnly cookie
  if (!token && request?.cookies) {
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
      _id: warden._id.toString(),
      name: warden.name,
      email: warden.email,
      createdAt: warden.createdAt ? new Date(warden.createdAt).toISOString() : null,
    };
  } catch {
    return null;
  }
}

export async function getServerWarden() {
  return getAuthenticatedWarden(null);
}
