import { EnrollmentService } from './enrollment-service.js';

const service = new EnrollmentService({ capacity: 1, prerequisite: 'INTRO-101' });
for (const learnerId of ['learner-1', 'learner-2']) {
  service.registerLearner({ learnerId, completedCourses: ['INTRO-101'] });
}
console.log(service.enroll('learner-1'));
console.log(service.enroll('learner-2'));
console.log(service.drop('learner-1'));
console.log(service.snapshot());
