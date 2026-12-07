# AI-assisted engineering record

## Tool and scope

OpenAI Codex was used as an engineering assistant for this bounded course-registration feature. No credentials or secrets were included in prompts.

## Prompts used

The work was guided by the task request and scope requirements below. Wording is condensed for readability while preserving the requested behavior.

1. **Implement the feature:** “Implement a project for Course Registration with following features: enrollment, dropping, and FIFO waitlist promotion. A learner may enroll only once. When the course is full, eligible learners join the waitlist. If a seat opens, promote the earliest eligible learner. Apply the prerequisite and eligibility policy consistently. Duplicate requests must not create duplicate records, and invalid requests or duplicate drops must return clear results without corrupting enrollment, capacity, or waitlist state.”

2. **Keep the implementation within scope:** “We don't require a front end for this project. We need a code that can be run for the scoped feature and automated tests.”

## AI contribution and review

Codex helped decompose the task, implement the bounded Node.js service and tests, and draft the design and run documentation. No starter project was available, so the assessment's in-memory fallback was used.

The implementation uses one required prerequisite. Eligibility is checked during enrollment and checked again on promotion. If a waitlisted learner has become ineligible, the learner is removed and skipped so the earliest currently eligible learner can take the seat. This policy is documented and tested. The synchronous, single-process approach was used for the fallback; persistent storage, cross-process locking, a frontend, and unrelated registration features were kept out of scope.

The capacity, uniqueness, eligibility, FIFO, and no-mutation-on-failure invariants were reviewed. The test for a newly ineligible queue entry verifies that promotion uses current eligibility. The result was checked with the local test suite and demo.

## Files informed

- src/enrollment-service.js: enrollment and drop state transitions.
- test/enrollment-service.test.js: focused acceptance and edge-case tests.
- DESIGN.md: service boundary, assumptions, invariants, and tradeoffs.
- README.md: setup and run instructions.

## Verification evidence

Environment: Node.js v24.22.0.

- npm test: 10 passed, 0 failed. Coverage includes capacity, full-course waitlisting, duplicates, FIFO promotion, prerequisite failure, a newly ineligible queue entry, invalid requests, repeated and invalid drops, configuration validation, and scheduled callers within one process.
- npm run demo: completed the enroll, waitlist, drop, and promotion flow; the second learner ended enrolled and the waitlist was empty.
- The public GitHub repository was checked after upload to confirm the documentation, service, demo, and test files are present.

The concurrency test reflects this synchronous, single-process model; it does not establish correctness across multiple processes. Tests were run locally with Node.js. No CI workflow is included.

## Limitations

State is in memory and is lost on restart. Prerequisite records are trusted input rather than verified against an external transcript system. The task's separate Course-Registration-Rubric-Score.md was not supplied, so no score from that document is claimed.
