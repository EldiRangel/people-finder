import jwt from 'jsonwebtoken';
import {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  ACCESS_TOKEN_EXPIRES,
  REFRESH_TOKEN_EXPIRES
} from '../config/env.js';

export function signAccessToken(userId) {
  return jwt.sign({ id: String(userId), type: 'access' }, JWT_ACCESS_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES
  });
}

export function signRefreshToken(userId) {
  return jwt.sign({ id: String(userId), type: 'refresh' }, JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES
  });
}

export function verifyAccessToken(token) {
  const payload = jwt.verify(token, JWT_ACCESS_SECRET);
  if (payload.type !== 'access') throw new Error('Token inválido');
  return payload;
}

export function verifyRefreshToken(token) {
  const payload = jwt.verify(token, JWT_REFRESH_SECRET);
  if (payload.type !== 'refresh') throw new Error('Token inválido');
  return payload;
}

export function createTokenPair(userId) {
  return {
    accessToken: signAccessToken(userId),
    refreshToken: signRefreshToken(userId)
  };
}
