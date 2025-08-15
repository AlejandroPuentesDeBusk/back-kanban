import { Request, Response } from 'express';
import User from '../models/User.js';
import { signAccessToken } from '../utils/jwt.js';
import { registerSchema, loginSchema } from '../validators/auth.schema.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export async function register(req: Request, res: Response) {
  const body = registerSchema.parse(req.body);

  const exists = await User.findOne({ email: body.email });
  if (exists) return res.status(409).json({ error: 'Email already used' });

  const u = new User({ email: body.email, name: body.name, passwordHash: 'x' });
  await (u as any).setPassword(body.password);

  // ✅ Simple: si viene el checkbox, lo tomamos
  (u as any).isAdmin = !!body.isAdmin;

  await u.save();

  const access = signAccessToken({ sub: u.id });
  const refreshRaw = crypto.randomBytes(32).toString('hex');
  const refreshHash = await bcrypt.hash(refreshRaw, 12);
  await User.updateOne({ _id: u.id }, { $push: { refreshHashes: refreshHash } });

  res.status(201).json({
    user: { id: u.id, email: u.email, name: u.name, isAdmin: u.isAdmin },
    tokens: { access, refresh: refreshRaw }
  });
}

export async function login(req: Request, res: Response) {
  const body = loginSchema.parse(req.body);

  const u = await User.findOne({ email: body.email, isActive: true }).select('+passwordHash +refreshHashes');

  if (!u || !(await (u as any).checkPassword(body.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const access = signAccessToken({ sub: u.id });
  const refreshRaw = crypto.randomBytes(32).toString('hex');
  const refreshHash = await bcrypt.hash(refreshRaw, 12);
  (u as any).refreshHashes.push(refreshHash);
  await u.save();
  res.json({ user: { id: u.id, email: u.email, name: u.name, isAdmin: u.isAdmin }, tokens: { access, refresh: refreshRaw } });
}