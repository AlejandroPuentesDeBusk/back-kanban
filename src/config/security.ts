import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

export const corsMw = cors;
export const securityMws = [
  helmet(),
  rateLimit({ windowMs: 15 * 60 * 1000, max: 100 })
];
