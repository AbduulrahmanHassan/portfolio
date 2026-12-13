/** Compatibility re-exports for the modular Yuki assistant application. */
export { answerYuki } from '../applications/YukiAssistant/assistantIntents';
export { YUKI_GREETING, yukiSuggestions } from '../applications/YukiAssistant/assistantKnowledge';
export type {
  AssistantAction as YukiAction,
  AssistantReply as YukiReply,
  AssistantSuggestion as YukiSuggestion,
} from '../applications/YukiAssistant/assistantTypes';

import { categories, projectById, projects } from '../content/catalog';

export function getFeaturedProject() {
  return projects.find((project) => project.featured) ?? projects[0];
}

export function portfolioActivityStats() {
  const featured = getFeaturedProject();
  return {
    projectCount: projects.length,
    categories: categories.filter((item) => item.id !== 'all').map((item) => item.label),
    featuredName: featured?.name ?? '—',
    featuredId: featured?.id,
  };
}

export function resolveProjectId(id: string) {
  return projectById(id);
}
