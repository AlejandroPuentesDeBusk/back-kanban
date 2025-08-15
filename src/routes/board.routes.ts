import { Router } from 'express';
import { createBoard, boardsByWorkspace, updateBoard, deleteBoard } from '../controllers/board.controller.js';
import { requireAuth } from '../middleware/auth.js';
const r = Router();
r.post('/', requireAuth, createBoard);
r.get('/', requireAuth, boardsByWorkspace);
r.patch('/:id', requireAuth, updateBoard);
r.delete('/:id', requireAuth, deleteBoard);
export default r;