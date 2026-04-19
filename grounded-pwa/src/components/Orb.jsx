import React from 'react';
import Groundy from './Groundy.jsx';

export function Orb({
  size = 120,
  mood = 'calm',
  float = true,
  className = '',
  theme = 'mint',
  level = 4,
  hat = null,
  accessory = null,
  pattern = 'none',
  aura = 'soft',
  onTap = null,
}) {
  const moodMap = { calm: 'calm', happy: 'happy', sleepy: 'sleepy', anxious: 'anxious', listening: 'happy', proud: 'proud', cozy: 'cozy' };
  const m = moodMap[mood] || 'calm';
  return (
    <Groundy
      size={size}
      mood={m}
      theme={theme}
      level={level}
      hat={hat}
      accessory={accessory}
      pattern={pattern}
      aura={aura}
      float={float}
      interactive={!!onTap}
      onTap={onTap}
      className={className}
    />
  );
}

