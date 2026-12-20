// Every API route must be listed here with the status each person should get.
// A route that is missing makes the tests fail. Phase 3 adds members and former members.
export const people = {
  signedOut: null,
  signedIn: { profileId: 'maya' },
};
export type Person = keyof typeof people;

export const permissions: Record<string, Record<Person, number>> = {
  'GET /api/v1/health': { signedOut: 200, signedIn: 200 },
};

/** Routes without a permission test, and tests for routes that no longer exist. */
export function findGaps(routes: { name: string }[], table: Record<string, unknown>) {
  const names = routes.map((route) => route.name);
  return {
    untested: names.filter((name) => !(name in table)),
    leftover: Object.keys(table).filter((name) => !names.includes(name)),
  };
}
