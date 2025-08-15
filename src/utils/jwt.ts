import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
export function signAccessToken(payload: object) { return jwt.sign(payload, env.jwt.accessSecret, { expiresIn: env.jwt.accessTtl }); }
export function verifyAccess<T>(token: string) { return jwt.verify(token, env.jwt.accessSecret) as T; }