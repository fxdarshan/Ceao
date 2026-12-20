import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import type { Database } from './database.ts';

const defaultFolder = new URL('../../migrations/', import.meta.url);

/** Applies new numbered files in order. Either all of them work, or nothing changes. */
export async function migrate(db: Database, folder = defaultFolder): Promise<string[]> {
  const names = (await readdir(folder)).filter((name) => name.endsWith('.sql')).sort();
  names.forEach((name, index) => {
    if (Number(/^(\d{4})_/.exec(name)?.[1]) !== index + 1) throw new Error(`Migration out of order: ${name}`);
  });
  const files = await Promise.all(names.map(async (name) => {
    // Windows and Linux may store line endings differently. The content is the same.
    const text = (await readFile(new URL(name, folder), 'utf8')).replaceAll('\r\n', '\n');
    return { name, text, hash: createHash('sha256').update(text).digest('hex') };
  }));

  return db.script(async (script) => {
    // Two servers starting together take turns.
    await script.exec('SELECT pg_advisory_xact_lock(726501)');
    await script.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY, hash text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`);
    const rows = await script.query<{ name: string; hash: string }>('SELECT name, hash FROM schema_migrations');
    const done = new Map(rows.map((row) => [row.name, row.hash]));
    const applied: string[] = [];
    for (const { name, text, hash } of files) {
      const previous = done.get(name);
      if (previous === hash) continue;
      if (previous) throw new Error(`Migration ${name} was changed after it ran. Add a new file instead.`);
      await script.exec(text);
      await script.query('INSERT INTO schema_migrations (name, hash) VALUES ($1, $2)', [name, hash]);
      applied.push(name);
    }
    return applied;
  });
}
