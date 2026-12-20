import { boolean, pgTable, timestamp } from 'drizzle-orm/pg-core';

export const jobHeartbeat = pgTable('job_heartbeat', {
  id: boolean().primaryKey().default(true),
  ranAt: timestamp('ran_at', { withTimezone: true }).notNull(),
});
