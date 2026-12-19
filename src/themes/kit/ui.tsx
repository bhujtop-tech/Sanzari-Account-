import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useT } from './Shell';
import { GRAD, INK, PALETTE } from './tokens';

export const Card: React.FC<{ title?: string; action?: string; onAction?: () => void; children: React.ReactNode; className?: string; pad?: boolean }> = ({ title, action, onAction, children, className = '', pad = true }) => {
  const { T } = useT();
  return (
    <section className={`${pad ? 'p-4 sm:p-5' : ''} ${className}`} style={T.card}>
      {title && (
        <div className="flex items-center justify-between mb-2">
          <h3 className={T.id === 'd' ? 'text-[11px] font-semibold uppercase tracking-[.08em]' : T.id === 'c' ? 'text-[16px] font-extrabold' : 'text-[15px] font-bold'} style={{ color: T.id === 'd' ? '#9A968F' : INK }}>{title}</h3>
          {action && <button onClick={onAction} className="text-[12px] font-semibold flex items-center gap-0.5 cursor-pointer" style={{ color: T.id === 'd' ? INK : '#EF7B10' }}>{action}<ChevronRight size={14} /></button>}
        </div>
      )}
      {children}
    </section>
  );
};

export const DateTile: React.FC<{ mon: string; day: string; i?: number }> = ({ mon, day, i = 0 }) => {
  const { T } = useT();
  const st: React.CSSProperties =
    T.id === 'b' ? { background: INK, color: '#fff' }
    : T.id === 'a' ? { background: '#FFF1E3', color: '#7A3A00' }
    : T.id === 'c' ? { background: i % 2 ? 'linear-gradient(135deg,#38A3E0,#0284C7)' : GRAD, color: '#fff' }
    : { background: '#fff', color: INK, border: '1px solid #E8E8E6' };
  return (
    <span className="w-12 h-12 flex flex-col items-center justify-center shrink-0" style={{ ...st, borderRadius: T.id === 'd' ? 8 : T.id === 'c' ? 16 : 14 }}>
      <span className="text-[9px] font-bold tracking-wider" style={{ color: T.id === 'b' ? '#FFB066' : T.id === 'a' ? '#C25E00' : T.id === 'c' ? 'rgba(255,255,255,.85)' : '#9A968F' }}>{mon}</span>
      <span className={`text-[17px] leading-none ${T.id === 'd' ? 'font-semibold' : 'font-extrabold'}`}>{day}</span>
    </span>
  );
};

export const Avatar: React.FC<{ text: string; tone?: 'ok' | 'due' | 'lead'; i?: number; onClick?: () => void }> = ({ text, tone = 'due', i = 0, onClick }) => {
  const { T } = useT();
  const c = tone === 'ok' ? '#0B7A3E' : tone === 'lead' ? '#EF7B10' : T.id === 'c' ? PALETTE[i % PALETTE.length] : INK;
  if (T.id === 'd') return <span onClick={onClick} className="w-2 h-2 rounded-full shrink-0 mx-1" style={{ background: tone === 'ok' ? '#0B7A3E' : tone === 'lead' ? '#EF7B10' : '#C4321E' }} />;
  const st: React.CSSProperties =
    T.id === 'b' ? { background: c, color: '#fff', borderRadius: 12 }
    : T.id === 'a' ? { background: c + '16', color: c, borderRadius: 20 }
    : { background: c + '1c', color: c, borderRadius: 14 };
  return <button onClick={onClick} className="w-10 h-10 flex items-center justify-center text-[12px] font-bold shrink-0 cursor-pointer" style={st}>{text}</button>;
};

export const Pill: React.FC<{ text: string; tone: 'ok' | 'due' | 'neutral' | 'warn' }> = ({ text, tone }) => {
  const { T } = useT();
  const c = tone === 'ok' ? '#0B7A3E' : tone === 'due' ? '#C4321E' : tone === 'warn' ? '#D97706' : '#57534C';
  const solid = T.id === 'b';
  return (
    <span className="inline-block text-[10px] font-bold px-2 py-0.5 whitespace-nowrap" style={{ background: solid ? c : c + '16', color: solid ? '#fff' : c, borderRadius: T.id === 'd' ? 4 : 10 }}>{text}</span>
  );
};

export const Bar: React.FC<{ pct: number; color?: string; h?: number; max?: number }> = ({ pct, color, h = 6, max }) => {
  const { T } = useT();
  return (
    <span className="block rounded-full" style={{ height: h, background: T.id === 'b' ? '#F1EDE6' : '#EFEBE4', maxWidth: max }}>
      <span className="block rounded-full" style={{ height: h, width: `${Math.max(0, Math.min(100, pct))}%`, background: color || (T.id === 'd' ? INK : GRAD) }} />
    </span>
  );
};

