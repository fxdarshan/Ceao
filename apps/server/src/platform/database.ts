import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { sql } from 'drizzle-orm';
import { drizzle as drizzlePostgres, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import pg from 'pg';
import { fromPglite, type ConstructorOptions } from 'pg-boss';

/** For plain SQL: many statements at once, or one with values. */
export interface Script {
  exec(text: string): Promise<unknown>;
  query<T>(text: string, values?: unknown[]): Promise<T[]>;
}

export interface Database {
  /** Use this for everyday reads and writes. */
  orm: NodePgDatabase;
  /** Runs everything or nothing. */
  script<T>(work: (script: Script) => Promise<T>): Promise<T>;
  /** How the job tool connects to the same database. */
  jobs: ConstructorOptions;
  close(): Promise<void>;
}

/** The current time for every rule in Ceao. Never use now() directly. */
export const appNow = sql<Date>`app_now()`;

export type DatabaseLocation = { url: string } | { folder: string } | 'memory';

export async function openDatabase(where: DatabaseLocation): Promise<Database> {
  if (where === 'memory') return openPglite();
  if ('url' in where) return openPostgres(where.url);
  mkdirSync(where.folder, { recursive: true });
  return openPglite(where.folder);
}

async function openPglite(folder?: string): Promise<Database> {
  const client = await PGlite.create(folder);
  return {
    // Both drivers offer the same queries. Only their raw result types differ.
    orm: drizzlePglite({ client }) as unknown as NodePgDatabase,
    script: (work) => client.transaction((tx) => work({
      exec: (text) => tx.exec(text),
      query: async <T>(text: string, values?: unknown[]) => (await tx.query<T>(text, values)).rows,
    })),
    jobs: { db: fromPglite(client) },
    close: () => client.close(),
  };
}

async function openPostgres(url: string): Promise<Database> {
  const pool = new pg.Pool({ connectionString: url, max: 5 });
  // Without this, a dropped idle connection would stop the whole server.
  pool.on('error', (error) => console.error('Database connection lost:', error.message));
  return {
    orm: drizzlePostgres({ client: pool }),
    async script(work) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await work({
          exec: (text) => client.query(text),
          query: async <T>(text: string, values?: unknown[]) => (await client.query(text, values)).rows as T[],
        });
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        throw error;
      } finally {
        client.release();
      }
    },
    jobs: { connectionString: url, max: 3 },
    close: () => pool.end(),
  };
}
