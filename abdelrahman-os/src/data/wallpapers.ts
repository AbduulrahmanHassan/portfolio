import type { BuiltinWallpaper } from './schema';

/** Add a wallpaper by putting the image in public/assets/wallpapers/ and appending an entry here. */
export const wallpapers: BuiltinWallpaper[] = [
  { id: 'default', name: 'Default', src: '/assets/wallpapers/default.jpg', focusX: 72, focusY: 62 },
  { id: 'dark-blue', name: 'Dark Blue', src: '/assets/wallpapers/dark-blue.jpg', focusX: 68, focusY: 70 },
  { id: 'purple', name: 'Purple Atmosphere', src: '/assets/wallpapers/purple.jpg', focusX: 50, focusY: 45 },
  { id: 'minimal', name: 'Minimal', src: '/assets/wallpapers/minimal.jpg', focusX: 50, focusY: 50 },
  { id: 'pixel', name: 'Pixel Art', src: '/assets/wallpapers/pixel.jpg', focusX: 70, focusY: 80 },
  { id: 'signal', name: 'Signal', src: '/assets/wallpapers/signal.jpg', locked: true, focusX: 66, focusY: 50 },
];
