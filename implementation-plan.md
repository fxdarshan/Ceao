# Ceao: implementation plan

**Status:** Phases 0 and 1 are built. Friends haven't tried the sketches yet, and the three "Prove early" questions in Phase 1 are still open
**Date:** 20 December 2026
**Based on:** [problem-statement.md](problem-statement.md) and [architecture.md](architecture.md)
**Covers:** what to build, in which order, and how we know each part works
**Goes with:** [edge-case.md](edge-case.md) for unusual situations and [eval.md](eval.md) for the checks at the end of each phase

---

## 1. In short

- **Twelve phases (0 to 11) take Ceao from sketches to real friends using it.** They build exactly the agreed first version, the architecture's **Core** stage.
- **Every phase ends with something you can try,** not just code.
- **The unusual parts come early.** The daily question and "answer before you see" are what make Ceao different, so they come before polish.
- **Nothing costs money until Phase 10.** After that it is about $13 a month, plus email and a domain name.
- **Phases after the friends trial are outlines.** What your friends actually do should decide their order.

```mermaid
flowchart TB
  subgraph prepare["Prepare"]
    p0["0. Sketch the screens"] --> p1["1. Foundations"]
  end
  subgraph build["Build the first version"]
    p2["2. Accounts and profiles"] --> p3["3. Circles and invites"]
    p3 --> p4["4. The daily question"]
    p4 --> p5["5. Photos and posts"]
    p5 --> p6["6. Waves, goodbye, album"]
    p6 --> p7["7. Five themes"]
    p7 --> p8["8. Notifications and install"]
    p8 --> p9["9. Safety and your data"]
  end
  subgraph release["Release to friends"]
    p10["10. Going live"] --> p11["11. Friends trial"]
  end
  p1 --> p2
  p9 --> p10
  p11 --> gate{"Do friends<br/>keep coming back?"}
  gate -->|"Yes"| next["Next stage<br/>chat, video, events, calls"]
  gate -->|"Not yet"| fix["Improve the<br/>daily question first"]
  fix --> p11
```

---

## 2. How we'll work

### Rules for every phase
1. **One phase at a time.** A phase starts only when the one before it is finished.
2. **Permissions from the start.** Every new route checks who is asking, from the first one written.
3. **Tests are part of the work.** Nothing is finished without them.
4. **Saved and pushed.** Work is saved on this PC and pushed to GitHub. Each phase has its own branch and is merged into `main` when finished.
5. **No secrets in GitHub.** The repository is public.

### A phase is finished when
- [ ] Every "Done when" point in the phase is met
- [ ] The phase's checks in section 8 of [eval.md](eval.md) pass
- [ ] Every High case for the phase in [edge-case.md](edge-case.md) passes
- [ ] All automatic checks pass, on this PC and on GitHub
- [ ] Every new route has been tried as an outsider, a member and a former member, and as a blocked person from Phase 9
- [ ] It works at phone width, with a keyboard and with larger text
- [ ] You have tried it yourself and are happy with it

### Who does what

| Claude | You |
|---|---|
| Writes code, tests and documents | Choose between options and approve each phase |
| Runs checks and fixes problems | Try each phase on your own phone and computer |
| Prepares hosting settings and steps | Create hosting accounts, pay, and enter passwords and keys yourself |
| Explains what changed in plain words | Invite friends and pass on what they say |

---

## 3. The phases at a glance

