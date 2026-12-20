import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { TestClock } from 'pg-boss';
import { openDatabase, type Database } from '../src/platform/database.ts';
import { migrate } from '../src/platform/migrate.ts';

/** PGlite on this computer. Full PostgreSQL when TEST_DATABASE_URL is set, as on GitHub. */
export async function openTestDatabase(): Promise<Database> {
  const server = process.env.TEST_DATABASE_URL;
  if (!server) return openDatabase('memory');
  const name = `ceao_test_${randomUUID().replaceAll('-', '')}`;
  const admin = async (statement: string) => {
    const client = new pg.Client({ connectionString: server });
    await client.connect();
    try {
      await client.query(statement);
    } finally {
      await client.end();
    }
  };
  await admin(`CREATE DATABASE ${name}`);
  const url = new URL(server);
  url.pathname = `/${name}`;
  const db = await openDatabase({ url: url.href });
  return { ...db, close: async () => { await db.close(); await admin(`DROP DATABASE ${name} WITH (FORCE)`); } };
}

/** One clock the test controls, followed by the job tool, the database and our own rules. */
export async function openWithTestClock(start: string) {
  const db = await openTestDatabase();
  await migrate(db);
  const clock = new TestClock(new Date(start));
  await db.script(async (script) => {
    await script.exec(`CREATE TABLE test_clock (now timestamptz NOT NULL);
      CREATE OR REPLACE FUNCTION app_now() RETURNS timestamptz LANGUAGE sql STABLE AS $$ SELECT now FROM test_clock $$;`);
    await script.query('INSERT INTO test_clock VALUES (to_timestamp($1))', [clock.now() / 1000]);
  });
  // The clock tells every attached target the new time, as seconds. Ours moves app_now() in step with the jobs.
  await clock.attach({
    schema: 'ceao_rules',
    db: {
      async executeSql(_text, values) {
        if (values) await db.script((script) => script.query('UPDATE test_clock SET now = to_timestamp($1)', values));
        return { rows: [] };
      },
    },
  });
  return { db, clock };
}
