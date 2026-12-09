import { useEffect, useState } from 'react';
import { useOs } from '../os/OsContext';
import { BOOT_KEY, motionReduced } from '../os/settings';

const LINES = [
  'Initializing interface',
  'Loading creative modules',
  'Connecting project archive',
  'Loading workspace',
  'System ready',
];

export function Boot({ onDone }: { onDone: () => void }) {
  const { settings } = useOs();
  const reduced = motionReduced(settings);
  const [step, setStep] = useState(reduced ? LINES.length : 0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      sessionStorage.setItem(BOOT_KEY, '1');
      if (reduced) {
        onDone();
        return;
      }
      setLeaving(true);
      window.setTimeout(onDone, 260);
    };
    if (reduced) {
      const timer = window.setTimeout(finish, 420);
      return () => window.clearTimeout(timer);
    }
    const timers = LINES.map((_, index) => window.setTimeout(() => setStep(index + 1), 260 * (index + 1)));
    const done = window.setTimeout(finish, 1550);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(done);
    };
  }, [onDone, reduced]);

  return (
    <div className={`boot${leaving ? ' is-leave' : ''}`} data-boot="true">
      <div className="boot-card">
        <p className="boot-kicker">Personal environment</p>
        <h2>ABDELRAHMAN OS</h2>
        <p className="boot-sub">PERSONAL DEVELOPMENT ENVIRONMENT</p>
        <div className="boot-track" aria-hidden="true">
          <span style={{ width: `${Math.min(100, (step / LINES.length) * 100)}%` }} />
        </div>
        <ol className="boot-log">
          {LINES.slice(0, step).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
      <button
        type="button"
        className="boot-skip"
        onClick={() => {
          sessionStorage.setItem(BOOT_KEY, '1');
          onDone();
        }}
      >
        Skip
      </button>
    </div>
  );
}