| Phase | What you can do at the end | Size | Monthly cost |
|---|---|---|---|
| **0. Sketch the screens** | Click through pictures of the main screens | Small | $0 |
| **1. Foundations** | Open an empty Ceao on this PC, with checks running | Medium | $0 |
| **2. Accounts and profiles** | Sign up, sign in and edit your profile | Medium | $0 |
| **3. Circles and invites** | Create a circle and join it from an invite link | Medium | $0 |
| **4. The daily question** | Answer today's question and unlock your friends' answers | Large | $0 |
| **5. Photos and posts** | Share photos and text with the circles you choose | Large | $0 |
| **6. Waves, goodbye, album** | Keep a post by waving, or watch it say ciao | Medium | $0 |
| **7. Five themes** | Switch your profile or circle between five looks | Medium | $0 |
| **8. Notifications and install** | Install Ceao and see updates arrive live | Medium | $0 |
| **9. Safety and your data** | Block, report, export and delete | Medium | $0 |
| **10. Going live** | Open Ceao on the internet | Medium | About $13 |
| **11. Friends trial** | Use it with real friends for two weeks | Small | About $13 |

**Rough time, if Claude writes the code:** about 20 to 45 minutes of working time per building phase, so roughly 4 to 7 hours for Phases 1 to 10. This is an estimate, not a measurement, and unexpected problems would add to it. The calendar time depends mostly on people: your reviews, creating hosting accounts, and the two-week trial.

---

## 4. Phase by phase: the first version

### Phase 0: Sketch the screens

**Goal:** agree what Ceao looks like before building, because changing a sketch is quick.

**Make**
- [x] Joining a circle from an invite link
- [x] Today's question, locked and unlocked
- [x] Sharing a post and choosing circles
- [x] The group album
- [x] A profile
- [x] Circle settings and members
- [x] Empty, loading and error versions of each screen
- [x] The wording used on buttons and messages

**Sketches:** open [sketches/index.html](sketches/index.html) in a browser. Results are in [docs/evals/phase-00.md](docs/evals/phase-00.md).

**Done when**
- You have clicked through the main journey: join, answer, unlock, wave, keep.
- You have approved the layout at phone and computer widths.

**Left for later:** finished artwork and the other four themes. The sketches use one theme.

---

### Phase 1: Foundations

**Goal:** a small, working skeleton, and proof that the untested tools do what we need.

**Build**
- [x] The folder structure from section 5 of the architecture: `apps/web`, `apps/server`, `packages/shared`, `packages/themes`, `content`
- [x] The server, with a health check that tests the database and job queue
- [x] PGlite for local data, with numbered database migrations
- [x] Background jobs with pg-boss, using its official PGlite support
- [x] A **controllable clock**, so tests can jump to midnight, or to a clock-change day. The database and the job tool must follow it too, through `app_now()` and pg-boss's own test clock
- [x] Replaceable connectors for photos, email and push. On this PC, photos go to a folder and emails print to the screen
- [x] An empty app that opens in the browser and talks to the server
- [x] Theme values in place from the first button, with one theme
- [x] Text kept in a language file from the first screen
- [x] Checks on GitHub: types, tests, build, real PostgreSQL, secret scanning and dependency updates
- [x] The policy module, plus a test that **fails if any route has no permission test**

**Prove early**

| Question | Why it matters | If it fails |
|---|---|---|
| Can a phone upload a photo straight to private storage using a short-lived link? | Photos depend on it | Send uploads through the server |
| Do live updates stay connected on the chosen host? | Free and low-cost hosting can behave differently | Refresh on a timer instead |
| Do notifications reach a real iPhone and Android phone? | They remind friends to answer | Use email reminders |

These can be tried with free plans in a short rehearsal, then switched off. They need accounts that only you can create, so they may move to the start of Phase 10 if you'd rather wait.

**Done when**
- One command starts Ceao on this PC, with nothing but Node.js installed.
- A test job scheduled for "tomorrow" runs when the clock is moved forward, and the database agrees on the time.
- Adding a route without a permission test makes the checks fail.

---

### Phase 2: Accounts and profiles

**Goal:** people can sign up safely and have a profile.

