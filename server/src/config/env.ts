import dotenv from 'dotenv';
import crypto from 'node:crypto';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const nodeEnv = process.env.NODE_ENV ?? 'development';

// Ephemeral fallback strictly for non-production local development/test runs
const devFallbackSecret = crypto.createHash('sha256').update(`learnova-dev-${process.cwd()}`).digest('hex');

const jwtSecret = process.env.JWT_SECRET?.trim() || (nodeEnv === 'production' ? '' : devFallbackSecret);

if (nodeEnv === 'production' && jwtSecret.length < 32) {
  throw new Error('FATAL: JWT_SECRET (min 32 chars) must be configured in production.');
}

const rawOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://127.0.0.1:5173';

export const env = {
  nodeEnv,
  port: Number(process.env.PORT ?? 5000),
  mongodbUri: process.env.MONGODB_URI?.trim() ?? '',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  corsOrigins: rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  aiProviderApiKey: process.env.AI_PROVIDER_API_KEY?.trim() ?? '',
};

