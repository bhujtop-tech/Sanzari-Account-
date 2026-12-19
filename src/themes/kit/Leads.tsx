import React, { useMemo, useState } from 'react';
import { Phone, MessageCircle, Pencil, MessagesSquare, Luggage, FileText } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { updateTourInquiry } from '../../services/db';
import { InquiryFollowUpNote, InquiryStatus, TourInquiry } from '../../types';
import { FollowUpChatModal } from '../../components/tourism/FollowUpChatModal';
import { Hero, useT } from './Shell';
import { Avatar, Body, Chips, IconBtn, Kpis, Pill, SearchBox } from './ui';
import { INK } from './tokens';
import { initials, monthShort, todayStr } from './calc';

const STATUSES: InquiryStatus[] = ['New', 'In Discussion', 'Package Sent', 'Follow-up', 'Converted', 'Lost'];
const tone = (s: InquiryStatus) => (s === 'Converted' ? 'ok' : s === 'Lost' ? 'neutral' : s === 'New' ? 'due' : 'warn') as any;
const waUrl = (p: string) => { const d = String(p || '').replace(/\D/g, ''); return `https://wa.me/${d.length === 10 ? '91' + d : d}`; };
const tel = (p: string) => String(p || '').replace(/\D/g, '').slice(-10);
const plusDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

type F = 'all' | 'today' | 'new' | 'open' | 'converted' | 'lost';

