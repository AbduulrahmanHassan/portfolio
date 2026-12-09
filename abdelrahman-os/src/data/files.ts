import type { AppId } from './types';
import { apps } from './apps';
import { experience } from './experience';
import { profile, RESUME_FILE } from './profile';
import { projects } from './projects';
import { recycleNotes } from './notes';
import { skillGroups, skillsIn } from './skills';

export type FileAction =
  | { type: 'app'; appId: AppId }
  | { type: 'project'; projectId: string }
  | { type: 'href'; href: string }
  | { type: 'resume' }
  | { type: 'wallpaper' };

export type FsNode = {
  id: string;
  name: string;
  kind: 'folder' | 'file';
  detail?: string;
  body?: string;
  action?: FileAction;
  children?: FsNode[];
};

function file(
  id: string,
  name: string,
  body: string,
  action?: FileAction,
  detail?: string,
): FsNode {
  return { id, name, kind: 'file', body, action, detail };
}

function folder(id: string, name: string, children: FsNode[], detail?: string): FsNode {
  return { id, name, kind: 'folder', children, detail };
}

export function createArchive(): FsNode {
  const projectFiles = projects.map((project) =>
    file(
      `project-${project.id}`,
      `${project.name}.record`,
      project.summary,
      { type: 'project', projectId: project.id },
      project.categories.includes('game') ? 'Game' : project.categories.includes('simulation') ? 'Simulation' : 'Showreel',
    ),
  );

  return folder('root', 'Archive', [
    folder('personal', 'Personal Information', [
      file(
        'identity',
        'identity.txt',
        `${profile.displayName}\nResume name: ${profile.resumeName}\n${profile.title}\n${profile.siteRole}\n${profile.location}\n${profile.nationality}\nBorn ${profile.birth}\n${profile.status}`,
        { type: 'app', appId: 'about' },
        'Profile',
      ),
      file('biography', 'biography.txt', `${profile.intro}\n\n${profile.about}`, { type: 'app', appId: 'about' }, 'Biography'),
      file(
        'education',
        'education.txt',
        experience
          .filter((item) => item.kind === 'Education')
          .map((item) => `${item.title}\n${item.organization}\n${item.period} · ${item.place}\n${item.summary}`)
          .join('\n\n'),
        { type: 'app', appId: 'experience' },
        'Education',
      ),
      file(
        'interests',
        'interests.txt',
        `Interests named in the portfolio introduction:\n${profile.interests.map((item) => `• ${item}`).join('\n')}`,
        { type: 'app', appId: 'about' },
        'Interests',
      ),
    ]),
    folder('projects', 'Projects', projectFiles, `${projects.length} records`),
    folder(
      'games-folder',
      'Game Development',
      [
        file(
          'game-null',
          'SUBJECT NULL.record',
          projects.find((project) => project.id === 'subject-null')?.summary ?? '',
          { type: 'project', projectId: 'subject-null' },
          'Game',
        ),
        file(
          'game-note',
          'hazard-hunt-note.txt',
          'Hazard Hunt is filed as a VR simulation. Its resume text also calls the piece scenario-based gameplay, so a shortcut is kept here.',
          { type: 'project', projectId: 'hazard-hunt' },
          'Note',
        ),
      ],
    ),
    folder(
      'xr-folder',
      'XR Development',
      projects
        .filter((project) => project.categories.includes('xr') || project.id === 'hazard-factory')
        .map((project) =>
          file(
            `xr-${project.id}`,
            `${project.name}.record`,
            project.summary,
            { type: 'project', projectId: project.id },
            project.video ? project.video.uploaded : 'Record',
          ),
        ),
    ),
    folder('art-folder', 'Digital Art', [
      file(
        'art-readme',
        'read-me.txt',
        'No standalone illustrations, pixel art, 3D model files, or graphic design files are stored in this portfolio. Game art and 3D design are named as interests in the introduction. Behance is the external portfolio link. Stills in Art Studio are frames from the showreel videos.',
        { type: 'app', appId: 'art' },
        'Note',
      ),
      file('art-behance', 'Behance.url', profile.links.find((link) => link.id === 'behance')?.href ?? '', {
        type: 'href',
        href: profile.links.find((link) => link.id === 'behance')?.href ?? '',
      }, 'Link'),
      ...projects
        .filter((project) => project.thumbnail)
        .map((project) =>
          file(
            `still-${project.id}`,
            `${project.showreelTitle ?? project.name}.still`,
            `Showreel still for ${project.name}.`,
            { type: 'project', projectId: project.id },
            'Still',
          ),
        ),
    ]),
    folder(
      'experience-folder',
      'Experience',
      experience.map((item) =>
        file(
          `exp-${item.id}`,
          `${item.organization}.record`,
          `${item.title}\n${item.period} · ${item.place}\n\n${item.summary}`,
          { type: 'app', appId: 'experience' },
          item.kind,
        ),
      ),
    ),
    folder(
      'skills-folder',
      'Skills',
      skillGroups.map((group) =>
        file(
          `skills-${group}`,
          `${group}.txt`,
          skillsIn(group).map((skill) => skill.name).join('\n'),
          { type: 'app', appId: 'skills' },
          'Skill group',
        ),
      ),
    ),
    folder('certificates', 'Certificates', [
      file(
        'certificates-readme',
        'read-me.txt',
        'No certificate files are included in this portfolio archive. Education records are in Personal Information and in Experience.',
        { type: 'app', appId: 'experience' },
        'Note',
      ),
    ]),
    folder('resume-folder', 'Resume', [
      file('resume-file', RESUME_FILE, 'Resume PDF included with the portfolio.', { type: 'resume' }, 'PDF'),
    ]),
    folder('contact-folder', 'Contact', [
      ...profile.emails.map((email) =>
        file(`mail-${email.value}`, `${email.label}.mailto`, email.value, { type: 'href', href: email.href }, email.source),
      ),
      file('phone', 'phone.tel', profile.phone.value, { type: 'href', href: profile.phone.href }, 'Phone'),
      file('whatsapp', 'WhatsApp.url', profile.whatsapp.href, { type: 'href', href: profile.whatsapp.href }, 'WhatsApp'),
      ...profile.links.map((link) => file(`link-${link.id}`, `${link.label}.url`, link.href, { type: 'href', href: link.href }, 'Link')),
    ]),
    folder(
      'recycle-folder',
      'Recycle Bin',
      recycleNotes.map((note) =>
        file(
          note.id,
          note.name,
          note.body,
          note.action === 'wallpaper' ? { type: 'wallpaper' } : undefined,
          'Note',
        ),
      ),
    ),
  ]);
}

export function findNode(root: FsNode, path: string[]): FsNode | null {
  let current = root;
  for (const id of path.slice(1)) {
    const next = current.children?.find((child) => child.id === id);
    if (!next) return null;
    current = next;
  }
  return current;
}

export const listedApps = apps.filter((app) => app.listed);
