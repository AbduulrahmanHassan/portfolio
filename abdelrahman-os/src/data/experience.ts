import type { ExperienceItem } from './types';

export const experience: ExperienceItem[] = [
  {
    id: 'action-training',
    kind: 'Work',
    title: 'XR Developer',
    organization: 'Action Training Academy',
    period: 'July 2022 – September 2026',
    place: 'Hybrid',
    summary:
      'Developed VR safety training applications simulating real-world scenarios, with interactive modules for hazard awareness, emergency response, and safe procedures.',
    points: [
      'The resume gives this as the description of the role. It does not list separate clients, a team size, or metrics.',
      'The firefighting, driving, and hazard simulations in the archive cover the same subjects. The resume lists the job and those projects separately, so they are linked here as related archive work rather than as named academy deliverables.',
    ],
    projectIds: ['firefighting', 'driving', 'hazard-hunt'],
  },
  {
    id: 'iti',
    kind: 'Education',
    title: '9-Month Diploma, Interactive Media & Game Development Academy',
    organization: 'Information Technology Institute (ITI)',
    period: 'October 2025 – September 2026',
    place: 'Smart Village, Egypt',
    summary: 'Diploma listed on the resume.',
    points: [
      'SUBJECT NULL is dated February 2026, inside this period. The resume does not explicitly call the game a course assignment.',
    ],
    projectIds: ['subject-null'],
  },
  {
    id: 'shorouk',
    kind: 'Education',
    title: 'Bachelor of Communication and Computer Engineering',
    organization: 'El Shorouk Academy',
    period: '2020 – 2025',
    place: 'Cairo, Egypt',
    summary: 'Grade listed on the resume: Fair.',
    points: [],
    projectIds: [],
  },
];
