import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { apps } from '../data/apps';
import { useOs } from '../os/OsContext';
import { themes } from '../os/themes';
import { cx } from '../utils/format';
import { CoreMark, Glyph } from './Icons';
import { NotificationCenter, NotificationTrayButton } from './NotificationCenter';
import { ThemeSwitcher } from './ThemeSwitcher';

export function Taskbar() {
  const {
    windows,
    focusedId,
    openApp,
    taskbarActivate,
    setStartOpen,
    startOpen,
    quickOpen,
    setQuickOpen,
    settings,
    patchSettings,
    play,
    mode,
  } = useOs();
  const [noticeOpen, setNoticeOpen] = useState(false);
  const pins = apps.filter((app) => app.pinned);

  return (
    <footer className="taskbar">
      <div className="task-left">
        <button
          type="button"
          className={cx('task-start', startOpen && 'is-on')}
          aria-label="Start"
          aria-expanded={startOpen}
          onMouseEnter={() => play('hover')}
          onClick={() => {
            play('click');
            setStartOpen(!startOpen);
          }}
        >
          <CoreMark />
          {mode !== 'mobile' && <span>Start</span>}
        </button>
        <button type="button" className="task-search" onClick={() => setStartOpen(true)}>
          <span>Search</span>
        </button>
        <div className="task-pins" aria-label="Pinned applications">
          {pins.map((app) => (
            <button key={app.id} type="button" title={app.title} aria-label={app.title} onClick={() => openApp(app.id)}>
              <Glyph id={app.id} size={18} />
            </button>
          ))}
        </div>
      </div>
      <div className="task-apps" aria-label="Open applications">
        {windows.map((win) => (
          <button
            key={win.id}
            type="button"
            className={cx('task-app', focusedId === win.id && !win.minimized && 'is-on', win.minimized && 'is-min')}
            onClick={() => taskbarActivate(win.id)}
            aria-pressed={focusedId === win.id && !win.minimized}
          >
            <Glyph id={win.appId} size={16} />
            {mode === 'desktop' && <span>{win.title}</span>}
          </button>
        ))}
      </div>
      <div className="task-tray">
        <button
          type="button"
          className="task-sound task-play-yuki"
          aria-label="Ask Yuki"
          title="Ask Yuki"
          onClick={() => {
            play('click');
            window.dispatchEvent(new Event('aos-pet-show'));
            window.dispatchEvent(new Event('aos-yuki-assistant'));
          }}
        >
          <i className="task-wool" aria-hidden />
          {mode !== 'mobile' && <span>Ask Yuki</span>}
        </button>
        <button
          type="button"
          className="task-sound"
          aria-label="Play with Yuki"
          title="Play with Yuki"
          onClick={() => {
            play('click');
            window.dispatchEvent(new Event('aos-pet-show'));
            window.dispatchEvent(new Event('aos-pet-play'));
          }}
        >
          <i className="task-wool" aria-hidden />
        </button>
        <NotificationTrayButton
          open={noticeOpen}
          onOpenChange={(open) => {
            setNoticeOpen(open);
            if (open) setQuickOpen(false);
          }}
        />
        <ThemeSwitcher />
        <button
          type="button"
          className="task-sound"
          aria-label={settings.sound ? 'Sound on' : 'Sound off'}
          aria-pressed={settings.sound}
          onClick={() => {
            const next = !settings.sound;
            patchSettings({ sound: next }, next ? 'Sound is on.' : 'Sound is off.');
          }}
        >
          {settings.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <Clock
          open={quickOpen}
          onToggle={() => {
            setQuickOpen(!quickOpen);
            setNoticeOpen(false);
          }}
        />
      </div>
      {quickOpen && <QuickSettings />}
      <NotificationCenter open={noticeOpen} onOpenChange={setNoticeOpen} />
    </footer>
  );
}

function Clock({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <button type="button" className={cx('task-clock', open && 'is-on')} onClick={onToggle} aria-expanded={open}>
      <span>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      <small>{now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</small>
    </button>
  );
}

function QuickSettings() {
  const { settings, patchSettings, openApp, setQuickOpen } = useOs();
  return (
    <div className="quick-panel" role="dialog" aria-label="Quick settings">
      <p className="kicker">Quick settings</p>
      <div className="quick-row">
        <span>Sound</span>
        <button
          type="button"
          role="switch"
          aria-checked={settings.sound}
          className={cx('switch', settings.sound && 'is-on')}
          onClick={() => patchSettings({ sound: !settings.sound }, settings.sound ? 'Sound is off.' : 'Sound is on.')}
        >
          <i />
        </button>
      </div>
      <div className="quick-row">
        <span>Screensaver</span>
        <button
          type="button"
          role="switch"
          aria-checked={settings.screensaverEnabled}
          className={cx('switch', settings.screensaverEnabled && 'is-on')}
          onClick={() =>
            patchSettings(
              { screensaverEnabled: !settings.screensaverEnabled },
              settings.screensaverEnabled ? 'Screensaver off.' : 'Screensaver on.',
            )
          }
        >
          <i />
        </button>
      </div>
      <p className="kicker">Theme</p>
      <div className="quick-swatches theme-quick">
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className={cx('swatch', settings.theme === theme.id && 'is-on')}
            aria-label={theme.label}
            aria-pressed={settings.theme === theme.id}
            title={theme.label}
            style={{ background: `linear-gradient(135deg, ${theme.swatches[0]}, ${theme.swatches[1]})` }}
            onClick={() => patchSettings({ theme: theme.id }, `Theme: ${theme.label}.`)}
          />
        ))}
      </div>
      <button
        type="button"
        className="text-btn"
        onClick={() => {
          setQuickOpen(false);
          openApp('settings');
        }}
      >
        All settings
      </button>
    </div>
  );
}
