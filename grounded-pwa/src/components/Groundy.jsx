import React from 'react';

export default function Groundy({
  size = 160,
  mood = 'calm',
  level = 3,
  theme = 'mint',
  hat = null,
  accessory = null,
  pattern = 'none',
  aura = 'soft',
  float = true,
  interactive = false,
  onTap,
  className = '',
}) {
  const [pressed, setPressed] = React.useState(false);

  const palettes = {
    mint: { body: '#A7F3D0', belly: '#ECFDF5', shade: '#6EE7B7', cheek: '#FDA4AF', outline: '#0F3D2E' },
    peach: { body: '#FECACA', belly: '#FFF1F2', shade: '#FCA5A5', cheek: '#F472B6', outline: '#4A1D1D' },
    sky: { body: '#BAE6FD', belly: '#F0F9FF', shade: '#7DD3FC', cheek: '#FDA4AF', outline: '#0C2E4A' },
    lavender: { body: '#DDD6FE', belly: '#F5F3FF', shade: '#C4B5FD', cheek: '#F9A8D4', outline: '#2E1065' },
    amber: { body: '#FDE68A', belly: '#FFFBEB', shade: '#FCD34D', cheek: '#FDA4AF', outline: '#422006' },
    moss: { body: '#BBF7D0', belly: '#F0FDF4', shade: '#86EFAC', cheek: '#FCA5A5', outline: '#14532D' },
    rose: { body: '#FBCFE8', belly: '#FFF1F2', shade: '#F9A8D4', cheek: '#FB7185', outline: '#831843' },
    cloud: { body: '#E2E8F0', belly: '#FFFFFF', shade: '#CBD5E1', cheek: '#FDA4AF', outline: '#334155' },
  };

  const moodMap = {
    calm: { eye: 'open', mouth: 'smile', bodyTint: null, overlay: null },
    happy: { eye: 'curve', mouth: 'grin', bodyTint: null, overlay: 'sparkle' },
    sleepy: { eye: 'closed', mouth: 'small', bodyTint: 'lavender', overlay: 'zzz' },
    anxious: { eye: 'worried', mouth: 'ohsmall', bodyTint: 'peach', overlay: 'wobble' },
    proud: { eye: 'star', mouth: 'grin', bodyTint: 'amber', overlay: 'sparkle' },
    cozy: { eye: 'curve', mouth: 'smile', bodyTint: null, overlay: null },
  };

  const m = moodMap[mood] || moodMap.calm;
  const effectiveTheme = m.bodyTint || theme;
  const p = palettes[effectiveTheme] || palettes.mint;

  const haloOpacity = Math.min(0.6, 0.15 + level * 0.05);
  const cheekScale = 1 + Math.min(0.3, level * 0.03);
  const auraColors = {
    soft: ['rgba(167,243,208,0.26)', 'rgba(186,230,253,0.16)'],
    spark: ['rgba(251,191,36,0.28)', 'rgba(56,189,248,0.14)'],
    rain: ['rgba(125,211,252,0.24)', 'rgba(99,102,241,0.16)'],
    sunrise: ['rgba(253,186,116,0.28)', 'rgba(244,114,182,0.12)'],
  };
  const auraPair = auraColors[aura] || auraColors.soft;

  const handleTap = () => {
    if (!onTap) return;
    setPressed(true);
    onTap();
    setTimeout(() => setPressed(false), 480);
  };

  const renderEye = (cx) => {
    const cy = 96;
    if (m.eye === 'closed') return <path d={`M ${cx - 8} ${cy} q 8 -6 16 0`} stroke={p.outline} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    if (m.eye === 'curve') return <path d={`M ${cx - 7} ${cy + 2} q 7 -8 14 0`} stroke={p.outline} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    if (m.eye === 'worried') {
      return (
        <g>
          <ellipse cx={cx} cy={cy} rx="4" ry="5" fill={p.outline} />
          <circle cx={cx + 1.2} cy={cy - 1.5} r="1.3" fill="#fff" />
          <path d={`M ${cx - 8} ${cy - 8} q 8 -3 16 0`} stroke={p.outline} strokeWidth="1.8" fill="none" strokeLinecap="round" />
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
    return (
      <g>
        <ellipse cx={cx} cy={cy} rx="4.2" ry="5.4" fill={p.outline} className="groundy-blink" />
        <circle cx={cx + 1.4} cy={cy - 1.8} r="1.4" fill="#fff" />
      </g>
    );
  };

  const renderMouth = () => {
    const cx = 100, cy = 112;
    if (m.mouth === 'grin') return <path d={`M ${cx - 10} ${cy} q 10 10 20 0 q -10 4 -20 0 z`} fill={p.outline} />;
    if (m.mouth === 'small') return <path d={`M ${cx - 4} ${cy} q 4 2 8 0`} stroke={p.outline} strokeWidth="2" fill="none" strokeLinecap="round" />;
    if (m.mouth === 'ohsmall') return <ellipse cx={cx + 4} cy={cy} rx="3.5" ry="3" fill={p.outline} />;
    return <path d={`M ${cx - 8} ${cy} q 8 8 16 0`} stroke={p.outline} strokeWidth="2.4" fill="none" strokeLinecap="round" />;
  };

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
    if (hat === 'cap') {
      return (
        <g>
          <path d="M 58 65 Q 100 42 142 65 L 136 76 Q 100 66 64 76 Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.2" />
          <path d="M 132 70 Q 154 70 164 82 Q 146 84 132 78 Z" fill="#0284C7" />
          <circle cx="100" cy="55" r="4" fill="#BAE6FD" />
        </g>
      );
    }
    if (hat === 'halo') {
      return (
        <g>
          <ellipse cx="100" cy="42" rx="34" ry="9" fill="none" stroke="#FBBF24" strokeWidth="4" opacity="0.85" />
          <ellipse cx="100" cy="42" rx="42" ry="13" fill="none" stroke="#FDE68A" strokeWidth="2" opacity="0.55" />
        </g>
      );
    }
    return null;
  };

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
    if (accessory === 'glasses') {
      return (
        <g>
          <circle cx="84" cy="97" r="11" fill="none" stroke="#0F172A" strokeWidth="3" opacity="0.78" />
          <circle cx="116" cy="97" r="11" fill="none" stroke="#0F172A" strokeWidth="3" opacity="0.78" />
          <path d="M 95 97 Q 100 94 105 97" stroke="#0F172A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M 73 96 L 62 91 M 127 96 L 138 91" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" opacity="0.78" />
        </g>
      );
    }
    if (accessory === 'blanket') {
      return (
        <g>
          <path d="M 48 132 Q 100 156 152 132 L 154 162 Q 100 184 46 162 Z" fill="#BAE6FD" stroke="#0369A1" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M 64 142 Q 100 156 136 142" stroke="#0EA5E9" strokeWidth="2" fill="none" opacity="0.55" />
        </g>
      );
    }
    return null;
  };

  const renderPattern = () => {
    if (!pattern || pattern === 'none') return null;
    if (pattern === 'freckles') {
      return (
        <g fill={p.outline} opacity="0.22">
          <circle cx="78" cy="85" r="2" />
          <circle cx="93" cy="77" r="1.8" />
          <circle cx="122" cy="84" r="2.2" />
          <circle cx="67" cy="132" r="1.8" />
          <circle cx="131" cy="137" r="2" />
          <circle cx="104" cy="154" r="1.6" />
        </g>
      );
    }
    if (pattern === 'stripes') {
      return (
        <g stroke={p.outline} strokeWidth="4" strokeLinecap="round" opacity="0.16">
          <path d="M 56 90 Q 100 112 144 90" />
          <path d="M 48 114 Q 100 140 152 114" />
          <path d="M 58 140 Q 100 158 142 140" />
        </g>
      );
    }
    if (pattern === 'stars') {
      return (
        <g fill="#FBBF24" opacity="0.75">
          <path d="M 64 112 L 66 118 L 72 120 L 66 122 L 64 128 L 62 122 L 56 120 L 62 118 Z" />
          <path d="M 136 82 L 138 87 L 143 89 L 138 91 L 136 96 L 134 91 L 129 89 L 134 87 Z" />
          <circle cx="124" cy="146" r="2.5" />
        </g>
      );
    }
    if (pattern === 'hearts') {
      return (
        <g fill="#F43F5E" opacity="0.45">
          <path d="M 74 132 C 66 124 56 132 62 142 C 66 148 74 153 74 153 C 74 153 82 148 86 142 C 92 132 82 124 74 132 Z" />
          <path d="M 128 88 C 122 82 114 88 119 96 C 122 101 128 104 128 104 C 128 104 134 101 137 96 C 142 88 134 82 128 88 Z" />
        </g>
      );
    }
    if (pattern === 'waves') {
      return (
        <g stroke="#0284C7" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.3">
          <path d="M 62 126 Q 72 118 82 126 T 102 126 T 122 126 T 142 126" />
          <path d="M 70 146 Q 80 138 90 146 T 110 146 T 130 146" />
        </g>
      );
    }
    return null;
  };

  const renderAura = () => {
    if (aura === 'spark') {
      return (
        <g fill="#FBBF24" opacity="0.85">
          <path d="M 35 92 L 37 99 L 44 101 L 37 103 L 35 110 L 33 103 L 26 101 L 33 99 Z" />
          <path d="M 165 116 L 167 121 L 172 123 L 167 125 L 165 130 L 163 125 L 158 123 L 163 121 Z" />
          <circle cx="154" cy="58" r="2.5" />
        </g>
      );
    }
    if (aura === 'rain') {
      return (
        <g stroke="#7DD3FC" strokeWidth="2" strokeLinecap="round" opacity="0.58">
          <path d="M 48 60 L 42 72" />
          <path d="M 155 72 L 149 84" />
          <path d="M 168 134 L 162 146" />
        </g>
      );
    }
    if (aura === 'sunrise') {
      return (
        <g stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" opacity="0.52">
          <path d="M 100 16 L 100 30" />
          <path d="M 55 34 L 65 45" />
          <path d="M 145 34 L 135 45" />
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

        <circle cx="100" cy="110" r="95" fill={`url(#g-halo-${effectiveTheme})`} />
        <circle cx="100" cy="110" r="108" fill={auraPair[0]} />
        <circle cx="100" cy="110" r="126" fill={auraPair[1]} />
        {renderAura()}

        <ellipse cx="100" cy="178" rx="44" ry="6" fill={p.outline} opacity="0.12" />

        <g className="groundy-sway">
          <ellipse cx="82" cy="172" rx="11" ry="6" fill={p.shade} />
          <ellipse cx="118" cy="172" rx="11" ry="6" fill={p.shade} />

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

          <ellipse cx="100" cy="128" rx="34" ry="30" fill={p.belly} opacity="0.75" />
          {renderPattern()}

          <path d="M 62 58 Q 55 38 72 42 Q 78 52 75 62 Z" fill={p.shade} stroke={p.outline} strokeOpacity="0.3" strokeWidth="1.5" />
          <path d="M 138 58 Q 145 38 128 42 Q 122 52 125 62 Z" fill={p.shade} stroke={p.outline} strokeOpacity="0.3" strokeWidth="1.5" />

          <ellipse cx="72" cy="112" rx={8 * cheekScale} ry={5 * cheekScale} fill={p.cheek} opacity="0.75" />
          <ellipse cx="128" cy="112" rx={8 * cheekScale} ry={5 * cheekScale} fill={p.cheek} opacity="0.75" />

          <ellipse cx="44" cy="128" rx="8" ry="10" fill={p.shade} />
          <ellipse cx="156" cy="128" rx="8" ry="10" fill={p.shade} />

          {renderEye(84)}
          {renderEye(116)}
          {renderMouth()}

          <ellipse cx="78" cy="78" rx="14" ry="10" fill="#FFFFFF" opacity="0.5" />

          {renderAccessory()}
          {renderHat()}
        </g>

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

