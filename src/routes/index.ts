import { Router } from 'express';
import auth from './auth.routes.js';
import workspace from './workspace.routes.js';
import board from './board.routes.js';
import list from './list.routes.js';
import card from './card.routes.js';
import comment from './comment.routes.js';
import users from "./user.routes.js"

const r = Router();
r.use('/auth', auth);
r.use('/workspaces', workspace);
r.use('/boards', board);
r.use('/lists', list);
r.use('/cards', card);
r.use('/comments', comment);
r.use('/users', users);   // <— agrega esta línea
export default r;