import { Request, Response } from 'express';
import User from '../models/User.js';
import Workspace from '../models/Workspace.js';
import { AuthReq } from '../middleware/auth.js';
import { updateUserSchema, setAdminSchema } from '../validators/user.schema.js';

async function isAdmin(userId: string) {
  const u = await User.findById(userId).select('isAdmin');
  return !!u?.isAdmin;
}

function pickPublic(u: any) {
  return {
    id: String(u._id ?? u.id),
    email: u.email,
    name: u.name,
    isAdmin: !!u.isAdmin,
    isActive: u.isActive !== false, 
    createdAt: u.createdAt,
    updatedAt: u.updatedAt
  };
}

async function shareWorkspace(a: string, b: string) {
  const ws = await Workspace.findOne({ 'members.user': { $all: [a, b] } }).select('_id');
  return !!ws;
}

// GET /api/users  (solo admin)
export async function listUsers(req: AuthReq, res: Response) {
  if (!(await isAdmin(req.user!.sub))) return res.status(403).json({ error: 'Forbidden' });

  // Incluye isActive explícitamente
  const users = await User.find({}, 'email name isAdmin isActive createdAt updatedAt').lean();

  res.json(users.map(pickPublic));
}


// GET /api/users/:id  (self, admin o comparte workspace)
export async function getUser(req: AuthReq, res: Response) {
  const { id } = req.params;
  const me = req.user!.sub;
  const admin = await isAdmin(me);
  if (!(me === id || admin || await shareWorkspace(me, id))) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const u = await User.findById(id, 'email name isAdmin createdAt updatedAt').lean();
  if (!u) return res.status(404).json({ error: 'Not found' });
  res.json(pickPublic(u));
}

// PATCH /api/users/:id  (self o admin)
export async function updateUser(req: AuthReq, res: Response) {
  const { id } = req.params;
  const me = req.user!.sub;
  const admin = await isAdmin(me);
  if (!(me === id || admin)) return res.status(403).json({ error: 'Forbidden' });

  const patch = updateUserSchema.parse(req.body);
  if (!patch.name && !patch.email) return res.status(400).json({ error: 'Nothing to update' });

  // (opcional pero recomendado) Solo admin puede cambiar email
  if (patch.email && !admin) return res.status(403).json({ error: 'Only admins can change email' });

  if (patch.email) {
    const exists = await User.findOne({ email: patch.email, _id: { $ne: id } }).select('_id');
    if (exists) return res.status(409).json({ error: 'Email already used' });
  }

  const u = await User.findById(id).select('email name isAdmin createdAt updatedAt');
  if (!u) return res.status(404).json({ error: 'Not found' });

  if (patch.name)  (u as any).name  = patch.name;
  if (patch.email) (u as any).email = patch.email;

  await u.save();
  res.json(pickPublic(u));
}

// DELETE /api/users/:id  (self o admin)
export async function deleteUser(req: AuthReq, res: Response) {
  const { id } = req.params;
  const me = req.user!.sub;
  const admin = await isAdmin(me);
  if (!(me === id || admin)) return res.status(403).json({ error: 'Forbidden' });

  const u = await User.findById(id).select('_id isActive');
  if (!u) return res.status(404).json({ error: 'Not found' });

  if (u.isActive === false) {
    return res.json({ ok: true, alreadyInactive: true });
  }

  await User.updateOne(
  { _id: id },
  {
    $set: {
      isActive: false,
      deactivatedAt: new Date(),
      refreshHashes: []   // limpia refresh tokens
    }
  }
);
  // Nota: los access tokens actuales seguirán válidos hasta expirar (15min).
  // Si quieres invalidarlos “ya mismo”, puedes acortar TTL o usar un token version.
  res.json({ ok: true });
}

export async function setAdmin(req: AuthReq, res: Response) {
  const { id } = req.params;
  const me = req.user!.sub;
  if (!(await isAdmin(me))) return res.status(403).json({ error: 'Forbidden' });

  const body = setAdminSchema.parse(req.body);
  const u = await User.findById(id).select('email name isAdmin createdAt updatedAt');
  if (!u) return res.status(404).json({ error: 'Not found' });

  (u as any).isAdmin = body.isAdmin;
  await u.save();
  res.json(pickPublic(u));
}