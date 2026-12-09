import { apps, desktopOrder } from '../data/apps';
import type { AccentId, MotionPref, WallpaperId } from '../data/types';
import { useOs } from '../os/OsContext';
import { cx } from '../utils/format';

const walls: { id: WallpaperId; label: string }[] = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'grid', label: 'Grid' },
  { id: 'signal', label: 'Signal' },
];

const accents: { id: AccentId; label: string }[] = [
  { id: 'blue', label: 'Blue' },
  { id: 'purple', label: 'Purple' },
  { id: 'ice', label: 'Ice' },
];

const motions: { id: MotionPref; label: string }[] = [
  { id: 'system', label: 'Follow system' },
  { id: 'full', label: 'Full motion' },
  { id: 'reduced', label: 'Reduced motion' },
];

export default function Settings() {
  const { settings, patchSettings, resetLayout, resetSettings, notify } = useOs();

  return (
    <div className="set app-scroll">
      <section>
        <h3>Wallpaper</h3>
        <div className="set-walls">
          {walls.map((wall) => {
            const locked = wall.id === 'signal' && !settings.signalUnlocked;
            return (
              <button
                key={wall.id}
                type="button"
                className={cx('wall-option', `is-${wall.id}`, settings.wallpaper === wall.id && 'is-on')}
                aria-pressed={settings.wallpaper === wall.id}
                onClick={() => {
                  if (locked) {
                    notify('Signal is still locked. It is somewhere on this desktop.');
                    return;
                  }
                  patchSettings({ wallpaper: wall.id }, 'Wallpaper updated.');
                }}
              >
                <i />
                <span>{locked ? 'Signal locked' : wall.label}</span>
              </button>
            );
          })}
        </div>
      </section>
      <section>
        <h3>Accent</h3>
        <div className="quick-swatches">
          {accents.map((accent) => (
            <button
              key={accent.id}
              type="button"
              className={cx('swatch', `is-${accent.id}`, settings.accent === accent.id && 'is-on')}
              aria-pressed={settings.accent === accent.id}
              onClick={() => patchSettings({ accent: accent.id }, 'Accent updated.')}
            >
              {accent.label}
            </button>
          ))}
        </div>
      </section>
      <section className="set-row">
        <div>
          <h3>Sound</h3>
          <p className="muted">Off until you enable it. Nothing plays on its own.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.sound}
          className={cx('switch', settings.sound && 'is-on')}
          onClick={() => patchSettings({ sound: !settings.sound }, settings.sound ? 'Sound is off.' : 'Sound is on.')}
        >
          <i />
        </button>
      </section>
      <section>
        <h3>Motion</h3>
        <div className="set-choice">
          {motions.map((motion) => (
            <button
              key={motion.id}
              type="button"
              className={cx(settings.motion === motion.id && 'is-on')}
              aria-pressed={settings.motion === motion.id}
              onClick={() => patchSettings({ motion: motion.id }, 'Motion preference updated.')}
            >
              {motion.label}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h3>Desktop icons</h3>
        <div className="set-icons">
          {desktopOrder.map((id) => {
            const app = apps.find((item) => item.id === id);
            if (!app) return null;
            const hidden = settings.hiddenIcons.includes(id);
            return (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={!hidden}
                  onChange={() => {
                    const hiddenIcons = hidden
                      ? settings.hiddenIcons.filter((item) => item !== id)
                      : [...settings.hiddenIcons, id];
                    patchSettings({ hiddenIcons });
                  }}
                />
                {app.desktopLabel}
              </label>
            );
          })}
        </div>
      </section>
      <section className="set-actions">
        <button type="button" className="text-btn" onClick={resetLayout}>
          Reset icon positions
        </button>
        <button type="button" className="text-btn" onClick={resetSettings}>
          Restore defaults
        </button>
      </section>
    </div>
  );
}