**Build**
- [ ] Sign up, confirm email, sign in, sign out and reset password, using Better Auth
- [ ] Minimum age of 18, as one setting. Store that the person confirmed it, not their full date of birth
- [ ] Limits on repeated sign-in attempts
- [ ] "Sign out everywhere"
- [ ] A profile with name, handle, short bio and theme name
- [ ] Profiles kept separate from accounts, so one person can have several later
- [ ] Secure cookies, origin checks and a strict content security policy

**Done when**
- You can sign up, sign in on a second browser, and sign out of both at once.
- `@Maya` and `@maya` can't both exist.
- Wrong password and unknown email give the same message.
- A session copied out of the database can't be used to sign in. *Already shown in a small test; kept as a permanent test.*

**Left for later:** two-step sign-in, export and deletion (Phase 9); profile photos (Phase 5).

---

### Phase 3: Circles and invites

**Goal:** a private place for up to 15 friends.

**Build**
- [ ] Create a circle with a name and time zone, and change them later
- [ ] Invite links that expire after 7 days, have limited uses and can be cancelled
- [ ] A join screen that shows the circle's name and who invited you, and nothing else
- [ ] A member list, with member and admin roles that can be changed
- [ ] The date each person joined, because new members will see only what comes after it
- [ ] Leave a circle, or remove a member
- [ ] Removing someone cancels all open invite links, and only an admin can let that person back in
- [ ] Closing a circle, with 7 days' notice to everyone and a way to cancel
- [ ] What happens when the last admin leaves: the longest-standing member becomes admin
- [ ] Switching between circles

**Done when**
- A second test person can join from a link, and a 16th person is refused, even if two people join at the same moment.
- An outsider gets "not found" for everything about the circle.
- A removed member loses access on their very next request, and can't return with an old or new link until an admin allows it.
- Closing a circle tells everyone, and nothing is deleted before the 7 days are over.

---

### Phase 4: The daily question

**Goal:** Ceao's heart. A question each day, with answers locked until you share yours. Text answers only for now.

**Build**
- [ ] The 70 questions from [daily-questions.md](daily-questions.md), loaded as the question bank. The 43 text questions are used first. The 15 photo questions join in Phase 5, and the 12 voice and vote questions in Phase 13
- [ ] The daily cycle: close yesterday, open today, choose who picks tomorrow
- [ ] Opening and closing times calculated from the calendar date in the circle's time zone, always by the database
- [ ] Taking turns: longest-waiting member first, with a way to pause your turns. New members join the back of the line
- [ ] A screen to write or pick tomorrow's question
- [ ] If they forget, Ceao picks one the circle hasn't had
- [ ] Admins can replace today's question until someone has answered, and hide its words after that
- [ ] Posts and their sharing to circles, as separate tables
- [ ] The lock, as **one shared check** used by every route that shows a post, from section 7.2 of the architecture
- [ ] "Has answered" saved separately from the answer. Deleting your own answer locks the others again
- [ ] Answers that arrive after midnight are kept as a draft, to share as an ordinary post
- [ ] New members see only what was shared after they joined
- [ ] "Maya and Jo have answered" while locked
- [ ] The group streak, counted when at least half the circle answers, leaving out anyone away for 14 days. Closing the day and counting it happen in one step
- [ ] Expired answers hidden from every screen from day one

**Done when**
- With the clock moved forward, a circle runs for 30 days without help, with one question each day.
- It also runs correctly across both clock-change days, and after the server was off at midnight.
- While locked, hidden answers appear in **no** response, log or live message.
- When the day closes, everyone can see the answers.
- The first person to answer on a 25-hour day isn't locked out before it ends.
- Running the daily job twice changes nothing, including the streak.
- Someone who joins gets a turn within one full round.
- Someone who joins at noon can't see the morning's answers, even after answering.

---

### Phase 5: Photos and posts

**Goal:** share everyday life, not only answers.

