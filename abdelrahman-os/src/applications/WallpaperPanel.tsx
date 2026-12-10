import { useEffect, useState } from 'react';
import { portfolioConfig, wallpaperById, wallpapers } from '../content/catalog';
import { useOs } from '../os/OsContext';
import type { WallpaperDisplay, WallpaperFit } from '../data/types';
import { wallpaperFileError } from '../os/wallpaperStore';
import { cx } from '../utils/format';

type Draft =
  | { kind: 'builtin'; id: string; display: WallpaperDisplay }
  | { kind: 'upload'; file: File; url: string; name: string; display: WallpaperDisplay };

const fits: { id: WallpaperFit; label: string }[] = [
  { id: 'fill', label: 'Fill screen' },
  { id: 'fit', label: 'Show full image' },
  { id: 'stretch', label: 'Stretch' },
  { id: 'center', label: 'Center' },
  { id: 'tile', label: 'Tile' },
];

function currentDisplay(settings: ReturnType<typeof useOs>['settings']): WallpaperDisplay {
  if (!settings.wallpaperCustomized) return { ...portfolioConfig.defaultWallpaper };
  return {
    fit: settings.wallpaperFit,
    focusX: settings.wallpaperFocusX,
    focusY: settings.wallpaperFocusY,
    brightness: settings.wallpaperBrightness,
    overlay: settings.wallpaperOverlay,
    blur: settings.wallpaperBlur,
  };
}

