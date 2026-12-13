import { pickRandomProject, projects } from '../../content/catalog';
import { searchPortfolio } from '../../os/search';
import { noAction, openAppAction, openProjectAction } from './assistantActions';
import type { AssistantReply } from './assistantTypes';

const GREETINGS = /\b(hi|hello|hey|meow|yo|good\s+(morning|afternoon|evening))\b/i;
const THANKS = /\b(thanks|thank you|thx|appreciate)\b/i;
const HELP = /\b(help|what can you do|assist)\b/i;

function normalize(text: string) {
  return text.toLowerCase().replace(/[’']/g, "'").trim();
}

function projectHits(query: string) {
  return searchPortfolio(query).filter((hit) => hit.group === 'Projects' && hit.projectId);
}

export function answerYuki(input: string): AssistantReply {
  const text = normalize(input);
  if (!text) {
    return {
      text: 'Meow! Ask me about projects, the CV, XR work, artwork, experience, or contact info.',
      action: noAction,
    };
  }

  if (GREETINGS.test(text)) {
    return { text: 'Meow! Nice to meet you! What would you like to explore?', action: noAction };
  }
  if (THANKS.test(text)) {
    return { text: "You're welcome! Let me know if you need anything else!", action: noAction };
  }
  if (HELP.test(text)) {
    return {
      text: 'I can open the CV, projects, XR lab, games, artwork, experience, skills, about, and contact — or search for a project by name.',
      action: noAction,
    };
  }

  if (/\b(cv|resume|curriculum)\b/.test(text)) {
    return { text: 'Of course! Here you go! 🐾', action: openAppAction('resume') };
  }
  if (/\b(contact|email|phone|reach|linkedin)\b/.test(text)) {
    return { text: 'Here is how you can reach Abdelrahman.', action: openAppAction('contact') };
  }
  if (/\b(about|who is|biography|bio)\b/.test(text)) {
    return { text: 'Here is Abdelrahman — opening About Me.', action: openAppAction('about') };
  }
  if (/\b(experience|work history|career|job)\b/.test(text)) {
    return { text: 'Here is his experience timeline.', action: openAppAction('experience') };
  }
  if (/\b(skill|skills|technologies|stack)\b/.test(text)) {
    return { text: 'Here are the skills on file.', action: openAppAction('skills') };
  }
  if (/\b(art|artwork|gallery|behance|illustration)\b/.test(text)) {
    return { text: "Let's look at the artwork!", action: openAppAction('art') };
  }

  // VR / XR training simulations only — not jam games.
  if (/\b(vr training|training project|training simulation|simulations?)\b/.test(text)) {
    return { text: 'Here are the VR training simulations.', action: openAppAction('xr') };
  }
  if (/\b(xr|vr|ar|laboratory|lab)\b/.test(text) && !/\bgame\b/.test(text)) {
    return { text: 'Here are the XR experiences!', action: openAppAction('xr') };
  }

  // Games library — Game Studio lists jam/game titles; it does not open a single hero project.
  if (/\b(game|games|gameplay|game development|game jam)\b/.test(text)) {
    return { text: "Let's browse the game projects!", action: openAppAction('games') };
  }

  if (/\b(featured|best work|highlight|spotlight)\b/.test(text)) {
    const pick = pickRandomProject();
    if (pick) {
      return {
        text: `Here's a spotlight pick: ${pick.name}.`,
        action: openProjectAction(pick.id),
      };
    }
    return { text: "Let's explore Abdelrahman's projects!", action: openAppAction('projects') };
  }

  if (/\b(project|projects|portfolio|work|latest)\b/.test(text) && !/\b(firefighting|vehicle|inspection)\b/.test(text)) {
    return { text: "Let's explore Abdelrahman's projects!", action: openAppAction('projects') };
  }

  const cleaned = text.replace(/\b(show me|open|find|where is|where are|the|project|please|his|abdelrahman'?s?)\b/g, ' ').trim();
  const hits = projectHits(cleaned || text);
  if (hits.length === 1 && hits[0].projectId) {
    return { text: "Found it! Let's take a look.", action: openProjectAction(hits[0].projectId) };
  }
  if (hits.length > 1) {
    const names = hits
      .slice(0, 4)
      .map((hit) => hit.title)
      .join(', ');
    return {
      text: `I found a few matches: ${names}. Tell me which one you want!`,
      action: noAction,
    };
  }

  const direct = projects.find((project) => {
    const name = normalize(project.name);
    return text.includes(name) || (cleaned.length > 3 && name.includes(cleaned));
  });
  if (direct) {
    return { text: "Found it! Let's take a look.", action: openProjectAction(direct.id) };
  }

  return {
    text: "I'm still learning! 🐾 I can help you find projects, the CV, XR work, artwork, experience, and contact details.",
    action: noAction,
  };
}
