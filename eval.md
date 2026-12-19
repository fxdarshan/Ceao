# Ceao: evaluation plan

**Status:** draft for review; the app doesn't exist yet, so nothing here has been passed
**Date:** 20 December 2026
**Based on:** [problem-statement.md](problem-statement.md), [architecture.md](architecture.md) and [implementation-plan.md](implementation-plan.md)
**Covers:** how we decide whether Ceao works, is safe, and is worth using
**Goes with:** [edge-case.md](edge-case.md), the list of unusual situations to test

---

## 1. In short

Ceao is good enough only if the answer to all five questions is yes:

| | Question | Judged by | Section |
|---|---|---|---|
| **1** | Does it follow its own rules? | Automatic tests | [4](#4-does-it-follow-its-own-rules) |
| **2** | Is it private and safe? | Automatic tests and a security review | [5](#5-is-it-private-and-safe) |
| **3** | Is it pleasant for everyone to use? | Measurements, real phones and people | [6](#6-is-it-pleasant-for-everyone) |
| **4** | Does it keep working? | Monitoring and practice runs | [7](#7-does-it-keep-working) |
| **5** | Does it bring friends closer? | The friends trial | [9](#9-does-it-solve-the-problem) |

- **The first four can be proved by testing. The fifth can't.** Only your friends can answer it.
- **Privacy has no partial score.** One locked answer shown to the wrong person is a fail.
- **We don't aim for more time in the app.** The problem statement criticises that, so it isn't a goal here.
- **The first version contains no AI,** and Ceao won't pay for AI tokens *(agreed)*. [Section 11](#11-later-stages-including-ai) covers how to evaluate AI features such as translation or a discovery feed, if they arrive.

---

## 2. How evaluation works

### Four moments

| When | What runs | Who |
|---|---|---|
| **Every change** | All automatic checks, on GitHub | Automatic |
| **End of each phase** | The gate in [section 8](#8-the-gate-for-each-phase), plus a try-out on real devices | Claude and you |
| **Before friends join** | Everything again, on the live site | Claude and you |
| **During the trial** | Daily totals and friends' opinions | You and your friends |

### Rules for honest results
1. **Four possible results:** pass, fail, not tested, or doesn't apply. "Not tested" is never counted as a pass.
2. **Every pass needs evidence:** a test run, a screenshot or a measurement, with its date.
3. **Targets are set before measuring.** Changing one afterwards needs a written reason.
4. **A flaky test is a failing test.** It gets fixed, not repeated until it passes.
5. **Passing automatic tests doesn't mean people will like it,** and the other way round.

### Where the targets come from
Targets marked *(agreed)* come from our other documents. *(Standard)* means a published public guideline. **All others are proposals,** to adjust after the first real measurements.

### The standard test circle
Every test uses the same invented people, so results can be compared.

| Who or what | Used to check |
|---|---|
| **Maya, Jo, Sam, Priya, Leo** | Everyday use in a circle of five |
| **Nora** | An outsider who must see nothing |
| **Finn** | A former member, removed yesterday |
| **Ada and Max** | Members who have blocked each other |
| **Circles of 1, 2, 4, 5, 6, 9 and 15** | Waves, turns and streaks at every size that matters |
| **Seven time zones:** London, New York, Kolkata, Auckland, Cairo, Havana and Lord Howe Island | Normal, half-hour and unusual clock changes |
| **20 sample photos** | Every rotation, location data, see-through, animated, very wide, very large, damaged and fake files, and an iPhone HEIC |

---

## 3. The rules that can never fail

If any of these fails, the release stops, whatever else has passed.

| # | Rule | Shown by |
|---|---|---|
| **1** | Nobody sees a locked answer before answering or before the day closes | R5, V2 |
| **2** | Nobody outside a circle sees anything from it, or learns that it exists | V1, V3 |
| **3** | A removed or blocked person loses access when they should, and a new member sees nothing from before they joined | V4, V8, V12, V13 |
| **4** | Nothing one circle does is visible to another | V5 |
| **5** | No photo keeps its hidden location | V6 |
| **6** | Posts say goodbye on time, and don't come back | R11, K4, K2 |
| **7** | A kept post is never lost by accident | R9, R10, K2 |
| **8** | Deleting an account really deletes it | C2 |
| **9** | No secrets in the public repository | S7 |
| **10** | Every High case in [edge-case.md](edge-case.md) for finished phases passes | R16 |

---

## 4. Does it follow its own rules?

All automatic, using a clock the tests control.

| ID | What we check | How | Pass when | Phase |
|---|---|---|---|---|
| **R1** | The daily question runs by itself | Simulate 30 days in every test circle and time zone | Exactly one question per circle per date, none missing or repeated *(agreed)* | 4 |
| **R2** | Days start and end correctly | Every day of a year, in every time zone browsers offer | Each day starts exactly when the last one ends, on the right date | 4 |
| **R3** | Recovery after downtime | Stop the server over midnight, and for three days | Today's question opens within 5 minutes of returning. The streak isn't harmed | 4 |
| **R4** | Jobs can run twice | Run every job twice in a row | The second run changes nothing *(agreed)* | 4 |
| **R5** | Answer before you see | Try every way to view an answer: before answering, after answering, after deleting, after closing, and once kept | Visible only when the rule allows *(agreed)* | 4 |
| **R6** | Turns are fair | 30 days with five members, with one joining halfway | Turns never differ by more than one between members present all month. The new member gets one within a full round | 4 |
| **R7** | The streak counts correctly | Circles of 1 to 15 people, with every possible number of answers | Counts only when at least half answer, leaving out anyone away for 14 days *(agreed)* | 4 |
| **R8** | The right number of waves | Circles of 2, 4, 6, 9 and 15 | 1, 1, 2, 3 and 5 waves, and fewer if friends leave and the number can't be reached *(agreed)* | 6 |
| **R9** | Many waves at once | 14 friends wave together, 200 times, on full PostgreSQL | Never miscounted *(agreed)* | 6 |
| **R10** | A wave against the goodbye | The last wave and the goodbye job together, 200 times | Always fully kept or fully gone *(agreed)* | 6 |
| **R11** | Goodbye on time | Switch the goodbye job off and move the clock | Visible one second before, and gone at the moment it expires *(agreed)* | 6 |
| **R12** | The last free place | Two people join a circle of 14 together, 200 times | Never 16 members *(agreed)* | 3 |
| **R13** | The test clock works | Schedule a job for tomorrow and move the clock | It runs, and the database and server agree on the time *(agreed)* | 1 |
| **R14** | The author stays in control | Wave at your own post, then delete a kept one | The wave is refused, and the deletion works *(agreed)* | 6 |
| **R15** | Sharing twice by accident | Send the same post twice on a slow connection | One post *(agreed)* | 5 |
| **R16** | Edge cases | Match test names with the IDs in edge-case.md | Every High case passes. Every open Medium case is written down and accepted by you | 2 to 10 |
| **R17** | Unique handles | Create `@Maya`, then `@maya` | The second is refused *(agreed)* | 2 |

---

## 5. Is it private and safe?

### Privacy

| ID | What we check | How | Pass when | Phase |
|---|---|---|---|---|
| **V1** | Every route checks who is asking | Try each route as an outsider, member and former member, and as a blocked person from Phase 9 | 100% of routes have these tests. A route without them stops the build *(agreed)* | 1 |
| **V2** | Locked answers never leak | Put a unique secret phrase in a locked answer, then search every response, live message, notification and log | Found 0 times *(agreed)* | 4 |
| **V3** | Private circles stay unknown | Compare a real circle's address with an invented one, as an outsider | Same "not found" answer, with no useful difference in speed | 3 |
| **V4** | Removal is immediate | Remove Finn while he is using the app | His very next request fails, and his live connection closes *(agreed)* | 3 |
| **V5** | Circles don't mix | Share one post with two circles | Neither sees the other's waves, comments or members *(agreed)* | 5 |
| **V6** | Photos lose hidden data | Upload the 20 sample photos, then inspect what was saved | No location or camera details in any size *(agreed)* | 5 |
| **V7** | Photo links run out | Open a link after 10 minutes, and ask for one to a locked answer | The first fails. The second is never given *(agreed)* | 5 |
| **V8** | Blocking works | Open every screen as Ada, then as Max | Neither sees the other's posts, comments or notifications *(agreed)* | 9 |
| **V9** | The device forgets | Look at saved data after posts expire and after signing out | Nothing is left *(agreed)* | 8 |
| **V10** | Logs stay clean | Run all journeys, then search the logs for test texts, names and emails | Found 0 times *(agreed)* | 4 |
| **V11** | No outside trackers | List every address the app contacts | Only Ceao and its photo storage *(agreed)* | 5 |
| **V12** | New members start fresh | Join at noon, answer, then open every screen | Nothing shared before noon appears, in any screen *(agreed)* | 4 |
| **V13** | Removed means removed | Remove Finn, then let him try the old link and a new one | Both refused until an admin allows him back *(agreed)* | 3 |

### Security

| ID | What we check | How | Pass when | Phase |
|---|---|---|---|---|
| **S1** | Sign-in gives nothing away | Wrong password compared with an unknown email | Same message *(agreed)*, with no useful difference in speed | 2 |
| **S2** | A leaked database isn't enough | Copy a session code from the database and try it | Refused *(agreed)* | 2 |
| **S3** | Password guessing | 100 quick wrong attempts | Slowed down, while the real owner can still sign in | 2 |
| **S4** | Safe cookies | Inspect them, locally and on the live site | Hidden from page scripts, same-site only, and HTTPS-only when live | 2, 10 |
| **S5** | Harmful text | Post a set of known code tricks in every text field | Always shown as plain text *(agreed)* | 4 |
| **S6** | Harmful uploads | Fake, huge, renamed and damaged files | All refused politely *(agreed)* | 5 |
| **S7** | Secrets and tools | Scan the repository and all packages | No secrets, and no known serious weakness | 1 |
| **S8** | Every listed threat | Go through all 12 threats in section 12.1 of the architecture | Each has a test or a written reason. No serious problem left *(agreed)* | 9 |
| **S9** | Sign out everywhere | Sign in on two browsers, and sign out of both from one | Both stop at once *(agreed)* | 2 |

### Care

| ID | What we check | How | Pass when | Phase |
|---|---|---|---|---|
| **C1** | Reports | Report a post shortly before it expires | It disappears for friends on time, and reviewers still have it *(agreed)* | 9 |
| **C2** | Account deletion | Delete a test person, then search the database and storage for every trace | It can be undone for 3 days. Within 7 days, 0 records and 0 files remain, apart from anything under an open report *(agreed)* | 9 |
| **C3** | Data download | Compare it with a list of everything the person made | Nothing missing, and nothing from anyone else | 9 |
| **C4** | Quiet hours | A busy evening in the test circle | 0 notifications during quiet hours *(agreed)* | 8 |
| **C5** | Notification wording | Read every kind of notification | None contains an answer, comment or photo *(agreed)* | 8 |
| **C6** | Honest wording | Read the privacy page and help texts | Says that screenshots can't be prevented, and that the operator could technically read posts *(agreed)* | 9 |
| **C7** | Two-step sign-in | Sign in with a code, then with a recovery code | Both work, and each recovery code works only once | 9 |

---

## 6. Is it pleasant for everyone?

### Speed

| ID | What we check | How | Pass when | Phase |
|---|---|---|---|---|
| **Q1** | Opening Ceao | A mid-range phone, or a simulated one, on 4G | Usable within 3 seconds *(agreed)* | 8 |
| **Q2** | Live updates | Answer on one device and watch another | Appears within about 2 seconds *(agreed)* | 8 |
| **Q3** | Smooth pages | Google's Core Web Vitals | Main content within 2.5 s, response to a tap within 200 ms, layout shift up to 0.1 *(standard)* | 8 |
| **Q4** | Server speed | 10 busy circles at once | 95% of requests answered within 300 ms | 10 |
| **Q5** | Download size | Measure the first visit, without photos | Up to 200 KB compressed | 8 |
| **Q6** | Photo ready to share | A typical phone photo on 4G | Within 10 seconds | 5 |

### Accessibility and themes

| ID | What we check | How | Pass when | Phase |
|---|---|---|---|---|
| **A1** | Readable colours | Check every main screen in all five themes | At least 4.5 to 1 for text, and 3 to 1 for large text and controls *(standard: WCAG 2.2 AA)* | 7 |
| **A2** | Keyboard only | Complete the main journey without a mouse | Every step possible, with a visible focus *(agreed)* | 7 |
| **A3** | Screen reader | The same journey with NVDA on Windows and VoiceOver on iPhone | Every step possible and understandable | 7 |
| **A4** | Large text | Text at 200% | Nothing hidden or overlapping *(agreed)* | 7 |
| **A5** | Easy to tap | Measure all buttons | At least 44 pixels *(agreed)* | 7 |
| **A6** | Less motion | Switch it on in all five themes | No moving decoration, and never more than three flashes a second | 7 |
| **A7** | Themes feel different | Show five unlabelled screenshots and ask for the mood | At least 4 of 5 people match at least 4 of 5 | 7 |
| **A8** | Automatic scan | Run on every screen, from Phase 1 onwards | No serious problems | 1 |

### Real devices

| ID | Device | What to try | Pass when | Phase |
|---|---|---|---|---|
| **D1** | iPhone: Safari, and installed | Join from a link, photo, answer, notification, offline | All work, or the app explains the limit | 5, 10 |
| **D2** | Android: Chrome, and installed | The same | The same | 5, 10 |
| **D3** | Windows: Chrome, Edge and Firefox | The main journey | All steps work | 6 |
| **D4** | A link opened inside another chat app | Join a circle | Works, or offers the normal browser | 3, 10 |

### Can people use it without help?

Give each person the task, stay quiet and watch. Use the Phase 0 sketches first, then the real app.

| ID | Task | Pass when | Phase |
|---|---|---|---|
| **X1** | "You got this invite. Join the circle." | At least 4 of 5 finish within 3 minutes, including sign-up | 3, 10 |
| **X2** | "Find out what your friends answered today." | At least 4 of 5 answer first, without being told | 0, 6 |
| **X3** | "Make sure this photo doesn't disappear." | At least 4 of 5 find the wave | 0, 6 |
| **X4** | "Who can see this post?" | **Everyone** gets it right | 0, 5 |
| **X5** | "What happens to this post tomorrow?" | At least 4 of 5 explain it correctly | 0, 6 |
| **X6** | "Leave the circle and delete your account." | At least 4 of 5 finish without help | 9 |

Five people are enough to find the biggest problems, not to prove there are none.

---

## 7. Does it keep working?

| ID | What we check | How | Pass when | Phase |
|---|---|---|---|---|
| **K1** | You find out when it breaks | Switch the server off | An alert reaches you within 5 minutes | 10 |
| **K2** | Backups really work | Restore one onto a fresh server, after deleting a post and an account | Finished within 4 hours, at most one day of data lost, and nothing deleted returns *(agreed, except the times)* | 10 |
| **K3** | Undoing a release | Go back to the previous version | Within 10 minutes | 10 |
| **K4** | Goodbye stays on schedule | Count expired posts that still exist | None more than an hour late *(agreed)* | 6 |
| **K5** | Files and records match | Compare photo storage with the database | No photo without a record, and no record without its photo | 6 |
| **K6** | Jobs are watched | Stop the jobs but keep the site running | An alert arrives | 10 |
| **K7** | Enough memory | Process 10 large photos while people use the app | Below 400 of 512 MB, with no restart | 10 |
| **K8** | It stays up | Watch the site during the trial | At least 99%, which allows about 3 hours down in two weeks | 11 |
| **K9** | Updates are safe | Use the previous version of the app with the new server | Nothing breaks, and no draft is lost | 8 |

---

## 8. The gate for each phase

A phase is finished when every check listed here passes, along with the "Done when" list in the [implementation plan](implementation-plan.md). Checks from earlier phases must still pass.

| Phase | Checks that must pass | What you do yourself |
|---|---|---|
| **0. Sketches** | X2, X3, X4, X5 | Click through, and watch two or three friends do the same |
| **1. Foundations** | R13, V1, S7, A8 | Start Ceao with one command |
| **2. Accounts** | R16, R17, S1, S2, S3, S4, S9 | Sign up, and sign in on a second browser |
| **3. Circles** | R12, V3, V4, V13, X1, D4 | Invite a second test person |
| **4. Daily question** | R1, R2, R3, R4, R5, R6, R7, V2, V10, V12, S5 | Answer for a few days, and try to peek |
| **5. Photos and posts** | R15, V5, V6, V7, V11, S6, Q6, D1, D2, X4 | Share photos from your own phone |
| **6. Waves and album** | R8, R9, R10, R11, R14, K4, K5, D3, X2, X3, X5 | Let one post go, and keep another |
| **7. Themes** | A1, A2, A3, A4, A5, A6, A7 | Say whether you like all five |
| **8. Notifications** | Q1, Q2, Q3, Q5, C4, C5, V9, K9 | Install it, and use it in flight mode |
| **9. Safety and data** | V8, S8, C1, C2, C3, C6, C7, X6 | Read the privacy page, and delete a test account |
| **10. Going live** | K1, K2, K3, K6, K7, Q4, S4, D1, D2, D4, X1 | Try everything on your phone, away from home Wi-Fi |
| **11. Friends trial** | K8, and the scorecard in section 9 | Run the trial, and decide |

In Phases 3 and 5, real-phone checks need a secure test address. If that has to wait, mark them "not tested" and repeat them in Phase 10.

---

## 9. Does it solve the problem?

### 9.1 Before the trial: find the starting point
1. **Ask one daily question a day in your normal group chat for a week,** and count how many friends answer. It is free, and it tests the main idea before anything is built.
2. **Ask each friend to rate the seven sentences below** from 1 (not at all) to 5 (completely), thinking of the apps you use together today.

### 9.2 The seven outcomes
These sentences come from section 8 of the problem statement. Ask again on the last day of the trial, this time about Ceao.

| Sentence | Can the first version achieve it? |
|---|---|
| "I see my friends here, not strangers." | **Yes** |
| "Sharing something small feels normal." | **Yes,** this is the main test |
| "My group uses one app instead of four." | **Not yet.** It needs chat, plans and calls |
| "I can find that photo or plan from months ago." | **Not yet.** It needs months of use. Ask instead about a photo from last week |
| "My page looks and feels like me." | **Partly,** through themes |
| "I know who can see what I post." | **Yes.** Check it with a real question too, as in X4 |
| "I close the app feeling closer to people, not worse about myself." | **Yes,** the most important one |

**A good sign:** for each "Yes" sentence, more friends rate Ceao higher than their current apps than lower. If **anyone** feels worse about themselves after using it, talk to them, whatever the average says.

### 9.3 The trial scorecard
These are the same signs as Phase 11 of the implementation plan, with exact ways to count them.

| ID | Sign | How to count it, in week two | Aim |
|---|---|---|---|
| **T1** | Friends answer | Days when at least half the circle answered | 5 of 7 |
| **T2** | Friends take their turn | Questions chosen by a friend ÷ days when a friend had a turn | At least half |
| **T3** | Friends share by themselves | Posts that aren't answers ÷ 7 | At least 1 a day |
| **T4** | Friends would miss it | Friends who say "yes, I'd miss it" ÷ friends in the circle | More than half |
| **T5** | Privacy mistakes | Anything shown to the wrong person, however small | **None** |

Also worth watching, without a target: how many **different** friends take part, how many posts are kept, and whether week two is stronger or weaker than week one.

### 9.4 What to do with the result

| Result | Decision |
|---|---|
| T5 isn't zero | **Stop.** Pause sharing, tell the people affected, fix it, and start the two weeks again |
| T1 to T4 all reached | It works. Invite a second circle, then plan the Next stage |
| T4 reached, but not T1 to T3 | Friends like the idea, but something gets in the way. Ask what, change one thing, and run two more weeks |
| T1 to T3 reached, but not T4 | They may be doing you a favour. Watch what happens when you stop reminding them |
| Most not reached | Talk to your friends before building anything else |

**Please read the numbers with care.** In a group of 5 to 9 friends, one person changes everything. These are signs to talk about, not proof. Your friends also like you, so what they do matters more than what they say.

### 9.5 Questions to ask friends
1. What did you enjoy?
2. What annoyed you?
3. Would you miss it? *(yes, maybe or no)*
4. Was there a moment when you weren't sure who could see something?
5. Did it ever feel like a duty?

---

## 10. Measuring without spying

| We count | We never count |
|---|---|
| Circles whose question was answered today | Time spent in the app |
| Posts shared, kept and gone, as totals | Who looks at whose profile or posts |
| Turns used and missed, as totals | A personal activity score |
| Errors, speed and late jobs | Content, search words or contacts |

- **Totals only.** They are kept per day, without names. Your friends should know this before they join.
- **Small groups give people away.** In a circle of three, "two answered" can name the third. Keep these numbers to yourself.
- **No outside analytics company** *(agreed)*.

**Numbers we won't celebrate:** minutes per day, number of times opened, and longest session. If they rise while friends feel no closer, that is a warning.

---

## 11. Later stages, including AI

Each later phase gets its own evaluation before it is built. These are the starting points.

| Phase | What matters most | Starting target |
|---|---|---|
| **12. Chat** | No message is lost, doubled or out of order, even on a bad connection | 0 in 10,000 test messages |
| **13. Richer posts** | Videos start quickly, and costs stay within the plan | Cost for each circle measured before release |
| **14. Plans together** | Live location always ends by itself | 100% of test sessions, even if the phone dies |
| **15. Memories** | Nothing painful or hidden returns | 0 memories from blocked or deleted people |
| **16. Calls** | Calls connect and stay connected | At least 95% of test calls |
| **17. Phone apps and widget** | Nothing private on the lock screen by accident | 0 in a review of every widget size |
| **18. Encrypted chat** | It really is private | An outside security review, with no serious problem left |
| **19. Bigger communities** | Private profiles stay separate | 0 links found between two profiles of one person |
| **20 to 23. Public features** | Harmful posts are handled quickly | Set with professional advice before opening |

### If Ceao adds AI features
**Free options only** *(agreed)*. Prefer AI that runs on the person's own device or on your own computer. Free online services can have low limits, and some use what they receive to improve their products, so friends' private posts must never go to them.

AI features also need a different kind of evaluation, because their output varies and can be wrong. For each one:

1. **Write the test set first,** with examples that are realistic, difficult and in the languages friends use. Never use private posts without permission.
2. **Compare it with something simple,** such as "newest first" or no feature at all. If AI isn't clearly better, leave it out.
3. **Check different groups separately.** A good average can hide poor results for one language or skin tone.
4. **Test again whenever the model changes.**

| Feature | Compare with | What to measure |
|---|---|---|
| **Translation** | The original text | People who speak both languages judge the meaning, and count harmful mistakes separately |
| **Captions** | A caption written by a person | Share of wrong words, for each language and accent |
| **Discovery feed** | Newest first, and topics people choose | "Was this worth your time?", variety, and hides and reports. **Never minutes watched alone** |
| **Visual search** | Plain text search | Useful results among the first ten. It must refuse to identify people |
| **Spotting harmful posts** | Decisions by trained reviewers | Harmful posts missed, and harmless posts wrongly flagged, in each language. People make the final decision |

---

## 12. Results so far

Small throwaway tests of the tools and rules, run on this PC. They lower the risk, but **they don't count as passing any check above,** because the app doesn't exist yet.

| Date | What was tried | Result | Helps with |
|---|---|---|---|
| 20 Dec 2026 | Database, job tool and photo tool on Windows, without Docker | Worked | Phase 1 |
| 20 Dec 2026 | The three database rules from the architecture | Correct, with one person at a time | R5, R8, R11 |
| 20 Dec 2026 | Sign-up and sign-in, and a wrong password | Worked, and the wrong password was refused | Phase 2 |
| 20 Dec 2026 | A session code copied from the database | Refused | S2 |
| 20 Dec 2026 | Every day of 2027 in 418 time zones | All 152,570 days opened on the right date. The database and Node.js disagreed on 75 of them | R2 |
| 20 Dec 2026 | Daily job run twice | **Problem found:** streak counted twice. A fix was tried and worked | R4, R7 |
| 20 Dec 2026 | Album while an answer is still locked | **Problem found:** the answer was visible | R5, V2 |
| 20 Dec 2026 | Location data in a photo | Removed | V6 |
| 20 Dec 2026 | Rotated, see-through, animated, huge and fake pictures | **Problem found:** photos turned sideways, and a 256-megapixel file was accepted. Fixes were tried and worked | S6 |
| 20 Dec 2026 | The corrected rules for the lock, waves, goodbye and streak, as written in the architecture | Correct, with one person at a time | R4, R5, R7, R8, V12 |

The problems and their fixes are in section 2 of [edge-case.md](edge-case.md).

**Not tried at all yet:** several people acting at once, real phones, notifications, live hosting, photo storage online, and people using it.

---

## 13. Recording results

After each phase, add a file such as `docs/evals/phase-04.md`:

```text
Phase:            4, The daily question
Date:
Version:          (the Git commit)
Tested on:        (computer, phones, browsers)

| Check | Result                          | Evidence | Notes |
|-------|---------------------------------|----------|-------|
| R1    | pass, fail, not tested, or n/a  | (link)   |       |

Open Medium cases accepted:   (IDs, and why)
Something surprising:
Decision:                     continue, fix first, or change the plan
Decided by:
```

**If a check fails:** write down what happened, add it to edge-case.md if it is new, write a test that fails, fix it, and run the whole gate again. Don't lower the target to make it pass.
