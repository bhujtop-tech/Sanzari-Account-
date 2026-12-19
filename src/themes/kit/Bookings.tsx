import React, { useMemo, useState } from 'react';
import { FileDown, Phone, MessageCircle, Receipt, Pencil, Wallet, Undo2, Plus } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { TourBooking } from '../../types';
import { TourPDFExportModal } from '../../components/tourism/TourPDFExportModal';
import { ReceiveTourPaymentModal } from '../../components/tourism/ReceiveTourPaymentModal';
import { CancelTourBookingModal } from '../../components/tourism/CancelTourBookingModal';
import { TourWhatsAppShareModal } from '../../components/tourism/TourWhatsAppShareModal';
import { Hero, useT } from './Shell';
import { Avatar, Bar, Body, Chips, IconBtn, Kpis, Pill, SearchBox } from './ui';
import { INK } from './tokens';
import { bookingDue, initials, monthShort, shortMoney } from './calc';

type F = 'all' | 'due' | 'paid' | 'cancelled';

const tel = (p: string) => String(p || '').replace(/\D/g, '').slice(-10);

export const Bookings: React.FC<{ onNewBooking: () => void }> = ({ onNewBooking }) => {
  const { T } = useT();
  const { tourBookings, tourBatches, openEditTourBookingModal, setTourReceiptBooking, setIsTourReceiptOpen } = useData();
  const [q, setQ] = useState('');
  const [f, setF] = useState<F>('all');
  const [batch, setBatch] = useState('ALL');
  const [by, setBy] = useState<'ALL' | 'Rizwan' | 'Mustak'>('ALL');
  const [pdf, setPdf] = useState(false);
  const [pay, setPay] = useState<TourBooking | null>(null);
  const [cancel, setCancel] = useState<TourBooking | null>(null);
  const [wa, setWa] = useState<TourBooking | null>(null);

  const batchTitle = (b: TourBooking) => {
    const tb = tourBatches.find((x) => x.id === b.tourBatchId);
    return tb?.title || b.tourBatchTitle || b.tourTitle || b.destination;
  };
  const isCancelled = (b: TourBooking) => b.bookingStatus === 'Cancelled';

  const base = useMemo(() => tourBookings.filter((b) => {
    if (batch !== 'ALL' && b.tourBatchId !== batch) return false;
    if (by !== 'ALL' && !String(b.bookedBy || '').toLowerCase().includes(by.toLowerCase())) return false;
    return true;
  }), [tourBookings, batch, by]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return base
      .filter((b) => {
        if (f === 'cancelled' && !isCancelled(b)) return false;
        if (f !== 'cancelled' && f !== 'all' && isCancelled(b)) return false;
        if (f === 'due' && bookingDue(b) <= 0) return false;
        if (f === 'paid' && bookingDue(b) > 0) return false;
        if (!s) return true;
        return `${b.customerName} ${b.customerPhone} ${b.bookingNumber} ${b.city || ''} ${b.tourTitle} ${b.destination}`.toLowerCase().includes(s);
      })
      .sort((a, c) => String(c.createdAt || c.tourDate || '').localeCompare(String(a.createdAt || a.tourDate || '')));
  }, [base, q, f]);

  const live = base.filter((b) => !isCancelled(b));
  const total = live.reduce((s, b) => s + (Number(b.totalAmount) || 0), 0);
  const paid = live.reduce((s, b) => s + (Number(b.advancePaid) || 0), 0);
  const due = live.reduce((s, b) => s + bookingDue(b), 0);
  const pax = live.reduce((s, b) => s + (Number(b.membersCount) || 1), 0);
  const cnt = { all: base.length, due: live.filter((b) => bookingDue(b) > 0).length, paid: live.filter((b) => bookingDue(b) <= 0).length, cancelled: base.length - live.length };

  const openReceipt = (b: TourBooking) => { setTourReceiptBooking(b); setIsTourReceiptOpen(true); };

  const actions = (b: TourBooking, compact = false) => (
    <div className={`flex items-center gap-1.5 ${compact ? 'flex-nowrap justify-end' : 'flex-wrap'}`} onClick={(e) => e.stopPropagation()}>
      {!isCancelled(b) && bookingDue(b) > 0 && <IconBtn icon={Wallet} label={compact ? undefined : 'Payment lo'} primary onClick={() => setPay(b)} />}
      <IconBtn icon={Receipt} label={compact ? undefined : 'Receipt'} onClick={() => openReceipt(b)} />
      <IconBtn icon={MessageCircle} onClick={() => setWa(b)} />
      <IconBtn icon={Phone} href={`tel:${tel(b.customerPhone)}`} />
      <IconBtn icon={Pencil} onClick={() => openEditTourBookingModal(b)} />
      {!isCancelled(b) && <IconBtn icon={Undo2} danger onClick={() => setCancel(b)} />}
    </div>
  );

  const status = (b: TourBooking) => isCancelled(b)
    ? <Pill text="Cancelled" tone="neutral" />
    : bookingDue(b) > 0 ? <Pill text={`Baaki ₹${bookingDue(b).toLocaleString('en-IN')}`} tone="due" /> : <Pill text="Paid" tone="ok" />;

  const meta = (b: TourBooking) => {
    const m = monthShort(b.tourDate);
    return `${b.bookingNumber || ''} · ${m.day} ${m.mon} · ${b.membersCount || 1} pax · ${String(b.travelClass || '').replace(' Train', '')}`;
  };
  const pct = (b: TourBooking) => { const t = Number(b.totalAmount) || 0; return t > 0 ? Math.round(((Number(b.advancePaid) || 0) / t) * 100) : 0; };

  const cardB = (b: TourBooking, i: number) => (
    <div key={b.id} onClick={() => openEditTourBookingModal(b)} className="flex items-center gap-3 py-3 cursor-pointer" style={{ borderBottom: `1px solid ${T.line}`, opacity: isCancelled(b) ? 0.6 : 1 }}>
      <Avatar text={initials(b.customerName)} tone={bookingDue(b) > 0 ? 'due' : 'ok'} i={i} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2"><span className="text-[14.5px] font-bold truncate">{b.customerName}</span>{status(b)}</div>
        <div className="text-[11.5px] truncate" style={{ color: T.mut }}>{batchTitle(b)} · {meta(b)}</div>
        <div className="mt-1.5 flex items-center gap-2"><div className="flex-1 max-w-[180px]"><Bar pct={pct(b)} h={4} color="#0B7A3E" /></div><span className="text-[11px] tabular-nums" style={{ color: T.mut }}>₹{(Number(b.advancePaid) || 0).toLocaleString('en-IN')} / ₹{(Number(b.totalAmount) || 0).toLocaleString('en-IN')}</span></div>
      </div>
      <div className="hidden sm:block">{actions(b, true)}</div>
    </div>
  );

  const cardC = (b: TourBooking, i: number) => {
    const d = bookingDue(b);
    const top = isCancelled(b) ? 'linear-gradient(135deg,#8A857C,#6B665D)' : d > 0 ? 'linear-gradient(135deg,#FF9A3D,#EF7B10)' : 'linear-gradient(135deg,#0B7A3E,#10B981)';
    return (
      <div key={b.id} onClick={() => openEditTourBookingModal(b)} className="overflow-hidden bg-white cursor-pointer" style={{ borderRadius: 24, boxShadow: '0 12px 28px -18px rgba(40,30,10,.4)' }}>
        <div className="px-4 py-3 text-white flex items-center gap-3" style={{ background: top }}>
          <span className="w-10 h-10 rounded-2xl bg-white/25 flex items-center justify-center font-extrabold text-[14px]">{initials(b.customerName)}</span>
          <div className="min-w-0 flex-1"><div className="text-[15.5px] font-extrabold truncate">{b.customerName}</div><div className="text-[11px] opacity-90 truncate">{batchTitle(b)}</div></div>
          <span className="text-[11px] font-bold bg-white/20 rounded-full px-2.5 py-1">{isCancelled(b) ? 'Cancelled' : d > 0 ? 'Baaki' : 'Paid'}</span>
        </div>
        <div className="p-4">
          <div className="text-[11.5px] mb-2" style={{ color: T.mut }}>{meta(b)}</div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[['Total', Number(b.totalAmount) || 0, INK], ['Paid', Number(b.advancePaid) || 0, '#0B7A3E'], ['Baaki', d, d > 0 ? '#C4321E' : '#0B7A3E']].map(([l, v, c]) => (
              <div key={l as string} className="rounded-2xl px-2.5 py-2" style={{ background: '#FBF7F0' }}>
                <div className="text-[10.5px]" style={{ color: T.mut }}>{l}</div>
                <div className="text-[14px] font-extrabold tabular-nums" style={{ color: c as string }}>₹{(v as number).toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
          {actions(b)}
        </div>
      </div>
    );
  };

  const cardA = (b: TourBooking, i: number) => (
    <div key={b.id} onClick={() => openEditTourBookingModal(b)} className="p-4 cursor-pointer" style={{ ...T.card, opacity: isCancelled(b) ? 0.65 : 1 }}>
      <div className="flex items-center gap-3">
        <Avatar text={initials(b.customerName)} tone={bookingDue(b) > 0 ? 'due' : 'ok'} i={i} />
        <div className="flex-1 min-w-0"><div className="text-[14.5px] font-bold truncate">{b.customerName}</div><div className="text-[11.5px] truncate" style={{ color: T.mut }}>{batchTitle(b)}</div></div>
        {status(b)}
      </div>
      <div className="text-[11.5px] mt-2" style={{ color: T.mut }}>{meta(b)}</div>
      <div className="mt-2 flex items-center gap-2"><div className="flex-1"><Bar pct={pct(b)} h={5} color="#0B7A3E" /></div><span className="text-[11.5px] tabular-nums font-semibold">₹{(Number(b.advancePaid) || 0).toLocaleString('en-IN')} / ₹{(Number(b.totalAmount) || 0).toLocaleString('en-IN')}</span></div>
      <div className="mt-3">{actions(b)}</div>
    </div>
  );

  const table = (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px] min-w-[860px]">
        <thead><tr className="text-left text-[11.5px]" style={{ color: '#9A968F', borderBottom: `1px solid ${T.line}` }}>
          {['Customer', 'Booking', 'Tour', 'Pax', 'Class', 'Total', 'Paid', 'Baaki', 'By', ''].map((h) => <th key={h} className="py-2 pr-3 font-normal">{h}</th>)}
        </tr></thead>
        <tbody>
          {rows.map((b) => {
            const d = bookingDue(b); const m = monthShort(b.tourDate);
            return (
              <tr key={b.id} onClick={() => openEditTourBookingModal(b)} className="cursor-pointer hover:bg-[#FAFAF9]" style={{ borderBottom: '1px solid #F2F2F0', opacity: isCancelled(b) ? 0.55 : 1 }}>
                <td className="py-2.5 pr-3"><div className="font-medium">{b.customerName}</div><div className="text-[11px]" style={{ color: '#9A968F' }}>{b.customerPhone}</div></td>
                <td className="pr-3 tabular-nums whitespace-nowrap" style={{ color: '#57534C' }}>{b.bookingNumber}</td>
                <td className="pr-3 whitespace-nowrap"><div className="truncate max-w-[180px]">{batchTitle(b)}</div><div className="text-[11px]" style={{ color: '#9A968F' }}>{m.day} {m.mon} {m.year}</div></td>
                <td className="pr-3 tabular-nums">{b.membersCount || 1}</td>
                <td className="pr-3" style={{ color: '#57534C' }}>{String(b.travelClass || '').replace(' Train', '')}</td>
                <td className="pr-3 tabular-nums">₹{(Number(b.totalAmount) || 0).toLocaleString('en-IN')}</td>
                <td className="pr-3 tabular-nums" style={{ color: '#0B7A3E' }}>₹{(Number(b.advancePaid) || 0).toLocaleString('en-IN')}</td>
                <td className="pr-3 tabular-nums" style={{ color: isCancelled(b) ? '#9A968F' : d > 0 ? '#C4321E' : '#0B7A3E' }}>{isCancelled(b) ? 'Cancelled' : d > 0 ? `₹${d.toLocaleString('en-IN')}` : 'Paid'}</td>
                <td className="pr-3" style={{ color: '#57534C' }}>{b.bookedBy || '-'}</td>
                <td className="text-right pl-2">{actions(b, true)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const sel = 'h-10 px-3 text-[12.5px] bg-white outline-none cursor-pointer shrink-0';
  const selStyle = { border: `1px solid ${T.line}`, borderRadius: T.id === 'd' ? 8 : 12, color: INK } as React.CSSProperties;

  return (
    <div>
      <Hero title="Bookings" sub={`${live.length} active bookings`} onBooking={onNewBooking}>
        <Kpis onDark={T.heroDark} items={[
          { l: 'Total booked', v: shortMoney(total), c: INK },
          { l: 'Collected', v: shortMoney(paid), c: '#0B7A3E' },
          { l: 'Baaki', v: shortMoney(due), c: '#C4321E' },
          { l: 'Pax', v: String(pax), c: '#0284C7' },
          { l: 'Baaki wale', v: String(cnt.due), c: '#EF7B10' },
        ]} />
      </Hero>
      <Body>
        <div className="flex flex-col lg:flex-row gap-2 lg:items-center mb-2">
          <SearchBox value={q} onChange={setQ} placeholder="Naam, phone, booking no…" />
          <div className="flex gap-2 overflow-x-auto">
            <select value={batch} onChange={(e) => setBatch(e.target.value)} className={sel} style={selStyle}>
              <option value="ALL">Sabhi tour dates</option>
              {[...tourBatches].sort((a, c) => String(c.departureDate).localeCompare(String(a.departureDate))).map((tb) => <option key={tb.id} value={tb.id}>{tb.departureDate} · {tb.title || tb.destination}</option>)}
            </select>
            <select value={by} onChange={(e) => setBy(e.target.value as any)} className={sel} style={selStyle}>
              <option value="ALL">Booked by: sab</option><option value="Rizwan">Rizwan</option><option value="Mustak">Mustak</option>
            </select>
            <button onClick={() => setPdf(true)} className={`${sel} inline-flex items-center gap-1.5 font-semibold`} style={selStyle}><FileDown size={15} />PDF</button>
            <button onClick={onNewBooking} className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 text-[12.5px] font-bold text-white shrink-0 cursor-pointer" style={{ background: T.primary, borderRadius: T.id === 'd' ? 8 : 12 }}><Plus size={15} />Nayi booking</button>
          </div>
        </div>
        <div className="mb-3">
          <Chips value={f} onChange={(v) => setF(v as F)} items={[{ id: 'all', label: `All ${cnt.all}` }, { id: 'due', label: `Baaki ${cnt.due}` }, { id: 'paid', label: `Paid ${cnt.paid}` }, { id: 'cancelled', label: `Cancelled ${cnt.cancelled}` }]} />
        </div>
        {T.id === 'd' ? (<><div className="hidden lg:block">{table}</div><div className="lg:hidden">{rows.map(cardB)}</div></>)
          : T.id === 'b' ? <div>{rows.map(cardB)}</div>
          : T.id === 'c' ? <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3 sm:gap-4">{rows.map(cardC)}</div>
          : (<>
              <div className="hidden lg:block p-3" style={T.card}>{table}</div>
              <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">{rows.map(cardA)}</div>
            </>)}
        {rows.length === 0 && <div className="text-center text-[13px] py-10" style={{ color: T.mut }}>Koi booking nahi mili.</div>}
      </Body>
      <TourPDFExportModal isOpen={pdf} onClose={() => setPdf(false)} initialBatchId={batch} initialPaymentFilter={f === 'due' ? 'Due' : f === 'paid' ? 'Paid' : 'ALL'} />
      <ReceiveTourPaymentModal isOpen={Boolean(pay)} onClose={() => setPay(null)} booking={pay} />
      <CancelTourBookingModal isOpen={Boolean(cancel)} onClose={() => setCancel(null)} booking={cancel} />
      <TourWhatsAppShareModal isOpen={Boolean(wa)} onClose={() => setWa(null)} booking={wa} batchTitle={wa ? batchTitle(wa) : undefined} />
    </div>
  );
};
