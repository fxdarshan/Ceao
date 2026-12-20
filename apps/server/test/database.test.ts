import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, expect, test } from 'vitest';
import { openDatabase, type Database } from '../src/platform/database.ts';
import { migrate } from '../src/platform/migrate.ts';
import { openTestDatabase } from './helpers.ts';

const open: Database[] = [];
const folders: string[] = [];
afterEach(async () => {
  for (const db of open.splice(0)) await db.close();
  for (const folder of folders.splice(0)) await rm(folder, { recursive: true, force: true });
});
const keep = (db: Database) => {
  open.push(db);
  return db;
};
async function folder(files: Record<string, string> = {}) {
  const path = await mkdtemp(join(tmpdir(), 'ceao-'));
  folders.push(path);
  for (const [name, text] of Object.entries(files)) await writeFile(join(path, name), text);
  return { path, url: pathToFileURL(path + '/') };
}
async function tables(db: Database) {
  const rows = await db.script((s) => s.query<{ name: string }>(
    "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1"));
  return rows.map((row) => row.name);
}

test('migrations run once', async () => {
  const db = keep(await openTestDatabase());
  expect(await migrate(db)).toContain('0001_clock_and_heartbeat.sql');
  expect(await migrate(db)).toEqual([]);
});

test('two servers starting together apply each migration once', async () => {
  const db = keep(await openTestDatabase());
  const [a, b] = await Promise.all([migrate(db), migrate(db)]);
  expect([a.length, b.length].sort()).toEqual([0, a.length + b.length]);
  expect(a.length + b.length).toBeGreaterThan(0);
});

test('OPS-02 a migration that fails halfway changes nothing', async () => {
  const db = keep(await openTestDatabase());
  const { url } = await folder({ '0001_good.sql': 'CREATE TABLE one (id int);', '0002_bad.sql': 'CREATE TABLE two (id int); SELECT nonsense;' });
  await expect(migrate(db, url)).rejects.toThrow();
  expect(await tables(db)).toEqual([]);
});

test('a migration edited after it ran is refused, but line endings may differ', async () => {
  const db = keep(await openTestDatabase());
  const { path, url } = await folder({ '0001_one.sql': 'CREATE TABLE one (\n id int);' });
  await migrate(db, url);
  await writeFile(join(path, '0001_one.sql'), 'CREATE TABLE one (\r\n id int);');
  expect(await migrate(db, url)).toEqual([]);
  await writeFile(join(path, '0001_one.sql'), 'CREATE TABLE one (id text);');
  await expect(migrate(db, url)).rejects.toThrow('changed after it ran');
});

test('a gap in the numbers is refused', async () => {
  const db = keep(await openTestDatabase());
  const { url } = await folder({ '0002_two.sql': 'SELECT 1;' });
  await expect(migrate(db, url)).rejects.toThrow('out of order');
});

test('local data is still there after a restart', async () => {
  const { path } = await folder();
  const first = await openDatabase({ folder: join(path, 'db') });
  await first.script((s) => s.exec('CREATE TABLE kept (id int)'));
  await first.close();
  expect(await tables(keep(await openDatabase({ folder: join(path, 'db') })))).toEqual(['kept']);
});
