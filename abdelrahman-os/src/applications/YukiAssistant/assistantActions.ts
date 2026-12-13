import type { AppId } from '../../data/types';
import type { AssistantAction } from './assistantTypes';

export function openAppAction(appId: AppId): AssistantAction {
  return { type: 'open-app', appId };
}

export function openProjectAction(projectId: string): AssistantAction {
  return { type: 'open-project', projectId };
}

export const noAction: AssistantAction = { type: 'none' };
