import { sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import type { Health } from '@ceao/shared';
import { appNow, type Database } from '../platform/database.ts';
import { jobHeartbeat } from '../platform/schema.ts';

/** Down when the database doesn't answer, or when no job has run for three minutes. */
export async function checkHealth(db: Database): Promise<Health> {
  try {
    const [row] = await db.orm
      .select({ fresh: sql<boolean>`${jobHeartbeat.ranAt} > ${appNow} - interval '3 minutes'` })
      .from(jobHeartbeat);
    const jobs = row?.fresh ? 'ok' : 'down';
    return { status: jobs, database: 'ok', jobs };
  } catch {
    return { status: 'down', database: 'down', jobs: 'down' };
  }
}

export function healthRoutes(app: FastifyInstance, db: Database) {
  app.get('/api/v1/health', { config: { access: 'public' } }, async (_request, reply) => {
    const health = await checkHealth(db);
    return reply.code(health.status === 'ok' ? 200 : 503).header('cache-control', 'no-store').send(health);
  });
}
