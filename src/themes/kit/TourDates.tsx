import React, { useMemo, useState } from 'react';
import { FileDown, Plus, ChevronRight, FolderPlus } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { TourPDFExportModal } from '../../components/tourism/TourPDFExportModal';
import { Hero, useT } from './Shell';
import { Bar, Body, Chips, DateTile, IconBtn, Kpis, Pill, SearchBox } from './ui';
import { GRAD, INK } from './tokens';
import { batchEnd, batchFull, batchPhase, daysFrom, monthShort, Phase, shortMoney, todayStr } from './calc';

const PH: Record<Phase, string> = { running: 'Running now', upcoming: 'Upcoming', completed: 'Completed' };

export const TourDates: React.FC<{ onSelectBatch: (id: string) => void; onBookTour: (id: string) => void }> = ({ onSelectBatch, onBookTour }) => {
  const { T } = useT();
  const { tourBatches, tourBookings, setIsAddTourBatchOpen } = useData();
  const [q, setQ] = useState('');
  const [f, setF] = useState<'all' | Phase>('all');
  const [pdfId, setPdfId] = useState<string | null>(null);
  const t = todayStr();

  const rows = useMemo(() => {
    const rank = { running: 0, upcoming: 1, completed: 2 } as const;
    return tourBatches
      .map((b) => ({ b, phase: batchPhase(b), st: batchFull(b.id, tourBookings) }))
      .filter((x) => (f === 'all' || x.phase === f) && `${x.b.title} ${x.b.destination} ${x.b.departureDate}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, c) => (a.phase !== c.phase ? rank[a.phase] - rank[c.phase] : a.phase === 'completed' ? String(c.b.departureDate).localeCompare(String(a.b.departureDate)) : String(a.b.departureDate).localeCompare(String(c.b.departureDate))));
  }, [tourBatches, tourBookings, q, f]);
  const counts = useMemo(() => {
    const c = { running: 0, upcoming: 0, completed: 0 };
    tourBatches.forEach((b) => (c[batchPhase(b)] += 1));
    return c;
  }, [tourBatches]);
  const upcomingDue = rows.filter((r) => r.phase !== 'completed').reduce((s, r) => s + r.st.due, 0);
  const upcomingPax = rows.filter((r) => r.phase !== 'completed').reduce((s, r) => s + r.st.pax, 0);

  const statusText = (b: any, phase: Phase) => {
    if (phase === 'running') { const tot = Number(b.durationDays) || 9; return `Day ${Math.min(Math.max(daysFrom(String(b.departureDate), t) + 1, 1), tot)}/${tot}`; }
    if (phase === 'upcoming') { const d = daysFrom(t, String(b.departureDate)); return d <= 0 ? 'Aaj' : d === 1 ? 'Kal' : `${d} din baad`; }
    return b.status === 'Cancelled' ? 'Cancelled' : 'Completed';
  };
  const phaseTone = (p: Phase) => (p === 'running' ? 'ok' : p === 'upcoming' ? 'warn' : 'neutral') as any;

  const stat = (l: string, v: number, c: string) => (
    <div className="px-2 py-1.5" key={l}>
      <div className={`text-[16px] tabular-nums leading-tight ${T.id === 'd' ? 'font-semibold' : 'font-bold'}`} style={{ color: c }}>{v}</div>
      <div className="text-[10.5px]" style={{ color: T.mut }}>{l}</div>
    </div>
  );
  const statsGrid = (st: any) => (
    <div className="grid grid-cols-4" style={{ border: `1px solid ${T.line}`, borderRadius: T.id === 'd' ? 6 : 12 }}>
      {stat('Bookings', st.count, INK)}{stat('Pax', st.pax, INK)}{stat('Male', st.male, '#0284C7')}{stat('Female', st.female, '#DB2777')}
      {stat('Kids', st.kids, '#D97706')}{stat('Rooms', st.rooms, '#7C3AED')}{stat('AC', st.ac, '#0B7A3E')}{stat('Non-AC', st.nonAc, '#EF7B10')}
    </div>
  );

  const card = (r: (typeof rows)[number], i: number) => {
    const { b, st, phase } = r;
    const m = monthShort(String(b.departureDate)); const e = monthShort(batchEnd(b));
    const money = (
      <div className="mt-3">
        <div className="flex items-end justify-between text-[12px]">
          <span style={{ color: T.mut }}>Collected {st.pct}%<br /><b className="text-[15px] tabular-nums" style={{ color: '#0B7A3E' }}>₹{st.paid.toLocaleString('en-IN')}</b><span className="text-[11px]"> / ₹{st.total.toLocaleString('en-IN')}</span></span>
          <span className="text-right" style={{ color: T.mut }}>Baaki<br /><b className="text-[15px] tabular-nums" style={{ color: st.due > 0 ? '#C4321E' : '#0B7A3E' }}>{st.due > 0 ? `₹${st.due.toLocaleString('en-IN')}` : 'Clear'}</b></span>
        </div>
        <div className="mt-1.5"><Bar pct={st.pct} color={T.id === 'd' ? INK : '#0B7A3E'} h={T.id === 'd' ? 3 : 6} /></div>
      </div>
    );
    const actions = (
      <div className="flex items-center gap-1.5 mt-3">
        {st.flight > 0 && <Pill text={`${st.flight} flight`} tone="neutral" />}
        <span className="flex-1" />
        <IconBtn icon={FileDown} label="PDF" onClick={() => setPdfId(b.id)} />
        {phase !== 'completed' && <IconBtn icon={Plus} label="Book" onClick={() => onBookTour(b.id)} />}
        <IconBtn icon={ChevronRight} label="Open" primary onClick={() => onSelectBatch(b.id)} />
      </div>
    );
    const title = b.title || b.destination;

    if (T.id === 'b') {
      const rail = phase === 'running' ? 'linear-gradient(180deg,#0B7A3E,#10B981)' : phase === 'upcoming' ? INK : '#E4E0D8';
      return (
        <div key={b.id} onClick={() => onSelectBatch(b.id)} className="flex overflow-hidden cursor-pointer bg-white" style={{ borderRadius: 20, boxShadow: '0 14px 30px -24px rgba(0,0,0,.45)', border: '1px solid #F0EDE7' }}>
          <div className="w-[70px] shrink-0 flex flex-col items-center pt-4 pb-3" style={{ background: rail, color: phase === 'completed' ? '#57534C' : '#fff' }}>
            <span className="text-[10px] font-bold tracking-widest opacity-80">{m.mon}</span>
            <span className="text-[30px] font-extrabold leading-none">{m.day}</span>
            <span className="text-[10px] opacity-70">{m.year}</span>
            <span className="mt-auto text-[10px] font-bold uppercase tracking-widest [writing-mode:vertical-rl] rotate-180 opacity-90">{statusText(b, phase)}</span>
          </div>
          <div className="flex-1 min-w-0 p-3.5">
            <div className="text-[16px] font-bold truncate">{title}</div>
            <div className="text-[12px] mb-2" style={{ color: T.mut }}>{m.day} {m.mon} – {e.day} {e.mon} · {b.tourType}</div>
            {statsGrid(st)}{money}{actions}
          </div>
        </div>
      );
    }
    if (T.id === 'c') {
      return (
        <div key={b.id} onClick={() => onSelectBatch(b.id)} className="overflow-hidden cursor-pointer bg-white" style={{ borderRadius: 24, boxShadow: '0 12px 28px -18px rgba(40,30,10,.4)' }}>
          <div className="relative px-4 pt-4 pb-3 text-white overflow-hidden" style={{ background: phase === 'running' ? 'linear-gradient(135deg,#0B7A3E,#10B981)' : phase === 'upcoming' ? (i % 2 ? 'linear-gradient(135deg,#38A3E0,#0284C7)' : GRAD) : 'linear-gradient(135deg,#8A857C,#6B665D)' }}>
            <span className="absolute -right-8 -top-8 w-28 h-28 rounded-full" style={{ background: 'rgba(255,255,255,.14)' }} />
            <div className="relative flex items-center gap-3">
              <span className="w-12 h-12 rounded-2xl bg-white/20 flex flex-col items-center justify-center"><span className="text-[9px] font-bold">{m.mon}</span><span className="text-[18px] font-extrabold leading-none">{m.day}</span></span>
              <div className="min-w-0 flex-1"><div className="text-[17px] font-extrabold truncate">{title}</div><div className="text-[11.5px] opacity-90">{statusText(b, phase)} · {b.tourType}</div></div>
            </div>
          </div>
          <div className="p-4">{statsGrid(st)}{money}{actions}</div>
        </div>
      );
    }
    return (
      <div key={b.id} onClick={() => onSelectBatch(b.id)} className="p-4 cursor-pointer" style={T.card}>
        <div className="flex items-center gap-3 mb-3">
          <DateTile mon={m.mon} day={m.day} i={i} />
          <div className="min-w-0 flex-1"><div className="text-[15px] font-bold truncate">{title}</div><div className="text-[11.5px]" style={{ color: T.mut }}>{m.day} {m.mon} – {e.day} {e.mon} · {b.tourType}</div></div>
          <Pill text={statusText(b, phase)} tone={phaseTone(phase)} />
        </div>
        {statsGrid(st)}{money}{actions}
      </div>
    );
  };

  const groups: Phase[] = ['running', 'upcoming', 'completed'];
  return (
    <div>
      <Hero title="Tour Dates" sub={`${tourBatches.length} folders`} onBooking={() => setIsAddTourBatchOpen(true)}>
        <Kpis onDark={T.heroDark} items={[
          { l: 'Upcoming baaki', v: shortMoney(upcomingDue), c: '#C4321E' },
          { l: 'Running', v: String(counts.running), c: '#0B7A3E' },
          { l: 'Upcoming', v: String(counts.upcoming), c: '#EF7B10' },
          { l: 'Completed', v: String(counts.completed), c: INK },
          { l: 'Aage ke pax', v: String(upcomingPax), c: '#0284C7' },
        ]} />
      </Hero>
      <Body>
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center mb-3">
          <SearchBox value={q} onChange={setQ} placeholder="Tour date, destination…" />
          <Chips value={f} onChange={(v) => setF(v as any)} items={[{ id: 'all', label: `All ${tourBatches.length}` }, { id: 'running', label: `Running ${counts.running}` }, { id: 'upcoming', label: `Upcoming ${counts.upcoming}` }, { id: 'completed', label: `Completed ${counts.completed}` }]} />
          <button onClick={() => setIsAddTourBatchOpen(true)} className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 text-[12.5px] font-bold text-white shrink-0 cursor-pointer" style={{ background: T.primary, borderRadius: T.id === 'd' ? 8 : 12 }}><FolderPlus size={15} />Naya folder</button>
        </div>
        {T.id === 'd' && <div className="hidden lg:block">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[760px]">
              <thead><tr className="text-left text-[11.5px]" style={{ color: '#9A968F', borderBottom: '1px solid #EFEFEF' }}>
                {['Tour', 'Date', 'Status', 'Bookings', 'Pax', 'M / F / Kids', 'AC / Non-AC', 'Collected', 'Baaki', ''].map((h) => <th key={h} className="py-2 font-normal pr-3">{h}</th>)}
              </tr></thead>
              <tbody>
                {rows.map(({ b, st, phase }) => (
                  <tr key={b.id} onClick={() => onSelectBatch(b.id)} className="cursor-pointer hover:bg-[#FAFAF9]" style={{ borderBottom: '1px solid #F2F2F0' }}>
                    <td className="py-2.5 pr-3 font-medium whitespace-nowrap">{b.title || b.destination}</td>
                    <td className="pr-3 tabular-nums whitespace-nowrap">{String(b.departureDate)}</td>
                    <td className="pr-3"><Pill text={statusText(b, phase)} tone={phaseTone(phase)} /></td>
                    <td className="pr-3 tabular-nums">{st.count}</td>
                    <td className="pr-3 tabular-nums">{st.pax}</td>
                    <td className="pr-3 tabular-nums" style={{ color: '#57534C' }}>{st.male} / {st.female} / {st.kids}</td>
                    <td className="pr-3 tabular-nums" style={{ color: '#57534C' }}>{st.ac} / {st.nonAc}</td>
                    <td className="pr-3 tabular-nums">₹{st.paid.toLocaleString('en-IN')} <span style={{ color: '#9A968F' }}>{st.pct}%</span></td>
                    <td className="pr-3 tabular-nums" style={{ color: st.due > 0 ? '#C4321E' : '#0B7A3E' }}>{st.due > 0 ? `₹${st.due.toLocaleString('en-IN')}` : 'Clear'}</td>
                    <td className="text-right"><span className="inline-flex gap-1"><IconBtn icon={FileDown} onClick={() => setPdfId(b.id)} />{phase !== 'completed' && <IconBtn icon={Plus} onClick={() => onBookTour(b.id)} />}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>}
        <div className={T.id === 'd' ? 'lg:hidden' : ''}>{
          groups.map((g) => {
            const list = rows.filter((r) => r.phase === g);
            if (!list.length) return null;
            return (
              <div key={g} className="mb-5">
                <div className="flex items-center gap-2 mb-2.5 text-[11px] font-bold uppercase tracking-[.1em]" style={{ color: T.mut }}>
                  <span className="w-2 h-2 rounded-full" style={{ background: g === 'running' ? '#10B981' : g === 'upcoming' ? '#EF7B10' : '#B3AFA8' }} />{PH[g]} <span className="font-semibold">{list.length}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3 sm:gap-4">{list.map((r, i) => card(r, i))}</div>
              </div>
            );
          })
        }</div>
        {rows.length === 0 && <div className="text-center text-[13px] py-10" style={{ color: T.mut }}>Koi tour date nahi mili.</div>}
      </Body>
      <TourPDFExportModal isOpen={Boolean(pdfId)} onClose={() => setPdfId(null)} initialBatchId={pdfId || 'ALL'} />
    </div>
  );
};
