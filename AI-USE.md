# AI-assisted engineering record

## Tool and scope

OpenAI Codex was used as an engineering assistant in this chat. No credentials, secrets, or unnecessary sensitive data were included in prompts.

## Prompt used and contribution

**User's prompt:** “I need to complete mentioned task and share the github link (This for an interview screening round)” followed by the supplied assessment text, which asks for one offering's enrollment, dropping, FIFO waitlist promotion, focused tests, a design specification, an AI prompt/use record, and setup/run instructions.

**AI contribution summary:** Inspected the available workspace; found no starter repository and no separate rubric file. Followed the assessment's explicit fallback and generated a small Node.js in-memory service, tests, design and run documentation. Chose a single required prerequisite and a skip-and-remove policy for a waitlisted learner who has become ineligible. Evaluated eligibility again at promotion time.

**Review and disposition:** The assessment's scope and acceptance criteria were followed. The implementation and documentation were reviewed against the capacity, uniqueness, eligibility, FIFO, and no-mutation-on-failure invariants. The skip-and-remove choice is documented in `DESIGN.md` and is tested by making a queued learner ineligible before the seat opens. No database, frontend, HTTP layer, or configurable policy engine was added. GitHub publishing remains pending because no GitHub connection or remote was available when this record was written.

## Files informed

- `src/enrollment-service.js`: service and state transitions.
- `test/enrollment-service.test.js`: focused acceptance and edge-case tests.
- `DESIGN.md`: service boundary, assumptions, invariants, concurrency, persistence, and tradeoffs.
- `README.md`: setup and run instructions.

## Verification evidence

Environment: Node.js v24.22.0.

- `npm test`: 10 tests passed, 0 failed. Coverage includes available capacity, full capacity, duplicate enrollment and waitlist requests, FIFO promotion, prerequisite failure, a newly ineligible waitlisted learner, invalid requests, repeated/invalid drops, constructor validation, and concurrent scheduled callers within one process.
- `npm run demo`: completed the enroll → waitlist → drop → promotion flow; final state had the second learner enrolled, one seat occupied, and an empty waitlist.

The concurrency check reflects this synchronous, single-process implementation; it is not evidence of safe coordination across multiple processes.

## Limitations

The implementation is process-local and non-durable. No starter-specific conventions or rubric scorecard could be checked because neither a starter project nor `Course-Registration-Rubric-Score.md` was present in the supplied workspace.
