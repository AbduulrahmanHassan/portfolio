import type { ProjectEntry } from './schema';

/**
 * Add a project by copying one of these objects.
 * Put images in public/assets/projects/<slug>/.
 * See docs/UPDATE_GUIDE.md.
 */
export const projectEntries: ProjectEntry[] = [
  {
    id: 'firefighting',
    slug: 'vr-firefighting',
    name: 'VR Firefighting Training Simulation',
    showreelTitle: 'fire fighting',
    categories: ['xr', 'simulation', 'showreel'],
    featured: true,
    summary:
      'An interactive VR training experience that simulates firefighting scenarios, equipment handling, and emergency procedure workflows.',
    description: [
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
    outcomes: ['The stated purpose is training users on safety procedures and emergency response.'],
    thumbnail: '/assets/projects/vr-firefighting/thumbnail.jpg',
    cover: '/assets/projects/vr-firefighting/cover.jpg',
    screenshots: [
      {
        src: '/assets/projects/vr-firefighting/screenshots/01.jpg',
        caption: 'Still from the firefighting showreel.',
      },
    ],
    videos: [
      {
        type: 'vimeo',
        vimeoId: '1227961050',
        hash: 'b440cd221d',
        duration: 275,
        aspect: 426 / 240,
        uploaded: '18 Sep 2026',
      },
    ],
    links: [{ label: 'Watch on Vimeo', href: 'https://vimeo.com/1227961050/b440cd221d' }],
  },
  {
    id: 'driving',
    slug: 'vr-driving',
    name: 'VR Driving Simulation',
    showreelTitle: 'DrivingSim',
    categories: ['xr', 'simulation', 'showreel'],
    summary:
      'A real-time driving simulation with vehicle controls, responsive physics, and scenarios built around safety, navigation, and decision-making.',
    description: [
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
    outcomes: ['The stated purpose is realistic driving behavior for safety, navigation, and decision-making.'],
    thumbnail: '/assets/projects/vr-driving/thumbnail.jpg',
    cover: '/assets/projects/vr-driving/cover.jpg',
    screenshots: [
      {
        src: '/assets/projects/vr-driving/screenshots/01.jpg',
        caption: 'Map selection still from the driving showreel.',
      },
    ],
    videos: [
      {
        type: 'vimeo',
        vimeoId: '1227959277',
        hash: '16a0214d34',
        duration: 158,
        aspect: 426 / 240,
        uploaded: '18 Sep 2026',
      },
    ],
    links: [{ label: 'Watch on Vimeo', href: 'https://vimeo.com/1227959277/16a0214d34' }],
  },
  {
    id: 'hazard-hunt',
    slug: 'hazard-hunt',
    name: 'Hazard Hunt XR Experience',
    showreelTitle: 'Hazard Hunt',
    categories: ['xr', 'simulation', 'showreel'],
    summary:
      'A VR application where users identify and assess workplace hazards, with scenario-based gameplay, feedback, and guided interaction.',
    description: [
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
    outcomes: ['The stated purpose is to reinforce safety awareness and decision-making.'],
    thumbnail: '/assets/projects/hazard-hunt/thumbnail.jpg',
    cover: '/assets/projects/hazard-hunt/cover.jpg',
    screenshots: [
      {
        src: '/assets/projects/hazard-hunt/screenshots/01.jpg',
        caption: 'Still from the Hazard Hunt showreel.',
      },
    ],
    videos: [
      {
        type: 'vimeo',
        vimeoId: '1227963360',
        hash: '90df134283',
        duration: 90,
        aspect: 1,
        uploaded: '18 Sep 2026',
      },
    ],
    links: [{ label: 'Watch on Vimeo', href: 'https://vimeo.com/1227963360/90df134283' }],
  },
  {
    id: 'subject-null',
    slug: 'subject-null',
    name: 'SUBJECT NULL',
    categories: ['game', 'xr'],
    period: 'February 2026',
    status: 'Short title',
    quote: 'You are not escaping a facility; you are finding a way to let go.',
    summary:
      'A short VR game built with a team in under six days. The resume frames it as a story about identity, told through three vision states.',
    description: [
      'In under six days, the team built an independent short title called SUBJECT NULL. The resume refers to gameplay footage. No video file for this project is stored in the portfolio archive.',
      'The game tackles identity. The narrative centers on Arthur, a hospice patient whose mind fabricates a high-stakes sci-fi escape mission to cope with the reality of his final moments. You are not escaping a facility; you are finding a way to let go.',
      'The resume describes taking responsibility for designing every level and puzzle, writing the dialogue, and curating the soundscape, and says teammates executed the vision.',
      'The core gameplay loop uses three vision states: Physical, Observer, and Shadow.',
    ],
    role: 'Team project. The resume describes level and puzzle design, dialogue, and the soundscape, and credits teammates with bringing the game to life. It does not list individual titles for the rest of the team.',
    technologies: ['Unity', 'C#'],
    features: ['Physical vision state', 'Observer vision state', 'Shadow vision state'],
    development: [
      'Dated February 2026 on the resume, which falls inside the listed ITI diploma period (October 2025 – September 2026). The resume does not explicitly call the game a course assignment.',
      'The resume presents it as a six-day team production and names level design, puzzles, dialogue, and soundscape as the responsibilities in that account.',
    ],
    outcomes: ['Built as a short title in February 2026, in under six days.'],
  },
  {
    id: 'hazard-factory',
    slug: 'hazard-factory',
    name: 'HazardFactory',
    showreelTitle: 'HazardFactory',
    categories: ['showreel'],
    summary:
      'A showreel video titled HazardFactory. The portfolio does not include a written description, tool list, or role for it.',
    description: [
      'HazardFactory is one of the four videos in the arcade showreel, uploaded with Hazard Hunt.',
      'The video has no description in the portfolio or on its Vimeo record. This archive does not invent a scenario, tool list, or responsibility for it.',
    ],
    footage: ['The hosted poster frame for this video is blank, so the player opens on the video itself.'],
    videos: [
      {
        type: 'vimeo',
        vimeoId: '1227963361',
        hash: '8f03c2e299',
        duration: 87,
        aspect: 1,
        uploaded: '18 Sep 2026',
      },
    ],
    links: [{ label: 'Watch on Vimeo', href: 'https://vimeo.com/1227963361/8f03c2e299' }],
  },
];
