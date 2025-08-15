import { Router } from 'express';
import { createWorkspace, myWorkspaces, deleteWorkspace, updateWorkspace } from '../controllers/workspace.controller.js';
import { requireAuth } from '../middleware/auth.js';
const r = Router();
r.post('/', requireAuth, createWorkspace);
r.get('/', requireAuth, myWorkspaces);
r.patch('/:id', requireAuth, updateWorkspace);
r.delete('/:id', requireAuth, deleteWorkspace);

export default r;