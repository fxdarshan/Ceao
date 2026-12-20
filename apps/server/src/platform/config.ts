import { join } from 'node:path';
import { z } from 'zod';
import type { DatabaseLocation } from './database.ts';

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url().optional(),
  DATA_DIR: z.string().default('.data'),
});

export function readConfig(env: Record<string, string | undefined>) {
  const { NODE_ENV, HOST, PORT, DATABASE_URL, DATA_DIR } = schema.parse(env);
  if (NODE_ENV === 'production') {
    if (!DATABASE_URL) throw new Error('DATABASE_URL is required on the live site.');
    // Phase 10 adds the real ones. Until then, refuse rather than print private emails to a log.
    throw new Error('Live photo storage, email and push are not set up yet.');
  }
  const database: DatabaseLocation = DATABASE_URL ? { url: DATABASE_URL }
    : DATA_DIR === 'memory' ? 'memory' : { folder: join(DATA_DIR, 'database') };
  return { host: HOST, port: PORT, database };
}
