import type { ChatMessage } from './assistantTypes';
import { CHAT_STORAGE_KEY } from './assistantKnowledge';

const listeners = new Set<() => void>();

function read(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatMessage[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(items: ChatMessage[]) {
  try {
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(items.slice(-80)));
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener());
}

export function loadChat(): ChatMessage[] {
  return read();
}

export function appendChat(message: ChatMessage) {
  write([...read(), message]);
}

export function clearChat() {
  write([]);
}

export function subscribeChat(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
