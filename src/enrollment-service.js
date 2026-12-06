/**
 * Synchronous, in-memory service for one course offering.
 * Mutating methods contain no awaits, so each state transition is atomic within
 * a single Node.js process. This is not a multi-process persistence strategy.
 */
export class EnrollmentService {
  #capacity;
  #prerequisite;
  #learners = new Map();
  #enrolled = new Map();
  #waitlist = [];
  #nextSequence = 1;

  constructor({ capacity, prerequisite }) {
    if (!Number.isSafeInteger(capacity) || capacity < 1) {
      throw new TypeError('capacity must be a positive safe integer');
    }
    if (typeof prerequisite !== 'string' || prerequisite.trim() === '') {
      throw new TypeError('prerequisite must be a non-empty course identifier');
    }
    this.#capacity = capacity;
    this.#prerequisite = prerequisite;
  }

  /** Register or update a learner's completed-course list. */
  registerLearner({ learnerId, completedCourses = [] }) {
    if (typeof learnerId !== 'string' || learnerId.trim() === '') {
      return { ok: false, code: 'invalid_learner', message: 'learnerId must be a non-empty string' };
    }
    if (!Array.isArray(completedCourses) || completedCourses.some((course) => typeof course !== 'string')) {
      return { ok: false, code: 'invalid_learner', message: 'completedCourses must be an array of course identifiers' };
    }
    this.#learners.set(learnerId, new Set(completedCourses));
    return { ok: true, code: 'learner_registered', learnerId };
  }

  enroll(learnerId) {
    if (!this.#validLearnerId(learnerId)) return this.#invalidLearner();
    if (!this.#learners.has(learnerId)) {
      return { ok: false, code: 'unknown_learner', message: `Learner ${learnerId} is not registered` };
    }
    if (this.#enrolled.has(learnerId)) {
      return { ok: true, code: 'already_enrolled', learnerId, message: 'Learner is already enrolled' };
    }
    if (this.#waitlist.some((entry) => entry.learnerId === learnerId)) {
      return { ok: true, code: 'already_waitlisted', learnerId, position: this.#positionOf(learnerId), message: 'Learner is already waitlisted' };
    }
    if (!this.#isEligible(learnerId)) {
      return { ok: false, code: 'prerequisite_not_met', learnerId, message: `Learner must complete ${this.#prerequisite}` };
    }
    if (this.#enrolled.size < this.#capacity) {
      this.#enrolled.set(learnerId, this.#nextSequence++);
      return { ok: true, code: 'enrolled', learnerId, enrolledCount: this.#enrolled.size };
    }
    this.#waitlist.push({ learnerId, sequence: this.#nextSequence++ });
    return { ok: true, code: 'waitlisted', learnerId, position: this.#waitlist.length };
  }

  drop(learnerId) {
    if (!this.#validLearnerId(learnerId)) return this.#invalidLearner();
    if (!this.#enrolled.has(learnerId)) {
      return { ok: false, code: 'not_enrolled', learnerId, message: 'Learner is not enrolled; no drop was made' };
    }
    this.#enrolled.delete(learnerId);
    const promoted = this.#promoteNextEligible();
    return {
      ok: true,
      code: 'dropped',
      learnerId,
      promotedLearnerId: promoted?.learnerId ?? null,
      skippedLearnerIds: promoted?.skippedLearnerIds ?? [],
      enrolledCount: this.#enrolled.size,
      availableSeats: this.#capacity - this.#enrolled.size
    };
  }

  snapshot() {
    return {
      capacity: this.#capacity,
      availableSeats: this.#capacity - this.#enrolled.size,
      enrolled: [...this.#enrolled.entries()]
        .sort((a, b) => a[1] - b[1])
        .map(([learnerId]) => learnerId),
      waitlist: this.#waitlist.map(({ learnerId }) => learnerId)
    };
  }

  #promoteNextEligible() {
    const skippedLearnerIds = [];
    while (this.#waitlist.length > 0) {
      const candidate = this.#waitlist.shift();
      if (this.#isEligible(candidate.learnerId)) {
        this.#enrolled.set(candidate.learnerId, candidate.sequence);
        return { learnerId: candidate.learnerId, skippedLearnerIds };
      }
      // Policy: remove ineligible entries when encountered; do not block the seat.
      skippedLearnerIds.push(candidate.learnerId);
    }
    return skippedLearnerIds.length ? { learnerId: null, skippedLearnerIds } : null;
  }

  #isEligible(learnerId) {
    return this.#learners.get(learnerId)?.has(this.#prerequisite) ?? false;
  }

  #positionOf(learnerId) {
    return this.#waitlist.findIndex((entry) => entry.learnerId === learnerId) + 1;
  }

  #validLearnerId(learnerId) {
    return typeof learnerId === 'string' && learnerId.trim() !== '';
  }

  #invalidLearner() {
    return { ok: false, code: 'invalid_learner', message: 'learnerId must be a non-empty string' };
  }
}
