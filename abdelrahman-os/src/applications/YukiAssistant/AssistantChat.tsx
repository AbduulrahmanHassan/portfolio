import { useEffect, useRef, useState } from 'react';
import { PetRenderer } from '../../components/DesktopPet/PetRenderer';
import { useOs } from '../../os/OsContext';
import { answerYuki } from './assistantIntents';
import { AssistantMessage } from './AssistantMessage';
import { appendChat, clearChat, loadChat, subscribeChat } from './chatStore';
import { QuickQuestions } from './QuickQuestions';
import type { AssistantReply, ChatMessage } from './assistantTypes';

export function AssistantChat() {
  const { openApp } = useOs();
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChat());
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => subscribeChat(() => setMessages(loadChat())), []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, typing]);

  const runReply = (reply: AssistantReply) => {
    appendChat({ id: `y${Date.now()}`, role: 'yuki', text: reply.text });
    setTyping(false);
    if (reply.action.type === 'open-app') openApp(reply.action.appId);
    if (reply.action.type === 'open-project') openApp('project', reply.action.projectId);
  };

  const ask = (prompt: string) => {
    const text = prompt.trim();
    if (!text || typing) return;
    appendChat({ id: `u${Date.now()}`, role: 'user', text });
    setInput('');
    setTyping(true);
    const reply = answerYuki(text);
    window.setTimeout(() => runReply(reply), 220);
  };

  return (
    <div className="yuki-app">
      <header className="yuki-app-head">
        <div className="yuki-assistant-identity">
          <PetRenderer anim="idle" frame={0} facing={1} size={0.75} className="pet-sprite" />
          <div>
            <strong>Yuki</strong>
            <p className="muted">
              <span className="yuki-online" aria-hidden /> Online · portfolio guide
            </p>
          </div>
        </div>
        <button type="button" className="text-btn" onClick={() => clearChat()}>
          Clear chat
        </button>
      </header>

      <div className="yuki-assistant-thread" ref={listRef}>
        {!messages.length && !typing && (
          <p className="muted">Ask me about projects, the CV, XR work, artwork, games, experience, or contact.</p>
        )}
        {messages.map((msg) => (
          <AssistantMessage key={msg.id} message={msg} />
        ))}
        {typing && <div className="yuki-msg yuki-typing">Yuki is typing…</div>}
      </div>

      <QuickQuestions onAsk={ask} />

      <form
        className="yuki-composer"
        onSubmit={(event) => {
          event.preventDefault();
          ask(input);
        }}
      >
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask Yuki…" aria-label="Message Yuki" />
        <button type="submit" className="text-btn">
          Send
        </button>
      </form>
    </div>
  );
}
