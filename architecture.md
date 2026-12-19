# Ceao: architecture

**Status:** design choices agreed on 20 December 2026; how to pay for running costs is still open
**Date:** 20 December 2026
**Based on:** [problem-statement.md](problem-statement.md) and [daily-questions.md](daily-questions.md)
**Covers:** how Ceao is put together, the rules it must enforce, and how it can grow
**Goes with:** [edge-case.md](edge-case.md) for unusual situations and [eval.md](eval.md) for checks
**Does not cover:** build order (see [implementation-plan.md](implementation-plan.md)), screen designs or code

---

## 1. In short

- **One website that installs like an app.** It works on phones and computers, with no app store needed at first.
- **One server program, one database, one photo store.** Simple enough for one person to run, and organised so parts can be separated later.
- **Private by default.** Everything belongs to a circle, and every request is checked against that circle's members.
- **The rules live on the server.** "Answer before you see", "goodbye after 24 hours" and "waves keep it" can't be bypassed by changing the app.
- **Local development needs only Node.js.** The database runs inside the app while building, so nothing else has to be installed on Windows.
- **About $13 a month to run for friends,** before a domain name and email. See [section 14](#14-hosting-and-cost).

### The four stages

These follow the audience order in the problem statement. They describe size and risk, not dates.

| Stage | Who | What changes technically |
|---|---|---|
| **Core** | Close friends | The daily question, posts, waves, albums, comments and themes |
| **Next** | Close friends | Chat, short video, events, recaps, calls |
| **Groups** | College, work and hobby communities | Bigger circles, channels, roles, separate profiles, search |
| **Public** | Anyone | Discovery, moderation team, spam defence, creator tools |

---

## 2. What shapes the design

| From the problem statement | What it means for the architecture |
|---|---|
| Friends come first, never mixed with strangers | Friends' posts and public posts use separate code paths and separate feeds |
| Posts say goodbye after 24 hours | Expiry is checked on every read, and real deletion follows soon after |
| Friends wave to keep a post | Keeping a post must be exact, even if two people wave in the same second |
| See answers after sharing yours | Locked answers never leave the server, not even in notifications |
| Friends take turns asking | The server runs a dependable daily cycle for every circle |
| Themes for profiles and groups | Looks are data, separate from layout and features |
| "I know who can see what I post" | One central place decides who can see what |
| No public follower counts | Counts are never sent by the server, not just hidden on screen |
| No adverts | No advertising or tracking code from other companies |
| One person building it for fun | Few moving parts, low cost, common tools |

---

## 3. The system at a glance

```mermaid
flowchart TB
  subgraph device["Phone or computer"]
    app["Ceao web app<br/>React, installable"]
    worker["Service worker<br/>opens fast, receives push"]
  end

  subgraph server["Ceao server, one Node.js program at first"]
    api["HTTP API<br/>all reads and writes"]
    live["Live updates<br/>WebSocket"]
    modules["Feature modules<br/>circles, questions, posts, waves"]
    jobs["Background jobs<br/>daily cycle, goodbye, photos"]
  end

  db[("PostgreSQL<br/>data and job queue")]
  store[("Private photo storage<br/>S3-compatible")]
  push["Browser push services"]
  mail["Email service"]

  app -->|"HTTPS"| api
  app <-->|"something changed"| live
  app -->|"upload or view with<br/>a short-lived link"| store
  api --> modules
  live --> modules
  jobs --> modules
  modules --> db
  jobs --> store
  jobs --> push
  jobs --> mail
  push --> worker
```

**Why a single program?** Splitting into many services helps large teams. For one developer it adds cost and more ways to fail. Ceao is a **modular monolith**: one program with clear internal walls, so a part can move out later if it needs to.

---

## 4. Technology choices

Versions, licences and activity were checked on 20 December 2026.

| Part | Choice | Licence | Why |
|---|---|---|---|
| Language | TypeScript 7 | Apache-2.0 | One language for app and server; catches mistakes early |
| Runtime | Node.js 26 LTS | MIT | Already on this PC; long-term support |
| App | React 19, Vite 8, React Router 8 | MIT | Widely used, well documented |
| Data in the app | TanStack Query | MIT | Handles loading, refreshing and retrying |
| Install, offline, push | vite-plugin-pwa 2 | MIT | Makes the website installable |
| Server | Fastify 5 with `@fastify/websocket` | MIT | Small, fast, good for long-lived connections |
| Shared rules | Zod 4 | MIT | The app and server check data with the same definitions |
| Sign-in | Better Auth 1.7 | MIT | Email, password, sessions and two-step sign-in without writing our own |
| Database | PostgreSQL 18 or newer | PostgreSQL | Reliable; handles search, jobs and exact rules in one place |
| Database, local and tests | PGlite 0.6 | Apache-2.0 | Real PostgreSQL inside Node.js, nothing to install |
| Database access | Drizzle ORM 0.45 | Apache-2.0 | Typed queries close to plain SQL. Not yet 1.0, so pin the version |
| Background jobs | pg-boss 12 | MIT | Uses PostgreSQL as the queue; no extra server |
| Photos | sharp 0.35 | Apache-2.0 | Resizes and strips hidden data |
| Photo storage | Any S3-compatible store; Cloudflare R2 suggested | n/a | No charge for downloads |
| Notifications | `web-push` | MPL-2.0 | Standard browser push |
| Tests | Vitest and Playwright | MIT, Apache-2.0 | Fast rule tests plus real browser tests |

**Added only when needed**

| Need | Choice | Licence |
|---|---|---|
| Voice, video and screen share | LiveKit, hosted first, self-hosted later | Apache-2.0 |
| Video processing and playback | Cloudflare Stream | Paid service |
| App store versions and home screen widget | Capacitor plus small native widgets | MIT |
| End-to-end encrypted chat | MLS standard, for example OpenMLS | MIT |
| Several servers at once | Valkey for shared live updates | BSD-3-Clause |

**Avoid:** copying code from AGPL projects such as the social media schedulers reviewed earlier, or building on MinIO, whose repository is now archived.

### Tried on this PC
A short test on 20 December 2026 confirmed that PGlite 0.6.3 (PostgreSQL 19), pg-boss and sharp all run on this Windows computer without Docker or a PostgreSQL install. sharp removed the location data from a test photo. The three database rules in section 7 also ran correctly on PGlite, though not yet with several people acting at once. Better Auth sign-up and sign-in also worked with Drizzle on PGlite. It stores session codes unhashed, but a code copied from the database was refused without its signature. Push and the hosting services have **not** been tried yet.

---

## 5. How the code is organised

```text
ceao/
├─ apps/
│  ├─ web/                 the app people see
│  │  ├─ src/features/     one folder per feature, matching the server modules
│  │  ├─ src/components/   shared buttons, cards, dialogs
│  │  └─ src/sw.ts         service worker
│  └─ server/
│     ├─ src/modules/      circles, questions, posts, waves, ...
│     ├─ src/platform/     database, storage, jobs, clock, push, email
│     ├─ src/policy/       who can do what
│     └─ migrations/       database changes, in order
├─ packages/
│  ├─ shared/              data shapes and rules used by both sides
│  └─ themes/              the five themes
├─ content/                the daily question bank
└─ docs/                   decisions and notes
```

### Server modules

| Module | Looks after |
|---|---|
| **accounts** | Sign-up, sign-in, sessions, two-step sign-in, export, deletion |
| **profiles** | Name, handle, bio, theme, status |
| **circles** | Circles, members, roles, invite links |
| **questions** | Question bank, turns, daily cycle, streaks |
| **posts** | Posts, sharing to circles, comments |
| **waves** | Waves, keeping posts, the group album |
| **media** | Uploads, processing, short-lived links, deletion |
| **notifications** | In-app list, push, quiet hours |
| **safety** | Blocking, muting, reporting, audit trail |
| **policy** | The single answer to "may this person do this?" |

**Three rules keep the walls standing**
1. A module changes only its own tables. Others ask through its public functions.
2. Every read or write of content goes through **policy** first.
3. Public discovery, when it exists, is its own module and cannot query circle posts.

---

## 6. Data model

### 6.1 Core tables

```mermaid
erDiagram
  ACCOUNT ||--o{ PROFILE : "has"
  PROFILE ||--o{ CIRCLE_MEMBER : "joins as"
  CIRCLE ||--o{ CIRCLE_MEMBER : "has"
  CIRCLE ||--o{ INVITE : "offers"
  CIRCLE ||--o{ DAILY_QUESTION : "gets one a day"
  QUESTION ||--o{ DAILY_QUESTION : "is asked as"
  DAILY_QUESTION ||--o{ DAILY_ANSWER : "was answered by"
  PROFILE ||--o{ DAILY_ANSWER : "has answered"
  PROFILE ||--o{ POST : "writes"
  POST ||--o{ POST_MEDIA : "shows"
  MEDIA ||--o{ POST_MEDIA : "used in"
  POST ||--o{ POST_SHARE : "is shared as"
  CIRCLE ||--o{ POST_SHARE : "receives"
  DAILY_QUESTION ||--o{ POST_SHARE : "is answered by"
  POST_SHARE ||--o{ WAVE : "collects"
  POST_SHARE ||--o{ COMMENT : "collects"

  PROFILE {
    uuid id
    uuid account_id
    text handle
    text theme
    date last_active_on
  }
  CIRCLE {
    uuid id
    text name
    text theme
    text time_zone
    int member_limit
    int streak_days
    timestamptz closing_at
  }
  CIRCLE_MEMBER {
    uuid circle_id
    uuid profile_id
    text role
    timestamptz joined_at
    timestamptz last_turn_at
    boolean turns_paused
  }
  DAILY_QUESTION {
    uuid id
    uuid circle_id
    date local_date
    uuid picker_id
    timestamptz opens_at
    timestamptz closes_at
    timestamptz closed_at
  }
  DAILY_ANSWER {
    uuid daily_question_id
    uuid profile_id
  }
  POST_SHARE {
    uuid id
    uuid post_id
    uuid circle_id
    uuid author_id
    uuid daily_question_id
    int waves_needed
    timestamptz created_at
    timestamptz expires_at
    timestamptz kept_at
    timestamptz removed_at
    boolean on_hold
  }
```

Other Core tables: `notifications`, `push_subscriptions`, `blocks`, `mutes`, `reports`, `audit_log`, `circle_removals` (people who were removed), `files_to_delete`, and the sign-in tables managed by Better Auth.

### 6.2 Five choices that matter later

1. **People act through profiles, not accounts.** One account can later have a friends profile and a college profile without rebuilding anything. At first, everyone has one.
2. **A post and its sharing are separate.** `POST` holds the content. `POST_SHARE` is that post inside one circle, with its own countdown, waves and comments. Sharing one photo with two circles never leaks comments from one to the other.
3. **IDs are UUIDv7.** They are hard to guess and still sort by time.
4. **Times are stored in UTC, and every circle has a time zone.** That time zone decides when the circle's day starts.
5. **"Has answered" is saved separately from the answer.** `DAILY_ANSWER` holds only who answered which question. If an admin removes someone's answer, that person stays unlocked. It is cleared once the day has been counted.

### 6.3 Rules the database itself enforces
- One daily question per circle per date.
- One answer per person per daily question.
- A day can be closed and counted only once.
- One wave per person per post.
- A handle belongs to one profile, ignoring capital letters.

---

## 7. The rules that make Ceao, Ceao

The numbers here are agreed starting points. They are settings, not fixed code, so they can be adjusted. [Section 18](#18-agreed-choices) lists them all.

**One clock for everything.** The rules below use our own `app_now()` instead of the database's `now()`. On the live site they are the same. In tests, `app_now()` gives the test's time, so we can jump to midnight or to a clock-change day. The job tool, pg-boss, has a test clock that follows along.

### 7.1 The day

```mermaid
sequenceDiagram
  participant J as Background jobs
  participant P as Friend whose turn it is
  participant C as Everyone in the circle
  Note over J: Midnight in the circle's time zone
  J->>J: Close yesterday and update the streak
  J->>C: Open today's question
  J->>P: "You choose tomorrow's question"
  alt They choose in time
    P->>J: Write one, or pick from the bank
  else They forget
    J->>J: Pick one the circle hasn't had
  end
  Note over J: Midnight again, and the cycle repeats
```

- **The day runs midnight to midnight in the circle's time zone.** The push notification waits until morning and respects quiet hours.
- **Whose turn:** the member whose last turn was longest ago. New members join the line, and anyone can pause their turns.
- **If they forget:** Ceao picks a question the circle has never had. Once the bank runs out, it picks the one asked longest ago.
- **Days are not always 24 hours.** When clocks change, a day can last 23 or 25 hours. Opening and closing times are therefore calculated from the calendar date, never by adding 24 hours.
- **Only the database works out these times.** Node.js can hold different time zone data. In a test covering every time zone in 2027, they disagreed about midnight 75 times.
- **New members join the back of the line.** Their joining time is saved as their first "last turn". Left empty, they would never be reached.
- **Jobs can safely run twice.** The "one question per circle per date" rule means a repeated job changes nothing, and [section 7.4](#74-the-group-streak) protects the streak. If the server was down at midnight, it catches up when it returns.
- **An answer that arrives after midnight doesn't count for yesterday.** Ceao keeps what was written and offers to share it as an ordinary post.
- **A hurtful question can be dealt with.** Anyone can report it. An admin can replace it until someone has answered, and hide its words after that.

### 7.2 Answer before you see

The server decides whether today's answers are unlocked:

```sql
-- $1 = daily question, $2 = the viewer's profile
-- No row back means the viewer is not in this circle.
SELECT app_now() >= dq.closes_at
    OR EXISTS (
         SELECT 1 FROM daily_answers a
         WHERE a.daily_question_id = dq.id AND a.profile_id = $2
       ) AS unlocked
FROM daily_questions dq
JOIN circle_members m ON m.circle_id = dq.circle_id AND m.profile_id = $2
WHERE dq.id = $1;
```

While locked, the server sends only who has answered:

```json
{
  "question": "What made you laugh today?",
  "unlocked": false,
  "answeredBy": ["maya", "jo"],
  "answers": null
}
```

- No text, photo links, comments or previews are included, so there is nothing to uncover in the browser.
- Live updates and push messages say "Maya answered", never the answer itself.
- When the day closes, answers unlock for the whole circle, so missing a day isn't a punishment.
- **Deleting your answer locks the others again** until you give a new one or the day closes.
- **An answer goes only to the circle that was asked.** Otherwise a friend who is in two circles could read it early in the other one. To share it elsewhere, make a separate post.

**One check for every route.** An answer can be kept while it is still locked for some friends. The album, the posts list, profiles, comments, waves and photo links must therefore all use the same check:

```sql
-- $1 = the circle, $2 = the viewer's profile
-- Every post this person may see right now.
SELECT s.id, s.post_id, s.kept_at
FROM post_shares s
JOIN circle_members m ON m.circle_id = s.circle_id AND m.profile_id = $2
LEFT JOIN daily_questions dq ON dq.id = s.daily_question_id
WHERE s.circle_id = $1
  AND s.removed_at IS NULL
  AND (s.kept_at IS NOT NULL OR s.expires_at > app_now())
  -- New members see only what was shared after they joined.
  AND (s.created_at >= m.joined_at OR s.author_id = $2)
  -- Locked answers stay hidden, even when they have been kept.
  AND (dq.id IS NULL OR s.author_id = $2 OR dq.closes_at <= app_now()
       OR EXISTS (SELECT 1 FROM daily_answers a
                  WHERE a.daily_question_id = dq.id AND a.profile_id = $2))
  -- People who blocked each other don't see each other's posts.
  AND NOT EXISTS (SELECT 1 FROM blocks b
                  WHERE (b.blocker_id = $2 AND b.blocked_id = s.author_id)
                     OR (b.blocker_id = s.author_id AND b.blocked_id = $2));
```

### 7.3 Goodbye and waves

```mermaid
stateDiagram-v2
  [*] --> Fresh: shared with a circle
  Fresh --> Kept: enough friends wave
  Fresh --> Gone: 24 hours pass
  Fresh --> Deleted: author deletes it
  Kept --> Deleted: author deletes it
  Kept --> [*]: lives in the group album
  Gone --> [*]
  Deleted --> [*]
```

**How many waves?** One third of the other members, rounded up, with a minimum of one. The number is fixed when the post is shared, so someone joining later doesn't move the goal. It only ever goes down: if friends leave, everyone left who can see the post is enough.

| People in the circle | Waves needed |
|---|---|
| 2 | 1 |
| 4 | 1 |
| 6 | 2 |
| 9 | 3 |
| 15 | 5 |

**Keeping a post** happens as one all-or-nothing step:

```sql
-- $1 = the shared post, $2 = the friend waving
-- 1. Lock the post, so a wave and the goodbye job can't collide.
--    No row back means it has already said goodbye.
SELECT author_id FROM post_shares
WHERE id = $1 AND removed_at IS NULL
  AND (kept_at IS NOT NULL OR expires_at > app_now())
FOR UPDATE;

-- 2. Add the wave. Waving twice changes nothing.
INSERT INTO waves (share_id, profile_id) VALUES ($1, $2)
ON CONFLICT DO NOTHING;

-- 3. Keep the post if it now has enough waves. If friends have left,
--    everyone still here who was a member when it was shared is enough.
UPDATE post_shares s SET kept_at = app_now()
WHERE s.id = $1 AND s.kept_at IS NULL
  AND (SELECT count(*) FROM waves WHERE share_id = $1) >= LEAST(
        s.waves_needed,
        GREATEST(1, (SELECT count(*) FROM circle_members m
                     WHERE m.circle_id = s.circle_id
                       AND m.profile_id <> s.author_id
                       AND m.joined_at <= s.created_at)));
```

- The server first checks that the friend may see the post, using the check in section 7.2, and isn't its author.
- Step 3 also runs when someone leaves, because the waves already given may now be enough.
- Friends who can't see the post because of a block are left out of the number in the same way.

**Saying goodbye** happens twice, on purpose:
1. **Hidden at once.** Every read ignores posts past their time, so a late job never shows an old post.
2. **Deleted soon after.** A job runs every five minutes. It removes expired posts with their waves and comments:

```sql
DELETE FROM post_shares WHERE id IN (
  SELECT id FROM post_shares
  WHERE kept_at IS NULL AND expires_at <= app_now() AND NOT on_hold
  ORDER BY expires_at LIMIT 500
  FOR UPDATE SKIP LOCKED
) RETURNING post_id;
```

It then deletes any post no longer shared with a circle. **Photos need an extra step,** because storage and the database can't be changed together. In the same step that deletes the post, its photo files go onto a `files_to_delete` list. A job works through that list and retries until each file is gone. Once a week, storage is compared with the database to catch anything missed.

**Details that are easy to get wrong**
- You can't wave at your own post.
- Taking back a wave doesn't remove a post that was already kept.
- Authors can always delete their own post, even from the group album.
- **When someone leaves a circle,** their fresh posts say goodbye as usual and their kept posts stay in the album. While leaving, they can choose "remove my posts too". They can also delete any of their posts later, from their own list.
- A daily answer lasts 24 hours **or until the question closes, whichever is later**. Otherwise, on a 25-hour day, the first person to answer could be locked out again.
- A reported post is put on hold until it is reviewed. Friends still stop seeing it on time.
- **If its author deletes a reported post,** it disappears for everyone at once. Only reviewers can still see it, and it is erased when the report is closed.
- Ceao can't stop screenshots. The app should say so honestly.

### 7.4 The group streak
A day counts when at least half the members answer. The streak belongs to the circle, so nobody is named for breaking it.

- **Who counts as a member:** people who were there when the day opened and are still there when it closes. Anyone who hasn't opened Ceao for 14 days is left out until they return. Only the date of their last visit is stored.
- **Whose answers count:** everyone's, including people who joined during the day.

Closing the day and adding to the streak happen in one step that can only work once:

```sql
-- $1 = the daily question whose time has passed
WITH closed AS (
  UPDATE daily_questions SET closed_at = app_now()
  WHERE id = $1 AND closed_at IS NULL AND closes_at <= app_now()
  RETURNING id, circle_id, local_date, opens_at
), tally AS (
  SELECT c.circle_id,
    (SELECT count(*) FROM daily_answers a
     WHERE a.daily_question_id = c.id) AS answers,
    (SELECT count(*) FROM circle_members m
     JOIN profiles p ON p.id = m.profile_id
     WHERE m.circle_id = c.circle_id
       AND m.joined_at <= c.opens_at
       AND p.last_active_on > c.local_date - 14) AS members
  FROM closed c
)
UPDATE circles
SET streak_days = CASE WHEN t.answers > 0 AND t.answers * 2 >= t.members
                       THEN streak_days + 1 ELSE 0 END
FROM tally t WHERE circles.id = t.circle_id;
```

### 7.5 Themes
- A theme is a set of named values: colours, fonts, corner shapes, spacing, borders and motion. Components use the names, never fixed colours.
- Profiles and circles store only a theme's name, such as `calm`. People can't enter their own code, which closes a common security hole.
- Visiting a profile or circle uses **its** theme. The rest of the app uses yours.
- **Comfort wins.** "Always use my theme", reduced motion and larger text override any theme.
- Every theme must pass contrast checks (WCAG 2.2 AA), including Chaotic.
- A theme can change how the daily question is worded *(still a proposal)*. The original wording is always stored.

---

## 8. Photos

```mermaid
sequenceDiagram
  participant A as App
  participant S as Ceao server
  participant O as Photo storage
  A->>A: Shrink the photo on the phone
  A->>S: May I upload this?
  S-->>A: Upload link, valid for 5 minutes
  A->>O: Upload straight to storage
  A->>S: Upload finished
  S->>O: Fetch the original
  S->>S: Check it, strip hidden data, make sizes
  S->>O: Save clean copies, delete the original
  S-->>A: Ready to post
```

- **Location and camera data are removed** from every photo. The photo is turned the right way up **first**, because phones store its rotation in the same hidden data.
- **The contents are checked, not the file name.** Files that aren't real images, or are unreasonably large, are rejected.
- **Three sizes** are saved: thumbnail, feed and full screen.
- **Storage is private.** The server gives out links that last 10 minutes, and only after checking who is asking.
- **Image descriptions** are offered on every upload.
- **iPhone HEIC photos** need testing on a real phone. The server's photo tool can't read HEIC in its standard build, so the app must send JPEG.
- **Leftovers are cleaned up.** Uploads that nothing uses are deleted after a day. Profile photos count as used, and so does anything else that points to a photo.

---

## 9. The API

The app uses ordinary web requests for reading and writing, plus one live connection that says when something changed.

| Method and path | What it does |
|---|---|
| `POST /api/v1/circles` | Create a circle |
| `GET /api/v1/circles/:id` | The circle and its members |
| `PATCH /api/v1/circles/:id` | Change its name, theme or time zone, or cancel closing it |
| `DELETE /api/v1/circles/:id` | Close the circle, with 7 days' notice |
| `POST /api/v1/circles/:id/invites` | Make an invite link |
| `DELETE /api/v1/circles/:id/invites/:inviteId` | Cancel an invite link |
| `GET /api/v1/invites/:token` | See the circle's name and who invited you |
| `POST /api/v1/invites/:token/accept` | Join a circle |
| `PATCH /api/v1/circles/:id/members/:profileId` | Change a role, or pause your own turns |
| `DELETE /api/v1/circles/:id/members/:profileId` | Leave, or remove a member |
| `DELETE /api/v1/circles/:id/removals/:profileId` | Let a removed person join again |
| `GET /api/v1/circles/:id/today` | Today's question, plus answers if unlocked |
| `PUT` or `DELETE /api/v1/circles/:id/today/question` | Replace or hide today's question |
| `PUT /api/v1/circles/:id/next-question` | Choose tomorrow's question, if it is your turn |
| `GET /api/v1/circles/:id/posts` | The circle's posts, newest first |
| `GET /api/v1/circles/:id/album` | Kept posts |
| `POST /api/v1/posts` | Share a post with chosen circles, or an answer with its own circle |
| `DELETE /api/v1/posts/:id` | Delete your own post everywhere |
| `DELETE /api/v1/shares/:id` | Remove a post from one circle |
| `PUT` or `DELETE /api/v1/shares/:id/wave` | Wave, or take it back |
| `GET` or `POST /api/v1/shares/:id/comments` | Read or add comments |
| `DELETE /api/v1/comments/:id` | Delete a comment |
| `POST /api/v1/media` | Ask to upload a photo |
| `POST /api/v1/media/:id/complete` | Say the upload has finished |
| `GET` or `PATCH /api/v1/me` | Your profile, theme and settings |
| `GET /api/v1/me/posts` | All your own posts, including in circles you have left |
| `GET /api/v1/notifications` | Your notifications |
| `POST /api/v1/push-subscriptions` | Turn on push for this device |
| `DELETE /api/v1/push-subscriptions/:id` | Turn off push for a device |
| `POST /api/v1/reports` | Report a post, comment, question or person |
| `GET /api/v1/reports` | See open reports. Reviewers only |
| `PATCH /api/v1/reports/:id` | Decide on a report. Reviewers only |
| `PUT` or `DELETE /api/v1/blocks/:profileId` | Block or unblock |
| `PUT` or `DELETE /api/v1/mutes/:profileId` | Mute or unmute |
| `POST /api/v1/me/export` | Download your data |
| `DELETE /api/v1/me` | Delete your account |
| `POST /api/v1/me/restore` | Undo that, within 3 days |

**Conventions**
- **Not a member? You get "not found".** Outsiders can't learn that a private circle exists.
- **Retries are safe.** Creating something carries a unique key, so a weak connection can't post twice.
- **Lists load in pages** from the last item seen, so new posts don't cause repeats.
- **Errors** have a stable code for the app and a plain sentence for the person.

**Live updates carry no content.** A message says "circle X has a new answer", and the app asks for it through the normal, checked route. One permission check protects everything. If the connection drops, the app refreshes when it returns.

---

## 10. The app

- **Installable website.** On iPhone, people must add Ceao to their home screen before it can send notifications, so the app should explain this at the right moment, not on the first visit.
- **Opens without a connection.** The app itself is stored on the device. Drafts are saved and sent when the connection returns.
- **Goodbye applies to the device too.** Saved posts are dropped when they expire, and everything is cleared at sign-out.
- **Quick by design.** Each feature loads only when opened. Target: usable within 3 seconds on a mid-range phone over 4G.
- **Accessible.** Keyboard and screen reader support, text that scales, and touch targets of at least 44 pixels.
- **Ready for translation.** Text is kept in language files from the start.

**What a website can't do well:** home screen widgets, and reliably using front and back cameras at the same moment. Widgets wait for the app store version. The two-camera photo can take one shot right after the other.

---

## 11. Who can see and do what

| Action | Outsider | Member | Circle admin | Author |
|---|---|---|---|---|
| Know the circle exists | No | Yes | Yes | n/a |
| See today's answers | No | After answering | After answering | Own answer always |
| See posts and the album | No | Since joining | Since joining | Own posts always |
| Wave and comment | No | Yes | Yes | Comment only |
| Delete a post | No | No | Remove from the circle | Yes |
| Invite people | No | Yes | Yes | n/a |
| Remove members | No | No | Yes | n/a |
| Change the circle's theme | No | No | Yes | n/a |
| Replace or hide today's question | No | No | Yes | n/a |
| Let a removed person back in | No | No | Yes | n/a |
| Close the circle | No | No | With 7 days' notice | n/a |

- **Admins get no special peek.** They answer first like everyone else.
- **Leaving is immediate.** Someone who leaves or is removed loses access on their next request, and their live connection closes. Photo links already issued stop within 10 minutes. They keep only the list of their own posts, so they can still delete them.
- **Removed means removed.** Removing someone cancels all of the circle's open invite links. A new link doesn't work for them until an admin lets them back in.
- **New members start fresh.** They see posts and comments from after they joined, not the older album. This applies to admins too.
- **Closing a circle takes 7 days.** Everyone is told, and can save their own photos or ask the admin to cancel.
- **Blocking inside a shared circle** hides both people's posts and comments from each other. The circle isn't told.
- **Follower counts** are never sent by the API, even when following arrives in the Public stage.

---

## 12. Security, privacy and safety

### 12.1 Main threats

| Threat | Protection |
|---|---|
| Someone guesses their way into a circle | Membership checked on every request; unguessable IDs and invite codes |
| A leaked invite link | Expires after 7 days, limited uses, can be cancelled, stops when someone is removed, admins see who joined |
| Stolen password | Strong password hashing, limits on attempts, two-step sign-in, "sign out everywhere" |
| Stolen session | Secure cookies that page scripts can't read |
| Harmful code in a post | Text is always shown as text; strict content security policy |
| Requests forged by another site | Same-site cookies and origin checks |
| Harmful or huge uploads | Size limits, content checks, every photo re-encoded |
| A locked answer leaking | Content left out of responses, live updates, push messages and logs |
| Spam and abuse | Limits per person and per address |
| A leaked database | Passwords and invite codes are hashed. Sessions are signed with a secret kept outside the database, so a copied session can't be used |
| Secrets published by mistake | The GitHub repository is public, so secrets live only in the host's settings, with secret scanning on |
| Harmful dependencies | Locked versions, automatic update checks, few packages |

### 12.2 What is kept, and for how long

| Data | Kept for |
|---|---|
| A post that wasn't kept | Hidden at 24 hours, deleted within about an hour |
| A kept post | Until its author or a circle admin removes it, or the circle closes |
| Original photo upload | Deleted once clean copies are made |
| A reported post | Until the report is resolved, visible only to reviewers, even if its author deletes it |
| Server logs | 14 days, with no post text, photos or messages |
| Backups | 14 days, so deleted items can remain in backups for up to that long |
| A deleted account | Hidden at once, can be undone for 3 days, erased within 7 days, then gone from backups. Anything under an open report is erased when the report closes |
| The list of deletions, removals and blocks | 14 days, the same as backups, with IDs only |

### 12.3 Privacy promises
- No adverts, no third-party trackers and no selling of data.
- Only necessary data is collected. Birthdays are optional and need no year.
- **Ceao's operator could technically read posts** that are not end-to-end encrypted. The app should say this plainly.

### 12.4 Safety by stage

| Stage | What must exist first |
|---|---|
| **Core** | Block, mute, report, remove a member, leave a circle, delete everything |
| **Groups** | Admin tools, written rules, report queue, appeal route |
| **Public** | Trained reviewers, automated checks for illegal images, spam defence, age checks, legal review for each country served |

The minimum age is 18 for the first stage, held as a single setting. Lowering it later, for example to include younger students, adds legal duties in many countries and should be checked with a professional.

---

## 13. Where each feature fits

Every feature in section 6 of the problem statement has a place. **Core** is the smallest version that still feels like Ceao.

| Feature | Module | What it adds technically | Stage |
|---|---|---|---|
| **Share everyday life** | | | |
| Photo posts and carousels | posts, media | Covered by this design | Core |
| Text posts and threads | posts | Text now; threads link posts together | Core, then Next |
| Daily moment | questions | Covered by this design | Core |
| Stories | posts | Same as posts that say goodbye | Core |
| Quick status | profiles | One short field with an expiry | Next |
| Voice notes | media | Audio processing | Next |
| Short videos | media | Video service | Next |
| Front and back camera | posts | Two photos taken in a row | Next |
| Long videos | media | Video service, chapters, higher cost | Public |
| **React and join in** | | | |
| Comments and nested replies | posts | Flat comments now; nesting later | Core, then Groups |
| Reactions | waves | Waves now; more types later | Core, then Next |
| Photo reactions | waves, media | Small photo attached to a reaction | Next |
| Polls, quizzes and questions | posts | Choices and votes tables | Next |
| Collaborative posts | posts | Several authors on one post | Next |
| Duet, stitch and remix | posts, media | Link to the source post, with its author's permission | Next |
| Timed comments | posts | A time position on a comment | Next |
| Shared sounds and challenges | posts, media | Sound library; music needs licences | Public |
| **Talk** | | | |
| Private and group chat | chat | New module on the live connection | Next |
| Stickers, GIFs, custom emoji | chat, media | Circle sticker packs; GIFs need a provider | Next |
| Disappearing messages | chat | Reuses the goodbye job | Next |
| File sharing and chat folders | chat, media | File types, limits and malware scanning | Next |
| Voice and video calls | calls | LiveKit | Next |
| Drop-in voice rooms | calls | LiveKit room per circle | Next |
| Screen share and watch together | calls | LiveKit plus playback syncing | Groups |
| Translation | chat, posts | Translation provider; not possible on the server for encrypted chat | Groups |
| **Belong to groups** | | | |
| Private circles | circles | Covered by this design | Core |
| Roles, rules and moderators | circles, safety | Member and admin now; more roles later | Core, then Groups |
| Communities with channels | circles | Channels inside larger circles | Groups |
| Voting | posts | Votes table and ranking | Groups |
| Broadcast channels | circles | Channels where only some can post | Groups |
| Bots and mini apps | platform API | Permissions, limits, sandboxing | Public |
| **Plan and do things together** | | | |
| Streaks | questions | Covered by this design | Core |
| Events with RSVPs | events | New module, calendar export | Next |
| Birthdays and reminders | events, notifications | Scheduled jobs | Next |
| Shared boards | boards | New module | Next |
| Games | games | Small turn-based games first | Next |
| Opt-in live location | location | Held in memory only, always ends by itself | Next |
| Marketplace, gifts and payments | payments | Licensed payment provider, legal advice | Public |
| **Remember** | | | |
| Profile grid and highlights | profiles | Your kept posts, limited to what the viewer may see | Core, then Next |
| Shared albums | waves | Covered by this design | Core |
| "On this day" | waves | Date lookup on kept posts | Next |
| Weekly and yearly recaps | recaps | Scheduled summary per circle | Next |
| Saved collections | posts | Private list; respects goodbye | Next |
| **Discover** | | | |
| Friends feed in time order | posts | Covered by this design | Core |
| Search, hashtags and trends | search | PostgreSQL search first; trends only for public posts | Groups, then Public |
| Choose your own feed | discovery | Selectable feed rules | Public |
| Personalised discovery feed | discovery | Separate module, data and ranking | Public |
| Visual search | search | Image matching model | Public |
| Live streams and live audio | calls, media | Streaming cost, live moderation | Public |
| Creator tools | discovery, payments | Statistics and payouts | Public |
| Home screen widget | native app | Capacitor and native code | Next |
| **Express yourself** | | | |
| Profile and group themes | themes | Covered by this design | Core |
| Favourites shelf | profiles | Short list on a profile | Next |
| Avatars | profiles | Avatar builder and artwork | Next |
| Filters, AR lenses and effects | app only | Runs on the phone; face data never uploaded | Next |
| Profile music | profiles | Links or a licensed player | Next |
| **Stay safe and in control** | | | |
| Audience choice on every post | posts, policy | Choose circles for each post | Core |
| Block, mute, restrict and report | safety | Block, mute and report now; restrict later | Core, then Next |
| Two-step sign-in, data export and account deletion | accounts | Covered by this design | Core |
| Captions, image descriptions and readable text | app, media | Descriptions now; captions come with video | Core, then Next |
| Time controls and quiet hours | notifications | Quiet hours now; time limits later | Core, then Next |
| Content warnings | posts | Optional label and blur | Next |
| End-to-end encrypted chat | chat | Separate design and outside review | Next |
| Separate identities | profiles | Already allowed for in the data model | Groups |
| Added context on public posts | discovery, safety | Community notes and reviewer tools | Public |

### Two features that need care

**End-to-end encryption.** With it, only the people chatting can read messages, not even Ceao. It also makes search, spam checks, reports, new devices and lost phones much harder. Adding it well needs specialist review. The plan:
1. Store each chat message as a sealed "payload" with a version number, so encrypted and ordinary messages can exist side by side.
2. Launch ordinary chat first, and **never describe it as end-to-end encrypted**.
3. Add encrypted one-to-one and small group chats using the MLS standard, after an outside review.

**The discovery feed.** It is the part most likely to turn Ceao into the apps it is meant to improve on. It stays in its own tab, off by default, with its own data. Circle posts are never used to rank it.

---

## 14. Hosting and cost

### Why free hosting won't do
Free web services often sleep when nobody is visiting. Render's free plan sleeps after 15 minutes. A sleeping server can't open the daily question, remind a friend it's their turn or delete posts on time. Ceao needs **one small server that is always on**.

Databases that sleep have a similar problem. Neon's free plan covers about 400 hours a month at its smallest size, but a job queue that keeps checking for work would hold the database awake for all 730.

### Suggested setup for friends

| Piece | Suggestion | Monthly price |
|---|---|---|
| App, API and jobs | Render's smallest always-on service, 512 MB | $7 |
| Database | Render's smallest paid PostgreSQL, 256 MB | $6 |
| Photos | Cloudflare R2, free up to 10 GB | $0 |
| Email, domain name | To be chosen | Not priced |
| **Total** | | **About $13, plus email and domain** |

Prices were read on 20 December 2026, exclude tax, and can change. Everything uses common standards, so moving to another host is possible.

### Rough storage needs
*Assumes 3 photos per person per day, 0.4 MB each, with 30% kept.*

| People | Uploaded per day | Kept per year |
|---|---|---|
| 15 | 18 MB | about 2 GB |
| 150 | 180 MB | about 20 GB |
| 1,000 | 1.2 GB | about 131 GB |

Posts that say goodbye keep storage small, because most photos are deleted.

### What video and calls would add
- **Video** on Cloudflare Stream costs $5 a month per 1,000 minutes stored and $1 per 1,000 minutes watched. A 30-second clip seen by 10 friends is 5 watched minutes. A thousand such clips a month is about $5 stored plus $5 watched.
- **Calls** on LiveKit's hosted free plan include 5,000 participant-minutes a month. One hour-long call with 5 friends uses 300.

### Environments

| Environment | Database | Photos | Used for |
|---|---|---|---|
| **Local** | PGlite, in a folder | A folder | Building on this PC |
| **Test** | PGlite, plus real PostgreSQL on GitHub | Temporary folder | Automatic checks |
| **Live** | Managed PostgreSQL | Cloudflare R2 | Friends |

---

## 15. Keeping it working

### Testing

| What | How |
|---|---|
| The day, turns, waves, goodbye, streaks | Rule tests with a controllable clock that the database follows too, including both clock-change days |
| Two things happening at once | Tests on real PostgreSQL, because PGlite allows only one connection |
| Privacy | Every route is tried as an outsider, a member, a former member and a blocked person |
| Locked answers | Tests search every response, live message and push for hidden text |
| Main journeys | Playwright: join, answer, unlock, wave, keep |
| Themes | Contrast checks and screenshots for all five |

The privacy tests list every route automatically, so a new route without a test fails the build. [eval.md](eval.md) lists every check and its target, and [edge-case.md](edge-case.md) lists the unusual situations that need a test.

### Releasing
1. Every change runs type checks, tests and a build on GitHub.
2. Changes merged to `main` are released automatically.
3. Database changes are made in two steps, add first and remove later, so the old and new versions can overlap safely.

### Watching
- Logs with a request number, never with personal content.
- A health check that tests the database and the job queue.
- Alerts for: the site being down, jobs running late, posts overdue for deletion, failed backups and unusual error rates.
- Simple totals to see if Ceao is working, such as circles that answered today. No individual tracking.

### Backups and recovery
- A nightly database backup, stored with a different provider, kept for 14 days.
- Kept photos copied to a second storage location, with deletions applied there within 14 days.
- **A restore is practised** before friends rely on it, then every few months.
- **A list of changes is kept outside the database:** deletions, removals, blocks and cancelled invites, with IDs only, for as long as the backups are kept. Without it, a restore would bring back anything deleted after the backup was made.
- After a restore, and **before** the site reopens, that list is replayed, the goodbye and account deletion jobs run, and everyone is signed out.

---

## 16. Growing up

Add a piece only when its sign appears.

| Sign | Change |
|---|---|
| Photo processing slows the app | Run the jobs as a second copy of the same program |
| One server isn't enough | Run several, and use Valkey to share live updates |
| The database is the bottleneck | Larger database first, then read copies |
| Search feels slow or weak | Dedicated search engine |
| Very large communities | Prepare their feeds in advance instead of building them on request |
| Public launch | Separate public media, public caching, moderation tools and an on-call routine |
| Friends want widgets or an app store listing | Wrap the app with Capacitor and add native widgets |

---

## 17. Decisions and trade-offs

| Decision | Instead of | What we give up | Look again when |
|---|---|---|---|
| One program | Many small services | Scaling parts separately | Parts need different sizes |
| Installable website | Native apps | Widgets, some camera features, app store presence | Friends ask for widgets |
| PostgreSQL from day one | SQLite | A slightly cheaper start | Unlikely |
| PostgreSQL as the job queue | A separate queue | Very high job volumes | Jobs slow the database |
| Our own server code | A ready-made backend such as Supabase | A faster start | Building the basics takes too long |
| An always-on server | Functions that start on demand | Scaling to zero cost | Unlikely: the live connection and daily jobs need it |
| Live messages without content | Sending content live | One extra request per update | Chat, which needs its own design |
| Hosted video and calls | Running our own | Lowest price at large scale | Bills become significant |
| Ordinary chat before encrypted chat | Encrypted from the start | Strongest privacy on day one | Before chat opens beyond friends |

### Main risks

| Risk | Plan |
|---|---|
| The wish list swamps the idea | Core stays small; new features must help a circle answer, react or remember |
| A privacy mistake | Central policy, automatic outsider tests, no content in logs or live messages |
| Jobs stop quietly | Expiry checked on reads, catch-up on restart, late-job alerts |
| Friends don't return | Try the daily question in a normal group chat first |
| One person runs everything | Few parts, managed hosting, written recovery steps |
| Costs rise with video | Limits on length and size, photos first |
| A tool is abandoned | Storage, email, push and video sit behind small replaceable connectors |

---

## 18. Agreed choices

Agreed on 20 December 2026. Each can still be changed before building starts.

1. **Core** contains: accounts, circles, the daily question with photo or text answers, posts, waves, the 24-hour goodbye, the group album, comments, the group streak and all five themes.
2. A post needs waves from **one third** of the other members to be kept.
3. The number of waves is visible to the **circle it was shared with**.
4. The day runs **midnight to midnight** in the circle's time zone.
5. Answers **unlock for everyone** when the day closes.
6. A streak day needs answers from **half** the circle.
7. Circles hold up to **15** people, and any member can invite.
8. Authors can **remove their own posts** from the group album.
9. The minimum age is **18** for the first stage.
10. Chat starts as **ordinary, not end-to-end encrypted**, and the app says so.
11. New members see only posts shared **after they joined**.
12. When someone leaves, their kept posts **stay in the album** unless they choose to remove them.
13. An admin can **close a circle with 7 days' notice**.
14. Deleting your answer while the question is open **locks the others again**.
15. An answer that arrives after midnight **doesn't count for yesterday**. It can be shared as an ordinary post.
16. Friends away for **14 days** don't count towards the streak until they return.
17. A deleted account can be **restored for 3 days**.
18. Ceao uses **no paid AI**.

**Still open:** how running costs are paid without adverts. Optional paid themes are one idea. At friends size this is about $13 a month, so it can wait.

---

## 19. Words used here

| Word | Meaning |
|---|---|
| **API** | The set of requests the app can make to the server |
| **Circle** | A private group of people on Ceao |
| **End-to-end encryption** | Only the people in a chat can read it |
| **Job** | Work the server does by itself, such as deleting old posts |
| **Migration** | A recorded change to the database's structure |
| **Modular monolith** | One program, divided inside into clear parts |
| **PWA** | A website that can be installed like an app |
| **Service worker** | A small helper that lets a website open offline and receive notifications |
| **WebSocket** | A connection that stays open so updates arrive at once |

---

## 20. Sources

Read on 20 December 2026.

- Hosting: [Render pricing](https://render.com/pricing), [Render free plan limits](https://render.com/docs/free), [Neon pricing](https://neon.com/pricing), [Neon plan limits](https://neon.com/docs/introduction/plans)
- Photos and video: [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/), [Cloudflare Stream pricing](https://developers.cloudflare.com/stream/pricing/)
- Calls: [LiveKit pricing](https://livekit.com/pricing), [LiveKit self-hosting](https://docs.livekit.io/home/self-hosting/deployment/)
- Notifications on iPhone: [WebKit on web push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Jobs on PGlite: [pg-boss database backends](https://pgboss.io/database-backends)
- Tools: [Fastify](https://github.com/fastify/fastify), [Better Auth](https://github.com/better-auth/better-auth), [Drizzle](https://github.com/drizzle-team/drizzle-orm), [PGlite](https://github.com/electric-sql/pglite), [sharp](https://github.com/lovell/sharp), [Capacitor](https://github.com/ionic-team/capacitor), [OpenMLS](https://github.com/openmls/openmls), [Valkey](https://github.com/valkey-io/valkey), [MinIO, archived](https://github.com/minio/minio)