**Build**
- [ ] Take a photo with the device's camera, or choose one already on the phone, tablet or computer
- [ ] The photo journey: shrink on the device, upload privately, check, turn the right way up, strip location data, save three sizes
- [ ] Photo answers to the daily question
- [ ] Ordinary posts with text, one photo or several
- [ ] Choosing which circles see each post
- [ ] Image descriptions offered on every upload
- [ ] The circle's posts, newest first, loaded in pages
- [ ] Profile photos
- [ ] Deleting your own post everywhere it was shared, or from one circle only
- [ ] Drafts saved on the device, and safe retries on a weak connection
- [ ] Removal of uploads that were never used. Profile photos count as used

**Done when**
- A photo taken with location turned on has no location data after upload, and is the right way up.
- Profile photos are still there after the clean-up has run.
- A fake image, a huge image and a renamed file are all refused politely.
- Sharing one post with two circles never shows either circle the other's activity.
- Photo links stop working after 10 minutes, and are never given out for a locked answer.
- Pressing "Share" twice on a slow connection makes one post.
- Photos work from a real iPhone and a real Android phone.

---

### Phase 6: Waves, goodbye and the album

**Goal:** posts say ciao unless friends keep them.

**Build**
- [ ] Wave and un-wave, with the count visible to the circle
- [ ] Waves needed: one third of the other members, rounded up, fixed when the post is shared. The number goes down if friends leave and it could no longer be reached
- [ ] Keeping a post as one all-or-nothing step, as in section 7.3 of the architecture
- [ ] A clear countdown on each post
- [ ] The goodbye job, every five minutes, removing posts, comments, waves and photos
- [ ] A "files to delete" list that is retried until every photo file is gone, and a weekly comparison of storage with the database
- [ ] The group album of kept posts, using the same shared check as Phase 4
- [ ] A list of all your own posts, including in circles you have left, and "remove my posts too" when leaving
- [ ] Your own kept posts on your profile, showing visitors only what they may already see
- [ ] Comments on posts, with deletion by their author or a circle admin
- [ ] Circle admins can remove a post from their circle

**Done when**
- In a circle of 9, the third wave keeps a post. In a circle of 2, one wave does.
- On real PostgreSQL, many people waving at the same moment never miscount.
- A wave arriving as the post expires either keeps it or is refused, never half of each.
- An expired post disappears on time even when the goodbye job is switched off.
- After the job runs, the post's photos are gone from storage too, even if the server stopped halfway.
- An answer kept while it is still locked doesn't appear in the album, on a profile or through its comments.
- In a circle of 9 that shrinks to 3 people, a post can still be kept.
- You can't wave at your own post, and you can always delete it, even from the album.

**Checkpoint:** the main journey is now complete. Use it for a few days on this PC, with test friends, before polishing.

---

### Phase 7: Five themes

**Goal:** Playful, Calm, Nostalgic, Chaotic and Stylish, all comfortable to use.

**Build**
- [ ] The five themes as sets of named values: colours, fonts, shapes, spacing and motion
- [ ] A theme picker with a live preview, for your profile and, if you're an admin, for a circle
- [ ] A visited profile or circle shown in its own theme
- [ ] Comfort settings that always win: "always use my theme", less motion, larger text
- [ ] Fonts stored with the app, with their licences noted
- [ ] A finishing pass on spacing, wording and empty screens

**Done when**
- All main screens pass contrast checks in all five themes.
- Every screen works with a keyboard and a screen reader.
- Text at 200% doesn't hide or overlap anything.
- You can tell the five themes apart at a glance, and you like them.

**Still a proposal:** themes changing how the daily question is worded.

---

### Phase 8: Notifications and install

**Goal:** Ceao feels like an app and gently brings friends back.

**Build**
- [ ] Live updates that say something changed, without saying what
- [ ] Automatic refresh when the connection returns
- [ ] An installable app that opens without a connection
- [ ] Saved posts cleared from the device when they expire and at sign-out
- [ ] A notification list: your turn to ask, a friend answered, new comment, post kept
- [ ] Push notifications, asked for at a sensible moment and never on the first visit
- [ ] iPhone instructions for adding Ceao to the home screen
- [ ] Quiet hours, and a choice of which notifications to receive
- [ ] Turning off push for a device, which also happens at sign-out

