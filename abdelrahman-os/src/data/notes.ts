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
    body: 'Project showreels live in My Projects. The CV PDF is in My Resume. This bin keeps a few desktop notes.',
  },
  {
    id: 'bin-dev',
    name: 'developer-note.txt',
    body: 'Abdelrahman Hassan · Elobour City, Cairo · Game Developer and XR Developer.',
  },
  {
    id: 'bin-signal',
    name: 'signal.wallpaper',
    body: 'Open this file to switch the wallpaper to Signal. Change it back any time in Settings.',
    action: 'wallpaper',
  },
];

export const subjectNullLine =
  'You are not escaping a facility; you are finding a way to let go.';
