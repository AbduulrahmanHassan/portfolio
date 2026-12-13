import { cx } from '../../utils/format';
import type { ChatMessage } from './assistantTypes';

export function AssistantMessage({ message }: { message: ChatMessage }) {
  return <div className={cx('yuki-msg', message.role === 'user' && 'is-user')}>{message.text}</div>;
}
