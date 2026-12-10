import type { AppId } from './types';
import { apps } from './apps';
import { certificates, profile, projects, resume, socials, timeline } from '../content/catalog';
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
      project.categories.includes('2d')
        ? '2D'
        : project.categories.includes('game')
          ? 'Game'
          : project.categories.includes('simulation')
            ? 'Simulation'
            : 'Showreel',
    ),
  );

  return folder('root', 'Archive', [
    folder('personal', 'Personal Information', [
      file(
        'identity',
        'identity.txt',
        `${profile.displayName}\n${profile.resumeName}\n${profile.title}\n${profile.siteRole}\n${profile.location}\n${profile.nationality}\nBorn ${profile.birth}\n${profile.statusLabel}: ${profile.status}`,
        { type: 'app', appId: 'about' },
        'Profile',
      ),
      file('biography', 'biography.txt', `${profile.intro}\n\n${profile.about}`, { type: 'app', appId: 'about' }, 'Biography'),
      file(
        'education',
        'education.txt',
        timeline
          .filter((item) => item.kind === 'Education')
          .map((item) => `${item.title}\n${item.organization}\n${item.period} · ${item.place}\n${item.summary}`)
          .join('\n\n'),
        { type: 'app', appId: 'experience' },
        'Education',
      ),
      file(
        'interests',
        'interests.txt',
        profile.interests.map((item) => `• ${item}`).join('\n'),
        { type: 'app', appId: 'about' },
        'Interests',
      ),
    ]),
    folder('projects', 'Projects', projectFiles, `${projects.length} records`),
    folder(
      'games-folder',
      'Game Development',
      projects
        .filter((project) => project.categories.includes('game') || project.categories.includes('2d') || /gameplay/i.test(project.summary))
        .map((project) =>
          file(
            `game-${project.id}`,
            `${project.name}.record`,
            project.summary,
            { type: 'project', projectId: project.id },
            project.categories.includes('2d') ? '2D' : project.categories.includes('game') ? 'Game' : 'Related',
          ),
        ),
    ),
    folder(
      '2d-folder',
      '2D Games',
      projects
        .filter((project) => project.categories.includes('2d'))
        .map((project) =>
          file(
            `2d-${project.id}`,
            `${project.name}.record`,
            project.summary,
            { type: 'project', projectId: project.id },
            '2D',
          ),
        ),
    ),
    folder(
      'xr-folder',
      'XR Development',
      projects
        .filter((project) => project.categories.includes('xr') || project.categories.includes('showreel'))
        .map((project) =>
          file(
            `xr-${project.id}`,
            `${project.name}.record`,
            project.summary,
            { type: 'project', projectId: project.id },
            project.video?.kind === 'vimeo' && project.video.uploaded ? project.video.uploaded : 'Record',
          ),
        ),
    ),
    folder('art-folder', 'Digital Art', [
      file(
        'art-readme',
        'read-me.txt',
        'Showreel stills from project videos. External art lives on Behance.',
        { type: 'app', appId: 'art' },
        'Note',
      ),
      file('art-behance', 'Behance.url', socials.links.find((link) => link.id === 'behance')?.href ?? '', {
        type: 'href',
        href: socials.links.find((link) => link.id === 'behance')?.href ?? '',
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
      timeline.map((item) => {
        const points = (item.points ?? []).map((point) => `• ${point}`).join('\n');
        const orgs =
          (item.organizations ?? []).length > 0
            ? `\n\nTraining programs involving:\n${(item.organizations ?? []).map((name) => `• ${name}`).join('\n')}`
            : '';
        return file(
          `exp-${item.id}`,
          `${item.organization}.record`,
          `${item.title}\n${item.period} · ${item.place}\n\n${item.summary}${points ? `\n\n${points}` : ''}${orgs}`,
          { type: 'app', appId: 'experience' },
          item.kind,
        );
      }),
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
    folder(
      'certificates',
      'Certificates',
      certificates.length
        ? certificates.map((item) =>
            file(
              `cert-${item.id}`,
              item.file ? item.file.split('/').pop() || `${item.name}.file` : `${item.name}.txt`,
              [item.name, item.issuer, item.period, item.note].filter(Boolean).join('\n'),
              item.file ? { type: 'href', href: item.file } : { type: 'app', appId: 'experience' },
              item.issuer || 'Certificate',
            ),
          )
        : [
            file(
              'certificates-readme',
              'read-me.txt',
              'No certificates on file yet. Education records are in Personal Information and Experience.',
              { type: 'app', appId: 'experience' },
              'Note',
            ),
          ],
    ),
    folder('resume-folder', 'Resume', [
      file('resume-file', resume.fileName, `${profile.displayName} — resume PDF.`, { type: 'resume' }, 'PDF'),
    ]),
    folder('contact-folder', 'Contact', [
      ...socials.emails.map((email) =>
        file(`mail-${email.value}`, `${email.label}.mailto`, email.value, { type: 'href', href: email.href }, email.source),
      ),
      file('phone', 'phone.tel', socials.phone.value, { type: 'href', href: socials.phone.href }, 'Phone'),
      file('whatsapp', 'WhatsApp.url', socials.whatsapp.href, { type: 'href', href: socials.whatsapp.href }, 'WhatsApp'),
      ...socials.links.map((link) => file(`link-${link.id}`, `${link.label}.url`, link.href, { type: 'href', href: link.href }, 'Link')),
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
