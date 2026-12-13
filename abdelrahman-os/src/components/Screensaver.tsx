import { useEffect, useState } from 'react';
import { useOs } from '../os/OsContext';
import { emitScreensaverState, useIdleDetection } from '../os/hooks/useIdleDetection';
import { motionReduced } from '../os/settings';

export function Screensaver() {
  const { settings } = useOs();
  const idle = useIdleDetection({
    enabled: settings.screensaverEnabled && settings.screensaverSeconds > 0,
    seconds: settings.screensaverSeconds || 60,
  });
  const [now, setNow] = useState(() => new Date());
  const reduced = motionReduced(settings);
  const active = idle;

  useEffect(() => {
    emitScreensaverState(active);
    document.documentElement.dataset.screensaver = active ? 'on' : 'off';
    document.documentElement.dataset.screensaverYuki =
      active && settings.screensaverShowYuki && settings.companion ? 'on' : 'off';
    return () => {
      document.documentElement.dataset.screensaver = 'off';
      document.documentElement.dataset.screensaverYuki = 'off';
      emitScreensaverState(false);
    };
  }, [active, settings.screensaverShowYuki, settings.companion]);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [active]);

  if (!active) return null;

  return (
    <div className="screensaver" role="dialog" aria-label="Screensaver" tabIndex={0}>
      <div className="screensaver-glow" aria-hidden />
      {!reduced && (
        <div className="screensaver-stars" aria-hidden>
          {Array.from({ length: 28 }, (_, index) => (
            <i
              key={index}
              style={{
                left: `${(index * 37) % 100}%`,
                top: `${(index * 53) % 100}%`,
                animationDelay: `${index * 0.2}s`,
              }}
            />
          ))}
        </div>
      )}
      <div className="screensaver-clock">
        <p>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        <small>{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</small>
      </div>
      {settings.screensaverShowYuki && settings.companion && (
        <p className="screensaver-yuki-caption">Yuki is still here — move to wake the desktop</p>
      )}
      <p className="screensaver-hint">Move, click, or press a key to return</p>
    </div>
  );
}
