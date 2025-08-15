import { Request, Response } from 'express';
import Comment from '../models/Comment.js';
import Card from '../models/Card.js';
import { AuthReq } from '../middleware/auth.js';
import { emitToBoard } from '../realtime/io.js';

export async function createComment(req: AuthReq, res: Response) {
  const { cardId, text } = req.body as { cardId?: string; text?: string };
  if (!cardId || !text) return res.status(400).json({ error: 'cardId and text required' });
  const card = await Card.findById(cardId);
  if (!card) return res.status(404).json({ error: 'Card not found' });
  const c = await Comment.create({ card: card.id, user: req.user!.sub, text });
  emitToBoard(String(card.board), 'comment:created', c);
  res.status(201).json(c);
}

export async function commentsByCard(req: AuthReq, res: Response) {
  const { card } = req.query as { card?: string };
  if (!card) return res.status(400).json({ error: 'card is required' });
  const items = await Comment.find({ card }).sort({ createdAt: 1 });
  res.json(items);
}

export async function deleteComment(req: AuthReq, res: Response) {
  const { id } = req.params;
  const c = await Comment.findById(id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  await c.deleteOne();
  // Para emitir, necesitamos boardId → resolvemos a través de la Card
  // (micro-optimizable con un virtual o denormalización)
  // @ts-ignore
  const card = await (await import('../models/Card.js')).default.findById(c.card);
  if (card) emitToBoard(String(card.board), 'comment:deleted', { id });
  res.json({ ok: true });
}