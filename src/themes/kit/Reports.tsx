import React, { useMemo, useState } from 'react';
import { LayoutList, BarChart3 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { isPrivateTourBooking } from '../../components/tourism/TourCommissionView';
import { matchesPrivateTourExpense } from '../../utils/tourWalletLedger';
import { TourReportsView } from '../../components/tourism/TourReportsView';
import { Hero, useT } from './Shell';
import { Bar, Body, Card, Chips, Kpis } from './ui';
import { GRAD, INK } from './tokens';
import { monthShort, shortMoney } from './calc';

type Row = { key: string; type: 'group' | 'private'; title: string; sub: string; date: string; pax: number; rev: number; adv: number; pend: number; exp: number; net: number; margin: number };
const due = (b: any) => Math.max(0, Number(b.balanceDue ?? b.pendingAmount ?? (Number(b.totalAmount || 0) - Number(b.advancePaid || 0))));

// Same numbers as the Reports & P&L page (group rows per tour date + private bookings, cancelled excluded).
export const Reports: React.FC = () => {
  const { T } = useT();
  const { tourBatches, tourBookings, tourExpenses } = useData();
  const [scope, setScope] = useState<'all' | 'group' | 'private'>('all');
  const [detail, setDetail] = useState(false);

  const rows = useMemo(() => {
    const out: Row[] = [];
    tourBatches.forEach((b) => {
      const bk = tourBookings.filter((x) => x.tourBatchId === b.id && x.bookingStatus !== 'Cancelled');
      const ex = tourExpenses.filter((e) => e.tourBatchId === b.id);
      const rev = bk.reduce((s, x) => s + Number(x.totalAmount || 0), 0);
      const exp = ex.reduce((s, e) => s + Number(e.amount || 0), 0);
      out.push({ key: `g:${b.id}`, type: 'group', title: b.title || b.destination, sub: `${bk.length} bookings`, date: b.departureDate || '', pax: bk.reduce((s, x) => s + Number(x.membersCount || 1), 0), rev, adv: bk.reduce((s, x) => s + Number(x.advancePaid || 0), 0), pend: bk.reduce((s, x) => s + due(x), 0), exp, net: rev - exp, margin: rev > 0 ? Math.round(((rev - exp) / rev) * 100) : 0 });
    });
    tourBookings.filter((x) => x.bookingStatus !== 'Cancelled' && isPrivateTourBooking(x, tourBatches)).forEach((x) => {
      const ex = tourExpenses.filter((e) => matchesPrivateTourExpense(e, x));
      const rev = Number(x.totalAmount || 0); const exp = ex.reduce((s, e) => s + Number(e.amount || 0), 0);
      out.push({ key: `p:${x.id}`, type: 'private', title: x.customerName || 'Private Guest', sub: x.destination || 'Custom Tour', date: x.tourDate || '', pax: Number(x.membersCount || 1), rev, adv: Number(x.advancePaid || 0), pend: due(x), exp, net: rev - exp, margin: rev > 0 ? Math.round(((rev - exp) / rev) * 100) : 0 });
    });
    return out.sort((a, c) => c.date.localeCompare(a.date));
  }, [tourBatches, tourBookings, tourExpenses]);

  const vis = rows.filter((r) => scope === 'all' || r.type === scope);
  const sum = (k: keyof Row) => vis.reduce((s, r) => s + (r[k] as number), 0);
  const rev = sum('rev'), adv = sum('adv'), pend = sum('pend'), exp = sum('exp'), net = rev - exp;
  const margin = rev > 0 ? Math.round((net / rev) * 100) : 0;

  const cats = useMemo(() => {
    const m = new Map<string, number>();
    tourExpenses.forEach((e) => m.set(String(e.category || 'Other'), (m.get(String(e.category || 'Other')) || 0) + Number(e.amount || 0)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [tourExpenses]);
  const catMax = Math.max(1, ...cats.map((c) => c[1]));

  const months = useMemo(() => {
    const m = new Map<string, { rev: number; exp: number }>();
    vis.forEach((r) => { const k = r.date.slice(0, 7); if (!k) return; const v = m.get(k) || { rev: 0, exp: 0 }; v.rev += r.rev; v.exp += r.exp; m.set(k, v); });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-8);
  }, [vis]);
  const mMax = Math.max(1, ...months.map(([, v]) => Math.max(v.rev, v.exp)));
  const CAT_COL = ['#EF7B10', '#0284C7', '#0B7A3E', '#7C3AED', '#DB2777', '#D97706', '#57534C'];

  if (detail) {
    return (
      <div>
        <div className="px-4 sm:px-6 pt-4 flex justify-end">
          <button onClick={() => setDetail(false)} className="inline-flex items-center gap-1.5 h-9 px-3 text-[12.5px] font-bold cursor-pointer bg-white" style={{ border: `1px solid ${T.line}`, borderRadius: T.id === 'd' ? 8 : 12 }}><BarChart3 size={15} />Naya P&L view</button>
        </div>
        <div className="p-2 sm:p-4"><TourReportsView /></div>
      </div>
    );
  }

  const donut = (() => {
    const r = 54, c = 2 * Math.PI * r;
    const expPct = rev > 0 ? Math.min(1, exp / rev) : 0;
    return (
      <svg viewBox="0 0 140 140" className="w-[132px] h-[132px] shrink-0">
        <circle cx="70" cy="70" r={r} fill="none" stroke={T.id === 'b' ? '#EEE9E1' : '#F1EEE8'} strokeWidth="16" />
        <circle cx="70" cy="70" r={r} fill="none" stroke="#0B7A3E" strokeWidth="16" strokeDasharray={`${c * (1 - expPct)} ${c}`} transform="rotate(-90 70 70)" strokeLinecap={T.id === 'd' ? 'butt' : 'round'} />
        <circle cx="70" cy="70" r={r} fill="none" stroke="#EF7B10" strokeWidth="16" strokeDasharray={`${c * expPct} ${c}`} strokeDashoffset={-c * (1 - expPct)} transform="rotate(-90 70 70)" />
        <text x="70" y="66" textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>{margin}%</text>
        <text x="70" y="86" textAnchor="middle" fontSize="10" fill="#8A857C">margin</text>
      </svg>
    );
  })();

  return (
    <div>
      <Hero title="Reports & P&L" sub={`${vis.length} tours`}>
        <Kpis onDark={T.heroDark} items={[
          { l: 'Net profit', v: shortMoney(net), c: net >= 0 ? '#0B7A3E' : '#C4321E' },
          { l: 'Revenue', v: shortMoney(rev), c: INK },
          { l: 'Collected', v: shortMoney(adv), c: '#0284C7' },
          { l: 'Baaki', v: shortMoney(pend), c: '#C4321E' },
          { l: 'Kharcha', v: shortMoney(exp), c: '#EF7B10' },
        ]} />
      </Hero>
      <Body>
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center mb-3">
          <Chips value={scope} onChange={(v) => setScope(v as any)} items={[{ id: 'all', label: 'Sab tours' }, { id: 'group', label: 'Group' }, { id: 'private', label: 'Private' }]} />
          <span className="flex-1" />
          <button onClick={() => setDetail(true)} className="inline-flex items-center gap-1.5 h-10 px-3 text-[12.5px] font-bold cursor-pointer bg-white shrink-0" style={{ border: `1px solid ${T.line}`, borderRadius: T.id === 'd' ? 8 : 12 }}><LayoutList size={15} />Detailed report + kharcha add</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 mb-4">
          <Card title="Profit split">
            <div className="flex items-center gap-4">
              {donut}
              <div className="text-[12.5px] space-y-2 min-w-0">
                <div><span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5" style={{ background: '#0B7A3E' }} />Profit <b className="tabular-nums">₹{net.toLocaleString('en-IN')}</b></div>
                <div><span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5" style={{ background: '#EF7B10' }} />Kharcha <b className="tabular-nums">₹{exp.toLocaleString('en-IN')}</b></div>
                <div style={{ color: T.mut }}>Revenue ₹{rev.toLocaleString('en-IN')}</div>
              </div>
            </div>
          </Card>
          <Card title="Mahine wise (revenue vs kharcha)">
            <div className="flex items-end gap-2 h-[132px]">
              {months.map(([k, v]) => {
                const m = monthShort(k + '-01');
                return (
                  <div key={k} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                    <div className="flex items-end gap-[3px] h-[108px] w-full justify-center">
                      <div style={{ height: `${(v.rev / mMax) * 100}%`, width: 10, background: T.id === 'd' ? INK : T.id === 'c' ? GRAD : '#0B7A3E', borderRadius: T.id === 'd' ? 2 : 6 }} title={`₹${v.rev}`} />
                      <div style={{ height: `${(v.exp / mMax) * 100}%`, width: 10, background: '#EF7B10', opacity: T.id === 'd' ? 0.5 : 1, borderRadius: T.id === 'd' ? 2 : 6 }} title={`₹${v.exp}`} />
                    </div>
                    <span className="text-[10px]" style={{ color: T.mut }}>{m.mon}</span>
                  </div>
                );
              })}
              {months.length === 0 && <span className="text-[12px]" style={{ color: T.mut }}>Data nahi</span>}
            </div>
          </Card>
          <Card title="Kharcha category">
            <div className="space-y-2">
              {cats.slice(0, 6).map(([c, v], i) => (
                <div key={c}>
                  <div className="flex justify-between text-[12px] mb-1"><span>{c}</span><b className="tabular-nums">{shortMoney(v)}</b></div>
                  <Bar pct={(v / catMax) * 100} color={T.id === 'd' ? INK : CAT_COL[i % CAT_COL.length]} h={T.id === 'd' ? 3 : 6} />
                </div>
              ))}
              {cats.length === 0 && <div className="text-[12px]" style={{ color: T.mut }}>Koi kharcha nahi</div>}
            </div>
          </Card>
        </div>

        <Card title="Tour wise P&L">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[720px]">
              <thead><tr className="text-left text-[11.5px]" style={{ color: '#9A968F', borderBottom: `1px solid ${T.line}` }}>
                {['Tour', 'Date', 'Pax', 'Revenue', 'Collected', 'Baaki', 'Kharcha', 'Profit', 'Margin'].map((h) => <th key={h} className="py-2 pr-3 font-normal">{h}</th>)}
              </tr></thead>
              <tbody>
                {vis.map((r) => (
                  <tr key={r.key} style={{ borderBottom: '1px solid #F2F2F0' }}>
                    <td className="py-2.5 pr-3"><div className="font-medium whitespace-nowrap">{r.title}</div><div className="text-[11px]" style={{ color: '#9A968F' }}>{r.type === 'group' ? 'Group' : 'Private'} · {r.sub}</div></td>
                    <td className="pr-3 tabular-nums whitespace-nowrap">{r.date}</td>
                    <td className="pr-3 tabular-nums">{r.pax}</td>
                    <td className="pr-3 tabular-nums">₹{r.rev.toLocaleString('en-IN')}</td>
                    <td className="pr-3 tabular-nums" style={{ color: '#0284C7' }}>₹{r.adv.toLocaleString('en-IN')}</td>
                    <td className="pr-3 tabular-nums" style={{ color: r.pend > 0 ? '#C4321E' : '#0B7A3E' }}>₹{r.pend.toLocaleString('en-IN')}</td>
                    <td className="pr-3 tabular-nums" style={{ color: '#EF7B10' }}>₹{r.exp.toLocaleString('en-IN')}</td>
                    <td className="pr-3 tabular-nums font-bold" style={{ color: r.net >= 0 ? '#0B7A3E' : '#C4321E' }}>₹{r.net.toLocaleString('en-IN')}</td>
                    <td className="pr-3"><span className="inline-block px-2 py-0.5 text-[11px] font-bold" style={{ borderRadius: 99, background: r.margin >= 25 ? '#E8F5EE' : r.margin > 0 ? '#FFF4E5' : '#FDECEA', color: r.margin >= 25 ? '#0B7A3E' : r.margin > 0 ? '#C25E06' : '#C4321E' }}>{r.margin}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Body>
    </div>
  );
};
