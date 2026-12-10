import type { ExperienceEntry } from './schema';

/** Standardized public display names for selected clients. */
export const selectedClients = [
  'General Motors',
  'Danone',
  'Nestlé',
  'Cairo Petroleum',
  'Amazon',
  "L'Oréal",
  'Weatherford',
  'Coca-Cola',
] as const;

export const experience: ExperienceEntry[] = [
  {
    id: 'xr-freelance',
    title: 'XR Developer',
    organization: 'Freelance',
    period: 'July 2022 – September 2026',
    place: 'Hybrid',
    summary:
      'Developed immersive VR applications and interactive training simulations, creating realistic scenarios for workplace safety, hazard awareness, emergency response, and practical employee training.',
    points: [
      'Built interactive VR modules covering hazard identification, firefighting, emergency response, defensive driving, and safe working procedures.',
      'Delivered scenario-based training experiences used in employee programs for major organizations.',
      'Related simulation work includes VR Firefighting Training, VR Driving Simulation, and Hazard Hunt XR.',
    ],
    organizations: [...selectedClients],
    projectIds: ['firefighting', 'driving', 'hazard-hunt'],
  },
];
