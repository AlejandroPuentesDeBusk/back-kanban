import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listUsers, getUser, updateUser, deleteUser, setAdmin } from '../controllers/user.controllers.js';

const r = Router();
r.get('/', requireAuth, listUsers);
r.get('/:id', requireAuth, getUser);
r.patch('/:id', requireAuth, updateUser);
r.delete('/:id', requireAuth, deleteUser);
r.patch('/:id/admin', requireAuth, setAdmin);   // ← NUEVA

export default r;
