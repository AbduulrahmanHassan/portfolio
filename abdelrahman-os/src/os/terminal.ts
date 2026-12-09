import { apps } from '../data/apps';
import { profile, projects, socials, timeline, wallpaperById } from '../content/catalog';
import { portfolioConfig } from '../data/portfolio.config';
import { activeWallpaperChoice } from './settings';
import { skillGroups, skillsIn } from '../data/skills';
import type { AppId, CategoryId, Settings } from '../data/types';
import { categoryLabel, formatDuration } from '../utils/format';
import { subjectNullLine } from '../data/notes';

export type LineKind = 'in' | 'out' | 'err' | 'info';

export type TermLine = { kind: LineKind; text: string };

export type CommandEffect =
  | { type: 'clear' }
  | { type: 'open'; appId: AppId; projectId?: string }
  | { type: 'unlock-signal' };

export type CommandResult = {
  lines: TermLine[];
  effects: CommandEffect[];
};

const aliases: Record<string, AppId> = {
  about: 'about',
  me: 'about',
  projects: 'projects',
  project: 'projects',
  xr: 'xr',
  lab: 'xr',
  games: 'games',
  game: 'games',
  art: 'art',
  studio: 'art',
  experience: 'experience',
  work: 'experience',
  skills: 'skills',
  resume: 'resume',
  cv: 'resume',
  contact: 'contact',
  terminal: 'terminal',
  settings: 'settings',
  computer: 'computer',
  recycle: 'recycle',
  bin: 'recycle',
};

function out(text: string): TermLine {
  return { kind: 'out', text };
}

function info(text: string): TermLine {
  return { kind: 'info', text };
}

function err(text: string): TermLine {
  return { kind: 'err', text };
}

function wallpaperLabel(settings: Settings): string {
  const choice = activeWallpaperChoice(settings);
  if (choice.custom) return 'Custom';
  return (wallpaperById(choice.id)?.name ?? portfolioConfig.defaultWallpaperId).slice(0, 22);
}

function listProjects(filter?: CategoryId): TermLine[] {
  const list = filter ? projects.filter((project) => project.categories.includes(filter)) : projects;
  if (!list.length) return [out('No records in that filter.')];
  return list.flatMap((project) => [
    out(project.name),
    info(
      `  ${project.categories.map(categoryLabel).join(' · ')}${
        project.technologies.length ? ` · ${project.technologies.join(', ')}` : ''
      }${project.video?.duration ? ` · ${formatDuration(project.video.duration)}` : ''}`,
    ),
    info(`  ${project.summary}`),
    out(''),
  ]);
}

