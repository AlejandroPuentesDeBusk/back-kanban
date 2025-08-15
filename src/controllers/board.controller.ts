import { Request, Response } from 'express';
import Board from '../models/Board.js';
import Workspace from '../models/Workspace.js';
import { createBoardSchema, updateBoardSchema } from '../validators/board.schema.js';
import { AuthReq } from '../middleware/auth.js';

function memberOf(ws: any, userId: string) {
  return (ws.members ?? []).some((m: any) => String(m.user) === String(userId));
}

export async function createBoard(req: AuthReq, res: Response) {
  const body = createBoardSchema.parse(req.body);
  const ws = await Workspace.findById(body.workspaceId);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });
  if (!memberOf(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });
  const board = await Board.create({ workspace: body.workspaceId, name: body.name, integrationToken: body.integrationToken, members: [req.user!.sub] });
  res.status(201).json(board);
}

export async function boardsByWorkspace(req: AuthReq, res: Response) {
  const { workspace } = req.query as { workspace?: string };
  if (!workspace) return res.status(400).json({ error: 'workspace is required' });
  const ws = await Workspace.findById(workspace);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });
  if (!memberOf(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });
  const boards = await Board.find({ workspace });
  res.json(boards);
}

export async function updateBoard(req: AuthReq, res: Response) {
  const { id } = req.params;
  const patch = updateBoardSchema.parse(req.body);
  const board = await Board.findById(id);
  if (!board) return res.status(404).json({ error: 'Not found' });
  const ws = await Workspace.findById(board.workspace);
  if (!ws || !memberOf(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });
  Object.assign(board, patch);
  await board.save();
  res.json(board);
}

export async function deleteBoard(req: AuthReq, res: Response) {
  const { id } = req.params;
  const board = await Board.findById(id);
  if (!board) return res.status(404).json({ error: 'Not found' });
  const ws = await Workspace.findById(board.workspace);
  if (!ws || !(ws.members ?? []).some((m: any) => m.role === 'owner' && String(m.user) === String(req.user!.sub))) return res.status(403).json({ error: 'Forbidden' });
  await board.deleteOne();
  res.json({ ok: true });
}