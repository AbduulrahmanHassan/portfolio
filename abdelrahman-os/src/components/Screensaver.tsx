import { useEffect, useRef, useState } from 'react';
import { useOs } from '../os/OsContext';
import { motionReduced } from '../os/settings';
import { PetRenderer } from './DesktopPet/PetRenderer';

export function Screensaver() {
  const { settings } = useOs();
  const [active, setActive] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const timerRef = useRef(0);
  const reduced = motionReduced(settings);

  useEffect(() => {
    if (!settings.screensaverEnabled || settings.screensaverSeconds <= 0) {
      setActive(false);
      return;
    }

    const bump = () => {
      window.clearTimeout(timerRef.current);
      if (document.hidden) return;
      timerRef.current = window.setTimeout(() => setActive(true), settings.screensaverSeconds * 1000);
    };

    const wake = () => {
      if (active) setActive(false);
      bump();
    };

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'];
    for (const name of events) window.addEventListener(name, wake, { passive: true });
    document.addEventListener('visibilitychange', bump);
    bump();

    return () => {
      window.clearTimeout(timerRef.current);
      for (const name of events) window.removeEventListener(name, wake);
      document.removeEventListener('visibilitychange', bump);
    };
  }, [active, settings.screensaverEnabled, settings.screensaverSeconds]);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [active]);

  if (!active) return null;

  return (
    <div
      className="screensaver"
      role="dialog"
      aria-label="Screensaver"
      onPointerDown={() => setActive(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape' || event.key.length === 1) setActive(false);
      }}
      tabIndex={0}
    >
      <div className="screensaver-glow" aria-hidden />
      {!reduced && (
        <div className="screensaver-stars" aria-hidden>
          {Array.from({ length: 28 }, (_, index) => (
            <i key={index} style={{ left: `${(index * 37) % 100}%`, top: `${(index * 53) % 100}%`, animationDelay: `${index * 0.2}s` }} />
          ))}
        </div>
      )}
      <div className="screensaver-clock">
        <p>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        <small>{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</small>
      </div>
      {settings.screensaverShowYuki && settings.companion && (
        <div className="screensaver-yuki" aria-hidden>
          <PetRenderer anim="sleep" frame={0} facing={1} size={1.35} className="pet-sprite" />
          <span>Yuki is napping</span>
        </div>
      )}
      <p className="screensaver-hint">Move, click, or press a key to return</p>
    </div>
  );
}
