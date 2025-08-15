import { Router } from 'express';
import { getLists,createList, moveList, deleteList } from '../controllers/list.controller.js';
import { requireAuth } from '../middleware/auth.js';
const r = Router();
r.get('/', requireAuth, getLists);
r.post('/', requireAuth, createList);
r.patch('/:id/move', requireAuth, moveList);
r.delete('/:id', requireAuth, deleteList);
export default r;