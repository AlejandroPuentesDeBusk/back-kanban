import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { attachServerAndIO } from './realtime/io.js';

connectDB().then(() => attachServerAndIO(env.port));