export type ArchiveNote = {
  id: string;
  name: string;
  body: string;
  action?: 'wallpaper';
};

export const recycleNotes: ArchiveNote[] = [
  {
    id: 'bin-note',
    name: 'read-me.txt',
    body: 'Nothing in here is trash. The four arcade videos are still the showreel, and the resume PDF lives in Resume. This bin only keeps a few desktop notes.',
  },
  {
    id: 'bin-dev',
    name: 'developer-note.txt',
    body: 'Abdelrahman Hassan. Elobour City, Cairo. Game developer and XR developer. The public archive is Unity and C# work: VR safety simulations, and the team game SUBJECT NULL. This note is a desktop easter egg, not an extra credential.',
  },
  {
    id: 'bin-signal',
    name: 'signal.wallpaper',
    body: 'Open this file to switch the wallpaper to Signal. It is a visual theme, not a project. Change it back any time in Settings.',
    action: 'wallpaper',
  },
];

export const subjectNullLine =
  'You are not escaping a facility; you are finding a way to let go.';
