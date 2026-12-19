import React, { useMemo, useState } from 'react';
import { Plus, IndianRupee, FileText, Calculator, FolderPlus, Phone, MessageCircle, TrendingUp, WalletCards } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { TourBooking } from '../../types';
import { ReceiveTourPaymentModal } from '../../components/tourism/ReceiveTourPaymentModal';
import { Hero, useT } from './Shell';
import { Avatar, Bar, Card, DateTile, Kpis, Pill, QuickActions, Row } from './ui';
import { GRAD, INK } from './tokens';
import { batchEnd, batchPhase, batchStats, bookingDue, daysFrom, initials, monthShort, shortMoney, todayStr } from './calc';

export const Dashboard: React.FC<{ onSelectBatch: (id: string) => void }> = ({ onSelectBatch }) => {
  const { T } = useT();
  const {
    tourBatches, tourBookings, tourWallets, tourInquiries, totalTourRevenue, totalTourAdvance, totalTourPending,
    totalTourPassengers, setActiveTab, setActiveMoreSection, setIsAddTourBookingOpen, setIsAddTourInquiryOpen,
    setIsTourCalculatorOpen, setIsAddTourBatchOpen, setTourReceiptBooking, setIsTourReceiptOpen,
  } = useData();
  const [payFor, setPayFor] = useState<TourBooking | null>(null);
  const [pickPay, setPickPay] = useState(false);
  const t = todayStr();

  const batches = useMemo(() => {
    const all = tourBatches.map((b) => ({ b, phase: batchPhase(b), st: batchStats(b.id, tourBookings) }));
    return {
      running: all.filter((x) => x.phase === 'running'),
      upcoming: all.filter((x) => x.phase === 'upcoming').sort((a, c) => String(a.b.departureDate).localeCompare(String(c.b.departureDate))),
    };
  }, [tourBatches, tourBookings]);
  const recent = useMemo(() => tourBookings.filter((b) => b.bookingStatus !== 'Cancelled').slice(0, 6), [tourBookings]);
  const dueList = useMemo(() => tourBookings.filter((b) => b.bookingStatus !== 'Cancelled' && bookingDue(b) > 0).sort((a, c) => bookingDue(c) - bookingDue(a)), [tourBookings]);
  const leads = useMemo(() => tourInquiries.filter((q: any) => !/convert|booked|lost|closed/i.test(String(q.status))).slice(0, 4), [tourInquiries]);
  const walletTotal = tourWallets.reduce((s, w) => s + (Number(w.currentBalance) || 0), 0);
  const pct = totalTourRevenue > 0 ? Math.round((totalTourAdvance / totalTourRevenue) * 100) : 0;

  const goMore = (m: any) => { setActiveMoreSection(m); setActiveTab('more'); window.scrollTo({ top: 0 }); };
  const actions = [
    { icon: Plus, label: 'Booking', on: () => setIsAddTourBookingOpen(true) },
    { icon: IndianRupee, label: 'Payment', on: () => setPickPay(true) },
    { icon: FileText, label: 'Inquiry', on: () => setIsAddTourInquiryOpen(true) },
    { icon: FolderPlus, label: 'Tour date', on: () => setIsAddTourBatchOpen(true) },
    { icon: Calculator, label: 'Calculator', on: () => setIsTourCalculatorOpen(true) },
  ];
  const kpis = [
    { l: 'Total booked', v: shortMoney(totalTourRevenue), c: INK },
    { l: 'Collected', v: shortMoney(totalTourAdvance), c: '#0B7A3E' },
    { l: 'Baaki', v: shortMoney(totalTourPending), c: '#C4321E' },
    { l: 'Pax', v: String(totalTourPassengers), c: '#0284C7' },
    { l: 'Wallets', v: shortMoney(walletTotal), c: '#EF7B10' },
  ];
  const openReceipt = (b: TourBooking) => { setTourReceiptBooking(b); setIsTourReceiptOpen(true); };
  const dark = T.heroDark;
  const sub = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div>
      <Hero title="Dashboard" sub={sub} onBooking={() => setIsAddTourBookingOpen(true)}>
        <Kpis items={kpis} onDark={dark} />
        {dark && (
          <>
            <div className="mt-3 max-w-md h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,.14)' }}><div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: GRAD }} /></div>
            <div className="text-[11px] mt-1" style={{ color: '#A9A397' }}>{pct}% collected</div>
          </>
        )}
        <QuickActions items={actions} onDark={dark} />
      </Hero>

      <div className={`relative ${T.sheet ? '-mt-8 px-2.5 sm:px-6' : T.id === 'd' ? 'mt-4 px-3 sm:px-9' : T.id === 'c' ? 'mt-4 px-3 sm:px-8' : 'mt-4 px-2.5 sm:px-7'} grid grid-cols-1 xl:grid-cols-3 gap-3 sm:gap-4`}>
        <div className="xl:col-span-2 space-y-3 sm:space-y-4">
          {batches.running.map(({ b, st }) => {
            const total = Number(b.durationDays) || 9;
            const day = Math.min(Math.max(daysFrom(String(b.departureDate), t) + 1, 1), total);
            const s = monthShort(String(b.departureDate)), e = monthShort(batchEnd(b));
            const photo = T.id === 'c';
            return (
              <button key={b.id} onClick={() => onSelectBatch(b.id)} className="w-full text-left cursor-pointer relative overflow-hidden p-4 sm:p-5"
                style={photo ? { borderRadius: 24, background: 'linear-gradient(135deg,#0B7A3E,#10B981)', color: '#fff', boxShadow: '0 16px 30px -18px rgba(11,122,62,.8)' } : T.card}>
                {photo && <span className="absolute -right-10 -top-10 w-40 h-40 rounded-full" style={{ background: 'rgba(255,255,255,.12)' }} />}
                <div className="relative flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: photo ? '#fff' : '#10B981', boxShadow: `0 0 0 4px ${photo ? 'rgba(255,255,255,.3)' : '#10B98133'}` }} />
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: photo ? '#fff' : '#0B7A3E' }}>Running · Day {day}/{total}</span>
                  <span className="ml-auto text-[12px] font-semibold tabular-nums">{st.pct}% collected</span>
                </div>
                <div className={`relative mt-1.5 ${T.id === 'c' ? 'text-[20px] font-extrabold' : T.id === 'd' ? 'text-[16px] font-semibold' : 'text-[17px] font-bold'}`}>{b.title || b.destination}</div>
                <div className="relative text-[12px]" style={{ color: photo ? 'rgba(255,255,255,.85)' : T.mut }}>{s.day} {s.mon} – {e.day} {e.mon} · {st.count} bookings · {st.pax} pax</div>
                <div className="relative flex gap-1 mt-3">{Array.from({ length: total }, (_, i) => <span key={i} className="flex-1 rounded-full" style={{ height: T.id === 'd' ? 4 : 6, background: i < day ? (photo ? '#fff' : T.id === 'd' ? INK : '#10B981') : photo ? 'rgba(255,255,255,.25)' : '#ECE8E1' }} />)}</div>
              </button>
            );
          })}

          <Card title="Upcoming tours" action="Sab dekho" onAction={() => setActiveTab('stock')}>
            {batches.upcoming.length === 0 && <div className="text-[13px] py-4" style={{ color: T.mut }}>Koi upcoming tour nahi.</div>}
            {batches.upcoming.slice(0, 5).map(({ b, st }, i, arr) => {
              const m = monthShort(String(b.departureDate));
              const inD = daysFrom(t, String(b.departureDate));
              return (
                <Row key={b.id} onClick={() => onSelectBatch(b.id)} last={i === arr.length - 1}>
                  <DateTile mon={m.mon} day={m.day} i={i} />
                  <span className="flex-1 min-w-0">
                    <span className={`block text-[14px] truncate ${T.id === 'd' ? 'font-medium' : 'font-semibold'}`}>{b.title || b.destination}</span>
                    <span className="block text-[11.5px]" style={{ color: T.mut }}>{st.count} bookings · {st.pax} pax · {inD <= 0 ? 'Aaj' : inD === 1 ? 'Kal' : `${inD} din baad`}</span>
                    <span className="block mt-1.5"><Bar pct={st.pct} max={220} h={T.id === 'd' ? 3 : 6} /></span>
                  </span>
                  <span className="text-right shrink-0">
                    <span className="block text-[14px] font-bold tabular-nums">{shortMoney(st.total)}</span>
                    <span className="block text-[11px] font-semibold" style={{ color: st.due > 0 ? '#C4321E' : '#0B7A3E' }}>{st.due > 0 ? `Baaki ${shortMoney(st.due)}` : 'Clear'}</span>
                  </span>
                </Row>
              );
            })}
          </Card>

          <Card title="Nayi bookings" action="Sab dekho" onAction={() => setActiveTab('sales')}>
            {recent.map((b, i, arr) => {
              const due = bookingDue(b);
              return (
                <Row key={b.id} last={i === arr.length - 1}>
                  <Avatar text={initials(b.customerName)} tone={due > 0 ? 'due' : 'ok'} i={i} onClick={() => openReceipt(b)} />
                  <button onClick={() => openReceipt(b)} className="flex-1 min-w-0 text-left cursor-pointer">
                    <span className={`block text-[13.5px] truncate ${T.id === 'd' ? 'font-medium' : 'font-semibold'}`}>{b.customerName}</span>
                    <span className="block text-[11.5px] truncate" style={{ color: T.mut }}>{monthShort(String(b.tourDate)).day} {monthShort(String(b.tourDate)).mon} · {b.travelClass} · {b.membersCount || 1} pax</span>
                  </button>
                  <span className="text-right shrink-0">
                    <span className="block text-[13.5px] font-bold tabular-nums">₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}</span>
                    <Pill text={due > 0 ? `Baaki ₹${due.toLocaleString('en-IN')}` : 'Paid'} tone={due > 0 ? 'due' : 'ok'} />
                  </span>
                  <span className="hidden sm:flex gap-1.5">
                    {b.customerPhone && <a href={`tel:${b.customerPhone}`} className="w-8 h-8 flex items-center justify-center" style={{ background: T.id === 'd' ? '#fff' : '#F4F2EE', border: T.id === 'd' ? '1px solid #EFEFEF' : 'none', borderRadius: T.id === 'd' ? 6 : 8 }}><Phone size={14} /></a>}
                    {b.customerPhone && <a href={`https://wa.me/91${String(b.customerPhone).replace(/\D/g, '').slice(-10)}`} target="_blank" rel="noreferrer" className="w-8 h-8 flex items-center justify-center" style={{ background: T.id === 'd' ? '#fff' : '#F4F2EE', border: T.id === 'd' ? '1px solid #EFEFEF' : 'none', borderRadius: T.id === 'd' ? 6 : 8 }}><MessageCircle size={14} /></a>}
                  </span>
                </Row>
              );
            })}
          </Card>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <Card title="Wallets" action="Khata" onAction={() => setActiveTab('accounts')}>
            <div className={T.id === 'b' || T.id === 'c' ? 'space-y-2 mt-1' : ''}>
              {tourWallets.map((w, i, arr) =>
                T.id === 'b' || T.id === 'c' ? (
                  <button key={w.id} onClick={() => setActiveTab('accounts')} className="w-full flex items-center justify-between px-4 text-white cursor-pointer relative overflow-hidden"
                    style={{ borderRadius: T.id === 'c' ? 20 : 16, height: T.id === 'c' ? 70 : 52, background: i % 3 === 0 ? 'linear-gradient(135deg,#2E2A23,#16140F)' : i % 3 === 1 ? GRAD : 'linear-gradient(135deg,#38A3E0,#0284C7)' }}>
                    {T.id === 'c' && <span className="absolute -right-6 -top-6 w-20 h-20 rounded-full" style={{ background: 'rgba(255,255,255,.1)' }} />}
                    <span className="relative text-[12.5px] opacity-90">{w.name}</span>
                    <span className="relative text-[16px] font-extrabold tabular-nums">₹{Number(w.currentBalance || 0).toLocaleString('en-IN')}</span>
                  </button>
                ) : (
                  <Row key={w.id} onClick={() => setActiveTab('accounts')} last={i === arr.length - 1}>
                    <span style={{ color: T.id === 'a' ? '#EF7B10' : '#9A968F' }}><WalletCards size={16} /></span>
                    <span className="flex-1 text-[13px]">{w.name}</span>
                    <span className={`text-[14px] tabular-nums ${T.id === 'd' ? 'font-semibold' : 'font-bold'}`}>₹{Number(w.currentBalance || 0).toLocaleString('en-IN')}</span>
                  </Row>
                )
              )}
            </div>
          </Card>

          <Card title="Sabse zyada baaki" action="Bookings" onAction={() => setActiveTab('sales')}>
            {dueList.slice(0, 5).map((b, i, arr) => (
              <Row key={b.id} onClick={() => setPayFor(b)} last={i === arr.length - 1}>
                <span className="flex-1 min-w-0"><span className="block text-[13px] font-semibold truncate">{b.customerName}</span><span className="block text-[11px]" style={{ color: T.mut }}>{monthShort(String(b.tourDate)).day} {monthShort(String(b.tourDate)).mon} · tap = payment lo</span></span>
                <span className="text-[13px] font-bold tabular-nums" style={{ color: '#C4321E' }}>₹{bookingDue(b).toLocaleString('en-IN')}</span>
              </Row>
            ))}
            {dueList.length === 0 && <div className="text-[13px] py-3" style={{ color: '#0B7A3E' }}>Sab clear hai.</div>}
          </Card>

          <Card title="Leads follow-up" action="Leads" onAction={() => goMore('inquiries')}>
            {leads.map((q: any, i: number, arr: any[]) => (
              <Row key={q.id} onClick={() => goMore('inquiries')} last={i === arr.length - 1}>
                <Avatar text={initials(q.customerName)} tone="lead" i={i} />
                <span className="flex-1 min-w-0"><span className="block text-[13px] font-semibold truncate">{q.customerName}</span><span className="block text-[11px] truncate" style={{ color: T.mut }}>{q.destination} · {q.totalPax || q.paxAdults || 1} pax{q.followUpDate ? ` · ${q.followUpDate}` : ''}</span></span>
                <Pill text={String(q.status)} tone="neutral" />
              </Row>
            ))}
            {leads.length === 0 && <div className="text-[13px] py-3" style={{ color: T.mut }}>Koi open lead nahi.</div>}
          </Card>

          <div className="p-4 flex items-center gap-3" style={T.id === 'd' ? T.card : { borderRadius: T.radius, background: INK, color: '#fff' }}>
            <TrendingUp size={20} style={{ color: T.id === 'd' ? '#0B7A3E' : '#5BD49A' }} />
            <div className="flex-1"><div className="text-[13px] font-semibold">Reports & P&L</div><div className="text-[11px]" style={{ color: T.id === 'd' ? '#9A968F' : '#A9A397' }}>Revenue, kharcha aur profit</div></div>
            <button onClick={() => goMore('reports')} className="h-9 px-3 text-[12px] font-bold cursor-pointer text-white" style={{ background: T.primary, borderRadius: T.id === 'd' ? 7 : 12 }}>Kholo</button>
          </div>
        </div>
      </div>

      {pickPay && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6" onClick={() => setPickPay(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative w-full sm:max-w-md bg-white rounded-t-[26px] sm:rounded-[24px] p-5 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="text-[17px] font-bold">Payment kis booking ki?</div>
            <div className="text-[12px] mb-2" style={{ color: '#8A857C' }}>Baaki wali bookings, sabse zyada pehle</div>
            {dueList.slice(0, 30).map((b) => (
              <button key={b.id} onClick={() => { setPickPay(false); setPayFor(b); }} className="w-full flex items-center gap-3 py-2.5 text-left cursor-pointer" style={{ borderBottom: '1px solid #F0EDE7' }}>
                <span className="flex-1 min-w-0"><span className="block text-[13.5px] font-semibold truncate">{b.customerName}</span><span className="block text-[11px]" style={{ color: '#8A857C' }}>{b.bookingNumber} · {b.tourDate}</span></span>
                <span className="text-[13px] font-bold tabular-nums" style={{ color: '#C4321E' }}>₹{bookingDue(b).toLocaleString('en-IN')}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <ReceiveTourPaymentModal isOpen={Boolean(payFor)} onClose={() => setPayFor(null)} booking={payFor} />
    </div>
  );
};
