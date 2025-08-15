import { Request, Response } from 'express';
import Card from '../models/Card.js';
import List from '../models/List.js';
import Board from '../models/Board.js';
import Workspace from '../models/Workspace.js';
import { createCardSchema, updateCardSchema, moveCardSchema } from '../validators/card.schema.js';
import { nextOrder } from '../utils/ordering.js';
import { AuthReq } from '../middleware/auth.js';
import { emitToBoard } from '../realtime/io.js';

function member(ws: any, userId: string) {
  return (ws.members ?? []).some((m: any) => String(m.user) === String(userId));
}

export async function getCards(req: AuthReq, res: Response) {
  const { list } = req.query as { list?: string };
  if (!list) return res.status(400).json({ error: 'list is required' });

  const l = await List.findById(list);
  if (!l) return res.status(404).json({ error: 'List not found' });

  const board = await Board.findById(l.board);
  if (!board) return res.status(404).json({ error: 'Board not found' });

  const ws = await Workspace.findById(board.workspace);
  if (!ws || !member(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });

  const cards = await Card.find({ list }).sort({ order: 1 });
  res.json(cards);
}


export async function createCard(req: AuthReq, res: Response) {
  const body = createCardSchema.parse(req.body);
  const list = await List.findById(body.listId);
  if (!list) return res.status(404).json({ error: 'List not found' });
  const board = await Board.findById(list.board);
  if (!board || String(board._id) !== body.boardId) return res.status(400).json({ error: 'Board mismatch' });
  const ws = await Workspace.findById(board.workspace);
  if (!ws || !member(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });
  const ord = nextOrder(body.prevOrder, body.nextOrder);
  const card = await Card.create({ board: board.id, list: list.id, title: body.title, order: ord });
  emitToBoard(board.id, 'card:created', card);
  res.status(201).json(card);
}

export async function updateCard(req: AuthReq, res: Response) {
  const { id } = req.params;
  const patch = updateCardSchema.parse(req.body);
  const card = await Card.findById(id);
  if (!card) return res.status(404).json({ error: 'Not found' });
  const board = await Board.findById(card.board);
  const ws = await Workspace.findById(board!.workspace);
  if (!ws || !member(ws, req.user!.sub)) return res.status(403).json({ error: 'Forbidden' });
  Object.assign(card, patch);
  await card.save();
  emitToBoard(String(board!.id), 'card:updated', { id: card.id, ...patch });
  res.json(card);
}

export async function moveCard(req: AuthReq, res: Response) {
  const { id } = req.params;
  const body = moveCardSchema.parse(req.body);
  const card = await Card.findById(id);
  if (!card) return res.status(404).json({ error: 'Not found' });
  const oldListId = String(card.list);
  if (body.listId) card.list = body.listId as any;
  card.order = nextOrder(body.prevOrder, body.nextOrder);
  await card.save();
  emitToBoard(String(card.board), 'card:moved', { id: card.id, fromListId: oldListId, toListId: String(card.list), order: card.order });
  res.json(card);
}

export async function deleteCard(req: AuthReq, res: Response) {
  const { id } = req.params;
  const card = await Card.findById(id);
  if (!card) return res.status(404).json({ error: 'Not found' });
  await card.deleteOne();
  emitToBoard(String(card.board), 'card:deleted', { id });
  res.json({ ok: true });
}