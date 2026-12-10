import type { ExperienceEntry } from './schema';

export const experience: ExperienceEntry[] = [
  {
    id: 'action-training',
    title: 'XR Developer',
    organization: 'Action Training Academy',
    period: 'July 2022 – September 2026',
    place: 'Hybrid',
    summary:
      'Developed interactive VR safety-training applications and immersive simulations for employee training programs involving major international companies and organizations. Created realistic training scenarios covering workplace hazard awareness, firefighting, emergency response, defensive driving, and safe working procedures.',
    points: [
      'Developed immersive VR training applications simulating real-world workplace situations and safety challenges.',
      'Created interactive training modules covering hazard identification, firefighting, emergency response, defensive driving, and safe working procedures.',
      'Contributed to employee training experiences for organizations including General Motors, Danone, Nestlé, Cairo Petroleum, Amazon, L\'Oréal Egypt, Weatherford, and Coca-Cola (Atlanta), among others.',
      'Focused on making safety education more engaging through interactive simulations, realistic scenarios, and practical learning experiences.',
    ],
    organizations: [
      'General Motors',
      'Danone',
      'Nestlé',
      'Cairo Petroleum',
      'Amazon',
      "L'Oréal Egypt",
      'Weatherford',
      'Coca-Cola (Atlanta)',
    ],
    projectIds: ['firefighting', 'driving', 'hazard-hunt'],
  },
];
