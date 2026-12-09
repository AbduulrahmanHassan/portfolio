import { useEffect, useRef, useState } from 'react';
import { useOs } from '../os/OsContext';
import { runCommand, type TermLine } from '../os/terminal';
import { cx } from '../utils/format';

const opener: TermLine[] = [
  { kind: 'info', text: 'ABDELRAHMAN OS  ·  portfolio terminal' },
  { kind: 'info', text: 'Type help. This shell only reads the portfolio archive.' },
];

export default function Terminal() {
  const { settings, openApp, unlockSignal } = useOs();
  const [lines, setLines] = useState<TermLine[]>(opener);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [lines]);

  function submit(command: string) {
    const result = runCommand(command, settings, new Date());
    if (result.effects.some((effect) => effect.type === 'clear')) {
      setLines([]);
    } else {
      setLines((current) => [...current, { kind: 'in', text: command } satisfies TermLine, ...result.lines].slice(-500));
    }
    for (const effect of result.effects) {
      if (effect.type === 'open') openApp(effect.appId, effect.projectId);
      if (effect.type === 'unlock-signal') unlockSignal();
    }
    if (command.trim()) setHistory((current) => [...current, command]);
    setHistoryIndex(-1);
    setValue('');
  }

  return (
    <div className="term app-fill" onClick={() => inputRef.current?.focus()}>
      <div className="term-scroll" ref={scroller}>
        {lines.map((line, index) => (
          <p key={`${index}-${line.text}`} className={cx('term-line', `is-${line.kind}`)}>
            {line.kind === 'in' ? `abdelrahman@os:~$ ${line.text}` : line.text || '\u00a0'}
          </p>
        ))}
      </div>
      <form
        className="term-form"
        onSubmit={(event) => {
          event.preventDefault();
          submit(value);
        }}
      >
        <span>abdelrahman@os:~$</span>
        <input
          ref={inputRef}
          value={value}
          aria-label="Terminal command"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowUp') {
              event.preventDefault();
              const next = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
              if (history[next]) {
                setHistoryIndex(next);
                setValue(history[next]);
              }
            } else if (event.key === 'ArrowDown') {
              event.preventDefault();
              if (historyIndex < 0) return;
              const next = historyIndex + 1;
              if (next >= history.length) {
                setHistoryIndex(-1);
                setValue('');
              } else {
                setHistoryIndex(next);
                setValue(history[next]);
              }
            }
          }}
        />
      </form>
    </div>
  );
}
