# Add a new project

You only edit **one data file** and drop assets into one folder. Every app reads from `src/data/projects.ts` automatically.

## 1. Create the asset folder

```text
public/assets/projects/<slug>/
  thumbnail.jpg          # or .webp / .png
  cover.jpg              # optional larger still
  screenshots/
    01.jpg
    02.jpg
  videos/
    gameplay.mp4         # only if you host the file yourself
```

`<slug>` must be lowercase words with hyphens, for example `space-runner`.

## 2. Copy this object into `src/data/projects.ts`

Paste inside the `projectEntries` array. Change every field that matters. Omit optional fields you do not have — empty UI sections stay hidden.

```ts
{
  id: 'space-runner',                 // unique, used in skills / experience links
  slug: 'space-runner',               // must match the folder name
  name: 'Space Runner',
  showreelTitle: 'SpaceRunner',       // optional alternate title
  categories: ['game', '2d'],         // xr | simulation | game | 2d | showreel
  featured: false,                    // true = lead My Projects
  period: 'March 2027',               // optional
  status: 'In progress',              // optional
  quote: 'Optional short line.',      // optional
  clients: ['Acme Corp'],             // optional; verified client display names only
  summary: 'One or two sentences for cards and search.',
  description: [
    'Longer overview paragraph.',
    'Another paragraph if needed.',
  ],
  role: 'What you did on the project.',
  technologies: ['Unity', 'C#'],
  features: ['Feature one', 'Feature two'],
  development: ['Optional process notes.'],
  outcomes: ['Optional result line.'],
  thumbnail: '/assets/projects/space-runner/thumbnail.jpg',
  cover: '/assets/projects/space-runner/cover.jpg',
  screenshots: [
    {
      src: '/assets/projects/space-runner/screenshots/01.jpg',
      caption: 'What the still shows.',
    },
  ],
  // Hosted video file:
  videos: [
    {
      type: 'file',
      src: '/assets/projects/space-runner/videos/gameplay.mp4',
      poster: '/assets/projects/space-runner/cover.jpg',
    },
  ],
  // Or Vimeo instead of a file:
  // videos: [
  //   {
  //     type: 'vimeo',
  //     vimeoId: '123456789',
  //     hash: 'abcdef1234',
  //     duration: 90,
  //     aspect: 16 / 9,
  //     uploaded: '1 Jan 2027',
  //   },
  // ],
  links: [
    { label: 'Repository', href: 'https://github.com/you/space-runner' },
    { label: 'Live demo', href: 'https://example.com/space-runner' },
  ],
},
```

## 3. Save and refresh

The project appears in:

- My Projects (and filters from `categories`)
- My Computer → Projects (and XR / Game folders when categories match)
- XR Laboratory when `categories` includes `xr` or `showreel`
- Game Studio when `categories` includes `game`
- Art Studio when there is a thumbnail or screenshot
- Search
- Project detail windows (same shared layout — no new React page)

## 4. Optional links from experience or skills

If a job or skill should open this project, add the project `id` to `projectIds` in `src/data/experience.ts` or `src/data/skills.ts`.

## 5. Do not invent content

Only write what is true. Skip role, tech, screenshots, or video until you have them.

More editing recipes: `docs/UPDATE_GUIDE.md`.