export const Leads: React.FC = () => {
  const { T } = useT();
  const { user } = useAuth();
  const { tourInquiries, setIsAddTourInquiryOpen, openEditTourInquiryModal, setIsAddTourBookingOpen, setEditingTourBooking, setEditingTourInquiry } = useData();
  const [q, setQ] = useState('');
  const [f, setF] = useState<F>('all');
  const [chat, setChat] = useState<TourInquiry | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const t = todayStr();
  const who = user?.email || 'admin@sanzari.com';

  const isOpen = (i: TourInquiry) => i.status !== 'Converted' && i.status !== 'Lost';
  const dueToday = (i: TourInquiry) => isOpen(i) && Boolean(i.followUpDate) && String(i.followUpDate) <= t;

  const cnt = useMemo(() => ({
    all: tourInquiries.length,
    today: tourInquiries.filter(dueToday).length,
    new: tourInquiries.filter((i) => i.status === 'New').length,
    open: tourInquiries.filter((i) => isOpen(i) && i.status !== 'New').length,
    converted: tourInquiries.filter((i) => i.status === 'Converted').length,
    lost: tourInquiries.filter((i) => i.status === 'Lost').length,
  }), [tourInquiries, t]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return tourInquiries
      .filter((i) => {
        if (f === 'today' && !dueToday(i)) return false;
        if (f === 'new' && i.status !== 'New') return false;
        if (f === 'open' && !(isOpen(i) && i.status !== 'New')) return false;
        if (f === 'converted' && i.status !== 'Converted') return false;
        if (f === 'lost' && i.status !== 'Lost') return false;
        return !s || `${i.customerName} ${i.customerPhone} ${i.destination} ${i.inquiryNumber} ${i.fromCity || ''}`.toLowerCase().includes(s);
      })
      .sort((a, c) => (f === 'today' ? String(a.followUpDate).localeCompare(String(c.followUpDate)) : String(c.createdAt || '').localeCompare(String(a.createdAt || ''))));
  }, [tourInquiries, q, f, t]);

  const setStatus = async (i: TourInquiry, status: InquiryStatus) => {
    if (status === i.status) return;
    setBusy(i.id);
    try { await updateTourInquiry(i.id, { status }, who); } catch (e) { console.error(e); } finally { setBusy(null); }
  };

  // Same follow-up save as the Inquiries page (adds a note to followUpHistory, never removes).
  const saveFollowUp = async (inq: TourInquiry, replyNote: string, nextDate: string, newStatus?: InquiryStatus) => {
    setBusy(inq.id);
    const now = new Date();
    const note: InquiryFollowUpNote = {
      id: `fup_${Date.now()}`, date: now.toISOString(), note: replyNote.trim() || `Follow-up updated for ${nextDate}`,
      nextFollowUpDate: nextDate, status: newStatus || inq.status,
      loggedBy: user?.displayName || user?.email?.split('@')[0] || 'Office Staff',
    };
    const hist: InquiryFollowUpNote[] = Array.isArray(inq.followUpHistory) ? [...inq.followUpHistory] : [];
    if (hist.length === 0 && inq.discussionSummary) {
      hist.push({ id: `init_${inq.id}`, date: inq.createdAt || inq.updatedAt || now.toISOString(), note: inq.discussionSummary, nextFollowUpDate: inq.followUpDate, status: inq.status, loggedBy: inq.assignedTo || 'Office Staff' });
    }
    try {
      await updateTourInquiry(inq.id, {
        discussionSummary: replyNote.trim() || inq.discussionSummary, followUpDate: nextDate,
        status: newStatus || (inq.status === 'New' ? 'Follow-up' : inq.status), followUpHistory: [...hist, note],
      }, who);
    } catch (e) { console.error(e); } finally { setBusy(null); }
  };

  // Same prefill as the Inquiries page "Convert to booking".
  const toBooking = (inq: TourInquiry) => {
    setEditingTourBooking({
      id: '', bookingNumber: '', tourTitle: inq.destination, destination: inq.destination,
      tourDate: inq.preferredDate || new Date().toISOString().split('T')[0], monthKey: new Date().toISOString().substring(0, 7),
      customerName: inq.customerName, customerPhone: inq.customerPhone, city: inq.fromCity || 'Vadodara',
      membersCount: inq.totalPax || 2,
      members: Array.from({ length: inq.totalPax || 2 }).map((_, idx) => ({ name: idx === 0 ? inq.customerName : `Family Member ${idx + 1}`, age: 30, gender: 'Male' as const })),
      tourType: 'Group Tour', travelClass: (inq.travelClass as any) || 'AC Train', totalAmount: 32000, advancePaid: 10000, pendingAmount: 22000,
      paymentStatus: 'Partial', paymentMode: 'Online', paymentMethod: 'UPI', walletName: 'Rizwan',
      specialNotes: `Converted from Inquiry ${inq.inquiryNumber}: ${inq.discussionSummary}`, bookingStatus: 'Confirmed',
    } as any);
    setIsAddTourBookingOpen(true);
  };

  const newLead = () => { setEditingTourInquiry(null); setIsAddTourInquiryOpen(true); };

  const fu = (i: TourInquiry) => {
    if (!i.followUpDate) return null;
    const m = monthShort(String(i.followUpDate).slice(0, 10));
    const late = isOpen(i) && String(i.followUpDate) < t;
    const today = String(i.followUpDate).slice(0, 10) === t;
    return <span className="text-[11px] font-semibold" style={{ color: late ? '#C4321E' : today ? '#EF7B10' : T.mut }}>{today ? 'Aaj follow-up' : late ? `Late · ${m.day} ${m.mon}` : `Follow-up ${m.day} ${m.mon}`}</span>;
  };

  const statusSelect = (i: TourInquiry) => (
    <select value={i.status} disabled={busy === i.id} onClick={(e) => e.stopPropagation()} onChange={(e) => setStatus(i, e.target.value as InquiryStatus)}
      className="h-8 px-2 text-[12px] bg-white outline-none cursor-pointer" style={{ border: `1px solid ${T.line}`, borderRadius: T.id === 'd' ? 6 : 10, color: INK }}>
      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );

  const actions = (i: TourInquiry, compact = false) => (
    <div className={`flex items-center gap-1.5 ${compact ? 'flex-nowrap justify-end' : 'flex-wrap'}`} onClick={(e) => e.stopPropagation()}>
      <IconBtn icon={MessagesSquare} label={compact ? undefined : 'Follow-up'} primary onClick={() => setChat(i)} />
      <IconBtn icon={Phone} href={`tel:${tel(i.customerPhone)}`} />
      <IconBtn icon={MessageCircle} href={waUrl(i.customerPhone)} />
      <IconBtn icon={Pencil} onClick={() => openEditTourInquiryModal(i)} />
      {isOpen(i) && <IconBtn icon={Luggage} label={compact ? undefined : 'Booking'} onClick={() => toBooking(i)} />}
    </div>
  );

  const pax = (i: TourInquiry) => `${i.totalPax || (Number(i.paxAdults || 0) + Number(i.paxChildren || 0)) || 1} pax`;
  const sub = (i: TourInquiry) => [i.destination, pax(i), i.source, i.fromCity].filter(Boolean).join(' · ');

  const cardA = (i: TourInquiry, k: number) => (
    <div key={i.id} onClick={() => setChat(i)} className="p-4 cursor-pointer" style={T.card}>
      <div className="flex items-center gap-3">
        <Avatar text={initials(i.customerName)} tone="lead" i={k} />
        <div className="flex-1 min-w-0"><div className="text-[14.5px] font-bold truncate">{i.customerName}</div><div className="text-[11.5px] truncate" style={{ color: T.mut }}>{sub(i)}</div></div>
        <Pill text={i.status} tone={tone(i.status)} />
      </div>
      {i.discussionSummary && <div className="mt-2 text-[12.5px] line-clamp-2" style={{ color: '#57534C' }}>{i.discussionSummary}</div>}
      <div className="mt-2 flex items-center gap-2">{fu(i)}<span className="flex-1" />{statusSelect(i)}</div>
      <div className="mt-3">{actions(i)}</div>
    </div>
  );

  const rowB = (i: TourInquiry, k: number) => (
    <div key={i.id} onClick={() => setChat(i)} className="flex items-center gap-3 py-3 cursor-pointer" style={{ borderBottom: `1px solid ${T.line}` }}>
      <Avatar text={initials(i.customerName)} tone="lead" i={k} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2"><span className="text-[14.5px] font-bold truncate">{i.customerName}</span><Pill text={i.status} tone={tone(i.status)} /></div>
        <div className="text-[11.5px] truncate" style={{ color: T.mut }}>{sub(i)}</div>
        <div className="mt-0.5">{fu(i)}</div>
      </div>
      <div className="hidden sm:block">{actions(i, true)}</div>
      <div className="sm:hidden flex gap-1.5" onClick={(e) => e.stopPropagation()}><IconBtn icon={Phone} href={`tel:${tel(i.customerPhone)}`} /><IconBtn icon={MessageCircle} href={waUrl(i.customerPhone)} /></div>
    </div>
  );

  // C: kanban-ish columns on PC, coloured cards on mobile
  const colC: { id: string; label: string; grad: string; match: (i: TourInquiry) => boolean }[] = [
    { id: 'new', label: 'New', grad: 'linear-gradient(135deg,#FF9A3D,#EF7B10)', match: (i) => i.status === 'New' },
    { id: 'open', label: 'Baat chal rahi', grad: 'linear-gradient(135deg,#38A3E0,#0284C7)', match: (i) => isOpen(i) && i.status !== 'New' },
    { id: 'conv', label: 'Converted', grad: 'linear-gradient(135deg,#0B7A3E,#10B981)', match: (i) => i.status === 'Converted' },
  ];
  const cardC = (i: TourInquiry) => (
    <div key={i.id} onClick={() => setChat(i)} className="p-3.5 bg-white cursor-pointer" style={{ borderRadius: 20, boxShadow: '0 10px 24px -18px rgba(40,30,10,.45)' }}>
      <div className="flex items-center gap-2.5">
        <span className="w-9 h-9 rounded-2xl flex items-center justify-center text-[12px] font-extrabold" style={{ background: '#FFF1E2', color: '#C25E06' }}>{initials(i.customerName)}</span>
        <div className="min-w-0 flex-1"><div className="text-[14px] font-extrabold truncate">{i.customerName}</div><div className="text-[11px] truncate" style={{ color: T.mut }}>{sub(i)}</div></div>
      </div>
      {i.discussionSummary && <div className="mt-2 text-[12px] line-clamp-2" style={{ color: '#57534C' }}>{i.discussionSummary}</div>}
      <div className="mt-2 flex items-center gap-2">{fu(i)}<span className="flex-1" />{statusSelect(i)}</div>
      <div className="mt-2.5">{actions(i, true)}</div>
    </div>
  );

  const table = (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px] min-w-[880px]">
        <thead><tr className="text-left text-[11.5px]" style={{ color: '#9A968F', borderBottom: `1px solid ${T.line}` }}>
          {['Customer', 'Destination', 'Pax', 'Source', 'Baat', 'Follow-up', 'Status', ''].map((h) => <th key={h} className="py-2 pr-3 font-normal">{h}</th>)}
        </tr></thead>
        <tbody>
          {rows.map((i) => (
            <tr key={i.id} onClick={() => setChat(i)} className="cursor-pointer hover:bg-[#FAFAF9]" style={{ borderBottom: '1px solid #F2F2F0' }}>
              <td className="py-2.5 pr-3 whitespace-nowrap"><div className="font-medium">{i.customerName}</div><div className="text-[11px]" style={{ color: '#9A968F' }}>{i.customerPhone}</div></td>
              <td className="pr-3">{i.destination}</td>
              <td className="pr-3 tabular-nums">{pax(i).replace(' pax', '')}</td>
              <td className="pr-3 whitespace-nowrap" style={{ color: '#57534C' }}>{i.source}</td>
              <td className="pr-3 max-w-[260px]"><div className="truncate" style={{ color: '#57534C' }}>{i.discussionSummary}</div></td>
              <td className="pr-3 whitespace-nowrap">{fu(i) || <span style={{ color: '#C9C6C0' }}>-</span>}</td>
              <td className="pr-3">{statusSelect(i)}</td>
              <td className="text-right pl-2">{actions(i, true)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      <Hero title="Inquiries & Leads" sub={`${cnt.all} leads`} onBooking={newLead} cta="Nayi inquiry">
        <Kpis onDark={T.heroDark} items={[
          { l: 'Follow-up due', v: String(cnt.today), c: '#C4321E' },
          { l: 'New', v: String(cnt.new), c: '#EF7B10' },
          { l: 'Baat chal rahi', v: String(cnt.open), c: '#0284C7' },
          { l: 'Converted', v: String(cnt.converted), c: '#0B7A3E' },
          { l: 'Lost', v: String(cnt.lost), c: INK },
        ]} />
      </Hero>
      <Body>
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center mb-2">
          <SearchBox value={q} onChange={setQ} placeholder="Naam, phone, destination…" />
        </div>
        <div className="mb-3">
          <Chips value={f} onChange={(v) => setF(v as F)} items={[
            { id: 'all', label: `All ${cnt.all}` }, { id: 'today', label: `Follow-up due ${cnt.today}` }, { id: 'new', label: `New ${cnt.new}` },
            { id: 'open', label: `Chal rahi ${cnt.open}` }, { id: 'converted', label: `Converted ${cnt.converted}` }, { id: 'lost', label: `Lost ${cnt.lost}` },
          ]} />
        </div>
        {T.id === 'd' ? (<><div className="hidden lg:block">{table}</div><div className="lg:hidden">{rows.map(rowB)}</div></>)
          : T.id === 'b' ? <div>{rows.map(rowB)}</div>
          : T.id === 'c' ? (
            f === 'all' ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {colC.map((c) => {
                  const list = rows.filter(c.match);
                  return (
                    <div key={c.id} className="p-3" style={{ background: 'rgba(255,255,255,.55)', borderRadius: 24 }}>
                      <div className="flex items-center justify-between px-3 py-2.5 mb-3 text-white" style={{ background: c.grad, borderRadius: 16 }}>
                        <span className="text-[13px] font-extrabold">{c.label}</span><span className="text-[12px] font-bold bg-white/25 rounded-full px-2">{list.length}</span>
                      </div>
                      <div className="flex flex-col gap-2.5">{list.slice(0, 40).map(cardC)}</div>
                      {list.length > 40 && <div className="text-center text-[11.5px] pt-2" style={{ color: T.mut }}>+{list.length - 40} aur (search karo)</div>}
                    </div>
                  );
                })}
              </div>
            ) : <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3">{rows.map(cardC)}</div>
          ) : (<>
              <div className="hidden lg:block p-3" style={T.card}>{table}</div>
              <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">{rows.map(cardA)}</div>
            </>)}
        {rows.length === 0 && <div className="text-center text-[13px] py-10" style={{ color: T.mut }}><FileText size={20} className="inline mb-1" /><br />Koi lead nahi mili.</div>}
      </Body>
      <FollowUpChatModal
        isOpen={Boolean(chat)}
        onClose={() => setChat(null)}
        inquiry={chat}
        initialNextDate={chat?.followUpDate || plusDays(1)}
        onSaveFollowUp={saveFollowUp}
        onWhatsAppSend={(i) => window.open(waUrl(i.customerPhone), '_blank')}
        onConvertToBooking={(i) => { setChat(null); toBooking(i); }}
      />
    </div>
  );
};
