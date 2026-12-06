import test from 'node:test';
import assert from 'node:assert/strict';
import { EnrollmentService } from '../src/enrollment-service.js';

const prerequisite = 'INTRO-101';
function setup(capacity = 2) {
  const service = new EnrollmentService({ capacity, prerequisite });
  const register = (id, eligible = true) => service.registerLearner({
    learnerId: id,
    completedCourses: eligible ? [prerequisite] : []
  });
  return { service, register };
}

test('enrolls an eligible learner when capacity is available', () => {
  const { service, register } = setup(1);
  register('a');
  assert.equal(service.enroll('a').code, 'enrolled');
  assert.deepEqual(service.snapshot(), { capacity: 1, availableSeats: 0, enrolled: ['a'], waitlist: [] });
});

test('waitlists eligible learners when the course is full', () => {
  const { service, register } = setup(1);
  register('a'); register('b');
  service.enroll('a');
  assert.deepEqual(service.enroll('b'), { ok: true, code: 'waitlisted', learnerId: 'b', position: 1 });
  assert.equal(service.snapshot().enrolled.length, 1);
});

test('duplicate enrollment and waitlist requests do not duplicate records', () => {
  const { service, register } = setup(1);
  register('a'); register('b');
  service.enroll('a');
  assert.equal(service.enroll('a').code, 'already_enrolled');
  service.enroll('b');
  assert.equal(service.enroll('b').code, 'already_waitlisted');
  assert.deepEqual(service.snapshot(), { capacity: 1, availableSeats: 0, enrolled: ['a'], waitlist: ['b'] });
});

test('drop promotes waitlisted learners in FIFO order', () => {
  const { service, register } = setup(1);
  ['a', 'b', 'c'].forEach((id) => register(id));
  service.enroll('a'); service.enroll('b'); service.enroll('c');
  assert.equal(service.drop('a').promotedLearnerId, 'b');
  assert.deepEqual(service.snapshot(), { capacity: 1, availableSeats: 0, enrolled: ['b'], waitlist: ['c'] });
});

test('prerequisite failure prevents enrollment and waitlisting', () => {
  const { service, register } = setup(1);
  register('a'); register('no-prereq', false);
  service.enroll('a');
  assert.equal(service.enroll('no-prereq').code, 'prerequisite_not_met');
  assert.deepEqual(service.snapshot(), { capacity: 1, availableSeats: 0, enrolled: ['a'], waitlist: [] });
});

test('a newly ineligible queue member is skipped and removed during promotion', () => {
  const { service, register } = setup(1);
  ['a', 'b', 'c'].forEach((id) => register(id));
  service.enroll('a'); service.enroll('b'); service.enroll('c');
  register('b', false);
  const result = service.drop('a');
  assert.equal(result.promotedLearnerId, 'c');
  assert.deepEqual(result.skippedLearnerIds, ['b']);
  assert.deepEqual(service.snapshot(), { capacity: 1, availableSeats: 0, enrolled: ['c'], waitlist: [] });
});

test('invalid requests and unknown learners leave state unchanged', () => {
  const { service, register } = setup(1);
  assert.equal(service.enroll('').code, 'invalid_learner');
  assert.equal(service.drop(null).code, 'invalid_learner');
  assert.equal(service.enroll('missing').code, 'unknown_learner');
  assert.equal(service.registerLearner({ learnerId: 'bad', completedCourses: 'INTRO-101' }).code, 'invalid_learner');
  register('a'); service.enroll('a');
  assert.deepEqual(service.snapshot(), { capacity: 1, availableSeats: 0, enrolled: ['a'], waitlist: [] });
});

test('dropping a non-enrolled learner or repeating a drop preserves state', () => {
  const { service, register } = setup(1);
  register('a'); register('b');
  service.enroll('a'); service.enroll('b');
  assert.equal(service.drop('b').code, 'not_enrolled');
  assert.equal(service.drop('a').promotedLearnerId, 'b');
  const afterDrop = service.snapshot();
  assert.equal(service.drop('a').code, 'not_enrolled');
  assert.deepEqual(service.snapshot(), afterDrop);
});

test('rejects invalid offering configuration', () => {
  assert.throws(() => new EnrollmentService({ capacity: 0, prerequisite }), /capacity/);
  assert.throws(() => new EnrollmentService({ capacity: 1, prerequisite: ' ' }), /prerequisite/);
});

test('scheduled concurrent callers do not oversubscribe the single process', async () => {
  const { service, register } = setup(1);
  ['a', 'b', 'c', 'd'].forEach((id) => register(id));
  const results = await Promise.all(['a', 'b', 'c', 'd'].map((id) => Promise.resolve().then(() => service.enroll(id))));
  assert.equal(results.filter((result) => result.code === 'enrolled').length, 1);
  assert.equal(service.snapshot().enrolled.length, 1);
  assert.equal(service.snapshot().availableSeats, 0);
  assert.equal(service.snapshot().waitlist.length, 3);
});
