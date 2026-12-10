import type { Skill } from './types';

let skillSerial = 0;

function listed(name: string, group: string, projectIds: string[] = [], note = ''): Skill {
  skillSerial += 1;
  const slug = `${group}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {
    id: `${slug}-${skillSerial}`,
    name,
    group,
    source: 'Resume',
    note,
    projectIds,
  };
}

const sims = ['firefighting', 'driving', 'hazard-hunt'];
const unityProjects = [...sims, 'subject-null'];

export const skillGroups = [
  'Programming',
  'Game development',
  'XR tools',
  'Languages',
  'Personal skills',
] as const;

export const skills: Skill[] = [
  listed('C#', 'Programming', unityProjects, 'Primary language for Unity gameplay and XR systems.'),
  listed('C++', 'Programming'),
  listed('Object-Oriented Programming (OOP)', 'Programming'),
  listed('Design Patterns', 'Programming'),
  listed('Data Structures & Algorithms', 'Programming'),
  listed('Event-Driven Architecture', 'Programming'),
  listed('Version Control (Git)', 'Programming'),
  listed('API Integration', 'Programming'),

  listed('Gameplay Programming', 'Game development', ['subject-null', 'hazard-hunt']),
  listed('Game Mechanics & Systems', 'Game development', ['subject-null', 'hazard-hunt']),
  listed('Combat Systems', 'Game development'),
  listed('Enemy AI', 'Game development'),
  listed('UI/UX Implementation', 'Game development'),
  listed('Game State Management', 'Game development'),
  listed('Level Design', 'Game development', ['subject-null']),
  listed('Game Optimization', 'Game development', ['driving']),
  listed('Debugging & Profiling', 'Game development'),

  {
    id: 'unity',
    name: 'Unity',
    group: 'XR tools',
    source: 'Biography',
    note: 'Main engine for VR training simulations and game prototypes.',
    projectIds: unityProjects,
  },
  {
    id: 'vuforia',
    name: 'Vuforia',
    group: 'XR tools',
    source: 'Biography',
    note: 'Used for real-world interaction and AR integration.',
    projectIds: [],
  },
  {
    id: 'ar-vr',
    name: 'AR / VR applications',
    group: 'XR tools',
    source: 'Biography',
    note: 'Interactive AR/VR applications, scenario-based experiences, and real-time environments.',
    projectIds: unityProjects,
  },
  {
    id: 'interaction-flows',
    name: 'Animation and interaction flows',
    group: 'XR tools',
    source: 'Biography',
    note: 'User interaction flows and animation support for immersive experiences.',
    projectIds: [],
  },

  {
    id: 'arabic',
    name: 'Arabic',
    group: 'Languages',
    source: 'Resume',
    note: 'Native.',
    projectIds: [],
  },
  {
    id: 'english',
    name: 'English',
    group: 'Languages',
    source: 'Resume',
    note: 'Good.',
    projectIds: [],
  },

  listed('Communication', 'Personal skills'),
  listed('Teamwork', 'Personal skills'),
  listed('Problem-Solving', 'Personal skills'),
  listed('Time Management', 'Personal skills'),
];

export function skillsIn(group: string): Skill[] {
  return skills.filter((skill) => skill.group === group);
}
