// Data shapes used by both the app and the server.
import { z } from 'zod';

const part = z.enum(['ok', 'down']);
export const healthSchema = z.object({ status: part, database: part, jobs: part });
export type Health = z.infer<typeof healthSchema>;

export const errorSchema = z.object({ error: z.object({ code: z.string(), message: z.string() }) });
export type ApiError = z.infer<typeof errorSchema>;
