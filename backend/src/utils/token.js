import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';

export function signToken(userId) {
  const { jwtSecret, jwtExpiresIn } = getEnv();
  return jwt.sign({ sub: String(userId) }, jwtSecret, {
    algorithm: 'HS256',
    expiresIn: jwtExpiresIn,
  });
}

export function verifyToken(token) {
  const { jwtSecret } = getEnv();
  return jwt.verify(token, jwtSecret, {
    algorithms: ['HS256'],
  });
}
