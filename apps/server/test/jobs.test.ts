import { afterEach, expect, test, vi } from 'vitest';
import { checkHealth } from '../src/modules/health.ts';
import { startJobs } from '../src/platform/jobs.ts';
import { openWithTestClock } from './helpers.ts';

const cleanups: (() => Promise<unknown>)[] = [];
afterEach(async () => {
  for (const clean of cleanups.splice(0).reverse()) await clean();
});

async function setUp(start: string) {
  const { db, clock } = await openWithTestClock(start);
  cleanups.push(() => db.close());
  const errors: Error[] = [];
  const jobs = await startJobs(db, { clock, onError: (error) => errors.push(error) });
  let running = true;
  const stop = async () => {
    if (!running) return;
    running = false;
    await jobs.stop();
  };
  cleanups.push(stop);
  const databaseTime = async () => {
    const rows = await db.script((s) => s.query<{ t: Date }>('SELECT app_now() AS t'));
    return rows[0]!.t.toISOString();
  };
  return { db, clock, jobs, stop, errors, databaseTime };
}

test('R13 a job for tomorrow runs when the clock moves, and everyone agrees on the time', async () => {
  const { clock, jobs, errors, databaseTime } = await setUp('2027-03-27T12:00:00Z');
  const ran = vi.fn();
  await jobs.boss.createQueue('tomorrow');
  await jobs.boss.work('tomorrow', async () => { ran(await databaseTime()); });
  await jobs.boss.send('tomorrow', {}, { startAfter: new Date('2027-03-28T12:00:00Z') });

  await clock.setTime(new Date('2027-03-28T11:59:00Z'));
  await clock.tick(10_000);
  expect(ran).not.toHaveBeenCalled();
  await clock.setTime(new Date('2027-03-28T12:00:00Z'));
  await clock.tick(10_000);
  await vi.waitFor(() => expect(ran).toHaveBeenCalledOnce());

  expect(ran.mock.calls[0]![0]).toMatch(/^2027-03-28T12:00:/);
  expect(new Date(clock.now()).toISOString()).toBe('2027-03-28T12:00:10.000Z');
  expect(await databaseTime()).toBe('2027-03-28T12:00:10.000Z');
  expect(errors).toEqual([]);
});

test('OPS-13 health notices when jobs stop but the server keeps running', async () => {
  const { db, clock, stop } = await setUp('2027-06-10T12:00:00Z');
  await clock.tick(5_000);
  await vi.waitFor(async () => expect((await checkHealth(db)).jobs).toBe('ok'));
  await clock.tick(4 * 60_000); // Past the three-minute limit, unless it keeps beating.
  await vi.waitFor(async () => expect((await checkHealth(db)).jobs).toBe('ok'));
  await stop();
  await clock.setTime(new Date('2027-06-10T13:00:00Z'));
  expect(await checkHealth(db)).toEqual({ status: 'down', database: 'ok', jobs: 'down' });
});
