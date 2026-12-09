import type { Skill } from './types';

const resume = 'Resume' as const;
const biography = 'Biography' as const;

let skillSerial = 0;

function listed(name: string, group: string, projectIds: string[] = [], source: Skill['source'] = resume): Skill {
  skillSerial += 1;
  const slug = `${group}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const linked = projectIds.length
    ? ' The linked records are the portfolio projects whose write-ups connect to this skill.'
    : ' No project write-up in this archive describes it in use.';
  return {
    id: `${slug}-${skillSerial}`,
    name,
    group,
    source,
    note: `Listed under ${group} on the resume.${linked}`,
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
  listed('C#', 'Programming', unityProjects),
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
    source: biography,
    note: 'Named in the biography and listed with C# on the resume project entries for the VR simulations and SUBJECT NULL.',
    projectIds: unityProjects,
  },
  {
    id: 'vuforia',
    name: 'Vuforia',
    group: 'XR tools',
    source: biography,
    note: 'The biography names Vuforia as a tool for integrating real-world interactions. No project write-up assigns it to a specific title.',
    projectIds: [],
  },
  {
    id: 'ar-vr',
    name: 'AR / VR applications',
    group: 'XR tools',
    source: biography,
    note: 'The biography describes hands-on work building interactive AR/VR applications, scenario-based experiences, and real-time environments.',
    projectIds: unityProjects,
  },
  {
    id: 'interaction-flows',
    name: 'Animation and interaction flows',
    group: 'XR tools',
    source: biography,
    note: 'The biography says he implements animations and user interaction flows. Individual project notes do not break that work out further.',
    projectIds: [],
  },

  {
    id: 'arabic',
    name: 'Arabic',
    group: 'Languages',
    source: resume,
    note: 'Native. Listed on the resume.',
    projectIds: [],
  },
  {
    id: 'english',
    name: 'English',
    group: 'Languages',
    source: resume,
    note: 'Good. Listed on the resume.',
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
