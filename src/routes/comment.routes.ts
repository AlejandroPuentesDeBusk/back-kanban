import { Router } from 'express';
import { createComment, commentsByCard, deleteComment } from '../controllers/comment.controller.js';
import { requireAuth } from '../middleware/auth.js';
const r = Router();
r.post('/', requireAuth, createComment);
r.get('/', requireAuth, commentsByCard);
r.delete('/:id', requireAuth, deleteComment);
export default r;