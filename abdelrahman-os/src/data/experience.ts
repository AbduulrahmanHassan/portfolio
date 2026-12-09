import type { ExperienceEntry } from './schema';

export const experience: ExperienceEntry[] = [
  {
    id: 'action-training',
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
];
