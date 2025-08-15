import http from 'http';
import { Server } from 'socket.io';
import app from '../app.js';
import { env } from '../config/env.js';
import { verifyAccess } from '../utils/jwt.js';
import Board from '../models/Board.js';
import Workspace from '../models/Workspace.js';

let io: Server | undefined;

function boardRoom(boardId: string) { return `board:${boardId}`; }

export async function userCanAccessBoard(userId: string, boardId: string) {
  const board = await Board.findById(boardId).lean();
  if (!board) return false;
  const ws = await Workspace.findById(board.workspace).lean();
  if (!ws) return false;
  return (ws.members ?? []).some((m: any) => String(m.user) === String(userId));
}

export function attachServerAndIO(port: number) {
  const server = http.createServer(app);
  io = new Server(server, {
    cors: { origin: env.corsOrigins, credentials: true }
  });

  io.use((socket, next) => {
    try {
      const auth = socket.handshake.auth as any;
      const hdr = socket.handshake.headers['authorization'] as string | undefined;
      const token = auth?.token || (hdr?.startsWith('Bearer ') ? hdr.substring(7) : undefined);
      if (!token) return next(new Error('No token'));
      const payload = verifyAccess<{ sub: string }>(token);
      (socket.data as any).userId = payload.sub;
      next();
    } catch (e) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId: string = (socket.data as any).userId;

    socket.on('board:join', async ({ boardId }: { boardId: string }) => {
      if (!(await userCanAccessBoard(userId, boardId))) return socket.emit('error', { message: 'Forbidden' });
      socket.join(boardRoom(boardId));
      socket.emit('board:joined', { boardId });
    });

    socket.on('board:leave', ({ boardId }: { boardId: string }) => {
      socket.leave(boardRoom(boardId));
      socket.emit('board:left', { boardId });
    });

    socket.on('disconnect', () => {});
  });

  server.listen(port, () => console.log(`HTTP+WS on :${port}`));
}

export function emitToBoard(boardId: string, event: string, payload: unknown) {
  io?.to(boardRoom(boardId)).emit(event, payload);
}