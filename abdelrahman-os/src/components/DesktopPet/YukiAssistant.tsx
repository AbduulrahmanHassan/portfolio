import { useEffect, useRef, useState } from 'react';
import { useOs } from '../../os/OsContext';
import { pushNotification } from '../../os/notificationStore';
import { answerYuki, YUKI_GREETING, yukiSuggestions, type YukiReply } from '../../os/yukiAssistant';
import { cx } from '../../utils/format';
import { PetRenderer } from './PetRenderer';

type ChatMsg = { id: string; role: 'yuki' | 'user'; text: string };

const SESSION_GREETING_KEY = 'aos-yuki-greeted';

type Props = {
  open: boolean;
  minimized: boolean;
  onOpen: () => void;
  onClose: () => void;
  onMinimize: () => void;
  anchor?: { x: number; y: number };
};

export function YukiAssistant({ open, minimized, onOpen, onClose, onMinimize, anchor }: Props) {
  const { openApp } = useOs();
  const [greeting, setGreeting] = useState(false);
  const [typed, setTyped] = useState('');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_GREETING_KEY) === '1') return;
    const timer = window.setTimeout(() => {
      setGreeting(true);
      sessionStorage.setItem(SESSION_GREETING_KEY, '1');
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!greeting) return;
    setTyped('');
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setTyped(YUKI_GREETING.slice(0, i));
      if (i >= YUKI_GREETING.length) window.clearInterval(timer);
    }, 12);
    return () => window.clearInterval(timer);
  }, [greeting]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  const runReply = (reply: YukiReply) => {
    setMessages((items) => [...items, { id: `y${Date.now()}`, role: 'yuki', text: reply.text }]);
    if (reply.action.type === 'open-app') openApp(reply.action.appId);
    if (reply.action.type === 'open-project') openApp('project', reply.action.projectId);
  };

  const ask = (prompt: string) => {
    const text = prompt.trim();
    if (!text) return;
    setMessages((items) => [...items, { id: `u${Date.now()}`, role: 'user', text }]);
    const reply = answerYuki(text);
    window.setTimeout(() => runReply(reply), 180);
    setInput('');
  };

  const panelStyle =
    anchor != null
      ? {
          left: Math.min(Math.max(12, anchor.x - 40), window.innerWidth - 360),
          bottom: Math.max(72, window.innerHeight - anchor.y + 12),
        }
      : undefined;

  return (
    <>
      {greeting && !open && (
        <div className="yuki-bubble" style={panelStyle} role="status">
          <p>{typed}</p>
          <div className="yuki-bubble-actions">
            <button type="button" className="text-btn" onClick={onOpen}>
              Chat with Yuki
            </button>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setGreeting(false);
              }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {minimized && !open && (
        <button type="button" className="yuki-assistant-pill" onClick={onOpen} style={panelStyle}>
          Ask Yuki
        </button>
      )}

      {open && (
        <section className="yuki-assistant" role="dialog" aria-label="Yuki assistant" style={panelStyle}>
          <header className="yuki-assistant-head">
            <div className="yuki-assistant-identity">
              <PetRenderer anim="idle" frame={0} facing={1} size={0.7} className="pet-sprite" />
              <div>
                <strong>Yuki</strong>
                <p className="muted">Online · portfolio guide</p>
              </div>
            </div>
            <div className="yuki-assistant-controls">
              <button type="button" aria-label="Minimize" onClick={onMinimize}>
                _
              </button>
              <button type="button" aria-label="Close" onClick={onClose}>
                ×
              </button>
            </div>
          </header>

          <div className="yuki-assistant-thread" ref={listRef}>
            {!messages.length && <p className="muted">Ask me about projects, the CV, XR work, games, experience, or contact.</p>}
            {messages.map((msg) => (
              <div key={msg.id} className={cx('yuki-msg', msg.role === 'user' && 'is-user')}>
                {msg.text}
              </div>
            ))}
          </div>

          <div className="yuki-suggestions" aria-label="Suggested questions">
            {yukiSuggestions.map((item) => (
              <button key={item.id} type="button" onClick={() => ask(item.prompt)}>
                {item.label}
              </button>
            ))}
          </div>

          <form
            className="yuki-composer"
            onSubmit={(event) => {
              event.preventDefault();
              ask(input);
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask Yuki…"
              aria-label="Message Yuki"
            />
            <button type="submit" className="text-btn">
              Send
            </button>
          </form>
        </section>
      )}
    </>
  );
}

export function emitYukiEventNotice(kind: 'nap' | 'play' | 'catch') {
  const map = {
    nap: { title: 'Yuki', message: 'Yuki is taking a nap.', fingerprint: 'yuki-nap' },
    play: { title: 'Yuki', message: 'Yuki wants to play!', fingerprint: 'yuki-play' },
    catch: { title: 'Yuki', message: 'Yuki caught her wool ball!', fingerprint: 'yuki-catch' },
  } as const;
  const item = map[kind];
  pushNotification({
    title: item.title,
    message: item.message,
    category: 'yuki',
    fingerprint: item.fingerprint,
    cooldownMs: 180000,
  });
}
