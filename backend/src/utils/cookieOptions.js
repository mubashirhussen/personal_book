import { getEnv } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'token';

function parseDurationToMs(duration) {
  if (typeof duration === 'number') return duration * 1000;
  const match = /^(\d+)([smhd])$/.exec(String(duration || '').trim());
  if (!match) return 7 * 24 * 60 * 60 * 1000;

  const value = Number(match[1]);
  const unitMs = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * unitMs[match[2]];
}

export function getAuthCookieOptions() {
  const { isProduction, jwtExpiresIn, cookieSameSite } = getEnv();
  return {
    httpOnly: true,
    secure: isProduction || cookieSameSite === 'none',
    sameSite: cookieSameSite,
    path: '/',
    maxAge: parseDurationToMs(jwtExpiresIn),
  };
}

export function getClearAuthCookieOptions() {
  const { isProduction, cookieSameSite } = getEnv();
  return {
    httpOnly: true,
    secure: isProduction || cookieSameSite === 'none',
    sameSite: cookieSameSite,
    path: '/',
  };
}
