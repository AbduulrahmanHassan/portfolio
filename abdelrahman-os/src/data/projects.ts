import type { CategoryId, Project } from './types';
import { vimeoWatch } from '../utils/format';

export const categories: { id: CategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'All work' },
  { id: 'xr', label: 'XR / VR' },
  { id: 'simulation', label: 'Simulations' },
  { id: 'game', label: 'Games' },
  { id: 'showreel', label: 'Showreel' },
];

const video = (
  vimeoId: string,
  hash: string,
  duration: number,
  aspect: number,
) => ({
  vimeoId,
  hash,
  duration,
  aspect,
  uploaded: '18 Sep 2026',
});

export const projects: Project[] = [
  {
    id: 'firefighting',
    name: 'VR Firefighting Training Simulation',
    showreelTitle: 'fire fighting',
    categories: ['xr', 'simulation', 'showreel'],
    summary:
      'An interactive VR training experience that simulates firefighting scenarios, equipment handling, and emergency procedure workflows.',
    overview: [
      'Developed an interactive VR training experience simulating real-world firefighting scenarios.',
      'Implemented realistic fire behavior, task-based objectives, and user interactions for handling equipment.',
      'Designed immersive environments and guided workflows to train users on safety procedures and emergency response.',
    ],
    role: 'Described on the resume in the first person as work he developed: fire behavior, task objectives, equipment interaction, environments, and guided safety workflows. A team size is not stated.',
    technologies: ['Unity', 'C#'],
    features: [
      'Realistic fire behavior',
      'Task-based objectives',
      'User interactions for handling equipment',
      'Immersive environments',
      'Guided workflows for safety procedures and emergency response',
    ],
    footage: ['Still taken from the firefighting showreel video.'],
    development: [
      'The resume and the Vimeo description match: Unity and C#, with the work focused on fire behavior, objectives, equipment interaction, and guided training flow.',
    ],
    outcomes: [
      'The stated purpose is training users on safety procedures and emergency response.',
    ],
    thumbnail: '/media/fire-fighting.jpg',
    video: video('1227961050', 'b440cd221d', 275, 426 / 240),
    links: [],
  },
  {
    id: 'driving',
    name: 'VR Driving Simulation',
    showreelTitle: 'DrivingSim',
    categories: ['xr', 'simulation', 'showreel'],
    summary:
      'A real-time driving simulation with vehicle controls, responsive physics, and scenarios built around safety, navigation, and decision-making.',
    overview: [
      'Built a real-time driving simulation with interactive vehicle controls and responsive physics.',
      'Implemented player input systems, camera handling, and environment interaction to simulate realistic driving behavior.',
      'Designed scenarios focused on safety, navigation, and decision-making within immersive environments.',
      'Optimized performance for smooth real-time simulation.',
    ],
    role: 'Described on the resume in the first person as the person who built the simulation, input, camera handling, environment interaction, scenarios, and performance work. A team size is not stated.',
    technologies: ['Unity', 'C#'],
    features: [
      'Interactive vehicle controls',
      'Responsive physics',
      'Player input systems',
      'Camera handling',
      'Environment interaction',
      'Scenarios focused on safety, navigation, and decision-making',
      'Performance work for smooth real-time simulation',
    ],
    footage: [
      'The showreel still is a map selection screen. The readable title is “Choose Your Map”.',
      'Visible entries on that screen: City Drive and Desert Highway.',
      'Visible labels on that screen: Crosswalks, Heavy Trucks, and Animals.',
    ],
    development: [
      'The resume describes implementation of controls, physics, input, camera handling, environment interaction, and real-time performance.',
    ],
    outcomes: [
      'The stated purpose is realistic driving behavior for safety, navigation, and decision-making.',
    ],
    thumbnail: '/media/driving-sim.jpg',
    video: video('1227959277', '16a0214d34', 158, 426 / 240),
    links: [],
  },
  {
    id: 'hazard-hunt',
    name: 'Hazard Hunt XR Experience',
    showreelTitle: 'Hazard Hunt',
    categories: ['xr', 'simulation', 'showreel'],
    summary:
      'A VR application where users identify and assess workplace hazards, with scenario-based gameplay, feedback, and guided interaction.',
    overview: [
      'Created an interactive VR application where users identify and assess workplace hazards in a simulated environment.',
      'Designed scenario-based gameplay with multiple hazard types and feedback systems.',
      'Implemented object interaction, detection logic, and guided user flow to reinforce safety awareness and decision-making skills.',
    ],
    role: 'Described on the resume in the first person as the person who created the application, scenario-based gameplay, interaction, detection logic, and guided flow. A team size is not stated.',
    technologies: ['Unity', 'C#'],
    features: [
      'Workplace hazard identification and assessment',
      'Scenario-based gameplay',
      'Multiple hazard types',
      'Feedback systems',
      'Object interaction',
      'Detection logic',
      'Guided user flow',
    ],
    footage: ['Still taken from the Hazard Hunt showreel video.'],
    development: [
      'The resume describes scenario-based gameplay, object interaction, detection logic, and a guided flow aimed at safety awareness.',
    ],
    outcomes: [
      'The stated purpose is to reinforce safety awareness and decision-making.',
    ],
    thumbnail: '/media/hazard-hunt.jpg',
    video: video('1227963360', '90df134283', 90, 1),
    links: [],
  },
  {
    id: 'subject-null',
    name: 'SUBJECT NULL',
    categories: ['game', 'xr'],
    summary:
      'A short VR game built with a team in under six days. The resume frames it as a story about identity, told through three vision states.',
    overview: [
      'In under six days, the team built an independent short title called SUBJECT NULL. The resume refers to gameplay footage. No video file for this project is stored in the portfolio archive.',
      'The game tackles identity. The narrative centers on Arthur, a hospice patient whose mind fabricates a high-stakes sci-fi escape mission to cope with the reality of his final moments. You are not escaping a facility; you are finding a way to let go.',
      'The resume describes taking responsibility for designing every level and puzzle, writing the dialogue, and curating the soundscape, and says teammates executed the vision.',
      'The core gameplay loop uses three vision states: Physical, Observer, and Shadow.',
    ],
    role: 'Team project. The resume describes level and puzzle design, dialogue, and the soundscape, and credits teammates with bringing the game to life. It does not list individual titles for the rest of the team.',
    technologies: ['Unity', 'C#'],
    features: [
      'Physical vision state',
      'Observer vision state',
      'Shadow vision state',
    ],
    footage: [],
    development: [
      'Dated February 2026 on the resume, which falls inside the listed ITI diploma period (October 2025 – September 2026). The resume does not explicitly call the game a course assignment.',
      'The resume presents it as a six-day team production and names level design, puzzles, dialogue, and soundscape as the responsibilities in that account.',
    ],
    outcomes: ['Built as a short title in February 2026, in under six days.'],
    period: 'February 2026',
    links: [],
  },
  {
    id: 'hazard-factory',
    name: 'HazardFactory',
    showreelTitle: 'HazardFactory',
    categories: ['showreel'],
    summary:
      'A showreel video titled HazardFactory. The portfolio does not include a written description, tool list, or role for it.',
    overview: [
      'HazardFactory is one of the four videos in the arcade showreel, uploaded with Hazard Hunt.',
      'The video has no description in the portfolio or on its Vimeo record. This archive does not invent a scenario, tool list, or responsibility for it.',
    ],
    role: 'Not stated in the archive.',
    technologies: [],
    features: [],
    footage: ['The hosted poster frame for this video is blank, so the player opens on the video itself.'],
    development: [],
    outcomes: [],
    video: video('1227963361', '8f03c2e299', 87, 1),
    links: [],
  },
];

for (const project of projects) {
  if (!project.video) continue;
  project.links.push({
    label: 'Watch on Vimeo',
    href: vimeoWatch(project.video.vimeoId, project.video.hash),
  });
}

export function projectById(id: string | undefined): Project | undefined {
  return projects.find((project) => project.id === id);
}

export function projectsIn(...ids: CategoryId[]): Project[] {
  return projects.filter((project) => ids.some((id) => project.categories.includes(id)));
}
