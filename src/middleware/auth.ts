import { Request, Response, NextFunction } from 'express';
import { verifyAccess } from '../utils/jwt.js';

export interface AuthReq extends Request { user?: { sub: string } }

export function requireAuth(req: AuthReq, res: Response, next: NextFunction) {
  const hdr = req.headers.authorization;
  if (!hdr?.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  try {
    const token = hdr.substring(7);
    const payload = verifyAccess<{ sub: string }>(token);
    req.user = { sub: payload.sub };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}