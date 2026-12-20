# Phase 1: foundations

**Date:** 20 December 2026
**Version:** branch `phase-1-foundations`
**Tested on:** this Windows PC, and [GitHub's checks](https://github.com/fxdarshan/Ceao/actions/runs/50589778718) on Linux
**Open it:** run `npm start`, then open http://localhost:3000

| Check | Result | Notes |
|---|---|---|
| **R13** The test clock works | Pass | A job for tomorrow ran once the clock moved. The job and database agreed on the time. Also passes on full PostgreSQL 18 |
| **V1** Every route checks who is asking | Pass so far | There is one route, the health check. Members and former members join this test in Phase 3. Adding an untested route made the checks fail, as it should |
| **S7** Secrets and tools | Pass | No secrets in the repository's history, and no known serious weakness |
| **A8** Automatic accessibility scan | Pass | Start page, missing page and "can't reach Ceao", at phone and computer widths, in Edge, Chrome and Firefox |
| Start Ceao with one command | Pass | A fresh copy opened in 36 seconds, including installing |

## Also checked
- A failed database update changes nothing, and two servers starting together don't clash.
- The health check notices when jobs stop, even while the server keeps running.
- Text at 200% fits at a width of 360.

## Not done
The three "Prove early" questions need accounts that only you can create, so the plan allows them to wait until the start of Phase 10:
- uploading from a phone straight to private storage
- live updates staying connected on the chosen host
- notifications on a real iPhone and Android phone

Also not checked: a real phone, Safari, or a screen reader.

**Decision:** waiting for your approval
