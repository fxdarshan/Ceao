-- The one clock for every rule. On the live site it is simply now().
-- Tests replace this function so they can jump to midnight.
CREATE FUNCTION app_now() RETURNS timestamptz
LANGUAGE sql STABLE AS $$ SELECT now() $$;

-- Written by a background job every minute. If it goes stale, jobs have stopped.
CREATE TABLE job_heartbeat (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  ran_at timestamptz NOT NULL
);
