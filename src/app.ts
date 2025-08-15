import express from 'express';
import morgan from 'morgan';
import { corsMw, securityMws } from './config/security.js';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/error.js';

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(corsMw({ origin: env.corsOrigins, credentials: true }));
securityMws.forEach(mw => app.use(mw));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api', routes);
app.use(errorHandler);

export default app;