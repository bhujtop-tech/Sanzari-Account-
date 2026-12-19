import type React from 'react';
// Look tokens for the 4 full themes. Pure presentation, no data.
import { AppTheme } from '../../utils/theme';

export type FullTheme = Exclude<AppTheme, 'classic'>;
export const GRAD = 'linear-gradient(135deg,#FF9A3D,#EF7B10 55%,#D9620A)';
export const INK = '#16140F';

export interface Tokens {
  id: FullTheme;
  name: string;
  appBg: string;
  side: { bg: string; text: string; mut: string; group: string; activeBg: string; activeText: string; quickBg: string; quickText: string; line: string; logoRadius: number };
  heroDark: boolean;
  sheet: boolean; // content sits on an overlapping white sheet (B)
  card: React.CSSProperties;
  radius: number;
  primary: string; // primary button background
  line: string; // row divider
  mut: string;
  titleSize: number;
}

const card = (s: React.CSSProperties) => s;

export const TOKENS: Record<FullTheme, Tokens> = {
  a: {
    id: 'a', name: 'Clean & Soft', appBg: '#FAFAF8',
    side: { bg: '#FFFFFF', text: '#37352F', mut: '#9A968F', group: '#9A968F', activeBg: '#FFF1E3', activeText: '#C25E00', quickBg: '#F6F4F0', quickText: '#37352F', line: '#EEEAE3', logoRadius: 12 },
    heroDark: false, sheet: false,
    card: card({ background: '#fff', border: '1px solid #EEEAE3', borderRadius: 16 }),
    radius: 16, primary: GRAD, line: '#F1EEE8', mut: '#8A857C', titleSize: 24,
  },
  b: {
    id: 'b', name: 'Dark Hero', appBg: '#F4F2EE',
    side: { bg: INK, text: '#BDB8AE', mut: '#8A857C', group: '#6B665D', activeBg: GRAD, activeText: '#FFFFFF', quickBg: '#25221C', quickText: '#E9E5DD', line: '#2A2721', logoRadius: 12 },
    heroDark: true, sheet: true,
    card: card({ background: '#fff', borderRadius: 22, boxShadow: '0 14px 30px -24px rgba(0,0,0,.45)' }),
    radius: 22, primary: GRAD, line: '#F0EDE7', mut: '#8A857C', titleSize: 28,
  },
  c: {
    id: 'c', name: 'Bold Colour', appBg: '#F3EFE8',
    side: { bg: '#F3EFE8', text: '#2A2620', mut: '#8A857C', group: '#9A968F', activeBg: '#FFFFFF', activeText: INK, quickBg: '#FFFFFF', quickText: INK, line: '#E6E0D6', logoRadius: 14 },
    heroDark: false, sheet: false,
    card: card({ background: '#fff', borderRadius: 24, boxShadow: '0 12px 28px -18px rgba(40,30,10,.4)' }),
    radius: 24, primary: GRAD, line: '#F1ECE4', mut: '#8A857C', titleSize: 32,
  },
  d: {
    id: 'd', name: 'Minimal', appBg: '#FFFFFF',
    side: { bg: '#FBFBFA', text: '#37352F', mut: '#9A968F', group: '#9A968F', activeBg: '#EFEFED', activeText: INK, quickBg: '#FFFFFF', quickText: INK, line: '#EFEFEF', logoRadius: 8 },
    heroDark: false, sheet: false,
    card: card({ background: '#fff', border: '1px solid #EFEFEF', borderRadius: 8 }),
    radius: 8, primary: INK, line: '#F2F2F0', mut: '#9A968F', titleSize: 26,
  },
};

export const PALETTE = ['#EF7B10', '#0B7A3E', '#0284C7', '#7C3AED', '#DB2777', '#D97706'];
