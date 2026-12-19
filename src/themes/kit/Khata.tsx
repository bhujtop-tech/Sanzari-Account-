import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Receipt, ArrowDownLeft, ArrowUpRight, ChevronRight, WalletCards } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { WalletLedgerModal } from '../../components/accounts/WalletLedgerModal';
import { buildTourWalletLedger } from '../../utils/tourWalletLedger';
import { Hero, useT } from './Shell';
import { Body, Card, Chips, IconBtn, Kpis, SearchBox } from './ui';
import { GRAD, INK } from './tokens';
import { shortMoney } from './calc';

const CARD_BG = ['linear-gradient(135deg,#2E2A23,#16140F)', GRAD, 'linear-gradient(135deg,#38A3E0,#0284C7)', 'linear-gradient(135deg,#0B7A3E,#10B981)'];

export const Khata: React.FC = () => {
  const { T } = useT();
  const { tourWallets, tourBookings, tourExpenses, transfers, formatDate, setSelectedWalletId, setIsTransferOpen, setIsAddTourExpenseOpen } = useData();
  const [w, setW] = useState('all');
  const [kind, setKind] = useState<'all' | 'in' | 'out'>('all');
  const [q, setQ] = useState('');

  const ledgers = useMemo(() => tourWallets.map((wl) => ({ w: wl, l: buildTourWalletLedger({ wallet: wl, tourBookings, tourExpenses, transfers, formatDate }) })), [tourWallets, tourBookings, tourExpenses, transfers, formatDate]);
  const bal = tourWallets.reduce((s, x) => s + (Number(x.currentBalance) || 0), 0);
  const moneyIn = ledgers.reduce((s, x) => s + x.l.moneyIn, 0);
  const moneyOut = ledgers.reduce((s, x) => s + x.l.moneyOut, 0);

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return ledgers
      .filter((x) => w === 'all' || x.w.id === w)
      .flatMap((x) => x.l.items.map((it) => ({ ...it, wid: x.w.id, wname: x.w.name })))
      .filter((it) => (kind === 'all' || (kind === 'in' ? it.isPositive : !it.isPositive)) && (!s || `${it.title} ${it.subtitle} ${it.customerName || ''}`.toLowerCase().includes(s)))
      .sort((a, c) => String(c.rawDate || '').localeCompare(String(a.rawDate || '')));
  }, [ledgers, w, kind, q]);
  const [limit, setLimit] = useState(60);

  const walletCards = (
    <div className={`grid gap-3 ${T.id === 'd' ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'}`}>
      {ledgers.map(({ w: wl, l }, i) => {
        const open = () => setSelectedWalletId(wl.id);
        if (T.id === 'b' || T.id === 'c') {
          return (
            <button key={wl.id} onClick={open} className="relative overflow-hidden text-left text-white p-4 cursor-pointer" style={{ background: CARD_BG[i % 4], borderRadius: T.id === 'c' ? 24 : 18, minHeight: T.id === 'c' ? 150 : 128, boxShadow: '0 16px 30px -22px rgba(0,0,0,.6)' }}>
              <span className="absolute -right-10 -top-10 w-32 h-32 rounded-full" style={{ background: 'rgba(255,255,255,.1)' }} />
              <span className="absolute right-6 bottom-[-30px] w-24 h-24 rounded-full" style={{ background: 'rgba(255,255,255,.07)' }} />
              <div className="relative flex items-center justify-between text-[12px] opacity-90"><span className="font-semibold">{wl.name}</span><WalletCards size={16} /></div>
              <div className="relative text-[24px] font-extrabold tabular-nums mt-3">₹{Number(wl.currentBalance || 0).toLocaleString('en-IN')}</div>
              <div className="relative flex gap-4 mt-2 text-[11px] opacity-90"><span>In {shortMoney(l.moneyIn)}</span><span>Out {shortMoney(l.moneyOut)}</span><span>{l.items.length} entry</span></div>
            </button>
          );
        }
        return (
          <button key={wl.id} onClick={open} className="text-left p-4 cursor-pointer" style={T.card}>
            <div className="flex items-center gap-2 text-[12px]" style={{ color: T.mut }}>
              {T.id === 'a' && <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: '#FFF1E2', color: '#EF7B10' }}><WalletCards size={14} /></span>}
              <span className="flex-1 font-semibold" style={{ color: INK }}>{wl.name}</span><ChevronRight size={14} />
            </div>
            <div className={`text-[22px] tabular-nums mt-2 ${T.id === 'd' ? 'font-semibold' : 'font-bold'}`}>₹{Number(wl.currentBalance || 0).toLocaleString('en-IN')}</div>
            <div className="flex gap-3 mt-1 text-[11px]" style={{ color: T.mut }}><span style={{ color: '#0B7A3E' }}>+{shortMoney(l.moneyIn)}</span><span style={{ color: '#C4321E' }}>-{shortMoney(l.moneyOut)}</span><span>{l.items.length} entry</span></div>
          </button>
        );
      })}
    </div>
  );

  const row = (it: (typeof items)[number], k: number, arr: unknown[]) => (
    <div key={`${it.wid}-${it.id}-${k}`} onClick={() => setSelectedWalletId(it.wid)} className="flex items-center gap-3 py-2.5 cursor-pointer" style={{ borderBottom: k === arr.length - 1 ? 'none' : `1px solid ${T.line}` }}>
      <span className="w-9 h-9 flex items-center justify-center shrink-0" style={{ borderRadius: T.id === 'd' ? 8 : 12, background: it.isPositive ? '#E8F5EE' : '#FDECEA', color: it.isPositive ? '#0B7A3E' : '#C4321E' }}>{it.isPositive ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</span>
      <div className="flex-1 min-w-0">
        <div className="text-[13.5px] font-semibold truncate">{it.title}</div>
        <div className="text-[11px] truncate" style={{ color: T.mut }}>{it.date} · {String(it.wname).replace(' (Tour)', '')}{it.subtitle ? ` · ${it.subtitle}` : ''}</div>
      </div>
      <span className="text-[14px] font-bold tabular-nums whitespace-nowrap" style={{ color: it.isPositive ? '#0B7A3E' : '#C4321E' }}>{it.isPositive ? '+' : '-'}₹{Math.abs(Number(it.amount) || 0).toLocaleString('en-IN')}</span>
    </div>
  );

  const btn = (icon: any, label: string, on: () => void, primary = false) => {
    const Icon = icon;
    return <button onClick={on} className="inline-flex items-center gap-1.5 h-10 px-3.5 text-[12.5px] font-bold shrink-0 cursor-pointer" style={{ background: primary ? T.primary : '#fff', color: primary ? '#fff' : INK, border: primary ? 'none' : `1px solid ${T.line}`, borderRadius: T.id === 'd' ? 8 : 12 }}><Icon size={15} />{label}</button>;
  };

  const shown = items.slice(0, limit);
  return (
    <div>
      <Hero title="Wallets & Khata" sub={`${tourWallets.length} wallets`}>
        <Kpis onDark={T.heroDark} items={[
          { l: 'Total balance', v: shortMoney(bal), c: INK },
          { l: 'Money in', v: shortMoney(moneyIn), c: '#0B7A3E' },
          { l: 'Money out', v: shortMoney(moneyOut), c: '#C4321E' },
          { l: 'Wallets', v: String(tourWallets.length), c: '#EF7B10' },
          { l: 'Entries', v: String(ledgers.reduce((s, x) => s + x.l.items.length, 0)), c: '#0284C7' },
        ]} />
      </Hero>
      <Body>
        <div className="flex gap-2 mb-3 overflow-x-auto">
          {btn(ArrowLeftRight, 'Transfer', () => setIsTransferOpen(true), true)}
          {btn(Receipt, 'Tour kharcha', () => setIsAddTourExpenseOpen(true))}
        </div>
        {walletCards}
        <div className="mt-5">
          <Card title="Khata entries" pad>
            <div className="flex flex-col lg:flex-row gap-2 lg:items-center mb-2">
              <SearchBox value={q} onChange={setQ} placeholder="Naam, booking, kharcha…" />
              <Chips value={kind} onChange={(v) => setKind(v as any)} items={[{ id: 'all', label: 'Sab' }, { id: 'in', label: 'Aaya' }, { id: 'out', label: 'Gaya' }]} />
            </div>
            <div className="mb-2"><Chips value={w} onChange={setW} items={[{ id: 'all', label: 'Sabhi wallets' }, ...tourWallets.map((x) => ({ id: x.id, label: String(x.name).replace(' (Tour)', '') }))]} /></div>
            {shown.map(row)}
            {items.length > limit && <div className="text-center pt-3"><IconBtn icon={ChevronRight} label={`Aur dikhao (${items.length - limit})`} onClick={() => setLimit(limit + 100)} /></div>}
            {items.length === 0 && <div className="text-center text-[13px] py-8" style={{ color: T.mut }}>Koi entry nahi.</div>}
          </Card>
        </div>
      </Body>
      <WalletLedgerModal />
    </div>
  );
};
