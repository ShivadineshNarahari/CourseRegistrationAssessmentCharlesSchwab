# AI-assisted engineering record

## Tool and scope

OpenAI Codex was used as an engineering assistant in this chat. No credentials or secrets were included in prompts.

## Prompt used

The user asked: “I need to complete mentioned task and share the github link (This for an interview screening round)” and supplied the assessment requirements. The task required one offering's enrollment, drop, FIFO waitlist promotion, focused tests, a design specification, an AI-use record, and setup/run instructions.

## AI contribution and review

Codex helped decompose the task, implement the bounded Node.js service and tests, and draft the design and run documentation. The workspace contained no starter project or separate rubric scorecard, so the assessment's in-memory fallback was used.

The implementation uses one required prerequisite. Eligibility is checked when enrolling and rechecked on promotion. If a waitlisted learner has become ineligible, the learner is removed and skipped so the earliest currently eligible learner can take the seat. This policy is documented and tested. The single-process, synchronous approach was accepted for the fallback; persistent storage, cross-process locking, a frontend, and unrelated registration features were kept out of scope.

The implementation was reviewed against capacity, uniqueness, eligibility, FIFO, and no-mutation-on-failure invariants. The queue test updates a learner's prerequisite status before a drop to verify promotion uses current eligibility.

## Files informed

- src/enrollment-service.js: enrollment and drop state transitions.
- test/enrollment-service.test.js: focused acceptance and edge-case tests.
- DESIGN.md: boundary, assumptions, invariants, and tradeoffs.
- README.md: setup and run instructions.

## Verification evidence

Environment: Node.js v24.22.0.

- npm test: 10 passed, 0 failed. Coverage includes capacity, full-course waitlisting, duplicates, FIFO promotion, prerequisite failure, a newly ineligible queue entry, invalid input, repeated and invalid drops, configuration validation, and scheduled callers within one process.
- npm run demo: completed the enroll, waitlist, drop, and promotion flow; the second learner ended enrolled and the waitlist was empty.
- The public GitHub repository was checked after upload to confirm the expected documentation, service, demo, and test paths are present.

The concurrency check demonstrates this synchronous single-process model only; it does not establish correctness across multiple processes. Tests were run locally with Node.js; no CI workflow is included.

## Limitations

State is in memory and is lost on restart. Prerequisite records are trusted input rather than verified against an external transcript system. The task's separate Course-Registration-Rubric-Score.md was not supplied, so no score from that document is claimed.
