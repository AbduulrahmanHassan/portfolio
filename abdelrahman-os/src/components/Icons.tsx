type GlyphProps = { id: string; size?: number };

export function Glyph({ id, size = 28 }: GlyphProps) {
  return (
    <svg className="glyph" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      {mark(id)}
    </svg>
  );
}

function mark(id: string) {
  const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (id) {
    case 'computer':
      return (
        <g {...stroke}>
          <rect x="5" y="6" width="22" height="15" rx="2" />
          <path d="M12 25h8M16 21v4" />
        </g>
      );
    case 'about':
      return (
        <g {...stroke}>
          <circle cx="16" cy="11" r="4" />
          <path d="M8.5 25.5c1.2-4 3.8-6 7.5-6s6.3 2 7.5 6" />
        </g>
      );
    case 'projects':
    case 'project':
      return (
        <g {...stroke}>
          <path d="M6 11.5h7l2 2H26v10.5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-12.5z" />
          <path d="M6 11.5V9a2 2 0 0 1 2-2h5l2 2" />
        </g>
      );
    case 'xr':
      return (
        <g {...stroke}>
          <path d="M7 16 11 8h10l4 8-4 8H11z" />
          <path d="M11 16h10" />
        </g>
      );
    case 'games':
      return (
        <g {...stroke}>
          <rect x="8" y="6" width="16" height="20" rx="2" />
          <path d="M8 12h16" />
          <circle cx="13" cy="20" r="1" fill="currentColor" stroke="none" />
          <circle cx="19" cy="20" r="1" fill="currentColor" stroke="none" />
        </g>
      );
    case 'art':
      return (
        <g {...stroke}>
          <rect x="6" y="7" width="15" height="18" rx="1.5" />
          <path d="M19 22.5 25.5 8" />
        </g>
      );
    case 'experience':
      return (
        <g {...stroke}>
          <path d="M16 6v20" />
          <circle cx="16" cy="9" r="2" fill="currentColor" stroke="none" />
          <circle cx="16" cy="16" r="2" fill="currentColor" stroke="none" />
          <circle cx="16" cy="23" r="2" fill="currentColor" stroke="none" />
        </g>
      );
    case 'skills':
      return (
        <g {...stroke}>
          <circle cx="9" cy="11" r="2.2" />
          <circle cx="23" cy="9" r="2.2" />
          <circle cx="16" cy="23" r="2.2" />
          <path d="M11 12.2 14.2 21M21 10.8 17.6 21M11.2 10h9.4" />
        </g>
      );
    case 'resume':
      return (
        <g {...stroke}>
          <path d="M9 5h9l6 6v16a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
          <path d="M18 5v6h6M11 17h10M11 21h7" />
        </g>
      );
    case 'contact':
      return (
        <g {...stroke}>
          <path d="M8 22c2-6 4.2-9 8-9s6 3 8 9" />
          <circle cx="16" cy="10" r="2.4" />
          <path d="M6 14a12 12 0 0 1 20 0" />
        </g>
      );
    case 'terminal':
      return (
        <g {...stroke}>
          <rect x="5" y="7" width="22" height="18" rx="2" />
          <path d="M9 13l4 3-4 3M15 19h8" />
        </g>
      );
    case 'settings':
      return (
        <g {...stroke}>
          <path d="M6 12h12M22 12h4M18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM6 20h4M14 20h12" />
          <circle cx="12" cy="20" r="2" />
        </g>
      );
    case 'recycle':
      return (
        <g {...stroke}>
          <path d="M10 11h12l-1.2 13H11.2z" />
          <path d="M8 11h16M13 11V8h6v3" />
        </g>
      );
    case 'yuki':
      return (
        <g {...stroke}>
          <path d="M10 14c0-4 2.4-7 6-7s6 3 6 7c0 4.5-2.2 8-6 8s-6-3.5-6-8z" />
          <path d="M12 9.5 10 6.5M20 9.5l2-3" />
          <circle cx="14" cy="13.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="18" cy="13.5" r="1" fill="currentColor" stroke="none" />
          <path d="M15.2 17.2c.5.5 1.1.5 1.6 0" />
        </g>
      );
    default:
      return <rect x="7" y="7" width="18" height="18" rx="3" {...stroke} />;
  }
}

export function CoreMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <rect x="1.4" y="1.4" width="15.2" height="15.2" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="6" y="6" width="6" height="6" fill="currentColor" />
    </svg>
  );
}