/* KPI block: 4 looks */
export const Kpis: React.FC<{ items: { l: string; v: string; c: string }[]; onDark?: boolean }> = ({ items, onDark }) => {
  const { T } = useT();
  if (onDark) {
    const [big, ...rest] = items;
    const light = (c: string) => (c === '#0B7A3E' ? '#5BD49A' : c === '#C4321E' ? '#FF8A7A' : c === '#0284C7' ? '#8ECFF5' : c === '#EF7B10' ? '#FFB066' : '#fff');
    return (
      <div className="mt-5 flex flex-wrap items-end gap-x-6 sm:gap-x-10 gap-y-3">
        <div className="w-full sm:w-auto">
          <div className="text-[12px]" style={{ color: '#8A857C' }}>{big.l}</div>
          <div className="text-[34px] sm:text-[42px] font-extrabold tracking-[-0.04em] leading-none tabular-nums">{big.v}</div>
        </div>
        {rest.map((x) => (
          <div key={x.l}>
            <div className="text-[18px] sm:text-[22px] font-bold tabular-nums leading-tight" style={{ color: light(x.c) }}>{x.v}</div>
            <div className="text-[11px]" style={{ color: '#8A857C' }}>{x.l}</div>
          </div>
        ))}
      </div>
    );
  }
  if (T.id === 'a')
    return (
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {items.map((x, i) => (
          <div key={x.l} className={`bg-white px-3.5 py-3 ${i === 0 ? 'col-span-2 lg:col-span-1' : ''}`} style={{ border: '1px solid #EEEAE3', borderRadius: 14 }}>
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold" style={{ color: '#8A857C' }}><span className="w-2 h-2 rounded-full" style={{ background: x.c }} />{x.l}</div>
            <div className="text-[20px] sm:text-[22px] font-bold tabular-nums mt-1">{x.v}</div>
          </div>
        ))}
      </div>
    );
  if (T.id === 'c')
    return (
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {items.map((x, i) => {
          const dark = i === 0;
          return (
            <div key={x.l} className={`relative overflow-hidden px-4 py-3.5 ${i === 0 ? 'col-span-2 lg:col-span-1' : ''}`} style={{ background: dark ? INK : x.c + '1c', color: dark ? '#fff' : INK, borderRadius: 22 }}>
              <span className="absolute -right-5 -top-5 w-16 h-16 rounded-full" style={{ background: dark ? 'rgba(255,255,255,.07)' : x.c + '14' }} />
              <div className="text-[11.5px] font-bold opacity-75">{x.l}</div>
              <div className="text-[24px] sm:text-[26px] font-extrabold tabular-nums mt-1" style={{ color: dark ? '#fff' : x.c }}>{x.v}</div>
            </div>
          );
        })}
      </div>
    );
  return (
    <div className="flex flex-wrap" style={{ border: '1px solid #EFEFEF', borderRadius: 8 }}>
      {items.map((x, i) => (
        <div key={x.l} className="flex-1 min-w-[45%] sm:min-w-0 px-4 py-3" style={{ borderLeft: i ? '1px solid #EFEFEF' : 'none' }}>
          <div className="text-[10.5px] uppercase tracking-[.06em]" style={{ color: '#9A968F' }}>{x.l}</div>
          <div className="text-[18px] sm:text-[20px] font-semibold tabular-nums mt-0.5" style={{ color: x.c === '#C4321E' ? '#C4321E' : INK }}>{x.v}</div>
        </div>
      ))}
    </div>
  );
};

/* Quick actions: 4 looks */
export const QuickActions: React.FC<{ items: { icon: React.FC<any>; label: string; on: () => void }[]; onDark?: boolean }> = ({ items, onDark }) => {
  const { T } = useT();
  if (onDark)
    return (
      <div className="mt-4 flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
        {items.map((a) => (
          <button key={a.label} onClick={a.on} className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-transform">
            <span className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.14)' }}><a.icon size={19} /></span>
            <span className="text-[11px] font-semibold" style={{ color: '#D8D3C9' }}>{a.label}</span>
          </button>
        ))}
      </div>
    );
  if (T.id === 'a')
    return (
      <div className="grid grid-cols-5 gap-2 sm:gap-3 mt-3">
        {items.map((a) => (
          <button key={a.label} onClick={a.on} className="flex flex-col items-center gap-1 py-2.5 bg-white text-[11px] font-semibold cursor-pointer active:scale-95 transition-transform" style={{ border: '1px solid #EEEAE3', borderRadius: 14 }}>
            <span style={{ color: '#EF7B10' }}><a.icon size={19} /></span>{a.label}
          </button>
        ))}
      </div>
    );
  if (T.id === 'c')
    return (
      <div className="grid grid-cols-5 gap-2 sm:gap-4 mt-4 sm:max-w-xl">
        {items.map((a, i) => (
          <button key={a.label} onClick={a.on} className="flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer active:scale-95 transition-transform">
            <span className="w-[54px] h-[54px] rounded-[18px] text-white flex items-center justify-center" style={{ background: PALETTE[i % 4], boxShadow: `0 10px 18px -10px ${PALETTE[i % 4]}` }}><a.icon size={21} /></span>{a.label}
          </button>
        ))}
      </div>
    );
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {items.map((a) => (
        <button key={a.label} onClick={a.on} className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] cursor-pointer" style={{ border: '1px solid #E8E8E6', borderRadius: 7 }}><a.icon size={14} />{a.label}</button>
      ))}
    </div>
  );
};

