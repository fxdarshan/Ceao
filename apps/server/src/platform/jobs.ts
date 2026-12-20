import { PgBoss, type Clock } from 'pg-boss';
import { appNow, type Database } from './database.ts';
import { jobHeartbeat } from './schema.ts';

const HEARTBEAT = 'heartbeat';

/** Starts background jobs. They use the same database, so there is nothing else to run. */
export async function startJobs(db: Database, options: { clock?: Clock; onError?: (error: Error) => void } = {}) {
  const boss = new PgBoss({ ...db.jobs, ...(options.clock && { clock: options.clock }) });
  boss.on('error', options.onError ?? ((error) => console.error('Job problem:', error.message)));
  await boss.start();
  await boss.createQueue(HEARTBEAT);
  await boss.work(HEARTBEAT, async () => {
    await db.orm.insert(jobHeartbeat).values({ ranAt: appNow })
      .onConflictDoUpdate({ target: jobHeartbeat.id, set: { ranAt: appNow } });
  });
  await boss.schedule(HEARTBEAT, '* * * * *');
  await boss.send(HEARTBEAT);
  return { boss, stop: () => boss.stop({ graceful: true, timeout: 5_000 }) };
}
