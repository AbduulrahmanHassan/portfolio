import { cx } from '../../utils/format';

type Props = {
  className?: string;
  compact?: boolean;
};

/** Original abstract technical illustration — not a photo of the installation. */
export function RadarCover({ className, compact }: Props) {
  return (
    <div className={cx('radar-cover', compact && 'is-compact', className)} aria-hidden>
      <svg className="radar-cover-svg" viewBox="0 0 640 360" role="img">
        <defs>
          <radialGradient id="radarGlow" cx="50%" cy="55%" r="55%">
            <stop offset="0%" stopColor="#3d7cff" stopOpacity="0.35" />
            <stop offset="55%" stopColor="#15254a" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#070b16" stopOpacity="1" />
          </radialGradient>
          <linearGradient id="projWash" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1a2b55" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#548cff" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        <rect width="640" height="360" fill="#070b16" />
        <rect width="640" height="360" fill="url(#radarGlow)" />
        <rect width="640" height="360" fill="url(#projWash)" />

        {/* Projection grid */}
        <g className="radar-grid" stroke="rgba(132,168,255,0.18)" strokeWidth="1" fill="none">
          {Array.from({ length: 13 }, (_, i) => (
            <line key={`v${i}`} x1={40 + i * 46} y1="28" x2={40 + i * 46} y2="332" />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`h${i}`} x1="40" y1={28 + i * 43} x2="600" y2={28 + i * 43} />
          ))}
        </g>

        {/* Sensor housing cue */}
        <g transform="translate(78 248)" fill="none" stroke="rgba(170,196,255,0.55)" strokeWidth="1.5">
          <rect x="0" y="0" width="54" height="36" rx="4" />
          <circle cx="27" cy="18" r="8" />
          <circle cx="27" cy="18" r="3" fill="rgba(84,140,255,0.85)" stroke="none" />
        </g>

        {/* Radar rings */}
        <g className="radar-rings" transform="translate(340 188)" fill="none" stroke="rgba(120,170,255,0.55)">
          <circle r="42" />
          <circle r="78" />
          <circle r="118" />
          <circle r="158" strokeOpacity="0.35" />
        </g>

        {/* Sweep */}
        <g transform="translate(340 188)">
          <g className="radar-sweep">
            <path d="M0 0 L150 -18 A152 152 0 0 1 132 74 Z" fill="rgba(84,140,255,0.22)" />
            <line x1="0" y1="0" x2="158" y2="0" stroke="#9ec0ff" strokeWidth="2" />
          </g>
        </g>

        {/* Detection points */}
        <g className="radar-blips" fill="#8eb6ff">
          <circle className="radar-blip" cx="286" cy="132" r="4" />
          <circle className="radar-blip" cx="402" cy="156" r="3.5" style={{ animationDelay: '0.4s' }} />
          <circle className="radar-blip" cx="358" cy="236" r="3" style={{ animationDelay: '0.9s' }} />
          <circle className="radar-blip" cx="246" cy="208" r="3.5" style={{ animationDelay: '1.3s' }} />
          <circle className="radar-blip" cx="430" cy="214" r="2.5" style={{ animationDelay: '1.7s' }} />
        </g>

        <text x="40" y="330" fill="rgba(180,200,240,0.55)" fontFamily="IBM Plex Mono, monospace" fontSize="11">
          ABSTRACT TECHNICAL ILLUSTRATION · NOT INSTALLATION FOOTAGE
        </text>
      </svg>
    </div>
  );
}