/* Row inside a list card */
export const Row: React.FC<{ children: React.ReactNode; onClick?: () => void; last?: boolean }> = ({ children, onClick, last }) => {
  const { T } = useT();
  const Tag: any = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={`w-full flex items-center gap-3 py-2.5 text-left ${onClick ? 'cursor-pointer' : ''}`} style={{ borderBottom: last ? 'none' : `1px solid ${T.line}` }}>
      {children}
    </Tag>
  );
};

/* Page body below the header: B sits on an overlapping white sheet */
export const Body: React.FC<{ children: React.ReactNode; sheet?: boolean }> = ({ children, sheet = true }) => {
  const { T } = useT();
  if (T.sheet)
    return (
      <div className="relative -mt-8 px-2.5 sm:px-6">
        {sheet ? <div className="rounded-[24px] bg-white p-3 sm:p-6 shadow-[0_14px_30px_-24px_rgba(0,0,0,.45)] min-h-[60vh]">{children}</div> : children}
      </div>
    );
  return <div className={T.id === 'd' ? 'px-3 sm:px-9 pt-4' : T.id === 'c' ? 'px-3 sm:px-8 pt-4' : 'px-2.5 sm:px-7 pt-4'}>{children}</div>;
};

/* Filter chips: 4 looks */
export const Chips: React.FC<{ items: { id: string; label: string }[]; value: string; onChange: (id: string) => void }> = ({ items, value, onChange }) => {
  const { T } = useT();
  if (T.id === 'd')
    return (
      <div className="flex gap-5 overflow-x-auto no-scrollbar" style={{ borderBottom: '1px solid #EFEFEF' }}>
        {items.map((c) => (
          <button key={c.id} onClick={() => onChange(c.id)} className="py-2.5 text-[13px] whitespace-nowrap cursor-pointer" style={value === c.id ? { color: INK, fontWeight: 600, borderBottom: `2px solid ${INK}` } : { color: '#9A968F' }}>{c.label}</button>
        ))}
      </div>
    );
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
      {items.map((c) => {
        const on = value === c.id;
        const st: React.CSSProperties =
          T.id === 'b' ? (on ? { background: '#EF7B10', color: '#fff' } : { background: '#F1EFEA', color: '#57534C' })
          : T.id === 'c' ? (on ? { background: GRAD, color: '#fff', boxShadow: '0 8px 16px -8px rgba(239,123,16,.8)' } : { background: '#fff', color: '#57534C' })
          : on ? { background: INK, color: '#fff' } : { background: '#fff', color: '#57534C', border: '1px solid #E6E2DB' };
        return (
          <button key={c.id} onClick={() => onChange(c.id)} className="px-3.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap cursor-pointer" style={{ ...st, borderRadius: T.id === 'b' ? 10 : T.id === 'c' ? 14 : 20 }}>{c.label}</button>
        );
      })}
    </div>
  );
};

export const SearchBox: React.FC<{ value: string; onChange: (v: string) => void; placeholder: string }> = ({ value, onChange, placeholder }) => {
  const { T } = useT();
  const st: React.CSSProperties =
    T.id === 'a' ? { background: '#fff', border: '1px solid #E6E2DB', borderRadius: 12 }
    : T.id === 'b' ? { background: '#F4F2EE', borderRadius: 12 }
    : T.id === 'c' ? { background: '#fff', borderRadius: 16, boxShadow: '0 6px 18px -10px rgba(0,0,0,.2)' }
    : { background: '#F7F7F5', borderRadius: 8 };
  return (
    <label className="flex items-center gap-2 h-10 min-h-10 shrink-0 sm:shrink px-3 flex-1 min-w-0" style={st}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#A3A09A" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="flex-1 min-w-0 bg-transparent outline-none text-[13px]" />
    </label>
  );
};

export const IconBtn: React.FC<{ icon: React.FC<any>; label?: string; onClick?: (e: React.MouseEvent) => void; href?: string; primary?: boolean; danger?: boolean }> = ({ icon: Icon, label, onClick, href, primary, danger }) => {
  const { T } = useT();
  const st: React.CSSProperties = primary
    ? { background: T.primary, color: '#fff', borderRadius: T.id === 'd' ? 7 : 10 }
    : { background: T.id === 'd' || T.id === 'a' ? '#fff' : '#F4F2EE', border: T.id === 'd' || T.id === 'a' ? '1px solid #E8E5DF' : 'none', color: danger ? '#C4321E' : INK, borderRadius: T.id === 'd' ? 7 : 10 };
  const cls = `inline-flex items-center justify-center gap-1.5 h-8 ${label ? 'px-2.5' : 'w-8'} text-[12px] font-semibold cursor-pointer shrink-0`;
  if (href) return <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" onClick={(e) => e.stopPropagation()} className={cls} style={st} title={label}><Icon size={14} />{label}</a>;
  return <button onClick={(e) => { e.stopPropagation(); onClick?.(e); }} className={cls} style={st} title={label}><Icon size={14} />{label && <span>{label}</span>}</button>;
};
