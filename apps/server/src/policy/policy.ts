// The single answer to "may this person do this?"

/** Who is asking. Phase 2 fills this in from the session. */
export interface Viewer { profileId: string }

/** Who may use a route. Every /api route must name one. Phase 3 adds circle members and admins. */
export type Access = 'public' | 'signed-in';

export type Decision = { allowed: true } | { allowed: false; status: 401; code: string; message: string };

export function decide(access: Access, viewer: Viewer | null): Decision {
  if (access === 'public' || viewer) return { allowed: true };
  return { allowed: false, status: 401, code: 'sign_in_needed', message: 'Please sign in first.' };
}