**Done when**
- A new answer appears on a second device within about two seconds.
- No notification or live message ever contains an answer, a comment or a photo.
- Nothing arrives during quiet hours.
- The app opens in flight mode and explains that it is offline.
- It is usable within 3 seconds on a mid-range phone over 4G.

Push is tested here on this PC, and on real phones once Ceao has a secure web address in Phase 10.

---

### Phase 9: Safety and your data

**Goal:** everything that must exist before real people put real moments into Ceao.

**Build**
- [ ] Block and mute
- [ ] Report a post, comment, question or person, with the content held for review. If the author deletes it, only reviewers can still see it until the report is closed
- [ ] A simple review page for you, with a record of every action taken
- [ ] Two-step sign-in with recovery codes
- [ ] Download your data
- [ ] Delete your account: hidden at once, can be undone for 3 days, erased within 7 days
- [ ] A small list of deletions, removals and blocks kept outside the database, with IDs only, ready for Phase 10
- [ ] Limits on posting, commenting, inviting and reporting
- [ ] Plain-language privacy page and rules. They say clearly that screenshots can't be prevented and that Ceao's operator could technically read posts
- [ ] A full security review, going through every threat in section 12.1 of the architecture

**Done when**
- Two people who blocked each other in the same circle no longer see each other's posts or comments.
- A reported post disappears for friends on time but stays available for review, even if its author deletes it.
- Deleting an account removes its posts, photos, comments and waves, including from albums.
- The download contains everything the person created.
- The security review has no serious problem left open.

**Worth paying for if Ceao grows:** advice from a legal professional on privacy rules where your friends live.

---

### Phase 10: Going live

**Goal:** a safe, backed-up Ceao on the internet.

**You do first**
- [ ] Choose and buy a domain name
- [ ] Create accounts for hosting, photo storage and email, and turn on two-step sign-in for each
- [ ] Enter payment details and secret keys yourself, directly on those sites
- [ ] Set spending limits or alerts

**Build**
- [ ] The live server, PostgreSQL database and private photo storage
- [ ] Secure web address, and email that doesn't land in spam
- [ ] Automatic release when `main` passes its checks, with a quick way back to the previous version
- [ ] Nightly database backups with a different provider, kept for 14 days, and a second copy of kept photos
- [ ] A restore that replays the list from Phase 9 and signs everyone out before reopening
- [ ] Alerts for: site down, late jobs, posts overdue for deletion, failed backups
- [ ] Written steps for "it's broken, what do I do?"

**Done when**
- Join, answer, unlock, wave and keep all work on real iPhone and Android phones over mobile data.
- A push notification arrives on both.
- A backup has been **restored in practice**. Expired posts, deleted accounts and removed members did not come back.
- Switching the server off triggers an alert to you.
- A release can be undone in a few minutes.

---

### Phase 11: Friends trial

**Goal:** find out whether friends enjoy it, before building more.

**Do**
- [ ] Start with one circle of 5 to 9 friends
- [ ] Tell them what it is, what it keeps, and that it is new
- [ ] Run for two weeks
- [ ] Fix anything that is broken or confusing, but add no new features
- [ ] Ask each friend three questions: what did you enjoy, what annoyed you, would you miss it?

**Signs that it works** *(proposed)*

| Sign | Aim for week two |
|---|---|
| The group streak counts (half the circle answers) | 5 of 7 days |
| Friends choose a question when it's their turn | At least half the time |
| Posts shared that aren't answers to the question | At least one a day |
| Friends who say they'd miss it | More than half |
| Privacy mistakes | None |

**Then decide**
- **It works:** invite a second circle, then start the Next stage with whatever friends asked for most.
- **Partly:** change the questions, timing or number of waves, and run two more weeks.
- **It doesn't:** talk to your friends before building anything else. More features rarely fix this.

