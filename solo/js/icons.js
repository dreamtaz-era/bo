/* Solo — Icônes (SVG en ligne) */
const ICON = {
  piano:
    '<svg viewBox="0 0 34 34"><rect x="3" y="7" width="28" height="20" rx="4" fill="#fff" stroke="currentColor" stroke-width="2.5"/><path d="M10 7v20M17 7v20M24 7v20" stroke="currentColor" stroke-width="2"/><rect x="8" y="7" width="4" height="11" rx="1" fill="currentColor"/><rect x="15" y="7" width="4" height="11" rx="1" fill="currentColor"/><rect x="22" y="7" width="4" height="11" rx="1" fill="currentColor"/></svg>',
  guitare:
    '<svg viewBox="0 0 34 34"><circle cx="12" cy="23" r="7.5" fill="#ffc21a" stroke="currentColor" stroke-width="2.5"/><circle cx="17" cy="17" r="5" fill="#ffc21a" stroke="currentColor" stroke-width="2.5"/><path d="M19 15l11-11" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="12.5" cy="22" r="2" fill="currentColor"/></svg>',
  violon:
    '<svg viewBox="0 0 34 34"><path d="M12 9c-4 1-4 6-1 8-4 2-4 9 2 10s9-1 9-6c0-2-1-3-3-4 3-2 2-7-2-8z" fill="#ff5a36" stroke="currentColor" stroke-width="2.3" transform="rotate(-30 17 17)"/><path d="M22 10l8-7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M5 30L29 12" stroke="currentColor" stroke-width="1.6" opacity=".6"/></svg>',
  chant:
    '<svg viewBox="0 0 34 34"><rect x="12" y="3" width="10" height="17" rx="5" fill="#ff3d8b" stroke="currentColor" stroke-width="2.5"/><path d="M7 15a10 10 0 0020 0M17 25v5M12 30.5h10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
  saxo: '<svg viewBox="0 0 34 34"><path d="M20 3l-2 3v14c0 4-2 7-6 7s-5-3-5-5c0-2 2-3 4-2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M7 21c0 5 3 9 7 9 5 0 8-4 8-9" fill="#ffc21a" stroke="currentColor" stroke-width="2.5"/><circle cx="18" cy="11" r="1.6" fill="currentColor"/><circle cx="18" cy="16" r="1.6" fill="currentColor"/></svg>',
};
const STAR = on =>
  `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6L2.5 9.3l6.6-.8z" fill="${on ? '#ffc21a' : 'var(--line)'}" stroke="${on ? '#e0a400' : 'none'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const FLAME =
  '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#ff5a36"/><path d="M12 13c1 2 3 3 3 5a3 3 0 01-6 0c0-1 1-2 1-3 1 1 2 0 2-2z" fill="#ffc21a"/></svg>';
const GEM =
  '<svg viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 12L2 9z" fill="#2f6bff"/><path d="M2 9h20M9 3l3 18 3-18" stroke="#fff" stroke-width="1.3" fill="none" opacity=".6"/></svg>';
const LOCK =
  '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 018 0v3" stroke="currentColor" stroke-width="2.5" fill="none"/></svg>';
const CROWN =
  '<svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#ffc21a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const BOOK =
  '<svg viewBox="0 0 24 24"><path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z" fill="#fff"/><path d="M12 6v14" stroke="#000" stroke-width="1.5" opacity=".25"/></svg>';
const EAR =
  '<svg viewBox="0 0 24 24"><path d="M7 10a5 5 0 0110 0c0 3-3 4-3 7a3 3 0 01-5 1" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M10 10a2 2 0 014 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
const EYE =
  '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 10h18M3 14h18M3 18h18" stroke="#fff" stroke-width="1.6" opacity=".7"/><ellipse cx="11" cy="14" rx="3.3" ry="2.5" fill="#fff" transform="rotate(-20 11 14)"/><path d="M14 13V3" stroke="#fff" stroke-width="2"/></svg>';
const EARS = {
  meter: 1,
  hl: 1,
  same: 1,
  contour: 1,
  noteid: 1,
  interval: 1,
  chordq: 1,
  count: 1,
  dict: 1,
  rhythmear: 1,
  scaleq: 1,
  speed: 1,
};
const NOTE =
  '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="#fff" stroke-width="2.5" fill="none" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="3" fill="#fff"/><circle cx="17.5" cy="16" r="3" fill="#fff"/></svg>';
