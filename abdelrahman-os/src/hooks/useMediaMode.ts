import { useEffect, useState } from 'react';

export type LayoutMode = 'mobile' | 'tablet' | 'desktop';

export function layoutModeFor(width: number): LayoutMode {
  if (width < 760) return 'mobile';
  if (width < 1100) return 'tablet';
  return 'desktop';
}

export function useMediaMode(): LayoutMode {
  const [mode, setMode] = useState<LayoutMode>(() =>
    typeof window === 'undefined' ? 'desktop' : layoutModeFor(window.innerWidth),
  );

  useEffect(() => {
    const onResize = () => setMode(layoutModeFor(window.innerWidth));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return mode;
}
