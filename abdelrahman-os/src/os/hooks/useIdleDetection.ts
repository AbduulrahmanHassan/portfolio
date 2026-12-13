import { useEffect, useRef, useState } from 'react';
import { BOOT_KEY } from '../settings';

type Options = {
  enabled: boolean;
  seconds: number;
};

/**
 * Single inactivity timer for the screensaver.
 * Ignores activity while the boot overlay is still running.
 */
export function useIdleDetection({ enabled, seconds }: Options) {
  const [idle, setIdle] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => {
    if (!enabled || seconds <= 0) {
      setIdle(false);
      return;
    }

    const booted = () => sessionStorage.getItem(BOOT_KEY) === '1';

    const clear = () => window.clearTimeout(timerRef.current);

    const arm = () => {
      clear();
      if (!booted() || document.hidden) return;
      timerRef.current = window.setTimeout(() => setIdle(true), seconds * 1000);
    };

    const wake = () => {
      setIdle(false);
      arm();
    };

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'];
    for (const name of events) window.addEventListener(name, wake, { passive: true });
    document.addEventListener('visibilitychange', arm);
    arm();

    return () => {
      clear();
      for (const name of events) window.removeEventListener(name, wake);
      document.removeEventListener('visibilitychange', arm);
    };
  }, [enabled, seconds]);

  return idle;
}

export const SCREENSAVER_EVENT = 'aos-screensaver';

export function emitScreensaverState(active: boolean) {
  window.dispatchEvent(new CustomEvent(SCREENSAVER_EVENT, { detail: { active } }));
}
