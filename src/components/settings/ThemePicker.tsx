import React, { useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { AppTheme, getSavedTheme, saveTheme } from '../../utils/theme';

// Previews use inline styles so the active theme never changes how they look.
const OPTIONS: {
  id: AppTheme;
  name: string;
  desc: string;
  side: string;
  head: string;
  bg: string;
  card: string;
  cardBorder: string;
  accent: string;
  radius: number;
}[] = [
  { id: 'classic', name: 'Classic', desc: 'Default, abhi wala look', side: '#FFFFFF', head: '#F8F9FA', bg: '#F8F9FA', card: '#FFFFFF', cardBorder: '#18181B', accent: '#2563EB', radius: 8 },
  { id: 'a', name: 'A · Clean & Soft', desc: 'Safed cards, halki border, orange', side: '#FFFFFF', head: '#FAFAF8', bg: '#FAFAF8', card: '#FFFFFF', cardBorder: '#E6E2DB', accent: '#EF7B10', radius: 8 },
  { id: 'b', name: 'B · Dark Hero', desc: 'Dark menu aur header, white cards', side: '#16140F', head: '#16140F', bg: '#F4F2EE', card: '#FFFFFF', cardBorder: '#ECE8E1', accent: '#EF7B10', radius: 9 },
  { id: 'c', name: 'C · Bold Colour', desc: 'Rangeen tiles, bade gol corners', side: '#F3EFE8', head: '#F3EFE8', bg: '#F3EFE8', card: '#FFFFFF', cardBorder: 'transparent', accent: '#EF7B10', radius: 12 },
  { id: 'd', name: 'D · Minimal', desc: 'Bilkul saaf, patli lines, kam rang', side: '#FBFBFA', head: '#FFFFFF', bg: '#FFFFFF', card: '#FFFFFF', cardBorder: '#E8E8E6', accent: '#16140F', radius: 4 },
];

const Preview: React.FC<{ o: (typeof OPTIONS)[number] }> = ({ o }) => {
  const dark = o.side === '#16140F';
  const tile = (c: string) => ({ flex: 1, height: 18, borderRadius: o.radius / 2, background: o.id === 'c' ? c : o.card, border: `1px solid ${o.id === 'c' ? 'transparent' : o.cardBorder}` });
  return (
    <div style={{ display: 'flex', height: 74, borderRadius: 10, overflow: 'hidden', border: '1px solid #E4E1DB', background: o.bg }}>
      <div style={{ width: 26, background: o.side, borderRight: dark ? 'none' : '1px solid #ECE9E3', padding: '8px 5px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ height: 4, borderRadius: 2, background: o.accent }} />
        <span style={{ height: 4, borderRadius: 2, background: dark ? '#4A453C' : '#E2DED7' }} />
        <span style={{ height: 4, borderRadius: 2, background: dark ? '#4A453C' : '#E2DED7' }} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 14, background: o.head, borderBottom: dark ? 'none' : '1px solid #ECE9E3' }} />
        <div style={{ padding: 6, display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            <span style={tile('#DDF3E6')} />
            <span style={tile('#FBE1DC')} />
            <span style={tile('#FFE6CC')} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 18, borderRadius: o.radius / 2, background: o.card, border: `1px solid ${o.id === 'classic' ? '#18181B' : o.cardBorder}`, padding: '0 5px' }}>
            <span style={{ flex: 1, height: 3, borderRadius: 2, background: '#D6D2CB' }} />
            <span style={{ width: 18, height: 8, borderRadius: 4, background: o.accent }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export const ThemePicker: React.FC = () => {
  const [theme, setTheme] = useState<AppTheme>(getSavedTheme());
  const pick = (t: AppTheme) => {
    setTheme(t);
    saveTheme(t);
  };
  return (
    <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white border border-zinc-200/80 shadow-2xs space-y-3">
      <div>
        <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
          <Palette size={14} className="text-zinc-500" />
          <span>App Theme</span>
        </h3>
        <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
          Sirf look badalta hai. Data, bookings aur payments waise hi rehte hain. Ye choice is phone / PC par save hoti hai.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {OPTIONS.map((o) => {
          const on = theme === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => pick(o.id)}
              aria-pressed={on}
              style={{
                textAlign: 'left',
                padding: 8,
                borderRadius: 14,
                background: on ? '#FFF7EE' : '#FFFFFF',
                border: on ? '2px solid #EF7B10' : '1px solid #E4E1DB',
                margin: on ? 0 : 1,
                cursor: 'pointer',
              }}
            >
              <Preview o={o} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 7, gap: 6 }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#16140F' }}>{o.name}</span>
                {on && (
                  <span style={{ width: 18, height: 18, borderRadius: 9, background: '#EF7B10', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </div>
              <div style={{ fontSize: 10.5, color: '#8A857C', lineHeight: 1.35, marginTop: 1 }}>{o.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
