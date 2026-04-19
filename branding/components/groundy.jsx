/* Groundy — cute, customizable, adaptive SVG character
 * Props:
 *   size:    px (width = height)
 *   mood:    'calm' | 'happy' | 'sleepy' | 'anxious' | 'proud' | 'cozy'
 *   level:   1..10  (subtle: bigger cheeks + sparkle halo at higher levels)
 *   theme:   'mint' | 'peach' | 'sky' | 'lavender' | 'amber' | 'moss'
 *   hat:     null | 'beanie' | 'flower' | 'crown' | 'leaf'
 *   accessory: null | 'scarf' | 'bowtie' | 'headphones'
 *   float:   bool — idle floating animation
 *   interactive: bool — hover/press scale
 *   onTap:   () => void
 */
function Groundy({
  size = 160,
  mood = 'calm',
  level = 3,
  theme = 'mint',
  hat = null,
  accessory = null,
  float = true,
  interactive = false,
  onTap,
  className = ''
}) {
  const [pressed, setPressed] = React.useState(false);

  const palettes = {
    mint:     { body: '#A7F3D0', belly: '#ECFDF5', shade: '#6EE7B7', cheek: '#FDA4AF', outline: '#0F3D2E' },
    peach:    { body: '#FECACA', belly: '#FFF1F2', shade: '#FCA5A5', cheek: '#F472B6', outline: '#4A1D1D' },
    sky:      { body: '#BAE6FD', belly: '#F0F9FF', shade: '#7DD3FC', cheek: '#FDA4AF', outline: '#0C2E4A' },
    lavender: { body: '#DDD6FE', belly: '#F5F3FF', shade: '#C4B5FD', cheek: '#F9A8D4', outline: '#2E1065' },
    amber:    { body: '#FDE68A', belly: '#FFFBEB', shade: '#FCD34D', cheek: '#FDA4AF', outline: '#422006' },
    moss:     { body: '#BBF7D0', belly: '#F0FDF4', shade: '#86EFAC', cheek: '#FCA5A5', outline: '#14532D' },
  };

  // Mood presets: body color shift + eye/mouth shape
  const moodMap = {
    calm:    { eye: 'open', mouth: 'smile',  bodyTint: null,        overlay: null },
    happy:   { eye: 'curve', mouth: 'grin',   bodyTint: null,        overlay: 'sparkle' },
    sleepy:  { eye: 'closed', mouth: 'small', bodyTint: 'lavender',  overlay: 'zzz' },
    anxious: { eye: 'worried', mouth: 'ohsmall', bodyTint: 'peach',  overlay: 'wobble' },
    proud:   { eye: 'star', mouth: 'grin',   bodyTint: 'amber',      overlay: 'sparkle' },
    cozy:    { eye: 'curve', mouth: 'smile',  bodyTint: null,        overlay: null },
  };
  const m = moodMap[mood] || moodMap.calm;
  const effectiveTheme = m.bodyTint || theme;
  const p = palettes[effectiveTheme] || palettes.mint;

  // Halo intensity grows with level
  const haloOpacity = Math.min(0.6, 0.15 + level * 0.05);
  const cheekScale = 1 + Math.min(0.3, level * 0.03);

  const handleTap = () => {
    if (!onTap) return;
    setPressed(true);
    onTap();
    setTimeout(() => setPressed(false), 480);
  };

  // Eye shapes
  const renderEye = (cx) => {
    const cy = 96;
    if (m.eye === 'closed') {
      return <path d={`M ${cx-8} ${cy} q 8 -6 16 0`} stroke={p.outline} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    }
    if (m.eye === 'curve') {
      return <path d={`M ${cx-7} ${cy+2} q 7 -8 14 0`} stroke={p.outline} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    }
    if (m.eye === 'worried') {
      return (
        <g>
          <ellipse cx={cx} cy={cy} rx="4" ry="5" fill={p.outline} />
          <circle cx={cx+1.2} cy={cy-1.5} r="1.3" fill="#fff" />
          <path d={`M ${cx-8} ${cy-8} q 8 -3 16 0`} stroke={p.outline} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    if (m.eye === 'star') {
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <path d="M 0 -6 L 1.5 -1.5 L 6 0 L 1.5 1.5 L 0 6 L -1.5 1.5 L -6 0 L -1.5 -1.5 Z" fill={p.outline} />
        </g>
      );
    }
    // open (default)
    return (
      <g>
        <ellipse cx={cx} cy={cy} rx="4.2" ry="5.4" fill={p.outline} className="groundy-blink" />
        <circle cx={cx+1.4} cy={cy-1.8} r="1.4" fill="#fff" />
      </g>
    );
  };

  // Mouth shapes
  const renderMouth = () => {
    const cx = 100, cy = 112;
    if (m.mouth === 'grin') {
      return <path d={`M ${cx-10} ${cy} q 10 10 20 0 q -10 4 -20 0 z`} fill={p.outline} />;
    }
    if (m.mouth === 'small') {
      return <path d={`M ${cx-4} ${cy} q 4 2 8 0`} stroke={p.outline} strokeWidth="2" fill="none" strokeLinecap="round" />;
    }
    if (m.mouth === 'ohsmall') {
      return <ellipse cx={cx+4} cy={cy} rx="3.5" ry="3" fill={p.outline} />;
    }
    // smile
    return <path d={`M ${cx-8} ${cy} q 8 8 16 0`} stroke={p.outline} strokeWidth="2.4" fill="none" strokeLinecap="round" />;
  };

  // Hats
  const renderHat = () => {
    if (hat === 'beanie') {
      return (
        <g>
          <path d="M 55 60 Q 100 30 145 60 Q 148 72 140 76 L 60 76 Q 52 72 55 60 Z" fill="#6366F1" />
          <rect x="55" y="72" width="90" height="10" rx="3" fill="#4F46E5" />
          <circle cx="100" cy="34" r="7" fill="#FDE68A" />
        </g>
      );
    }
    if (hat === 'flower') {
      return (
        <g transform="translate(100, 56)">
          <circle cx="-12" cy="0" r="8" fill="#FDA4AF" />
          <circle cx="12" cy="0" r="8" fill="#FDA4AF" />
          <circle cx="0" cy="-10" r="8" fill="#FDA4AF" />
          <circle cx="-8" cy="8" r="8" fill="#FDA4AF" />
          <circle cx="8" cy="8" r="8" fill="#FDA4AF" />
          <circle cx="0" cy="0" r="6" fill="#FBBF24" />
        </g>
      );
    }
    if (hat === 'crown') {
      return (
        <g>
          <path d="M 65 68 L 72 48 L 85 60 L 100 42 L 115 60 L 128 48 L 135 68 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="85" cy="60" r="3" fill="#F43F5E" />
          <circle cx="100" cy="52" r="3" fill="#10B981" />
          <circle cx="115" cy="60" r="3" fill="#3B82F6" />
        </g>
      );
    }
    if (hat === 'leaf') {
      return (
        <g transform="translate(100, 58) rotate(-20)">
          <path d="M 0 0 Q -18 -18 0 -28 Q 18 -18 0 0 Z" fill="#86EFAC" stroke="#14532D" strokeWidth="1.2" />
          <path d="M 0 -2 L 0 -24" stroke="#14532D" strokeWidth="1" />
        </g>
      );
    }
    return null;
  };

  // Accessories
  const renderAccessory = () => {
    if (accessory === 'scarf') {
      return (
        <g>
          <path d="M 55 135 Q 100 148 145 135 L 145 150 Q 100 162 55 150 Z" fill="#F43F5E" />
          <path d="M 140 148 L 155 185 L 140 182 L 135 155 Z" fill="#BE123C" />
          <path d="M 60 148 L 60 185 L 70 180 L 70 150 Z" fill="#BE123C" />
        </g>
      );
    }
    if (accessory === 'bowtie') {
      return (
        <g transform="translate(100, 140)">
          <path d="M -16 -6 L -4 0 L -16 6 Z" fill="#4F46E5" />
          <path d="M 16 -6 L 4 0 L 16 6 Z" fill="#4F46E5" />
          <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#6366F1" />
        </g>
      );
    }
    if (accessory === 'headphones') {
      return (
        <g>
          <path d="M 56 90 Q 56 45 100 45 Q 144 45 144 90" stroke="#334155" strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="48" y="82" width="16" height="24" rx="4" fill="#F43F5E" />
          <rect x="136" y="82" width="16" height="24" rx="4" fill="#F43F5E" />
        </g>
      );
    }
    return null;
  };

  return (
    <div
      className={`groundy ${float ? 'groundy-float' : ''} ${pressed ? 'groundy-bounce' : ''} ${className}`}
      style={{ width: size, height: size, cursor: interactive ? 'pointer' : 'default' }}
      onClick={handleTap}
    >
      <svg viewBox="0 0 200 200" aria-label={`Groundy is feeling ${mood}`}>
        <defs>
          <radialGradient id={`g-halo-${effectiveTheme}`} cx="50%" cy="55%" r="55%">
            <stop offset="0%" stopColor={p.body} stopOpacity={haloOpacity} />
            <stop offset="100%" stopColor={p.body} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`g-body-${effectiveTheme}`} cx="35%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="25%" stopColor={p.body} stopOpacity="1" />
            <stop offset="100%" stopColor={p.shade} stopOpacity="1" />
          </radialGradient>
        </defs>

        {/* Halo (grows with level) */}
        <circle cx="100" cy="110" r="95" fill={`url(#g-halo-${effectiveTheme})`} />

        {/* Shadow */}
        <ellipse cx="100" cy="178" rx="44" ry="6" fill={p.outline} opacity="0.12" />

        <g className="groundy-sway">
          {/* Little feet */}
          <ellipse cx="82" cy="172" rx="11" ry="6" fill={p.shade} />
          <ellipse cx="118" cy="172" rx="11" ry="6" fill={p.shade} />

          {/* Body — soft tangerine-shape (rounded, a tiny bit taller than wide) */}
          <path
            d="M 100 42
               C 62 42, 38 70, 38 112
               C 38 154, 66 174, 100 174
               C 134 174, 162 154, 162 112
               C 162 70, 138 42, 100 42 Z"
            fill={`url(#g-body-${effectiveTheme})`}
            stroke={p.outline}
            strokeWidth="2.5"
            strokeOpacity="0.4"
          />

          {/* Belly patch */}
          <ellipse cx="100" cy="128" rx="34" ry="30" fill={p.belly} opacity="0.75" />

          {/* Ears / tufts */}
          <path d="M 62 58 Q 55 38 72 42 Q 78 52 75 62 Z" fill={p.shade} stroke={p.outline} strokeOpacity="0.3" strokeWidth="1.5" />
          <path d="M 138 58 Q 145 38 128 42 Q 122 52 125 62 Z" fill={p.shade} stroke={p.outline} strokeOpacity="0.3" strokeWidth="1.5" />

          {/* Cheeks — grow subtly with level */}
          <ellipse cx="72" cy="112" rx={8 * cheekScale} ry={5 * cheekScale} fill={p.cheek} opacity="0.75" />
          <ellipse cx="128" cy="112" rx={8 * cheekScale} ry={5 * cheekScale} fill={p.cheek} opacity="0.75" />

          {/* Arms — tiny */}
          <ellipse cx="44" cy="128" rx="8" ry="10" fill={p.shade} />
          <ellipse cx="156" cy="128" rx="8" ry="10" fill={p.shade} />

          {/* Face */}
          {renderEye(84)}
          {renderEye(116)}
          {renderMouth()}

          {/* Highlight on body */}
          <ellipse cx="78" cy="78" rx="14" ry="10" fill="#FFFFFF" opacity="0.5" />

          {/* Accessories */}
          {renderAccessory()}

          {/* Hat */}
          {renderHat()}
        </g>

        {/* Overlays: sparkles / zzz / wobble */}
        {m.overlay === 'sparkle' && (
          <g>
            <g style={{ animation: 'g-sparkle 1.8s ease-in-out infinite', transformOrigin: '40px 55px' }}>
              <path d="M 40 55 L 42 62 L 49 64 L 42 66 L 40 73 L 38 66 L 31 64 L 38 62 Z" fill="#FBBF24" />
            </g>
            <g style={{ animation: 'g-sparkle 2.2s ease-in-out infinite 0.4s', transformOrigin: '162px 62px' }}>
              <path d="M 162 62 L 163.5 66 L 168 67.5 L 163.5 69 L 162 73 L 160.5 69 L 156 67.5 L 160.5 66 Z" fill="#FBBF24" />
            </g>
            <g style={{ animation: 'g-sparkle 2s ease-in-out infinite 0.8s', transformOrigin: '170px 130px' }}>
              <circle cx="170" cy="130" r="2.5" fill="#FBBF24" />
            </g>
          </g>
        )}
        {m.overlay === 'zzz' && (
          <g style={{ fontFamily: 'Fraunces, serif', fontSize: '18px', fill: p.outline, fillOpacity: 0.7 }}>
            <text x="148" y="52" style={{ animation: 'g-zzz 3s ease-in-out infinite' }}>z</text>
            <text x="160" y="40" fontSize="14" style={{ animation: 'g-zzz 3s ease-in-out infinite 0.6s' }}>z</text>
            <text x="170" y="30" fontSize="11" style={{ animation: 'g-zzz 3s ease-in-out infinite 1.2s' }}>z</text>
          </g>
        )}
      </svg>
    </div>
  );
}

window.Groundy = Groundy;
