import type { ProjectEntry } from './schema';

/**
 * Add a project by copying an object below or the template in docs/NEW_PROJECT_TEMPLATE.md.
 * Put images in public/assets/projects/<slug>/.
 * Categories drive where the project appears (My Projects, XR Laboratory, Game Studio, search).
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
    role: 'Developed fire behavior systems, task objectives, equipment interaction, environments, and guided safety workflows.',
    technologies: ['Unity', 'C#'],
    features: [
      'Realistic fire behavior',
      'Task-based objectives',
      'Equipment interaction',
      'Immersive training environments',
      'Guided safety and emergency-response workflows',
    ],
    development: [
      'Built in Unity with C#, focusing on fire behavior, objectives, equipment interaction, and guided training flow.',
    ],
    outcomes: ['Supports training on safety procedures and emergency response.'],
    thumbnail: '/assets/projects/vr-firefighting/thumbnail.jpg',
    cover: '/assets/projects/vr-firefighting/cover.jpg',
    screenshots: [
      {
        src: '/assets/projects/vr-firefighting/screenshots/01.jpg',
        caption: 'Firefighting training showreel still.',
      },
      { src: '/assets/projects/vr-firefighting/screenshots/02.jpg', caption: 'Firefighting training still.' },
      { src: '/assets/projects/vr-firefighting/screenshots/03.jpg', caption: 'Firefighting training still.' },
      { src: '/assets/projects/vr-firefighting/screenshots/04.jpg', caption: 'Firefighting training still.' },
      { src: '/assets/projects/vr-firefighting/screenshots/05.jpg', caption: 'Firefighting training still.' },
      { src: '/assets/projects/vr-firefighting/screenshots/06.jpg', caption: 'Firefighting training still.' },
      { src: '/assets/projects/vr-firefighting/screenshots/07.jpg', caption: 'Firefighting training still.' },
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
    role: 'Built the simulation systems, including vehicle controls, physics, input, camera handling, environment interaction, scenarios, and performance work.',
    technologies: ['Unity', 'C#'],
    features: [
      'Interactive vehicle controls',
      'Responsive physics',
      'Player input systems',
      'Camera handling',
      'Environment interaction',
      'Safety, navigation, and decision-making scenarios',
      'Real-time performance optimization',
    ],
    development: [
      'Implemented controls, physics, input, camera handling, environment interaction, and real-time performance tuning in Unity.',
    ],
    outcomes: ['Supports realistic driving behavior for safety, navigation, and decision-making training.'],
    thumbnail: '/assets/projects/vr-driving/thumbnail.jpg',
    cover: '/assets/projects/vr-driving/cover.jpg',
    screenshots: [
      {
        src: '/assets/projects/vr-driving/screenshots/01.jpg',
        caption: 'Map selection screen from the driving simulation.',
      },
      { src: '/assets/projects/vr-driving/screenshots/02.jpg', caption: 'Driving simulation still.' },
      { src: '/assets/projects/vr-driving/screenshots/03.jpg', caption: 'Driving simulation still.' },
      { src: '/assets/projects/vr-driving/screenshots/04.jpg', caption: 'Driving simulation still.' },
      { src: '/assets/projects/vr-driving/screenshots/05.jpg', caption: 'Driving simulation still.' },
      { src: '/assets/projects/vr-driving/screenshots/06.jpg', caption: 'Driving simulation still.' },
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
    role: 'Created the application systems for scenario-based gameplay, object interaction, detection logic, and guided user flow.',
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
    development: [
      'Focused on scenario design, object interaction, detection logic, and a guided flow for safety awareness.',
    ],
    outcomes: ['Reinforces safety awareness and decision-making through interactive hazard scenarios.'],
    thumbnail: '/assets/projects/hazard-hunt/thumbnail.jpg',
    cover: '/assets/projects/hazard-hunt/cover.jpg',
    screenshots: [
      {
        src: '/assets/projects/hazard-hunt/screenshots/01.jpg',
        caption: 'Hazard Hunt showreel still.',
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
      'A short VR game built with a team in under six days. A story about identity told through three vision states: Physical, Observer, and Shadow.',
    description: [
      'In under six days, the team built an independent short title called SUBJECT NULL.',
      'The narrative centers on Arthur, a hospice patient whose mind fabricates a high-stakes sci-fi escape mission to cope with the reality of his final moments. You are not escaping a facility; you are finding a way to let go.',
      'Responsibilities included level and puzzle design, dialogue, and soundscape direction, with teammates bringing the production to life.',
      'The core gameplay loop uses three vision states: Physical, Observer, and Shadow.',
    ],
    role: 'Team project — level and puzzle design, dialogue, and soundscape.',
    technologies: ['Unity', 'C#'],
    features: ['Physical vision state', 'Observer vision state', 'Shadow vision state'],
    development: [
      'Produced as a six-day team short title in February 2026.',
      'Focused on level design, puzzles, dialogue, and soundscape.',
    ],
    outcomes: ['Completed as a short VR title in under six days.'],
  },
  {
    id: 'hazard-factory',
    slug: 'hazard-factory',
    name: 'HazardFactory',
    showreelTitle: 'HazardFactory',
    categories: ['showreel'],
    summary: 'Showreel footage for HazardFactory, a workplace-hazard themed experience.',
    description: [
      'HazardFactory is presented here as showreel footage alongside related safety-training work.',
    ],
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
  {
    id: 'grand-theft-khashab',
    slug: 'grand-theft-khashab',
    name: 'Grand Theft Khashab',
    showreelTitle: 'Dumyat VR',
    categories: ['game', 'xr'],
    summary:
      'An immersive VR experience inspired by Damietta, Egypt — carpentry, fishing, shipbuilding, and AI conversations that bring local culture to life.',
    description: [
      'An interactive VR experience inspired by the real city of Damietta, Egypt.',
      'Features hands-on carpentry activities (cutting, painting, gluing, and blueprint-based assembly), a realistic fishing experience in Ras El Bar, AI-powered conversations in Arabic and English for selling fish, and an interactive shipbuilding activity.',
      'Combines realistic environments, immersive VR interactions, and AI technology to bring Damietta’s culture and heritage to life.',
    ],
    features: [
      'Carpentry activities: cutting, painting, gluing, and blueprint-based assembly',
      'Fishing experience in Ras El Bar',
      'AI conversations in Arabic and English for selling fish',
      'Interactive shipbuilding',
    ],
    thumbnail: '/assets/projects/grand-theft-khashab/thumbnail.jpg',
    cover: '/assets/projects/grand-theft-khashab/cover.jpg',
    screenshots: [
      { src: '/assets/projects/grand-theft-khashab/screenshots/01.jpg', caption: 'Gameplay still.' },
      { src: '/assets/projects/grand-theft-khashab/screenshots/02.jpg', caption: 'Gameplay still.' },
      { src: '/assets/projects/grand-theft-khashab/screenshots/03.jpg', caption: 'Gameplay still.' },
      { src: '/assets/projects/grand-theft-khashab/screenshots/04.jpg', caption: 'Gameplay still.' },
      { src: '/assets/projects/grand-theft-khashab/screenshots/05.jpg', caption: 'Gameplay still.' },
    ],
    videos: [
      {
        type: 'file',
        src: '/assets/projects/grand-theft-khashab/videos/gameplay.mp4',
        poster: '/assets/projects/grand-theft-khashab/cover.jpg',
        duration: 42,
        aspect: 16 / 9,
      },
      {
        type: 'vimeo',
        vimeoId: '1254215999',
        aspect: 16 / 9,
      },
    ],
    links: [{ label: 'Watch on Vimeo', href: 'https://vimeo.com/1254215999' }],
  },
];
