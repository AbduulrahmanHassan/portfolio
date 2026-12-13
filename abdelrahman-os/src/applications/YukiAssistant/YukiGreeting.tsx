import { useEffect, useState } from 'react';
import { useOs } from '../../os/OsContext';
import { SESSION_GREETING_KEY, YUKI_GREETING } from './assistantKnowledge';

type Props = {
  anchor?: { x: number; y: number };
};

export function YukiGreeting({ anchor }: Props) {
  const { openApp, windows } = useOs();
  const [visible, setVisible] = useState(false);
  const [typed, setTyped] = useState('');
  const yukiOpen = windows.some((win) => win.appId === 'yuki' && !win.minimized);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_GREETING_KEY) === '1') return;
    const timer = window.setTimeout(() => {
      setVisible(true);
      sessionStorage.setItem(SESSION_GREETING_KEY, '1');
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (yukiOpen) setVisible(false);
  }, [yukiOpen]);

  useEffect(() => {
    if (!visible) return;
    setTyped('');
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setTyped(YUKI_GREETING.slice(0, i));
      if (i >= YUKI_GREETING.length) window.clearInterval(timer);
    }, 12);
    return () => window.clearInterval(timer);
  }, [visible]);

  if (!visible) return null;

  const style =
    anchor != null
      ? {
          left: Math.min(Math.max(12, anchor.x - 40), window.innerWidth - 360),
          bottom: Math.max(72, window.innerHeight - anchor.y + 12),
        }
      : undefined;

  return (
    <div className="yuki-bubble" style={style} role="status">
      <p>{typed}</p>
      <div className="yuki-bubble-actions">
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            setVisible(false);
            openApp('yuki');
          }}
        >
          Chat with Yuki
        </button>
        <button type="button" className="text-btn" onClick={() => setVisible(false)}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
