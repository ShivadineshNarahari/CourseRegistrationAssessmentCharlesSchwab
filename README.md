# Course Registration: Enrollment and FIFO Waitlist

A bounded implementation of one course offering's enrollment, drop, and FIFO waitlist promotion workflow. It uses Node.js built-ins only and an in-memory store, as permitted by the assessment fallback.

## Requirements

- Node.js 20 or later
- No external packages

## Run

```sh
npm test
npm run demo
```

The demo registers two eligible learners, fills a one-seat offering, waitlists the second learner, drops the first, and prints the promoted learner and final state.

## Behavior and assumptions

- One service instance represents one offering with a fixed positive capacity and one required prerequisite course identifier.
- Call `registerLearner({ learnerId, completedCourses })` before enrollment. Eligibility is checked against the learner's current completed-course list.
- Eligible learners enroll while a seat is available; otherwise they join the end of the waitlist once.
- Repeated requests return `already_enrolled` or `already_waitlisted` and leave state unchanged.
- On drop, the queue is scanned in FIFO order. A learner who has become ineligible is removed and skipped; the first currently eligible learner is promoted. The drop response reports skipped IDs.
- Invalid requests and drops of non-enrolled learners return structured error codes and do not mutate enrollment or queue state.
- Operations are synchronous and atomic within one Node.js process. State is in memory and lost on restart. This does not provide cross-process locking or durable storage.

See [DESIGN.md](DESIGN.md) for the service boundary, invariants, and tradeoffs, and [AI-USE.md](AI-USE.md) for the prompt/use/verification record.
