import { apps } from '../data/apps';
import type { AppId } from '../data/types';
import { categories, projectById, projects } from '../content/catalog';

export type YukiAction =
  | { type: 'open-app'; appId: AppId }
  | { type: 'open-project'; projectId: string }
  | { type: 'none' };

export type YukiReply = {
  text: string;
  action: YukiAction;
};

export type YukiSuggestion = {
  id: string;
  label: string;
  prompt: string;
};

/** Ready-made questions — artwork intentionally omitted. */
export const yukiSuggestions: YukiSuggestion[] = [
  { id: 'cv', label: 'Where is the CV?', prompt: 'Where can I find Abdelrahman\'s CV?' },
  { id: 'projects', label: 'Show projects', prompt: 'Show me his projects.' },
  { id: 'xr', label: 'XR projects', prompt: 'Where are the XR projects?' },
  { id: 'games', label: 'Games', prompt: 'Show me his games.' },
  { id: 'contact', label: 'Contact', prompt: 'How can I contact Abdelrahman?' },
  { id: 'experience', label: 'Experience', prompt: 'Where can I read about his experience?' },
  { id: 'skills', label: 'Skills', prompt: 'What skills does he have?' },
  { id: 'featured', label: 'Featured project', prompt: 'Show me the featured project.' },
  { id: 'vr-train', label: 'VR training', prompt: 'Show me VR training projects.' },
  { id: 'game-dev', label: 'Game development', prompt: 'Show me game development projects.' },
  { id: 'latest', label: 'Latest projects', prompt: 'Show me the latest projects.' },
  { id: 'about', label: 'Who is Abdelrahman?', prompt: 'Who is Abdelrahman?' },
];

const GREETINGS = /\b(hi|hello|hey|meow|yo|good\s+(morning|afternoon|evening))\b/i;
const THANKS = /\b(thanks|thank you|thx|appreciate)\b/i;
const HELP = /\b(help|what can you do|assist)\b/i;

function normalize(text: string) {
  return text.toLowerCase().replace(/[’']/g, "'").trim();
}

function findProject(query: string) {
  const q = normalize(query);
  const scored = projects
    .map((project) => {
      const hay = normalize(`${project.name} ${project.showreelTitle ?? ''} ${project.summary} ${project.id}`);
      let score = 0;
      if (hay.includes(q) || q.includes(normalize(project.name))) score += 8;
      for (const token of q.split(/\s+/).filter((t) => t.length > 2)) {
        if (hay.includes(token)) score += 2;
      }
      return { project, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored[0]?.project;
}

function featuredProject() {
  return projects.find((project) => project.featured) ?? projects[0];
}

export function answerYuki(input: string): YukiReply {
  const text = normalize(input);
  if (!text) {
    return { text: 'Meow! Ask me about projects, the CV, XR work, experience, or contact info.', action: { type: 'none' } };
  }

  if (GREETINGS.test(text)) {
    return { text: 'Meow! Nice to meet you! What would you like to explore?', action: { type: 'none' } };
  }
  if (THANKS.test(text)) {
    return { text: "You're welcome! Let me know if you need anything else.", action: { type: 'none' } };
  }
  if (HELP.test(text)) {
    return {
      text: 'I can open the CV, projects, XR lab, games, experience, skills, about, and contact — or search for a project by name.',
      action: { type: 'none' },
    };
  }

  if (/\b(cv|resume|curriculum)\b/.test(text)) {
    return { text: 'Of course! Here it is. 🐾', action: { type: 'open-app', appId: 'resume' } };
  }
  if (/\b(contact|email|phone|reach|linkedin)\b/.test(text)) {
    return { text: 'Here is how you can reach Abdelrahman.', action: { type: 'open-app', appId: 'contact' } };
  }
  if (/\b(about|who is|biography|bio)\b/.test(text)) {
    return { text: 'Here is Abdelrahman — opening About Me.', action: { type: 'open-app', appId: 'about' } };
  }
  if (/\b(experience|work history|career|job)\b/.test(text)) {
    return { text: 'Here is his experience timeline.', action: { type: 'open-app', appId: 'experience' } };
  }
  if (/\b(skill|skills|technologies|stack)\b/.test(text)) {
    return { text: 'Here are the skills on file.', action: { type: 'open-app', appId: 'skills' } };
  }
  if (/\b(xr|vr|ar|simulation|laboratory|lab)\b/.test(text) && !/\bgame\b/.test(text)) {
    return { text: 'Here are the XR experiences!', action: { type: 'open-app', appId: 'xr' } };
  }
  if (/\b(game|games|gameplay|subject null)\b/.test(text)) {
    return { text: "Let's look at the game work!", action: { type: 'open-app', appId: 'games' } };
  }
  if (/\b(featured|best work|highlight)\b/.test(text)) {
    const featured = featuredProject();
    if (featured) {
      return { text: 'Of course! Let me show you the featured project.', action: { type: 'open-project', projectId: featured.id } };
    }
    return { text: "Let's explore Abdelrahman's projects!", action: { type: 'open-app', appId: 'projects' } };
  }
  if (/\b(vr training|training project|firefighting|driving|hazard)\b/.test(text)) {
    return { text: 'Here are the VR training simulations.', action: { type: 'open-app', appId: 'xr' } };
  }
  if (/\b(project|projects|portfolio|work)\b/.test(text) || /\blatest\b/.test(text)) {
    return { text: "Let's explore Abdelrahman's projects!", action: { type: 'open-app', appId: 'projects' } };
  }

  // Specific project search using real catalog names only.
  if (/\b(show|open|find|where|project)\b/.test(text) || text.length > 8) {
    const hit = findProject(text);
    if (hit && (text.includes(normalize(hit.name).slice(0, 6)) || text.split(/\s+/).some((t) => normalize(hit.name).includes(t) && t.length > 3))) {
      return { text: 'Found it! Let\'s take a look.', action: { type: 'open-project', projectId: hit.id } };
    }
    // Try direct id / partial name match more loosely for "show me X project"
    const loose = findProject(text.replace(/\b(show me|open|find|the|project|please)\b/g, ' ').trim());
    if (loose && text.length >= 6) {
      const nameBits = normalize(loose.name).split(/\s+/).filter((t) => t.length > 3);
      if (nameBits.some((bit) => text.includes(bit))) {
        return { text: 'Found it! Let\'s take a look.', action: { type: 'open-project', projectId: loose.id } };
      }
    }
  }

  // Known app titles
  for (const app of apps) {
    if (app.listed && normalize(app.title).split(/\s+/).every((part) => part.length < 3 || text.includes(part))) {
      if (app.id === 'art') continue;
      if (text.includes(normalize(app.desktopLabel).split(' ')[0] ?? '') && app.id !== 'computer') {
        return { text: `Opening ${app.title}.`, action: { type: 'open-app', appId: app.id } };
      }
    }
  }

  return {
    text: "I'm still learning! 🐾 I can help you find projects, the CV, XR work, games, experience, skills, and contact information. Try one of the suggestions below!",
    action: { type: 'none' },
  };
}

export function portfolioActivityStats() {
  const featured = featuredProject();
  return {
    projectCount: projects.length,
    categories: categories.filter((item) => item.id !== 'all').map((item) => item.label),
    featuredName: featured?.name ?? '—',
    featuredId: featured?.id,
  };
}

export function getFeaturedProject() {
  return featuredProject();
}

export function resolveProjectId(id: string) {
  return projectById(id);
}

export const YUKI_GREETING = `Hi! I'm Yuki, Abdelrahman's assistant! 🐾

I'm here to help you explore his portfolio. Looking for a project, his CV, or something else? Just ask me!`;
