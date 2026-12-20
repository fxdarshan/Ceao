import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { healthSchema } from '@ceao/shared';
import { buildApp, type AppOptions } from '../src/app.ts';
import type { Database } from '../src/platform/database.ts';
import { migrate } from '../src/platform/migrate.ts';
import { openTestDatabase } from './helpers.ts';
import { findGaps, people, permissions, type Person } from './permissions.ts';

let db: Database;
beforeAll(async () => {
  db = await openTestDatabase();
  await migrate(db);
  await db.script((s) => s.exec('INSERT INTO job_heartbeat (ran_at) VALUES (app_now())'));
});
afterAll(() => db.close());
const app = (options: Partial<AppOptions> = {}) => buildApp({ db, ...options });

describe('V1 every route checks who is asking', () => {
  test('every route has a permission test', () => {
    expect(findGaps(app().ceaoRoutes, permissions)).toEqual({ untested: [], leftover: [] });
  });

  test.each(Object.entries(permissions).flatMap(([route, expected]) =>
    (Object.keys(people) as Person[]).map((person) => ({ route, person, status: expected[person] }))),
  )('$route as $person gives $status', async ({ route, person, status }) => {
    const [method, url] = route.split(' ') as ['GET', string];
    const response = await app({ findViewer: async () => people[person] }).inject({ method, url });
    expect(response.statusCode).toBe(status);
  });

  test('a new route without a permission test is noticed', () => {
    const changed = app();
    changed.get('/api/v1/secret', { config: { access: 'signed-in' } }, async () => 'hello');
    expect(findGaps(changed.ceaoRoutes, permissions).untested).toEqual(['GET /api/v1/secret']);
  });

  test('a route that does not say who may use it stops the server', () => {
    expect(() => app().get('/api/v1/forgotten', async () => 'hello')).toThrow('must say who may use it');
  });

  test('a signed-in route refuses others before its own code runs', async () => {
    let ran = 0;
    const ask = (viewer: { profileId: string } | null) => {
      const it = app({ findViewer: async () => viewer });
      it.get('/api/v1/secret', { config: { access: 'signed-in' } }, async () => {
        ran++;
        return { fine: true };
      });
      return it.inject('/api/v1/secret');
    };
    expect((await ask(null)).statusCode).toBe(401);
    expect(ran).toBe(0);
    expect((await ask({ profileId: 'maya' })).statusCode).toBe(200);
  });
});

describe('health', () => {
  test('has the agreed shape', async () => {
    const response = await app().inject('/api/v1/health');
    expect(healthSchema.parse(response.json())).toEqual({ status: 'ok', database: 'ok', jobs: 'ok' });
  });
  test('says so when the database is gone', async () => {
    const broken = await openTestDatabase();
    const it = buildApp({ db: broken });
    await broken.close();
    const response = await it.inject('/api/v1/health');
    expect([response.statusCode, response.json().database]).toEqual([503, 'down']);
  });
});

test('errors never show private details', async () => {
  const it = app();
  it.get('/api/v1/broken', { config: { access: 'public' } }, async () => { throw new Error('maya@example.com'); });
  const response = await it.inject('/api/v1/broken');
  expect(response.statusCode).toBe(500);
  expect(response.body).not.toContain('maya');
});

test('app addresses open the app, and unknown files and API routes do not', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'ceao-web-'));
  await writeFile(join(folder, 'index.html'), '<p>the app</p>');
  const it = app({ webFolder: folder });
  const get = async (url: string) => {
    const response = await it.inject(url);
    return [response.statusCode, response.body.includes('the app')];
  };
  expect(await get('/')).toEqual([200, true]);
  expect(await get('/album?x=1')).toEqual([200, true]);
  expect(await get('/missing.js')).toEqual([404, false]);
  expect(await get('/api/v1/missing')).toEqual([404, false]);
  expect(await get('/..%2f..%2fpackage.json')).toEqual([404, false]);
  await it.close();
  await rm(folder, { recursive: true });
});
