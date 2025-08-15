import { Request, Response } from 'express';
import List from '../models/List.js';
import Board from '../models/Board.js';
import Workspace from '../models/Workspace.js';
import { createListSchema, moveListSchema } from '../validators/list.schema.js';
import { nextOrder } from '../utils/ordering.js';
import { AuthReq } from '../middleware/auth.js';
import { emitToBoard } from '../realtime/io.js';

function member(ws: any, userId: string) {
  return (ws.members ?? []).some((m: any) => String(m.user) === String(userId));
}

export async function getLists(req: AuthReq, res: Response) {
  const { board } = req.query as { board?: string };
  if (!board) return res.status(400).json({ error: 'board is required' });

  const b = await Board.findById(board);
  if (!b) return res.status(404).json({ error: 'Board not found' });

  const ws = await Workspace.findById(b.workspace);
  if (!ws || !member(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });

  const lists = await List.find({ board }).sort({ order: 1 });
  res.json(lists);
}

export async function createList(req: AuthReq, res: Response) {
  const body = createListSchema.parse(req.body);
  const board = await Board.findById(body.boardId);
  if (!board) return res.status(404).json({ error: 'Board not found' });
  const ws = await Workspace.findById(board.workspace);
  if (!ws || !member(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });
  const ord = nextOrder(body.prevOrder, body.nextOrder);
  const list = await List.create({ board: board.id, name: body.name, order: ord });
  emitToBoard(board.id, 'list:created', list);
  res.status(201).json(list);
}


export async function moveList(req: AuthReq, res: Response) {
  const { id } = req.params;
  const body = moveListSchema.parse(req.body);
  const list = await List.findById(id);
  if (!list) return res.status(404).json({ error: 'Not found' });
  const board = await Board.findById(list.board);
  if (!board) return res.status(404).json({ error: 'Board not found' });
  const ws = await Workspace.findById(board.workspace);
  if (!ws || !member(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });

  if (body.boardId && body.boardId !== String(list.board)) {
    list.board = body.boardId as any;
  }
  list.order = nextOrder(body.prevOrder, body.nextOrder);
  await list.save();
  emitToBoard(String(list.board), 'list:moved', { id: list.id, order: list.order, boardId: String(list.board) });
  res.json(list);
}

export async function deleteList(req: AuthReq, res: Response) {
  const { id } = req.params;
  const list = await List.findById(id);
  if (!list) return res.status(404).json({ error: 'Not found' });
  const board = await Board.findById(list.board);
  const ws = await Workspace.findById(board!.workspace);
  if (!ws || !member(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });
  await list.deleteOne();
  emitToBoard(String(board!.id), 'list:deleted', { id });
  res.json({ ok: true });
}