export function runCommand(raw: string, settings: Settings, now: Date): CommandResult {
  const trimmed = raw.trim();
  if (!trimmed) return { lines: [], effects: [] };
  const parts = trimmed.split(/\s+/);
  const command = parts[0].toLowerCase();
  const args = parts.slice(1);
  const effects: CommandEffect[] = [];

  const result = (lines: TermLine[], extra: CommandEffect[] = []): CommandResult => ({
    lines,
    effects: [...effects, ...extra],
  });

  switch (command) {
    case 'help':
      return result([
        out('Commands that read this portfolio:'),
        info('  help                 show this list'),
        info('  about                short introduction'),
        info('  whoami               name and title'),
        info('  projects             list the archive'),
        info('  projects --xr        XR records'),
        info('  projects --games     game records'),
        info('  projects --showreel  showreel videos'),
        info('  skills               skills by group'),
        info('  experience           work and education'),
        info('  socials              professional links'),
        info('  contact              email and phone'),
        info('  resume               open the resume'),
        info('  open <name>          open an application or project'),
        info('  clear                clear the screen'),
        info('  date                 local date and time'),
        info('  neofetch             system panel'),
        info('This terminal does not run operating-system commands.'),
        info('A few commands are unlisted. They are desktop jokes, not credentials.'),
      ]);
    case 'about':
      return result([out(profile.intro), out(''), out(profile.about)]);
    case 'whoami':
      return result([
        out(profile.displayName),
        out(profile.title),
        out(profile.siteRole),
        info(profile.location),
      ]);
    case 'projects': {
      const flag = (args[0] || '').toLowerCase();
      if (!flag) return result(listProjects());
      if (flag === '--xr') return result(listProjects('xr'));
      if (flag === '--games') return result(listProjects('game'));
      if (flag === '--showreel') return result(listProjects('showreel'));
      return result([err(`Unknown filter ${flag}. Try --xr, --games, or --showreel.`)]);
    }
    case 'skills':
      return result(
        skillGroups.flatMap((group) => [
          out(group),
          ...skillsIn(group).map((skill) => info(`  ${skill.name}`)),
          out(''),
        ]),
      );
    case 'experience':
      return result(
        timeline.flatMap((item) => [
          out(`${item.title} — ${item.organization}`),
          info(`  ${item.period} · ${item.place}`),
          info(`  ${item.summary}`),
          out(''),
        ]),
      );
    case 'socials':
      return result(socials.links.map((link) => out(`${link.label.padEnd(18, ' ')} ${link.href}`)));
    case 'contact':
      return result([
        ...socials.emails.map((email) => out(`${email.label.padEnd(18, ' ')} ${email.value}`)),
        out(`${'Phone'.padEnd(18, ' ')} ${socials.phone.value}`),
        out(`${'WhatsApp'.padEnd(18, ' ')} ${socials.whatsapp.href}`),
        info('Type resume to open the CV, or open contact for the full panel.'),
      ]);
    case 'resume':
    case 'cv':
      return result([out('Opening resume.')], [{ type: 'open', appId: 'resume' }]);
    case 'open': {
      const query = args.join(' ').toLowerCase();
      if (!query) return result([err('Usage: open <application or project>')]);
      const project = projects.find(
        (item) =>
          item.id === query ||
          item.name.toLowerCase() === query ||
          item.showreelTitle?.toLowerCase() === query,
      );
      if (project) {
        return result([out(`Opening ${project.name}.`)], [{ type: 'open', appId: 'project', projectId: project.id }]);
      }
      const appId = aliases[query];
      if (!appId) return result([err(`No application or project named “${args.join(' ')}”.`)]);
      const app = apps.find((item) => item.id === appId);
      return result([out(`Opening ${app?.title ?? appId}.`)], [{ type: 'open', appId }]);
    }
    case 'clear':
      return result([], [{ type: 'clear' }]);
    case 'date':
      return result([
        out(
          now.toLocaleString(undefined, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
        ),
      ]);
    case 'neofetch':
      return result([
        out('┌─ ABDELRAHMAN OS ──────────────────┐'),
        out(`│ user       ${profile.shortName.padEnd(22, ' ')}│`),
        out(`│ title      Game Developer        │`),
        out(`│            XR Developer          │`),
        out(`│ location   Elobour, Cairo        │`),
        out(`│ projects   ${String(projects.length).padEnd(22, ' ')}│`),
        out(`│ shell      portfolio terminal    │`),
        out(`│ sound      ${(settings.sound ? 'on' : 'off').padEnd(22, ' ')}│`),
        out(`│ wallpaper  ${wallpaperLabel(settings).padEnd(22, ' ')}│`),
        out('└──────────────────────────────────┘'),
        info('Reads the archive in this tab. It is not a machine inventory.'),
      ]);
    case 'null':
      return result(
        [
          out(subjectNullLine),
          info('A line from the SUBJECT NULL resume text.'),
          info('Signal wallpaper unlocked. It is a theme, not a credential.'),
        ],
        [{ type: 'unlock-signal' }],
      );
    case 'factory':
      return result(
        [
          out('HazardFactory is a showreel video with no written brief in the archive.'),
          info('Opening the video record.'),
        ],
        [{ type: 'open', appId: 'project', projectId: 'hazard-factory' }],
      );
    case 'hire':
      return result(
        [
          out('This terminal cannot hire anyone.'),
          out(`Published inbox: ${socials.emails[0]?.value ?? ''}`),
          info('Opening contact.'),
        ],
        [{ type: 'open', appId: 'contact' }],
      );
    default:
      return result([
        err(`‘${command}’ is not a portfolio command.`),
        info('Type help. This shell does not execute system commands.'),
      ]);
  }
}
