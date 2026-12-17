import React from 'react';

/**
 * The Ceylon Review standard logo, drawn as live vector + text (no raster image),
 * so it stays sharp at any size. Size is controlled with the font-size of the
 * wrapper (Tailwind text-[..px]); everything scales in em.
 */
export function LogoMark({ className = '', light = false }: { className?: string; light?: boolean }) {
  const cx = 260, cy = 260, R = 230, r = 130;
  const pt = (rad: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`;
  };
  const d = `M ${pt(R, 40)} A ${R} ${R} 0 1 1 ${pt(R, 320)} L ${pt(r, 320)} A ${r} ${r} 0 1 0 ${pt(r, 40)} Z`;
  return (
    <svg viewBox="26 26 448 468" className={className} style={{ height: '3.05em', width: 'auto', flexShrink: 0 }} aria-hidden="true" focusable="false">
      <path d={d} fill={light ? '#ffffff' : '#7a1f2b'} />
      <circle cx={cx + 90} cy={cy} r={50} fill={light ? '#141414' : '#14264a'} />
    </svg>
  );
}

export default function Logo({ light = false, tagline = false, className = '' }: { light?: boolean; tagline?: boolean; className?: string }) {
  const navy = light ? '#ffffff' : '#14264a';
  const maroon = light ? '#ffffff' : '#7a1f2b';
  return (
    <span
      role="img"
      aria-label="The Ceylon Review"
      className={className}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45em', lineHeight: 1, userSelect: 'none', textAlign: 'left', fontFamily: "'Anton', 'Arial Narrow', Impact, sans-serif" }}
    >
      <LogoMark light={light} />
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <span style={{ color: navy, fontSize: '1em', lineHeight: 1.02, letterSpacing: '0.005em' }}>THE CEYLON</span>
        <span style={{ color: maroon, fontSize: '1em', lineHeight: 1.02 }}>REVIEW</span>
        <span style={{ display: 'block', height: '0.07em', background: navy, marginTop: '0.14em' }} />
        {tagline && (
          <span
            style={{ color: navy, fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 600, fontSize: '0.22em', letterSpacing: '0.02em', marginTop: '0.5em' }}
          >
            INDEPENDENT NEWS FROM SRI LANKA
          </span>
        )}
      </span>
    </span>
  );
}
