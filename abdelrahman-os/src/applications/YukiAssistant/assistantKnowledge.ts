import type { AssistantSuggestion } from './assistantTypes';

export const YUKI_GREETING = `Hi! I'm Yuki, Abdelrahman's assistant! 🐾

I'm here to help you explore his portfolio. Looking for his CV, projects, or something else? Just ask me!`;

export const SESSION_GREETING_KEY = 'aos-yuki-greeted';
export const CHAT_STORAGE_KEY = 'aos-yuki-chat-v1';

/** Ready-made questions with valid destinations only. */
export const yukiSuggestions: AssistantSuggestion[] = [
  { id: 'cv', label: 'Where is the CV?', prompt: "Where is Abdelrahman's CV?" },
  { id: 'projects', label: 'Show projects', prompt: 'Show me his projects.' },
  { id: 'xr', label: 'XR projects', prompt: 'Where are the XR projects?' },
  { id: 'games', label: 'Games', prompt: 'Show me his games.' },
  { id: 'art', label: 'Artwork', prompt: 'Show me his artwork.' },
  { id: 'contact', label: 'Contact', prompt: 'How can I contact Abdelrahman?' },
  { id: 'experience', label: 'Experience', prompt: 'Show me his experience.' },
  { id: 'skills', label: 'Skills', prompt: 'What are his skills?' },
  { id: 'featured', label: 'Featured project', prompt: 'Show me the featured project.' },
  { id: 'vr-train', label: 'VR training', prompt: 'Show me VR training projects.' },
  { id: 'game-dev', label: 'Game development', prompt: 'Show me game development projects.' },
  { id: 'firefighting', label: 'Firefighting project', prompt: 'Show me the firefighting project.' },
];