export function WallpaperPanel() {
  const { settings, patchSettings, customWallpaperUrl, rememberCustomWallpaper, forgetCustomWallpaper, notify } = useOs();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const appliedName = settings.wallpaperCustomized && settings.wallpaperUseCustom
    ? 'Custom upload'
    : (wallpaperById(settings.wallpaperCustomized ? settings.wallpaperId : portfolioConfig.defaultWallpaperId)?.name ?? 'Default');

  const uploadUrl = draft?.kind === 'upload' ? draft.url : null;
  useEffect(() => {
    return () => {
      if (uploadUrl) URL.revokeObjectURL(uploadUrl);
    };
  }, [uploadUrl]);

  const previewSrc = draft
    ? draft.kind === 'upload'
      ? draft.url
      : wallpaperById(draft.id)?.src
    : settings.wallpaperUseCustom
      ? customWallpaperUrl
      : wallpaperById(settings.wallpaperCustomized ? settings.wallpaperId : portfolioConfig.defaultWallpaperId)?.src;
  const previewDisplay = draft?.display ?? currentDisplay(settings);
  const previewName = draft ? (draft.kind === 'upload' ? draft.name : wallpaperById(draft.id)?.name) : appliedName;

  function chooseBuiltin(id: string) {
    const paper = wallpaperById(id);
    if (!paper) return;
    if (paper.locked && !settings.signalUnlocked) {
      notify('Signal is still locked. It is somewhere on this desktop.');
      return;
    }
    setDraft({
      kind: 'builtin',
      id,
      display: {
        ...currentDisplay(settings),
        focusX: paper.focusX ?? 50,
        focusY: paper.focusY ?? 50,
      },
    });
  }

  function onFile(file: File | undefined) {
    if (!file) return;
    const problem = wallpaperFileError(file);
    if (problem) {
      notify(problem);
      return;
    }
    const url = URL.createObjectURL(file);
    setDraft({
      kind: 'upload',
      file,
      url,
      name: file.name,
      // Normal desktop wallpapers should cover the screen and stay centered.
      display: {
        ...currentDisplay(settings),
        fit: 'fill',
        focusX: 50,
        focusY: 50,
        blur: 0,
      },
    });
  }

  async function applyDraft() {
    if (!draft) return;
    setBusy(true);
    try {
      const display = draft.display;
      if (draft.kind === 'upload') {
        await rememberCustomWallpaper(draft.file);
        patchSettings(
          {
            wallpaperCustomized: true,
            wallpaperUseCustom: true,
            wallpaperFit: display.fit,
            wallpaperFocusX: display.focusX,
            wallpaperFocusY: display.focusY,
            wallpaperBrightness: display.brightness,
            wallpaperOverlay: display.overlay,
            wallpaperBlur: display.blur,
          },
          'Wallpaper updated on this device.',
        );
      } else {
        patchSettings(
          {
            wallpaperCustomized: true,
            wallpaperUseCustom: false,
            wallpaperId: draft.id,
            wallpaperFit: display.fit,
            wallpaperFocusX: display.focusX,
            wallpaperFocusY: display.focusY,
            wallpaperBrightness: display.brightness,
            wallpaperOverlay: display.overlay,
            wallpaperBlur: display.blur,
          },
          'Wallpaper updated on this device.',
        );
      }
      setDraft(null);
    } catch {
      notify('The wallpaper could not be saved in this browser.');
    } finally {
      setBusy(false);
    }
  }

  async function restoreDefault() {
    setBusy(true);
    try {
      await forgetCustomWallpaper();
      patchSettings(
        {
          wallpaperCustomized: false,
          wallpaperUseCustom: false,
          wallpaperId: portfolioConfig.defaultWallpaperId,
          ...spreadDisplay(portfolioConfig.defaultWallpaper),
        },
        'Default wallpaper restored.',
      );
      setDraft(null);
    } catch {
      notify('The custom wallpaper could not be removed.');
    } finally {
      setBusy(false);
    }
  }

  function updateDisplay(partial: Partial<WallpaperDisplay>) {
    const base = draft?.display ?? currentDisplay(settings);
    const display = { ...base, ...partial };
    if (draft) setDraft({ ...draft, display });
    else {
      const id = settings.wallpaperCustomized ? settings.wallpaperId : portfolioConfig.defaultWallpaperId;
      setDraft({ kind: 'builtin', id, display });
    }
  }

  return (
    <section className="wallpaper-settings">
      <p className="kicker">Personalization</p>
      <h3>Desktop wallpaper</h3>
      <p className="muted">Current wallpaper: {appliedName}. A choice here stays on this device. The site default is set in the project files.</p>
      <div className="wallpaper-preview" data-fit={previewDisplay.fit}>
        {previewSrc && previewDisplay.fit !== 'tile' && (
          <img
            src={previewSrc}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              maxWidth: 'none',
              maxHeight: 'none',
              objectFit: previewDisplay.fit === 'stretch' ? 'fill' : previewDisplay.fit === 'fill' ? 'cover' : 'contain',
              objectPosition:
                previewDisplay.fit === 'fit' || previewDisplay.fit === 'center'
                  ? 'center'
                  : `${previewDisplay.focusX}% ${previewDisplay.focusY}%`,
              filter: `brightness(${previewDisplay.brightness}%) blur(${previewDisplay.blur}px)`,
            }}
          />
        )}
        {previewSrc && previewDisplay.fit === 'tile' && (
          <div style={{ backgroundImage: `url("${previewSrc}")` }} />
        )}
        <span style={{ opacity: previewDisplay.overlay }} />
      </div>
      <p className="muted">Preview: {previewName}. Apply to put it on the desktop.</p>
      <div className="wallpaper-gallery">
        {wallpapers.map((paper) => {
          const locked = paper.locked && !settings.signalUnlocked;
          const selected = draft?.kind === 'builtin' && draft.id === paper.id;
          return (
            <button
              key={paper.id}
              type="button"
              className={cx('wallpaper-card', selected && 'is-on')}
              onClick={() => chooseBuiltin(paper.id)}
            >
              <img src={paper.src} alt="" />
              <span>{locked ? `${paper.name} locked` : paper.name}</span>
            </button>
          );
        })}
      </div>
      <label className="text-btn wallpaper-upload">
        Upload custom wallpaper
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          onChange={(event) => {
            onFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </label>
      <div className="set-choice">
        {fits.map((fit) => (
          <button
            key={fit.id}
            type="button"
            className={cx(previewDisplay.fit === fit.id && 'is-on')}
            aria-pressed={previewDisplay.fit === fit.id}
            onClick={() => updateDisplay({ fit: fit.id })}
          >
            {fit.label}
          </button>
        ))}
      </div>
      <label className="wallpaper-slider">
        Horizontal focus
        <input type="range" min={0} max={100} value={previewDisplay.focusX} onChange={(event) => updateDisplay({ focusX: Number(event.target.value) })} />
      </label>
      <label className="wallpaper-slider">
        Vertical focus
        <input type="range" min={0} max={100} value={previewDisplay.focusY} onChange={(event) => updateDisplay({ focusY: Number(event.target.value) })} />
      </label>
      <label className="wallpaper-slider">
        Brightness
        <input type="range" min={40} max={140} value={previewDisplay.brightness} onChange={(event) => updateDisplay({ brightness: Number(event.target.value) })} />
      </label>
      <label className="wallpaper-slider">
        Dark overlay
        <input type="range" min={0} max={75} value={Math.round(previewDisplay.overlay * 100)} onChange={(event) => updateDisplay({ overlay: Number(event.target.value) / 100 })} />
      </label>
      <label className="wallpaper-slider">
        Blur
        <input type="range" min={0} max={12} value={previewDisplay.blur} onChange={(event) => updateDisplay({ blur: Number(event.target.value) })} />
      </label>
      <div className="set-actions">
        <button type="button" className="text-btn" disabled={!draft || busy} onClick={() => void applyDraft()}>
          Apply wallpaper
        </button>
        <button type="button" className="text-btn" disabled={busy} onClick={() => void restoreDefault()}>
          Restore default
        </button>
        {settings.wallpaperUseCustom && (
          <button type="button" className="text-btn" disabled={busy} onClick={() => void restoreDefault()}>
            Remove custom wallpaper
          </button>
        )}
      </div>
    </section>
  );
}

function spreadDisplay(display: WallpaperDisplay) {
  return {
    wallpaperFit: display.fit,
    wallpaperFocusX: display.focusX,
    wallpaperFocusY: display.focusY,
    wallpaperBrightness: display.brightness,
    wallpaperOverlay: display.overlay,
    wallpaperBlur: display.blur,
  };
}