You can start learning sooner. **Try the daily question in your normal group chat now,** while Phases 0 to 10 are being built.

---

## 5. After the trial: outline only

These phases follow the architecture's later stages. Each gets its own detailed plan when its turn comes, and the order can change.

### Next stage: more for close friends

| Phase | Main contents | Before starting |
|---|---|---|
| **12. Chat** | Circle and one-to-one chat, stickers, disappearing messages, files | Clear wording that it isn't end-to-end encrypted |
| **13. Richer posts** | Voice notes, short videos, polls, more reactions, collaborations | Video costs agreed, with limits on length |
| **14. Plans together** | Events, birthdays, shared boards, small games, live location | Extra privacy review for location |
| **15. Memories and self-expression** | "On this day", recaps, highlights, avatars, status, music | Music licensing checked |
| **16. Calls** | Voice and video calls, drop-in rooms | Call costs agreed |
| **17. Phone apps and widget** | App store versions and a home screen widget | App store accounts and fees |
| **18. Encrypted chat** | End-to-end encrypted one-to-one and small group chat | Outside security review |

### Groups stage: college, work and hobbies

| Phase | Main contents | Before starting |
|---|---|---|
| **19. Bigger communities** | Channels, roles, voting, nested replies, search, separate profiles | Written rules, report queue, appeal route |
| **20. Doing things together** | Screen sharing, watching together, translation | Costs agreed |

**Age:** the minimum of 18 leaves out some first-year students. Decide whether to change it before Phase 19, with professional advice.

### Public stage: anyone

| Phase | Main contents | Before starting |
|---|---|---|
| **21. Ready for strangers** | Moderation team and tools, spam defence, age checks, illegal-image checks | Legal review for each country; a way to pay for it |
| **22. Discovery** | A separate discovery tab, feed choices, trends, context notes | Phase 21 finished and tested |
| **23. Creators and live** | Live streams, long video, sounds, creator tools, mini apps, marketplace | Payment provider and licences |

**The Public stage isn't just more code.** It needs people to review reports every day, legal advice and a real budget. Staying a lovely app for friends is also a good ending.

---

## 6. Where every feature lands

All 65 features from section 6 of the problem statement. Features that arrive in steps are listed where they **begin**, with the later phase in brackets.

| Phase | Features |
|---|---|
| **2** | Profile and group themes (choice stored here; designed in 7) |
| **3** | Private circles; Roles, rules and moderators (more roles in 19) |
| **4** | Daily moment; Streaks; Stories (as posts that expire; goodbye completed in 6); Text posts and threads (threads in 13) |
| **5** | Photo posts and carousels; Audience choice on every post; Friends feed in time order; Captions, image descriptions and readable text (captions in 13) |
| **6** | Reactions (waves first; more in 13); Comments and nested replies (nesting in 19); Shared albums; Profile grid and highlights (highlights in 15) |
| **8** | Time controls and quiet hours (time limits in 15) |
| **9** | Block, mute, restrict and report (restrict in 12); Two-step sign-in, data export and account deletion |
| **12** | Private and group chat; Stickers, GIFs, custom emoji; Disappearing messages; File sharing and chat folders |
| **13** | Voice notes; Short videos; Front and back camera; Photo reactions; Polls, quizzes and questions; Collaborative posts; Duet, stitch and remix; Timed comments; Content warnings; Filters, AR lenses and effects |
| **14** | Events with RSVPs; Birthdays and reminders; Opt-in live location; Shared boards; Games |
| **15** | "On this day"; Weekly and yearly recaps; Saved collections; Quick status; Avatars; Profile music; Favourites shelf |
| **16** | Voice and video calls; Drop-in voice rooms |
| **17** | Home screen widget |
| **18** | End-to-end encrypted chat |
| **19** | Communities with channels; Voting; Broadcast channels; Separate identities; Search, hashtags and trends (trends in 22) |
| **20** | Screen share and watch together; Translation |
| **22** | Personalised discovery feed; Choose your own feed; Visual search; Added context on public posts |
| **23** | Live streams and live audio; Long videos; Shared sounds and challenges; Creator tools; Bots and mini apps; Marketplace, gifts and payments |

