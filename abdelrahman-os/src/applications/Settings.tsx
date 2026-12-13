import { useCallback, useEffect, useState } from 'react';
import { apps, desktopOrder } from '../data/apps';
import type { AccentId, MotionPref } from '../data/types';
import { PetSettings, PET_EVENT, defaultPetPrefs, loadPetPrefs, savePetPrefs, type PetPrefs } from '../components/DesktopPet';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { desktopRect } from '../os/bounds';
import { useOs } from '../os/OsContext';
import { cx } from '../utils/format';
import { WallpaperPanel } from './WallpaperPanel';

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
  const [petPrefs, setPetPrefs] = useState<PetPrefs>(() => loadPetPrefs(desktopRect().height));

  useEffect(() => {
    const refresh = () => setPetPrefs(loadPetPrefs(desktopRect().height));
    window.addEventListener(PET_EVENT, refresh);
    return () => window.removeEventListener(PET_EVENT, refresh);
  }, []);

  const onPetChange = useCallback(
    (partial: Partial<PetPrefs>, message?: string) => {
      setPetPrefs((current) => {
        const stored = loadPetPrefs(desktopRect().height);
        const next: PetPrefs = {
          ...current,
          ...stored,
          ...partial,
          // Keep the live pet's last saved spot unless this edit sets position.
          x: partial.x ?? stored.x,
          y: partial.y ?? stored.y,
          facing: partial.facing ?? stored.facing,
          name: (partial.name ?? current.name).trim() || defaultPetPrefs.name,
        };
        savePetPrefs(next);
        if (partial.enabled != null) patchSettings({ companion: next.enabled });
        window.dispatchEvent(new Event(PET_EVENT));
        if (message) notify(message);
        return next;
      });
    },
    [notify, patchSettings],
  );

  // Keep settings form in sync when the live pet persists a new spot.
  useEffect(() => {
    const onStorage = () => setPetPrefs(loadPetPrefs(desktopRect().height));
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const onResetPetPosition = useCallback(() => {
    const bounds = desktopRect();
    const size = Math.round(64 * petPrefs.size);
    onPetChange(
      { x: 72, y: Math.max(8, bounds.height - size - 28), facing: 1 },
      'Companion returned to the default spot.',
    );
  }, [onPetChange, petPrefs.size]);

  return (
    <div className="set app-scroll">
      <WallpaperPanel />
      <PetSettings prefs={petPrefs} onChange={onPetChange} onResetPosition={onResetPetPosition} />
      <section>
        <h3>Appearance</h3>
        <p className="muted">Choose a full OS theme. Changes apply instantly and are remembered.</p>
        <ThemeSwitcher variant="panel" />
      </section>
      {settings.theme === 'blue' && (
        <section>
          <h3>Accent</h3>
          <p className="muted">Accent tint for the Original Blue theme.</p>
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
      )}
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
        <h3>Screensaver</h3>
        <p className="muted">Idle desktop atmosphere. Interaction returns you exactly where you left off.</p>
        <div className="set-row" style={{ marginTop: 8 }}>
          <div>
            <strong>Enable screensaver</strong>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.screensaverEnabled}
            className={cx('switch', settings.screensaverEnabled && 'is-on')}
            onClick={() =>
              patchSettings(
                { screensaverEnabled: !settings.screensaverEnabled },
                settings.screensaverEnabled ? 'Screensaver disabled.' : 'Screensaver enabled.',
              )
            }
          >
            <i />
          </button>
        </div>
        <label className="wallpaper-slider">
          <span>Idle seconds</span>
          <input
            type="range"
            min={15}
            max={300}
            step={15}
            value={settings.screensaverSeconds || 60}
            disabled={!settings.screensaverEnabled}
            onChange={(event) => patchSettings({ screensaverSeconds: Number(event.target.value) })}
          />
        </label>
        <div className="set-row">
          <div>
            <strong>Show Yuki sleeping</strong>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.screensaverShowYuki}
            className={cx('switch', settings.screensaverShowYuki && 'is-on')}
            onClick={() => patchSettings({ screensaverShowYuki: !settings.screensaverShowYuki })}
          >
            <i />
          </button>
        </div>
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
