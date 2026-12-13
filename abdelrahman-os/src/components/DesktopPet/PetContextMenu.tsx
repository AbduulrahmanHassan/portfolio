import { useEffect, useRef } from 'react';

export type PetMenuAction =
  | 'ask'
  | 'pet'
  | 'play'
  | 'yarn'
  | 'sleep'
  | 'wake'
  | 'rename'
  | 'hide'
  | 'settings';

const ACTIONS: { id: PetMenuAction; label: string }[] = [
  { id: 'ask', label: 'Talk to Yuki' },
  { id: 'pet', label: 'Pet' },
  { id: 'play', label: 'Play with Yuki' },
  { id: 'yarn', label: 'Throw Yarn' },
  { id: 'sleep', label: 'Let Sleep' },
  { id: 'wake', label: 'Wake Up' },
  { id: 'rename', label: 'Rename' },
  { id: 'hide', label: 'Hide Pet' },
  { id: 'settings', label: 'Pet Settings' },
];

type Props = {
  x: number;
  y: number;
  onAction: (id: PetMenuAction) => void;
  onClose: () => void;
};

export function PetContextMenu({ x, y, onAction, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, [onClose]);

  useEffect(() => {
    ref.current?.querySelector('button')?.focus();
  }, []);

  return (
    <div
      ref={ref}
      className="desk-menu pet-menu"
      role="menu"
      aria-label="Pet actions"
      style={{ left: x, top: y }}
    >
      {ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          role="menuitem"
          onClick={() => {
            onAction(action.id);
            onClose();
          }}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}