---

## 7. Checking the agreed choices

Each choice in section 18 of the architecture has a phase where it is built and a way to prove it.

| # | Agreed choice | Phase | Proof |
|---|---|---|---|
| 1 | What the first version contains | 2 to 7 | Every item ticked off before Phase 10 |
| 2 | One third of the others must wave | 6 | Tests for circles of 2, 4, 6, 9 and 15 |
| 3 | Wave count visible to that circle only | 6 | Test with a post shared to two circles |
| 4 | Day runs midnight to midnight, circle time | 4 | Tests in several time zones and on both clock-change days |
| 5 | Answers unlock when the day closes | 4 | Test as a member who never answered |
| 6 | Streak needs half the circle | 4 | Tests with even and odd numbers of people |
| 7 | Up to 15 people; any member can invite | 3 | Two people racing for the last place |
| 8 | Authors can remove posts from the album | 6 | Delete a kept post and check its photos are gone |
| 9 | Minimum age is 18 | 2 | One setting, checked by the server |
| 10 | Chat isn't end-to-end encrypted, and says so | 12 | Wording checked before release |
| 11 | New members see only what came after they joined | 4, 6 | Try every screen as someone who joined at noon |
| 12 | Kept posts stay when their author leaves, unless removed | 6 | Leave twice, once with each choice |
| 13 | Closing a circle takes 7 days | 3 | Move the clock to day 6 and day 7 |
| 14 | Deleting your answer locks the others again | 4 | Answer, look, delete, and look again |
| 15 | Late answers don't count for yesterday | 4 | Send one second after midnight |
| 16 | Friends away for 14 days don't count | 4 | Tests on days 13, 14 and 15 |
| 17 | A deleted account can be restored for 3 days | 9 | Tests just before and just after |
| 18 | No paid AI | All | No AI service in the list of addresses the app contacts |

---

## 8. What could go wrong

| Risk | When | What we do |
|---|---|---|
| Features creep into the first version | Any phase | New ideas go on a list for after the trial |
| A locked answer leaks | 4, 5, 8 | Automatic search for hidden text in every response and message |
| Photos misbehave on iPhones | 5 | Test on a real phone in Phase 5, not at the end |
| The daily job stops quietly | 4, 10 | Catch up on restart, and an alert if it runs late |
| Two people act at the same moment | 3, 6 | Tests on real PostgreSQL, not only on this PC |
| Hosting behaves differently from this PC | 10 | Short rehearsal, then real-phone checks before inviting anyone |
| Friends lose interest | 11 | Change the daily question first; add nothing new |
| You get tired of it | Any phase | Every phase ends in something usable, so pausing is safe |

---

## 9. Questions for you, and when

| Question | Needed by | Suggestion |
|---|---|---|
| Do the sketched screens feel right? | End of Phase 0 | n/a |
| Which friends will test it, and on which phones? | Phase 5 | At least one iPhone and one Android |
| Should themes change the question's wording? | Phase 7 | Try it in one theme first |
| Which domain name, and which email service? | Phase 10 | Decide shortly before |
| Are you happy to pay about $13 a month? | Phase 10 | Start only when Phase 9 is finished |
| How will running costs be paid later? | Before the Groups stage | Optional paid themes are one idea |

---

## 10. What happens first

1. You read this plan and change anything you don't like.
2. **Phase 0:** Claude sketches the screens, and you click through them.
3. Meanwhile, try one daily question in your group chat.
4. When the sketches feel right, **Phase 1** begins.
