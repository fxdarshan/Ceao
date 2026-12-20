import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app.ts';
import { checkHealth } from './modules/health.ts';
import { readConfig } from './platform/config.ts';
import { openDatabase } from './platform/database.ts';
import { startJobs } from './platform/jobs.ts';
import { migrate } from './platform/migrate.ts';

const config = readConfig(process.env);
const db = await openDatabase(config.database);
const applied = await migrate(db);
if (applied.length) console.log('Database updated:', applied.join(', '));
const jobs = await startJobs(db);
const app = buildApp({ db, webFolder: fileURLToPath(new URL('../../web/dist', import.meta.url)), logger: !!process.env.LOG });

let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  await app.close();
  await jobs.stop();
  await db.close();
  process.exit(code);
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());

// Wait for the first job, so Ceao opens healthy.
for (let i = 0; i < 40 && (await checkHealth(db)).status !== 'ok'; i++) await wait(250);
try {
  await app.listen({ host: config.host, port: config.port });
  console.log(`\nCeao is open at http://localhost:${config.port}\nPress Ctrl+C to stop.\n`);
} catch (error) {
  console.error((error as NodeJS.ErrnoException).code === 'EADDRINUSE'
    ? `Port ${config.port} is already in use. Is Ceao already running?` : error);
  await stop(1);
}
