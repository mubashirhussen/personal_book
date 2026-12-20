import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_VARS = [
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'FRONTEND_URL',
];

export function validateEnv() {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]?.trim());

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}`
    );
  }

  if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long.');
  }

  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid integer between 1 and 65535.');
  }

  const sameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase();
  const validSameSite = ['lax', 'strict', 'none'];
  if (!validSameSite.includes(sameSite)) {
    throw new Error(
      `COOKIE_SAME_SITE must be one of: ${validSameSite.join(', ')}`
    );
  }

  const nodeEnv = process.env.NODE_ENV || 'development';
  if (sameSite === 'none' && nodeEnv !== 'production') {
    console.warn(
      'Warning: COOKIE_SAME_SITE=none requires HTTPS (secure: true) in modern browsers.'
    );
  }
}

export function getEnv() {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
    port: Number(process.env.PORT || 5000),
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    cookieSameSite: (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase(),
  };
}
