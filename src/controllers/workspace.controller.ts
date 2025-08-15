import { Request, Response } from 'express';
import Workspace from '../models/Workspace.js';
import { createWorkspaceSchema } from '../validators/workspace.schema.js';
import { AuthReq } from '../middleware/auth.js';
import { z } from 'zod';

export async function createWorkspace(req: AuthReq, res: Response) {
  const body = createWorkspaceSchema.parse(req.body);
  const ws = await Workspace.create({ name: body.name, members: [{ user: req.user!.sub, role: 'owner' }] });
  res.status(201).json(ws);
}

export async function myWorkspaces(req: AuthReq, res: Response) {
  const list = await Workspace.find({ 'members.user': req.user!.sub });
  res.json(list);
}

const updateWorkspaceSchema = z.object({
  name: z.string().min(1)
});

export async function updateWorkspace(req: AuthReq, res: Response) {
  const { id } = req.params;
  const body = updateWorkspaceSchema.parse(req.body);

  const ws = await Workspace.findById(id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const member = ws.members.find(m => String(m.user) === req.user!.sub);
  if (!member || member.role !== 'owner') {
    return res.status(403).json({ error: 'Only owners can update workspace' });
  }

  ws.name = body.name;
  await ws.save();
  res.json(ws);
}

export async function deleteWorkspace(req: AuthReq, res: Response) {
  const { id } = req.params;

  const ws = await Workspace.findById(id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const member = ws.members.find(m => String(m.user) === req.user!.sub);
  if (!member || member.role !== 'owner') {
    return res.status(403).json({ error: 'Only owners can delete workspace' });
  }

  await ws.deleteOne();
  res.json({ ok: true });
}
