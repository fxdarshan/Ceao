# Ceao: edge cases

**Status:** the gaps in section 2 and the decisions in section 3 were agreed on 20 December 2026. The other cases are suggestions unless marked
**Date:** 20 December 2026
**Based on:** [architecture.md](architecture.md), [implementation-plan.md](implementation-plan.md) and [daily-questions.md](daily-questions.md)
**Covers:** unusual situations, what Ceao should do in each, and when to build it
**Goes with:** [eval.md](eval.md), which says how each part is checked

---

## 1. In short

- **253 cases for the first version,** grouped by topic, plus a shorter list for later stages.
- **16 gaps were found in our own documents.** They are in [section 2](#2-gaps-found-and-fixed), and their fixes are now in the architecture and the plan.
- **7 decisions were agreed.** They are in [section 3](#3-decisions-agreed).
- **This list will grow.** No list can hold every case. When something new turns up, add it here first, then write a test for it.

### How to read the tables

| Column | Meaning |
|---|---|
| **ID** | A fixed name, used for the matching test. IDs are never reused |
| **What Ceao should do** | Cases marked *(agreed)* repeat a rule in our documents, and so do cases that point to a gap or a decision. **All others are suggestions** |
| **Phase** | When it must work, from the [implementation plan](implementation-plan.md) |
| **Level** | How bad it is if we get it wrong |

| Level | Meaning |
|---|---|
| **High** | Someone sees what they shouldn't, loses something, gets hurt or is locked out, or the daily question stops |
| **Medium** | Confusing, unfair or annoying |
| **Low** | Rare or cosmetic |

### How many, and when

| Phase | High | Medium | Low | Total |
|---|---|---|---|---|
| **1. Foundations** | 1 | 1 | 0 | 2 |
| **2. Accounts and profiles** | 4 | 10 | 2 | 16 |
| **3. Circles and invites** | 9 | 9 | 6 | 24 |
| **4. The daily question** | 14 | 26 | 14 | 54 |
| **5. Photos and posts** | 12 | 16 | 9 | 37 |
| **6. Waves, goodbye, album** | 8 | 10 | 7 | 25 |
| **7. Five themes** | 3 | 6 | 0 | 9 |
| **8. Notifications and install** | 5 | 13 | 7 | 25 |
| **9. Safety and your data** | 17 | 15 | 7 | 39 |
| **10. Going live** | 11 | 5 | 0 | 16 |
| **11. Friends trial** | 2 | 4 | 0 | 6 |
| **All** | **86** | **115** | **52** | **253** |

---

## 2. Gaps found and fixed

These came from comparing the documents with each other. Those marked **tested** were tried on this PC on 20 December 2026. The rest come from reading the documents closely. **All 16 fixes are now in [architecture.md](architecture.md) and [implementation-plan.md](implementation-plan.md).** They are fixed on paper: the code still has to be written and tested.

| # | Gap | Why it mattered | Agreed fix | Phase |
|---|---|---|---|---|
| **G1** | **A locked answer can appear in the album.** If friends wave enough to keep an answer the same day, the album shows it to people who haven't answered yet. **Tested.** | Breaks "answer before you see" | One shared lock check, used by every route that shows a post: today, posts, album, profile, comments, waves and photo links | 4, 6 |
| **G2** | **New members can see the whole old album,** and any member can invite. | Friends shared those moments with the old group only | See decision 1 | 3, 6 |
| **G3** | **A removed person can come back** with an invite link that is still valid. | Removing someone must mean something | Removing a person cancels the circle's open links. Only an admin can let them back in | 3 |
| **G4** | **Nothing says what happens to your posts when you leave a circle.** | Content stays behind that its owner can no longer reach | See decision 2 | 3, 6 |
| **G5** | **A post can become impossible to keep.** In a circle of 9 it needs 3 waves. If the circle shrinks to 3 people, only 2 can wave. | Unfair, and confusing to see | Need the number fixed at sharing, or every friend left who can see the post, whichever is smaller | 6 |
| **G6** | **New members might never get a turn.** With no "last turn" saved, the database puts them behind everyone, every day. **Tested.** | New friends feel left out | Save the joining time as their first "last turn" | 4 |
| **G7** | **Running the daily job twice counts the streak twice.** The "one question per date" rule doesn't protect the streak. **Tested:** 4 became 6 instead of 5. | The plan promises that running twice changes nothing | Close the day and add to the streak in one step that only works once. **Tested:** stays at 5 | 4 |
| **G8** | **The database and Node.js can disagree about midnight.** Their time zone data differed by an hour for Havana on 73 days of 2027, and they chose different midnights on 2 days when midnight happens twice. **Tested.** | A question could open or close an hour wrong | Work out every opening and closing time in one place, the database | 4 |
| **G9** | **The test clock can't move the database's clock.** The rules in the architecture use `now()`, which always gives the real time. **Tested.** | We couldn't test midnight, goodbye or clock changes | Use our own `app_now()` in every rule. The job tool, pg-boss, already includes a test clock | 1 |
| **G10** | **Clean-up would delete profile photos.** The rule removes uploads "never attached to a post", and a profile photo isn't attached to one. | Everyone's profile photo disappears after a day | Count profile photos, and any later use, as attached | 5 |
| **G11** | **Phone photos can turn sideways.** Phones store the rotation in the same hidden data we remove. **Tested.** | Very visible on day one | Rotate first, then remove the hidden data. **Tested:** works | 5 |
| **G12** | **Photo files can be left behind.** If the server stops after deleting a post but before deleting its photos, nothing remembers them. | A photo we promised to delete still exists | Save a "files to delete" list in the same step as the deletion, and retry until done. Compare storage with the database weekly | 6 |
| **G13** | **Restoring a backup undoes later deletions.** Re-running the goodbye job removes expired posts. It can't know about an account, kept post, member or block that changed after the backup was made. | Deleted accounts and removed people come back | Keep a small list of deletions, removals and blocks outside the database, using IDs only, and replay it before reopening. Sign everyone out | 9, 10 |
| **G14** | **Two rules clash.** "Authors can always delete" and "reported posts are held for review". | Someone could delete the evidence, or never be able to delete | Hide it from everyone at once, keep a copy only reviewers can see, and erase it when the report is closed | 9 |
| **G15** | **A hurtful daily question can't be reported or removed.** Reports cover posts, comments and people only. | One bad question spoils a whole day | Let people report questions, and let an admin replace today's question until someone has answered. After that, they can hide it | 4, 9 |
| **G16** | **Some actions have no route in the API list:** removing a post from one circle, changing circle settings, changing roles, cancelling invites, pausing turns, reviewing reports, and turning off push for a device. | The plan needs them, and every route needs a permission test | Add them to section 9 of the architecture | 3 to 9 |

---

## 3. Decisions agreed

| # | Question | Agreed answer | Needed by |
|---|---|---|---|
| **1** | Can new members see posts shared **before** they joined? | **No.** They see everything from the moment they join. It keeps the promise "I know who can see what I post" | Phase 3 |
| **2** | What happens to your posts when you leave a circle? | Fresh posts say goodbye as usual. Kept posts stay in the album. When leaving, you can choose "remove my posts too", and you can still delete them later from your own list | Phase 3 |
| **3** | Can an admin close a whole circle? | **Yes, with 7 days' notice** to everyone, so friends can object or save their own photos | Phase 3 |
| **4** | If you delete your answer while the question is open, do the others lock again? | **Yes,** until you answer again. You can't unsee them, but it removes the easy trick | Phase 4 |
| **5** | What if an answer arrives just after midnight? | It doesn't count for yesterday. Ceao keeps what you wrote and offers to share it as an ordinary post | Phase 4 |
| **6** | Should friends who have stopped using Ceao count towards the streak? | **No.** After 14 days away they aren't counted until they return. Otherwise a few quiet friends make the streak impossible | Phase 4 |
| **7** | Can you change your mind after deleting your account? | **Yes, for 3 days.** It is hidden at once, and still erased within the agreed 7 days | Phase 9 |

They are also choices 11 to 17 in section 18 of the architecture. Any of them can still change before its phase is built.

---

## 4. Accounts and profiles

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| ACC-01 | Someone signs up with an email that already has an account | Show the same message as for a new address, and email the owner that they already have an account | 2 | Medium |
| ACC-02 | The same email with capitals or spaces | Treat it as the same address | 2 | Medium |
| ACC-03 | A typing mistake in the email address | Let them correct it before confirming. Delete unconfirmed accounts after 7 days | 2 | Medium |
| ACC-04 | An email scanner opens the confirm or reset link before the person does | The link opens a page with a button. Only the button uses the link up | 2 | Medium |
| ACC-05 | Signing up from an invite, but confirming the email on another device | Remember the invite with the account, so they still land in the circle | 3 | Medium |
| ACC-06 | An old or already used reset link | Say so plainly and offer a new one | 2 | Low |
| ACC-07 | Password changed because someone else got in | Sign out every other device, and email the owner | 2 | High |
| ACC-08 | Someone tries many passwords | Slow them down by account and by address *(agreed)*, without locking out the real owner | 2 | High |
| ACC-09 | Someone says they are under 18 | Refuse kindly and keep nothing. Ceao can't check ages at this stage, and shouldn't claim to | 2 | High |
| ACC-10 | `@Maya` and `@maya` | Only one can exist *(agreed)* | 2 | Medium |
| ACC-11 | A handle that looks the same but uses letters from another alphabet | Allow only a to z, digits and underscore in handles. Display names can use any language | 2 | Medium |
| ACC-12 | Handles such as `admin`, `support` or `ceao` | Keep a reserved list | 2 | Medium |
| ACC-13 | Someone takes a handle a friend has just given up, to pretend to be them | Hold old handles for 30 days | 2 | Medium |
| ACC-14 | A name that is empty, invisible, hundreds of characters long, or built to flip the text direction | At least one visible character, at most 40, with control characters removed | 2 | Medium |
| ACC-15 | Two friends in a circle with the same name | Show the handle beside the name | 3 | Low |
| ACC-16 | Cookies are switched off | Explain why sign-in can't work, instead of looping | 2 | Low |
| ACC-17 | Lost phone with two-step sign-in on | Recovery codes. If those are lost too, a written manual process with a waiting period, so nobody can talk their way in | 9 | High |
| ACC-18 | Lost access to the email address | Change it while signed in, with a notice to the old address. Otherwise, the same manual process | 9 | Medium |
| ACC-19 | Signed in on a friend's computer and forgot | "Sign out everywhere" works from any device *(agreed)* | 2 | High |
| ACC-20 | One person uses two accounts to add extra waves | Allow it in the friends stage. Both count towards the 15 places, and admins see who joined | 3 | Low |
| ACC-21 | The confirmation email is slow or lands in spam | Show "check your spam folder" and allow a resend after a minute | 2 | Medium |

---

## 5. Circles and invites

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| CIR-01 | Two people join at the same moment when one place is left | One gets in, the other is told it is full *(agreed)* | 3 | High |
| CIR-02 | Two people use the last use of a link together | Same as above: only one succeeds | 3 | Medium |
| CIR-03 | A member opens their own circle's invite link | Open the circle, without using up the link | 3 | Low |
| CIR-04 | A removed person uses an old link | Refuse. See **G3** | 3 | High |
| CIR-05 | A link is posted publicly | It expires, has limited uses and can be cancelled. Admins see who joined *(agreed)* | 3 | High |
| CIR-06 | A chat app fetches the link to show a preview | The preview says only "You're invited to Ceao", never the circle's name. Opening a link never uses it up | 3 | High |
| CIR-07 | The link opens inside another app's built-in browser | Sign-in may not carry over. Offer "open in your browser" | 3 | Medium |
| CIR-08 | On iPhone, Ceao is installed but the link opens in Safari, where they may be signed out | Let people paste an invite link inside the installed app. Test on a real phone | 8 | Medium |
| CIR-09 | The link expires while someone is signing up | Give them one extra hour once they have started | 3 | Medium |
| CIR-10 | The circle is full | Say so, and don't use up the link | 3 | Low |
| CIR-11 | The person who made a link leaves, is removed or deletes their account | Cancel their unused links | 3 | Medium |
| CIR-12 | Someone joins a circle where a member has blocked them | Allow it and tell the circle nothing. Hide the two from each other, and privately tell the person who blocked | 9 | High |
| CIR-13 | The last admin leaves | The longest-standing member becomes admin *(agreed)* | 3 | Medium |
| CIR-14 | That member hasn't opened Ceao for months | Choose the longest-standing member who was active in the last 30 days, if there is one | 3 | Medium |
| CIR-15 | Two admins remove each other at the same moment | The first one works. The second is refused, because that person is no longer an admin | 3 | Medium |
| CIR-16 | The last person leaves | Warn that the circle and its album will be deleted | 3 | High |
| CIR-17 | An admin closes the circle | See decision 3 | 3 | High |
| CIR-18 | Someone is removed while the app is open | Next request refused, live connection closed, photo links stop within 10 minutes *(agreed)* | 3 | High |
| CIR-19 | An outsider guesses a circle's address | "Not found", with the same wording and speed as an address that doesn't exist *(agreed)* | 3 | High |
| CIR-20 | A new member looks for old posts | See decision 1 | 3 | High |
| CIR-21 | Someone leaves and comes back | They see posts from their new joining date, plus their own old ones | 3 | Medium |
| CIR-22 | One person joins dozens of circles and gets dozens of questions a day | A limit of 20 circles per person, as a setting | 3 | Low |
| CIR-23 | The member limit is lowered below a circle's size | Nobody is removed, but nobody new can join | 3 | Low |
| CIR-24 | Two circles with the same name | Show members' pictures beside the name, especially when choosing who sees a post | 5 | Medium |

---

## 6. The day and time zones

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| DAY-01 | Clocks change, so a day lasts 23 or 25 hours | Work from the calendar date, never by adding 24 hours *(agreed)* | 4 | High |
| DAY-02 | Clocks change **at** midnight, so 00:00 doesn't exist. In 2027 this happens in Cairo and Santiago, for example | Open at the first moment that exists, 01:00. Tested: PostgreSQL does this | 4 | High |
| DAY-03 | Midnight happens twice, as in Havana and the Azores in 2027 | Open once. Use the database's answer only. See **G8** | 4 | High |
| DAY-04 | Unusual clock changes: half an hour on Lord Howe Island, two hours at Troll in Antarctica | Expect days from 22 to 26 hours, and never assume the length | 4 | Low |
| DAY-05 | A country changes its clock rules at short notice | Leave today's question alone, and recalculate the coming ones after the update | 4 | Medium |
| DAY-06 | The server is off at midnight | Catch up when it returns *(agreed)* | 4 | High |
| DAY-07 | The server is off for several days | Create only today's question. Missed dates neither add to the streak nor break it | 4 | High |
| DAY-08 | The daily job runs twice, or two copies run together | One question per date *(agreed)*, and the streak counted once. See **G7** | 4 | High |
| DAY-09 | A circle is created at 23:50 | With under 6 hours left, the first question opens at once but belongs to tomorrow, so it stays open until tomorrow's midnight | 4 | Medium |
| DAY-10 | An admin changes the circle's time zone | It applies when today closes. Today's question stays open until the next midnight in the new zone. In a test, Auckland to Honolulu gave one 46-hour day, and the reverse skipped a date. A skipped date doesn't break the streak | 4 | High |
| DAY-11 | Friends live in different countries | The circle's time zone decides *(agreed)*. Show "closes in 5 hours" and the reader's local time | 4 | Medium |
| DAY-12 | Someone travels and their phone changes time zone | The circle's day doesn't move | 4 | Low |
| DAY-13 | A phone's clock is wrong | Count down from the time left that the server sends, not from the phone's clock | 4 | Medium |
| DAY-14 | The app stays open past midnight | Refresh when the day closes. Each answer names its question, so it can never land on the wrong day | 4 | High |
| DAY-15 | An answer, or its photo, arrives just after closing | The server's clock decides. See decision 5 | 4 | High |
| DAY-16 | Nobody answers | Show a kind message. Never name who didn't answer | 4 | Medium |
| DAY-17 | Many circles change day at the same second | Work in batches, and alert if any circle is more than 5 minutes late | 4 | Medium |

---

## 7. Turns and questions

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| TRN-01 | A new member has never had a turn | Join the back of the line, but be reached within one round. See **G6** | 4 | Medium |
| TRN-02 | Several members have waited equally long | Earliest to join goes first, then a fixed order, so the result is always the same | 4 | Low |
| TRN-03 | The person choosing leaves before choosing | Ceao picks | 4 | Medium |
| TRN-04 | They leave **after** choosing | Use their question. If they deleted their account, show no name | 4 | Low |
| TRN-05 | Someone forgets again and again | The turn counts as used. After three in a row, offer to pause their turns | 4 | Low |
| TRN-06 | Everyone has paused, or the circle has one person | Ceao picks every day | 4 | Medium |
| TRN-07 | Someone returns after a long pause | They go to the back of the line, not straight to the front | 4 | Low |
| TRN-08 | A question is changed just before midnight | The last version saved before midnight counts. Later changes get a polite refusal | 4 | Medium |
| TRN-09 | The question is empty, huge or only symbols | Between 3 and 140 characters, with at least one letter | 4 | Low |
| TRN-10 | The question is hurtful, or aimed at one friend | Report it, or let an admin replace it. See **G15** | 4 | High |
| TRN-11 | The question was asked before | Allow it, with a small note to the person choosing | 4 | Low |
| TRN-12 | The bank runs out. With text questions only, that takes 43 days of Ceao picking | Reuse the one asked longest ago *(agreed)* | 4 | Low |
| TRN-13 | The bank offers a photo or voice question before Ceao supports it | Offer only the kinds that work today | 4 | Medium |
| TRN-14 | Someone tries to see tomorrow's question early | Only the person choosing can see it | 4 | Medium |
| TRN-15 | A new circle has no yesterday | Ceao asks the first question, and the creator chooses the second | 4 | Medium |
| TRN-16 | A question is painful for someone | They can skip quietly. Answers unlock when the day closes *(agreed)* | 4 | Medium |

---

## 8. Answers and the lock

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| ANS-01 | Someone looks at the app's hidden traffic for locked answers | There is nothing to find *(agreed)* | 4 | High |
| ANS-02 | A locked answer is kept and appears in the album | Keep it hidden until it unlocks. See **G1** | 6 | High |
| ANS-03 | Someone opens the comments, waves, photo or profile of a locked answer directly | The same lock applies everywhere | 4 | High |
| ANS-04 | Someone answers, looks, then deletes their answer | Lock again. See decision 4 | 4 | Medium |
| ANS-05 | They answer again | Allowed while the question is open. Waves start again from zero | 4 | Medium |
| ANS-06 | Someone answers "." just to look | Allow it. Friends will notice, and strict rules would annoy honest people | 4 | Low |
| ANS-07 | An answer contains only invisible characters | Refuse it. Tested: the usual "remove spaces" step misses these | 4 | Medium |
| ANS-08 | Answers sent from a phone and a laptop together | The first counts. The second is refused, but its text isn't lost | 4 | Medium |
| ANS-09 | An admin removes someone's answer | They stay unlocked and can't be forced to answer again. "Has answered" must be saved separately from the answer | 6 | Medium |
| ANS-10 | Someone joins during the day | They can answer today's question, but they see only answers shared after they joined. See decision 1 | 4 | Medium |
| ANS-11 | Someone is removed and invited back the same day | Their earlier answer still counts, with one answer per person | 4 | Low |
| ANS-12 | An answer is also sent to another circle, where a mutual friend hasn't answered yet | Answers go only to their own circle *(agreed)*. To share elsewhere, make a separate post | 5 | High |
| ANS-13 | A friend repeats an answer in an ordinary post, or sends a screenshot | Ceao can't prevent it, and says so *(agreed for screenshots)* | 9 | Low |
| ANS-14 | The only other person to answer is someone you blocked | Show "nobody else yet", without mentioning them | 9 | Medium |

---

## 9. The group streak

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| STK-01 | The job that closes the day runs twice | Count once. See **G7** | 4 | High |
| STK-02 | An odd number of members | Round up: 3 of 5 *(agreed: "at least half")* | 4 | Medium |
| STK-03 | Someone joins or leaves during the day | The target is half of the people who were members all day. Answers from new members still count | 4 | Medium |
| STK-04 | A circle with one person | One answer counts | 4 | Low |
| STK-05 | An answer is deleted | Before closing, it doesn't count. After closing, the day stays counted | 4 | Low |
| STK-06 | Ceao itself was down for much of the day | The day doesn't break the streak | 4 | Medium |
| STK-07 | Several members have stopped using Ceao | See decision 6 | 4 | Medium |
| STK-08 | The streak ends | Mark what the group achieved, and never name anyone *(agreed)* | 4 | Medium |

---

## 10. Photos

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| PHO-01 | A phone photo turns sideways | Rotate before removing hidden data. See **G11** | 5 | High |
| PHO-02 | A picture with a see-through background turns black | Use a white background. Tested: works | 5 | Low |
| PHO-03 | A small file unpacks into an enormous picture. Tested: a 778 KB file held 256 megapixels, and our photo tool accepted it by default | Set a limit of 50 megapixels. Tested: refused | 5 | High |
| PHO-04 | An iPhone HEIC photo | The app sends JPEG *(agreed)*. If a browser can't open the file, say so clearly | 5 | High |
| PHO-05 | An animated GIF. Tested: only the first frame survives | Tell the person before they share | 5 | Low |
| PHO-06 | A file that is only pretending to be a photo | Refuse it politely *(agreed)*. Tested: refused | 5 | High |
| PHO-07 | Very wide panoramas or very long screenshots | Crop in the list, and show in full when opened | 5 | Low |
| PHO-08 | The photo contains its location in hidden data | Remove it *(agreed)* | 5 | High |
| PHO-09 | The photo **shows** a location, such as a street sign or a ticket | Ceao can't detect it. Include a short tip in the help page | 5 | Low |
| PHO-10 | The connection drops halfway | Try again without creating a second post *(agreed)* | 5 | Medium |
| PHO-11 | The 5-minute upload link runs out on a slow connection | Ask for a new link automatically, and keep the draft | 5 | Medium |
| PHO-12 | "Upload finished" arrives twice, or before the file does | Process once, or answer "not ready yet" | 5 | Medium |
| PHO-13 | Someone swaps the file after it was checked | Friends only ever see the clean copies | 5 | High |
| PHO-14 | Someone puts another person's photo ID in their own post | Refuse unless they uploaded it | 5 | High |
| PHO-15 | Processing fails | Don't share a broken post. Keep the draft and offer to try again | 5 | Medium |
| PHO-16 | Clean-up removes profile photos | Count them as in use. See **G10** | 5 | High |
| PHO-17 | A draft is older than a day, so its upload is gone | Upload again from the device | 5 | Medium |
| PHO-18 | One photo is used in two places | Delete the file only when nothing uses it any more | 5 | High |
| PHO-19 | Someone passes on a photo's private link | It works for anyone, but stops within 10 minutes *(agreed)* | 5 | Medium |
| PHO-20 | The link runs out while a friend is looking | Fetch a new one quietly | 5 | Low |
| PHO-21 | Photo storage is down | Text still works, and photos wait in drafts | 5 | Medium |
| PHO-22 | Someone in the photo doesn't want it shared | A report reason: "I'm in this and want it removed" | 9 | High |
| PHO-23 | No description was added | Allow it. Screen readers say "Photo from Maya, no description" | 5 | Medium |
| PHO-24 | One of several photos fails | Keep the rest, and ask what to do | 5 | Low |
| PHO-25 | An older phone runs out of memory while shrinking a photo | Send the original instead, up to the size limit | 5 | Medium |

---

## 11. Posts and sharing

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| PST-01 | "Share" is pressed twice | One post *(agreed)* | 5 | Medium |
| PST-02 | A retry carries the same key but different text | Refuse it, so nothing is lost silently | 5 | Medium |
| PST-03 | No circle is chosen | The button stays off. Never guess "everyone" | 5 | High |
| PST-04 | Ceao remembers the last audience and the post goes to the wrong circle | Preselect only the circle they are in, and name the audience on the button: "Share with College friends" | 5 | High |
| PST-05 | Someone was removed from one of the chosen circles while writing | Stop and ask, instead of sending to the rest | 5 | Medium |
| PST-06 | They want to remove a post from one circle, not all | Offer both choices. See **G16** | 5 | Medium |
| PST-07 | A typing mistake | No editing in the first version: delete and share again. Editing could change what friends already kept | 5 | Low |
| PST-08 | The text contains a hidden "null" character. Tested: the database refuses it | Remove it first, so it never causes an error page | 4 | Medium |
| PST-09 | An emoji is cut in half at the length limit. Tested: it comes back damaged | Cut only between whole characters | 4 | Low |
| PST-10 | Length is counted differently. Tested: one family emoji counts as 1, 7 or 11 | The app and the server share one counting rule | 4 | Medium |
| PST-11 | Very long words, or letters stacked with dozens of marks | Wrap the text and limit its height | 5 | Low |
| PST-12 | Right-to-left languages, or a mixture | Choose the direction for each post automatically | 5 | Medium |
| PST-13 | Code in a post, or a link that runs code | Show it as text *(agreed)*. Only web links can be clicked | 4 | High |
| PST-14 | New posts arrive while scrolling | No repeats or jumps *(agreed)*. Show a "new posts" button | 5 | Low |
| PST-15 | An old link opens a post that has gone | "This post isn't here any more", with the same words whether it expired, was deleted or was never visible to them | 5 | Medium |
| PST-16 | Someone shares a hundred posts in an hour | Limits per person *(agreed)*, with a friendly message | 9 | Medium |

---

## 12. Waves, goodbye and the album

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| WAV-01 | Members leave, and a post can no longer reach its number | Lower the number to match. See **G5** | 6 | Medium |
| WAV-02 | A circle with one person | Nothing can be kept. Say so, and suggest inviting a friend | 6 | Medium |
| WAV-03 | Several friends wave at the same moment | Count every wave once *(agreed)* | 6 | High |
| WAV-04 | A wave arrives as the post expires | Kept or refused, never half of each *(agreed)* | 6 | High |
| WAV-05 | Someone waves at their own post | Not allowed *(agreed)* | 6 | Low |
| WAV-06 | Someone takes back a wave after the post is kept | It stays kept *(agreed)* | 6 | Low |
| WAV-07 | Someone waves, then leaves the circle | Their wave still counts | 6 | Low |
| WAV-08 | Someone waves, then deletes their account | The wave goes, but kept posts stay kept | 9 | Medium |
| WAV-09 | Someone you blocked waved at your post earlier | Keep it in the number, but hide their name from you | 9 | Medium |
| WAV-10 | A post is kept in one circle but not in another | Each circle decides for itself. Photos stay while either needs them | 6 | High |
| WAV-11 | The goodbye job is late or stopped | Expired posts are hidden anyway *(agreed)* | 6 | High |
| WAV-12 | Thousands of posts are waiting after a long break | Keep going until finished, not just 500 every five minutes | 6 | Medium |
| WAV-13 | The server stops between deleting a post and its photos | Finish the job on restart. See **G12** | 6 | High |
| WAV-14 | An author deletes a kept post that friends love | The author decides *(agreed)*. It disappears without an announcement | 6 | Medium |
| WAV-15 | An admin removes someone's post | Tell the author privately | 6 | Medium |
| WAV-16 | Someone joins after a post was shared | The number doesn't go up *(agreed)*, and they can't see or wave at that post | 6 | Low |
| WAV-17 | We change how many waves are needed | Only new posts use the new number | 6 | Low |
| WAV-18 | A post was kept by someone who has since left | See decision 2 | 6 | High |
| WAV-19 | The album grows to thousands of photos | Load in pages, grouped by month | 6 | Medium |
| WAV-20 | A profile shows kept posts to a visitor | Only those from circles they share *(agreed)*, and only after the lock opens | 6 | High |

---

## 13. Comments

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| COM-01 | A comment arrives just as the post goes | Refuse it kindly, and keep the text so it can be copied | 6 | Medium |
| COM-02 | A commented post is kept | Comments stay with it. Each author can delete their own *(agreed)* | 6 | Medium |
| COM-03 | A comment comes from someone you blocked | Hide it, and make the comment count match what you can see | 9 | Medium |
| COM-04 | An admin deletes a comment | Tell its author privately | 6 | Low |
| COM-05 | The commenter leaves the circle | Same as decision 2: it stays unless they choose to remove it | 6 | Medium |
| COM-06 | Hundreds of comments | Load in pages | 6 | Low |

---

## 14. Themes and display

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| THM-01 | A saved theme no longer exists | Use the standard theme, and never show a broken page | 7 | Medium |
| THM-02 | A friend's theme is hard to read | "Always use my theme" wins *(agreed)* | 7 | High |
| THM-03 | A theme's font lacks a language, such as Hindi or Arabic | Use a fallback font that has it, and test with real sentences | 7 | Medium |
| THM-04 | Chaotic makes someone feel ill | Respect "less motion" *(agreed)*. Never flash more than three times a second | 7 | High |
| THM-05 | Text sits on a bright photo | Always put a solid or shaded area behind it | 7 | Medium |
| THM-06 | Text at 200% | Nothing overlaps or disappears *(agreed)* | 7 | High |
| THM-07 | The device uses dark mode or high contrast | Respect it, and check all five themes | 7 | Medium |
| THM-08 | Meaning is shown only by colour | Add an icon or a word | 7 | Medium |
| THM-09 | A very narrow phone, 320 pixels wide | Everything fits without sideways scrolling | 7 | Medium |

---

## 15. Offline, live updates and devices

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| OFF-01 | The live connection drops | Refresh when it returns *(agreed)* | 8 | Medium |
| OFF-02 | The server restarts and everyone reconnects together | Each device waits a short random time | 8 | Medium |
| OFF-03 | Someone still has yesterday's version of the app | The server accepts the previous version. Offer to refresh, but never while they are writing | 8 | High |
| OFF-04 | An answer written offline is sent the next day | See decision 5 | 8 | Medium |
| OFF-05 | An offline phone still holds posts that have said goodbye | Remove them when the app next opens *(agreed)*. Ceao can't reach a phone that stays off | 8 | Medium |
| OFF-06 | Signing out with unsent drafts | Warn first, because signing out clears the device | 8 | Medium |
| OFF-07 | The browser clears its storage | Drafts can disappear, so don't present them as permanent | 8 | Low |
| OFF-08 | Two people share a computer | Signing out clears everything, including notifications *(agreed for saved posts)* | 8 | High |
| OFF-09 | Ceao is open in two tabs | Both stay up to date, and signing out of one signs out both | 8 | Low |
| OFF-10 | A removed member's phone is offline | It clears that circle the next time it connects | 8 | Medium |
| OFF-11 | An old browser | A clear message, instead of a blank page | 8 | Low |

---

## 16. Notifications

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| NTF-01 | A notification gives away an answer | They never contain content *(agreed)* | 8 | High |
| NTF-02 | Quiet hours cross midnight, such as 22:00 to 08:00 | Handle it, using the **person's** time zone, not the circle's | 8 | Medium |
| NTF-03 | Quiet hours start and end at the same time | Treat it as "no quiet hours", and say so on screen | 8 | Low |
| NTF-04 | By morning, a held notification is out of date | Drop it, or combine what is left into one | 8 | Medium |
| NTF-05 | The person refuses notifications | Ceao still works. Never ask again unless they open settings | 8 | Medium |
| NTF-06 | A phone's permission has expired or been withdrawn | Remove it as soon as the push service reports it | 8 | Low |
| NTF-07 | Someone signs out on a shared phone | Stop notifications to that phone at once | 8 | High |
| NTF-08 | Fourteen friends answer within an hour | Group them: "5 friends answered" | 8 | Medium |
| NTF-09 | The action came from someone blocked or muted | Send nothing | 9 | High |
| NTF-10 | It is tapped after the post has gone | Show the same friendly page as PST-15 | 8 | Low |
| NTF-11 | Others can see the lock screen | A setting to hide names: "Something new on Ceao" | 8 | Medium |
| NTF-12 | An iPhone user hasn't added Ceao to the home screen | Explain how, at the right moment *(agreed)* | 8 | Medium |
| NTF-13 | "It's your turn" is never seen | Show it clearly inside the app too | 8 | Low |
| NTF-14 | Someone is removed with notifications waiting | Delete the waiting ones | 8 | High |

---

## 17. Blocking, reports and safety

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| SAF-01 | Two people in one circle have blocked each other | Hide each other's posts and comments, and tell nobody *(agreed)* | 9 | High |
| SAF-02 | The person you blocked chooses today's question | Show the question without their name | 9 | Medium |
| SAF-03 | One of two people in a circle blocks the other | The circle looks empty. Suggest leaving it | 9 | Low |
| SAF-04 | The blocked person works it out | In a small circle this can't be prevented. Say so before someone blocks | 9 | Medium |
| SAF-05 | Someone unblocks | Everything that still exists becomes visible again | 9 | Low |
| SAF-06 | The author deletes a reported post | See **G14** | 9 | High |
| SAF-07 | A reported post reaches 24 hours | Friends stop seeing it, and reviewers still can *(agreed)* | 9 | High |
| SAF-08 | A reported post is in the album | Hide it from the person who reported it at once, and from others after review | 9 | Medium |
| SAF-09 | The report is about a circle admin | It goes to Ceao's reviewer, never to the circle's admins | 9 | High |
| SAF-10 | The report is about **you**, the only reviewer | Say openly that Ceao is run by one person, and where else to find help | 9 | High |
| SAF-11 | False or repeated reports | One per person per item, with a daily limit. A report alone doesn't hide a post from others | 9 | Medium |
| SAF-12 | Reports wait while you are away | Alert after 24 hours, and show how long each has waited | 9 | High |
| SAF-13 | In a small circle, people can guess who reported | Say so before the report is sent. Never confirm it | 9 | Medium |
| SAF-14 | Someone writes that they may hurt themselves | A report reason for this, and a help page with local helplines. Make clear that Ceao isn't an emergency service | 9 | High |
| SAF-15 | Illegal content | Written steps, agreed with a professional, **before** the friends trial | 9 | High |
| SAF-16 | A friendship or relationship ends, and the album hurts | Muting also hides that person's posts in the album, only for you | 9 | Medium |
| SAF-17 | A reviewer looks at posts without a reason | Only held posts can be opened, and every look is recorded | 9 | High |

---

## 18. Your data

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| DAT-01 | Someone deletes their account and regrets it | See decision 7 | 9 | Medium |
| DAT-02 | They delete it while a report is open | Hide everything at once, hold only the reported item, and erase it when the report closes | 9 | High |
| DAT-03 | They were the only admin | Same as CIR-13 | 9 | Medium |
| DAT-04 | Questions they wrote | Past questions stay without a name. Upcoming ones are removed | 9 | Low |
| DAT-05 | They sign up again with the same email | A new, empty account | 9 | Low |
| DAT-06 | A backup is restored after they were deleted | They must stay deleted. See **G13** | 10 | High |
| DAT-07 | A download includes friends' words | Include only what the person created | 9 | High |
| DAT-08 | Someone with a stolen session asks for a download | Ask for the password again, email the owner, and let the link last 24 hours | 9 | High |
| DAT-09 | The download is very large | Prepare it in the background, and send a notice when ready | 9 | Low |
| DAT-10 | "Where are my old posts?" | Explain that posts that said goodbye really are gone | 9 | Low |
| DAT-11 | Deletion happens while a photo is still processing | Every job checks first that the account still exists | 9 | High |
| DAT-12 | A member dies | A careful, written manual process. Take advice first, and never hand over access on request | 9 | Medium |

---

## 19. Running Ceao

| ID | What could happen | What Ceao should do | Phase | Level |
|---|---|---|---|---|
| OPS-01 | A new version goes out at midnight | Old and new overlap safely *(agreed)*, and no question is missed or repeated | 10 | High |
| OPS-02 | A database change fails halfway | Stop the release, and keep the old version running | 10 | High |
| OPS-03 | Photos use up the server's 512 MB of memory | Process one at a time, and continue after a restart | 10 | High |
| OPS-04 | The database is nearly full | Alert at 80% | 10 | High |
| OPS-05 | Too many database connections on the smallest plan | Share a small, fixed number | 10 | Medium |
| OPS-06 | The secret that signs sessions leaks | Change it, which signs everyone out. Keep the steps written down | 10 | High |
| OPS-07 | A secret is pushed to the public repository | Replace it at once. Deleting the commit isn't enough | 1 | High |
| OPS-08 | The email service is down or over its limit | Sign-ups wait, and signed-in friends notice nothing | 10 | Medium |
| OPS-09 | The domain name or payment card expires | Automatic renewal and a reminder a month before. This could take down everything at once | 10 | High |
| OPS-10 | A spending limit is reached | Alert well before. New photos may pause, but nothing is deleted | 10 | High |
| OPS-11 | Backups quietly stop | Alert if the newest is more than 26 hours old | 10 | High |
| OPS-12 | A restored backup is missing some photos | Show a placeholder, and recover kept photos from the second copy | 10 | Medium |
| OPS-13 | The site works but the daily jobs have stopped | The health check tests both *(agreed)* | 10 | High |
| OPS-14 | An update to a tool breaks something | Versions are fixed *(agreed)*, and every update goes through all checks | 1 | Medium |
| OPS-15 | A flood of requests | Limits per address *(agreed)*, and a simple "try again soon" page | 10 | Medium |
| OPS-16 | You are ill or travelling for a week | Ceao runs without you. Write down how to pause it, and consider one trusted helper | 10 | Medium |
| OPS-17 | You decide to stop Ceao | 30 days' notice, a download for everyone, then delete everything | 10 | High |

---

## 20. The friends trial

| ID | What could happen | What to do | Phase | Level |
|---|---|---|---|---|
| TRI-01 | Fewer than five friends join | Run it anyway, but don't treat the numbers as proof | 11 | Medium |
| TRI-02 | Exams or holidays fall in the two weeks | Extend the trial instead of judging it | 11 | Medium |
| TRI-03 | Two keen friends carry everyone | Look at how many different people take part, not only the streak | 11 | Medium |
| TRI-04 | Friends are being polite | Trust what they do more than what they say | 11 | Medium |
| TRI-05 | Someone wants to stop | They can leave and delete everything themselves, without asking you | 11 | High |
| TRI-06 | Something private is shown to the wrong person | Pause sharing, tell those affected, fix it, then continue | 11 | High |

---

## 21. Later stages

A starting list. Each phase gets its own full table when its turn comes.

| Phase | Cases to plan for |
|---|---|
| **12. Chat** | Messages arriving out of order. A message deleted after it was read. Blocked people in one group chat. A disappearing message that was reported. Harmful files. People believing chat is encrypted when it isn't |
| **13. Richer posts** | A video that never finishes processing. Two authors who disagree about deleting. A remix whose original is deleted. Poll ties, and people who leave after voting. A locked answer visible in a video preview |
| **14. Plans together** | Events across time zones and clock changes. Birthdays on 29 February. Live location left on, a phone that dies while sharing it, and someone joining the circle while it is shared |
| **15. Memories** | "On this day" showing someone who has died, an ex-partner or a blocked person. Recaps that include people who left. Saved posts that have said goodbye |
| **16. Calls** | A removed member still in a call. Two blocked people in one room. A call left running and costing money. Recording without permission |
| **17. Phone apps and widget** | A widget showing a locked answer, an expired post or anything private on the lock screen. Old app versions that never update |
| **18. Encrypted chat** | A lost phone and lost messages. A new device joining. Reporting something Ceao can't read. A person who leaves but still holds old keys |
| **19. Bigger communities** | Two profiles of one person being linked by accident. Blocking one profile but not the other. Search results that reveal private circles. Votes pushed by extra accounts |
| **20. Doing things together** | Private notifications visible while sharing a screen. Wrong translations that cause offence. Friends watching at different points |
| **21 to 23. Public** | Pretending to be someone else. Organised mass reporting. Posts that spread far beyond what the author expected. People under 18. A circle post reaching a public feed. Payment disputes and refunds |

---

## 22. Using this list while building

1. **At the start of a phase,** read its cases and the matching gaps in section 2.
2. **While building,** give each High and Medium case a test with the same ID, such as `DAY-02 opens at 01:00 when midnight is missing`.
3. **Before finishing,** every High case must pass. A Medium case may wait only if you agree and it is written down. Low cases can wait.
4. **When a new problem appears,** add a row first, then a test that fails, then the fix.

**Row to copy**

```text
| XXX-00 | What could happen | What Ceao should do | Phase | High, Medium or Low |
```

### What has and hasn't been tested
- **Tested on this PC on 20 December 2026,** with small throwaway scripts: the rows and gaps marked "tested". They covered every day of 2027 in all 418 time zones the browser engine offers. Every day opened on its correct date.
- **Not tested yet:** anything with several people acting at once, which needs a full PostgreSQL server, and anything on a real phone, live hosting or push notifications.
