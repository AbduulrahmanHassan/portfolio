import type { PetPrefs } from './petTypes';
import { defaultPetPrefs } from './petPersistence';
import { cx } from '../../utils/format';

type Props = {
  prefs: PetPrefs;
  onChange: (partial: Partial<PetPrefs>, message?: string) => void;
  onResetPosition: () => void;
};

export function PetSettings({ prefs, onChange, onResetPosition }: Props) {
  return (
    <section className="pet-settings">
      <p className="kicker">Personalization</p>
      <h3>Desktop Companion</h3>
      <p className="muted">A small white cat named {prefs.name} lives on this desktop.</p>

      <div className="set-row">
        <div>
          <strong>Show companion</strong>
          <p className="muted">Hide or show Yuki on the desktop.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={prefs.enabled}
          className={cx('switch', prefs.enabled && 'is-on')}
          onClick={() => onChange({ enabled: !prefs.enabled }, prefs.enabled ? 'Companion hidden.' : 'Companion is back.')}
        >
          <i />
        </button>
      </div>

      <label className="wallpaper-slider">
        Name
        <input
          type="text"
          maxLength={18}
          value={prefs.name}
          onChange={(event) => onChange({ name: event.target.value || defaultPetPrefs.name })}
        />
      </label>

      <label className="wallpaper-slider">
        Size
        <input
          type="range"
          min={75}
          max={200}
          value={Math.round(prefs.size * 100)}
          onChange={(event) => onChange({ size: Number(event.target.value) / 100 })}
        />
      </label>

      <label className="wallpaper-slider">
        Movement speed
        <input
          type="range"
          min={50}
          max={200}
          value={Math.round(prefs.speed * 100)}
          onChange={(event) => onChange({ speed: Number(event.target.value) / 100 })}
        />
      </label>

      <div className="set-row">
        <div>
          <strong>Autonomous movement</strong>
          <p className="muted">Wander, sit, groom, and nap on its own.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={prefs.autonomous}
          className={cx('switch', prefs.autonomous && 'is-on')}
          onClick={() => onChange({ autonomous: !prefs.autonomous })}
        >
          <i />
        </button>
      </div>

      <div className="set-row">
        <div>
          <strong>Companion sounds</strong>
          <p className="muted">Purrs and play tones. Also turn on Sound in the taskbar.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={prefs.sound}
          className={cx('switch', prefs.sound && 'is-on')}
          onClick={() => onChange({ sound: !prefs.sound })}
        >
          <i />
        </button>
      </div>

      <button
        type="button"
        className="text-btn pet-settings-play"
        disabled={!prefs.enabled}
        onClick={() => window.dispatchEvent(new Event('aos-pet-play'))}
      >
        Play with Yuki
      </button>

      <div className="set-row">
        <div>
          <strong>React to apps</strong>
          <p className="muted">A small glance when a window opens.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={prefs.reactToApps}
          className={cx('switch', prefs.reactToApps && 'is-on')}
          onClick={() => onChange({ reactToApps: !prefs.reactToApps })}
        >
          <i />
        </button>
      </div>

      <div className="set-row">
        <div>
          <strong>Above windows</strong>
          <p className="muted">Keep the cat visible over open apps.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={prefs.aboveWindows}
          className={cx('switch', prefs.aboveWindows && 'is-on')}
          onClick={() => onChange({ aboveWindows: !prefs.aboveWindows })}
        >
          <i />
        </button>
      </div>

      <div className="set-actions">
        <button type="button" className="text-btn" onClick={onResetPosition}>
          Reset pet position
        </button>
      </div>
    </section>
  );
}
