# How to update Abdelrahman OS

You do not need to edit the window, desktop, or button code. Portfolio text and media live in `src/data/`. Images and the resume live in `public/assets/`.

The app reads those files when it starts. A change is visible after you save and refresh the local site. Visitors of the published site see it only after that new version is published.

## Run it on your computer

From the `abdelrahman-os` folder:

```bash
npm install
npm run dev
```

Open the local address printed in the terminal (it looks like `http://127.0.0.1:5173`).

`npm run build` checks that image paths exist and builds the site. If a path is wrong, the terminal says which project and which file.

## Publish the changes

Commit the files you changed and merge them into `main`. The site at the repository root is this app: the host builds `abdelrahman-os` and publishes that. There is no separate arcade site to edit.

A wallpaper you upload inside Settings is stored only in that browser. It is not the wallpaper other people see. To change the wallpaper for everyone, follow “Change the default wallpaper” below.

---

## Change your name or title

Open `src/data/profile.ts`.

```ts
displayName: 'Abdelrahman Hassan',
title: 'Game Developer · XR Developer',
desktopSubtitle: 'Game Developer | XR Developer',
```

`displayName` is the name in About, Start, and Experience. `title` is the line under your name. `desktopSubtitle` is the small line on the desktop.

## Update your introduction

In the same file:

- `intro` is the short paragraph in About and Contact.
- `about` is the longer biography.
- `location`, `nationality`, `birth`, `status`, and `interests` are the profile facts.

Save the file and refresh.

## Change your profile picture

1. Put the image in `public/assets/profile/`. Example: `public/assets/profile/portrait.jpg`.
2. Use a `.jpg`, `.jpeg`, `.png`, or `.webp` file.
3. In `src/data/profile.ts` set:

```ts
photo: '/assets/profile/portrait.jpg',
```

Leave `photo` as `''` to keep the AH monogram. The path must start with `/assets/`.

## Add a project

Use the copy-paste guide in **`docs/NEW_PROJECT_TEMPLATE.md`**.

Short version:

1. Create `public/assets/projects/<slug>/` with thumbnail, cover, screenshots, and optional videos.
2. Copy a full example object into `src/data/projects.ts` (`id` and `slug` must be unique; `slug` matches the folder).
3. Save and refresh. My Projects, My Computer, XR Laboratory, Game Studio, Art Studio, search, and project detail pages update from that single entry.

`categories` can include `xr`, `simulation`, `game`, and `showreel`. Set `featured: true` to lead My Projects. Omit fields you do not have — empty sections stay hidden.

## Remove a project

Delete its object from `projectEntries` in `src/data/projects.ts`. You can also delete `public/assets/projects/<slug>/`. If a skill or job lists that project id, remove the id from `projectIds` in `src/data/skills.ts` or `src/data/experience.ts`.

## Edit an existing project

Open `src/data/projects.ts`, find the object by its `name` or `id`, and change the text. Refresh. You do not need to edit the project window component.

## Add screenshots

1. Put the image in `public/assets/projects/<slug>/screenshots/`.
2. Add it to that project’s `screenshots` list:

```ts
screenshots: [
  { src: '/assets/projects/vr-driving/screenshots/01.jpg', caption: 'Map selection still from the driving showreel.' },
  { src: '/assets/projects/vr-driving/screenshots/02.jpg', caption: 'A second still.' },
],
```

## Add a video file

Put `gameplay.mp4` or `gameplay.webm` in `public/assets/projects/<slug>/videos/` and set `videos` as in the “Add a project” example. For a hosted Vimeo video, copy the firefighting `videos` block and change the id, hash, and link.

## Update skills

Open `src/data/skills.ts`. Each skill has a `name`, a `group`, an optional professional `note`, and optional `projectIds`.

Groups already used: `Programming`, `Game development`, `XR tools`, `Languages`, `Personal skills`.

Keep notes visitor-facing. Do not mention resumes, sources, or missing data.

To connect a skill to a project, add the project’s `id` (not the slug) to `projectIds`:

```ts
projectIds: ['firefighting', 'my-new-project'],
```

## Add experience

Open `src/data/experience.ts` and copy the Action Training Academy object.

```ts
{
  id: 'studio-name',
  title: 'Your role',
  organization: 'Organization',
  period: 'January 2026 – March 2026',
  place: 'Cairo, Egypt',
  summary: 'What the work was.',
  points: ['A detail you want under the summary.'],
  organizations: ['Example Co'],
  projectIds: ['firefighting'],
},
```

`projectIds` are optional. They become buttons that open those projects.
`organizations` is optional. It renders a clean name strip for training audiences or partners without inventing logos.

## Add education

Open `src/data/education.ts`. Same shape as experience. It shows on the Experience timeline and in About.

## Add a certificate

1. If you have a scan, put it in `public/assets/certificates/`.
2. Open `src/data/certificates.ts` and add:

```ts
{
  id: 'example-certificate',
  name: 'Certificate name',
  issuer: 'Who issued it',
  period: '2026',
  file: '/assets/certificates/example.jpg',
  note: 'Optional note.',
},
```

`file` is optional. The certificate shows in Experience and in My Computer → Certificates.

## Update social links, email, or phone

Open `src/data/socials.ts`.

- `emails` — address, label, and `href` (`mailto:you@example.com`)
- `phone.href` must stay a `tel:` link
- `whatsapp.href` is the `https://wa.me/...` link
- `links` — LinkedIn, GitHub, Behance, and the others

The Contact app, Start menu, terminal `socials` / `contact`, and search all use this file.

## Replace the resume

1. Put the new PDF in `public/assets/resume/`.
2. Open `src/data/resume.ts`:

```ts
export const resume = {
  fileName: 'Abdelrhman_Hassan_Mahmoud_CV.pdf',
  url: '/assets/resume/Abdelrhman_Hassan_Mahmoud_CV.pdf',
};
```

Change both lines to the new file name. The name on the About page (`resumeName` in `profile.ts`) is separate; change that too if the printed name changed.

## Change the default wallpaper

This is the background for every visitor who has not chosen their own in Settings.

1. Put a `.jpg`, `.jpeg`, `.png`, or `.webp` in `public/assets/wallpapers/`.
2. Open `src/data/wallpapers.ts` and add:

```ts
{ id: 'studio', name: 'Studio', src: '/assets/wallpapers/studio.jpg', focusX: 50, focusY: 50 },
```

3. Open `src/data/portfolio.config.ts` and set:

```ts
defaultWallpaperId: 'studio',
```

`defaultWallpaper` in that same file sets fill, focus, brightness, dark overlay, and blur for people who have not customized the desktop.

`focusX` and `focusY` are 0–100. Higher `focusX` keeps the right side of the photo in view when the screen crops it.

Do not use the Signal entry as the default. It stays hidden until someone finds it on the desktop.

Uploading a wallpaper inside the running Settings app does not change this file, and it does not change the site for anyone else.
