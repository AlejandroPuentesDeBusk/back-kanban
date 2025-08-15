import 'dotenv/config';

function required(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  mongoUri: required('MONGODB_URI'),
  corsOrigins: (process.env.CORS_ORIGINS ?? '').split(',').filter(Boolean),
  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET'),
    refreshSecret: required('JWT_REFRESH_SECRET'),
    accessTtl: process.env.JWT_ACCESS_TTL ?? '15m',
    refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d'
  },
  enc: {
    key: Buffer.from(required('DATA_ENC_KEY')),
    iv: Buffer.from(process.env.DATA_ENC_IV ?? '', 'utf8') // opcional
  },
  admins: (process.env.ADMINS ?? '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
};
