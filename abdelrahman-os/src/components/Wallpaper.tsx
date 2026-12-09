export function Wallpaper() {
  return (
    <div className="wallpaper" aria-hidden="true">
      <div className="wallpaper-glow" />
      <div className="wallpaper-grid" />
      <svg className="wallpaper-art wall-arch" viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMax slice">
        <g fill="#192442">
          <rect x="860" y="560" width="70" height="340" />
          <rect x="948" y="470" width="110" height="430" />
          <rect x="1074" y="520" width="84" height="380" />
          <rect x="1174" y="390" width="150" height="510" />
          <rect x="1340" y="610" width="100" height="290" />
        </g>
        <g fill="#111A30">
          <rect x="980" y="620" width="220" height="18" />
          <rect x="760" y="760" width="680" height="140" />
        </g>
        <g fill="var(--accent)" opacity="0.7">
          <rect x="1188" y="430" width="10" height="10" />
          <rect x="1210" y="430" width="10" height="10" />
          <rect x="1188" y="452" width="10" height="10" />
          <rect x="972" y="510" width="8" height="8" />
          <rect x="990" y="510" width="8" height="8" />
          <rect x="1092" y="560" width="8" height="8" />
        </g>
        <g fill="var(--accent-2)" opacity="0.55">
          <rect x="220" y="140" width="6" height="6" />
          <rect x="420" y="220" width="4" height="4" />
          <rect x="640" y="120" width="5" height="5" />
        </g>
      </svg>
      <svg className="wallpaper-art wall-grid" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <circle cx="1040" cy="360" r="180" fill="none" stroke="#192442" strokeWidth="18" />
        <circle cx="1040" cy="360" r="90" fill="none" stroke="var(--accent)" strokeOpacity="0.35" strokeWidth="2" />
        <g fill="#192442">
          <rect x="180" y="640" width="40" height="40" />
          <rect x="240" y="600" width="40" height="80" />
          <rect x="300" y="660" width="40" height="20" />
          <rect x="900" y="680" width="28" height="28" />
          <rect x="940" y="640" width="28" height="68" />
        </g>
      </svg>
      <svg className="wallpaper-art wall-signal" viewBox="0 0 1440 900" preserveAspectRatio="none">
        {Array.from({ length: 18 }, (_, index) => (
          <line
            key={index}
            x1="0"
            x2="1440"
            y1={80 + index * 42}
            y2={80 + index * 42}
            stroke="rgba(233,237,250,0.06)"
            strokeWidth="1"
          />
        ))}
        <line x1="1040" y1="0" x2="1040" y2="900" stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="2" />
      </svg>
      <span className="mote" style={{ left: '18%', top: '22%' }} />
      <span className="mote" style={{ left: '62%', top: '16%', animationDelay: '-4s' }} />
      <span className="mote" style={{ left: '78%', top: '38%', animationDelay: '-8s' }} />
      <span className="pixel-pal" />
    </div>
  );
}
