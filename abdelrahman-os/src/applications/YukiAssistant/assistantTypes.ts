import type { AppId } from '../../data/types';

export type AssistantAction =
  | { type: 'open-app'; appId: AppId }
  | { type: 'open-project'; projectId: string }
  | { type: 'none' };

export type AssistantReply = {
  text: string;
  action: AssistantAction;
};

export type AssistantSuggestion = {
  id: string;
  label: string;
  prompt: string;
};

export type ChatMessage = {
  id: string;
  role: 'yuki' | 'user';
  text: string;
};
