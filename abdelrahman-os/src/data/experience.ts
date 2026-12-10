import { selectedClients } from './clients';
import type { ExperienceEntry } from './schema';

export { selectedClients };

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
      'Related simulation work includes VR Firefighting Training, VR Driving Simulation, Hazard Hunt XR, and HazardFactory.',
    ],
    organizations: [...selectedClients],
    projectIds: ['firefighting', 'driving', 'hazard-hunt', 'hazard-factory'],
  },
];
