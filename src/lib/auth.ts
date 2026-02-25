import { cookies } from 'next/headers';
import type { AuthPayload } from '@/types';

const COOKIE_NAME = 'codecon_token';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 60 * 60 * 24 * 7, // 7 days
  path: '/',
};

export function getToken(): string | undefined {
  return cookies().get(COOKIE_NAME)?.value;
}

export function setToken(token: string): void {
  cookies().set(COOKIE_NAME, token, COOKIE_OPTIONS);
}

export function clearToken(): void {
  cookies().delete(COOKIE_NAME);
}

export function decodeToken(token: string): AuthPayload | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    return payload as AuthPayload;
  } catch {
    return null;
  }
}

export function getCurrentUser(): { id: string; email: string; user_name: string } | null {
  const token = getToken();
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload) return null;
  return { id: payload.sub, email: payload.email, user_name: payload.user_name ?? '' };
}
