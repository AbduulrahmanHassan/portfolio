import { useEffect, useState, type CSSProperties } from 'react';
import { portfolioConfig, wallpaperById } from '../content/catalog';
import { useOs } from '../os/OsContext';
import { motionReduced } from '../os/settings';
import type { WallpaperDisplay, WallpaperFit } from '../data/types';

function displayFor(settings: ReturnType<typeof useOs>['settings']): WallpaperDisplay {
  if (!settings.wallpaperCustomized) return portfolioConfig.defaultWallpaper;
  return {
    fit: settings.wallpaperFit,
    focusX: settings.wallpaperFocusX,
    focusY: settings.wallpaperFocusY,
    brightness: settings.wallpaperBrightness,
    overlay: settings.wallpaperOverlay,
    blur: settings.wallpaperBlur,
  };
}

export function Wallpaper() {
  const { settings, customWallpaperUrl } = useOs();
  const choiceId = settings.wallpaperCustomized ? settings.wallpaperId : portfolioConfig.defaultWallpaperId;
  const builtin = wallpaperById(choiceId) ?? wallpaperById(portfolioConfig.defaultWallpaperId);
  const src = settings.wallpaperCustomized && settings.wallpaperUseCustom ? customWallpaperUrl : builtin?.src;
  const fallback = wallpaperById(portfolioConfig.defaultWallpaperId)?.src;
  const image = src || fallback || '';
  const display = displayFor(settings);
  const reduced = motionReduced(settings);
  const [shown, setShown] = useState(image);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (image === shown) return;
    if (reduced) {
      setShown(image);
      return;
    }
    setVisible(false);
    const timer = window.setTimeout(() => {
      setShown(image);
      setVisible(true);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [image, reduced, shown]);

  const fit = display.fit;
  const imageStyle = imageStyleFor(fit, display);

  return (
    <div
      className="wallpaper"
      data-fit={fit}
      aria-hidden="true"
      style={fit === 'tile' ? { backgroundImage: shown ? `url("${shown}")` : undefined } : undefined}
    >
      {fit !== 'tile' && shown && (
        <img className={visible ? 'wallpaper-photo is-in' : 'wallpaper-photo'} src={shown} alt="" style={imageStyle} />
      )}
      <div className="wallpaper-shade" style={{ opacity: display.overlay }} />
      <span className="mote" style={{ left: '18%', top: '22%' }} />
      <span className="mote" style={{ left: '62%', top: '16%', animationDelay: '-4s' }} />
      <span className="mote" style={{ left: '78%', top: '38%', animationDelay: '-8s' }} />
      <span className="pixel-pal" />
    </div>
  );
}

function imageStyleFor(fit: WallpaperFit, display: WallpaperDisplay): CSSProperties {
  const position = `${display.focusX}% ${display.focusY}%`;
  const filter = `brightness(${display.brightness}%) blur(${display.blur}px)`;
  // Keep object-fit in sync with CSS data-fit rules; always size to the desktop box.
  const box: CSSProperties = { width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none' };
  if (fit === 'stretch') return { ...box, objectFit: 'fill', objectPosition: position, filter };
  if (fit === 'fit' || fit === 'center') return { ...box, objectFit: 'contain', objectPosition: 'center', filter };
  return { ...box, objectFit: 'cover', objectPosition: position, filter };
}
