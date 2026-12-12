import { useEffect, useRef, useState } from 'react';
import { Palette } from 'lucide-react';
import { useOs } from '../os/OsContext';
import { themes, type ThemeId } from '../os/themes';
import { cx } from '../utils/format';

type Props = {
  /** Compact tray control vs full settings panel. */
  variant?: 'tray' | 'panel';
};

export function ThemeSwitcher({ variant = 'tray' }: Props) {
  const { settings, patchSettings, play } = useOs();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, [open]);

  const select = (id: ThemeId) => {
    play('click');
    patchSettings({ theme: id }, `Theme: ${themes.find((theme) => theme.id === id)?.label ?? id}.`);
    if (variant === 'tray') setOpen(false);
  };

  if (variant === 'panel') {
    return (
      <div className="theme-grid" role="listbox" aria-label="Appearance themes">
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            role="option"
            aria-selected={settings.theme === theme.id}
            className={cx('theme-card', settings.theme === theme.id && 'is-on')}
            onClick={() => select(theme.id)}
          >
            <span className="theme-swatches" aria-hidden>
              {theme.swatches.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </span>
            <strong>{theme.label}</strong>
            <small>{theme.description}</small>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="theme-tray" ref={ref}>
      <button
        type="button"
        className={cx('task-theme', open && 'is-on')}
        aria-label="Change theme"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          play('click');
          setOpen((value) => !value);
        }}
      >
        <Palette size={16} />
      </button>
      {open && (
        <div className="theme-popover" role="dialog" aria-label="Theme selector">
          <p className="kicker">Themes</p>
          <ul>
            {themes.map((theme) => (
              <li key={theme.id}>
                <button
                  type="button"
                  className={cx(settings.theme === theme.id && 'is-on')}
                  aria-pressed={settings.theme === theme.id}
                  onClick={() => select(theme.id)}
                >
                  <span className="theme-swatches sm" aria-hidden>
                    {theme.swatches.map((color) => (
                      <i key={color} style={{ background: color }} />
                    ))}
                  </span>
                  <span>{theme.label}</span>
                  {settings.theme === theme.id && <em>Selected</em>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
