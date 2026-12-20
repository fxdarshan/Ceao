import { healthSchema, type Health } from '@ceao/shared';

export async function getHealth(): Promise<Health> {
  // 503 is a real answer here: it says which part is down.
  const response = await fetch('/api/v1/health');
  return healthSchema.parse(await response.json());
}
