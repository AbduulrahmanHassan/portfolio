import type { WallpaperDisplay } from './schema';

/**
 * What every visitor sees until they choose their own wallpaper on this device.
 * Replacing the image file, or pointing defaultWallpaperId at another id in wallpapers.ts,
 * updates the default after you deploy. It does not overwrite a wallpaper someone already chose locally.
 */
export const portfolioConfig = {
  defaultWallpaperId: 'default',
  defaultWallpaper: {
    fit: 'fill',
    focusX: 72,
    focusY: 62,
    brightness: 100,
    overlay: 0.38,
    blur: 0,
  } satisfies WallpaperDisplay,
};
