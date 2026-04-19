import React from 'react';

const strokeBase = { fill: 'none', stroke: 'currentColor', strokeWidth: '1.8', strokeLinecap: 'round', strokeLinejoin: 'round' };

export const Icon = {
  home: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M3 11l9-8 9 8v10a2 2 0 01-2 2H5a2 2 0 01-2-2V11z"/></svg>,
  book: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>,
  chat: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>,
  star: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><polygon points="12 2 15 8.5 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 9 8.5 12 2"/></svg>,
  flame: (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2c0 4-4 5-4 10a4 4 0 008 0c0-2-1-3-1-5 3 2 5 5 5 9a8 8 0 11-16 0c0-7 8-8 8-14z"/></svg>,
  zap: (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M13 2L3 14h7l-1 8 10-12h-7z"/></svg>,
  shield: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M12 2l8 3v7c0 5-4 9-8 10-4-1-8-5-8-10V5l8-3z"/></svg>,
  chevronL: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M15 18l-6-6 6-6"/></svg>,
  chevronR: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M9 18l6-6-6-6"/></svg>,
  mic: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0014 0M12 17v4"/></svg>,
  send: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>,
  heart: (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 21s-8-5.5-8-11a5 5 0 019-3 5 5 0 019 3c0 5.5-8 11-8 11z"/></svg>,
  moon: (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/></svg>,
  wind: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M9 5a2 2 0 113 2H2"/><path d="M14 20a2 2 0 102-3H2"/><path d="M17 10a3 3 0 115 2H2"/></svg>,
  drop: (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2C8 8 5 11 5 15a7 7 0 0014 0c0-4-3-7-7-13z"/></svg>,
  grid: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  check: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 12l5 5L20 7"/></svg>,
  watch: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><rect x="6" y="6" width="12" height="12" rx="3"/><path d="M8 6V3h8v3"/><path d="M8 18v3h8v-3"/></svg>,
  phone: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></svg>,
  plus: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M12 5v14"/><path d="M5 12h14"/></svg>,
  settings: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 01-.2 1.7l2 1.5-2 3.5-2.3-.9a7 7 0 01-3 1.7l-.5 2.5h-4l-.5-2.5a7 7 0 01-3-1.7l-2.3.9-2-3.5 2-1.5A7 7 0 015 12a7 7 0 01.2-1.7l-2-1.5 2-3.5 2.3.9a7 7 0 013-1.7l.5-2.5h4l.5 2.5a7 7 0 013 1.7l2.3-.9 2 3.5-2 1.5A7 7 0 0119 12z"/></svg>,
  lock: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>,
  bell: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>,
  chart: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-7"/></svg>,
  siren: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M7 18v-6a5 5 0 0110 0v6"/><path d="M5 18h14"/><path d="M12 2v3"/><path d="M4 5l2 2"/><path d="M20 5l-2 2"/></svg>,
  volume: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15 9a4 4 0 010 6"/><path d="M18 7a7 7 0 010 10"/></svg>,
  activity: (p) => <svg viewBox="0 0 24 24" {...strokeBase} {...p}><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>,
};
