import React, { useMemo, useState } from 'react';
import { Phone, MessageCircle, UserPlus, Check, PhoneMissed } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { MissedCall, MissedCallStatus } from '../../types';
import {
  updateMissedCallStatus,
  formatMissedCallDateDDMMYY,
  formatMissedCallTime12Hr,
  parseDDMMYYToSortableMs,
  groupAndFormatMissedCalls,
} from '../../services/db';
import { Hero, useT } from './Shell';
import { Avatar, Body, Chips, IconBtn, Kpis, Pill, SearchBox } from './ui';
import { INK } from './tokens';
import { initials } from './calc';

const STATUSES: MissedCallStatus[] = ['PENDING', 'CALLED BACK', 'CONVERTED', 'NOT INTERESTED'];
const LABEL: Record<MissedCallStatus, string> = { PENDING: 'Pending', 'CALLED BACK': 'Called back', CONVERTED: 'Lead bana', 'NOT INTERESTED': 'Not interested' };
const tone = (s: MissedCallStatus) => (s === 'PENDING' ? 'due' : s === 'CONVERTED' ? 'ok' : s === 'CALLED BACK' ? 'warn' : 'neutral') as any;
const hasName = (n?: string) => { const c = String(n || '').trim().toLowerCase(); return Boolean(c) && !c.startsWith('unknown caller'); };
const digits = (p: string) => String(p || '').replace(/\D/g, '');
const waUrl = (p: string) => { const d = digits(p); return `https://wa.me/${d.length === 10 ? '91' + d : d}`; };

type F = 'all' | MissedCallStatus;

export const MissedCalls: React.FC = () => {
  const { T } = useT();
  const { currentUserProfile } = useAuth() as any;
  const { missedCalls, setMissedCalls, setEditingTourInquiry, setPrefilledInquiryPhone, setPrefilledInquiryName, setPrefilledInquiryNotes, setIsAddTourInquiryOpen } = useData();
  const [q, setQ] = useState('');
  const [f, setF] = useState<F>('PENDING');
  const [busy, setBusy] = useState<string | null>(null);
  const userEmail = currentUserProfile?.email || 'sanzaritourism@gmail.com';

  const grouped = useMemo(() => groupAndFormatMissedCalls(missedCalls), [missedCalls]);
  const st = (c: MissedCall) => (c.status || 'PENDING') as MissedCallStatus;
  const cnt = useMemo(() => {
    const o: Record<string, number> = { all: grouped.length };
    STATUSES.forEach((s) => (o[s] = grouped.filter((c) => st(c) === s).length));
    return o;
  }, [grouped]);

  const days = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = grouped.filter((c) => (f === 'all' || st(c) === f) && (!s || `${c.callerName} ${c.phoneNumber}`.toLowerCase().includes(s)));
    const map = new Map<string, { date: string; ms: number; calls: MissedCall[] }>();
    list.forEach((c) => {
      const d = formatMissedCallDateDDMMYY(c.callDate, c.callTimestamp) || '-';
      if (!map.has(d)) map.set(d, { date: d, ms: parseDDMMYYToSortableMs(d, Number(c.callTimestamp) || 0), calls: [] });
      map.get(d)!.calls.push(c);
    });
    const out = [...map.values()].sort((a, b) => b.ms - a.ms);
    out.forEach((g) => g.calls.sort((a, b) => (Number(b.callTimestamp) || 0) - (Number(a.callTimestamp) || 0)));
    return out;
  }, [grouped, q, f]);
  const total = days.reduce((s, d) => s + d.calls.length, 0);

  // Same update as the Missed Calls page (status only, all merged docs).
  const setStatus = async (c: MissedCall, status: MissedCallStatus) => {
    const id = c.id || c.uniqueCallId;
    if (!id || st(c) === status) return;
    const ids = c.mergedDocIds && c.mergedDocIds.length ? c.mergedDocIds : [id];
    setMissedCalls((prev) => prev.map((x) => (ids.includes(x.id || x.uniqueCallId) ? { ...x, status } : x)));
    setBusy(id);
    try { await updateMissedCallStatus(id, status, userEmail, ids); } catch (e) { console.error(e); } finally { setBusy(null); }
  };

  // Same as "Create lead": mark converted, open New Inquiry prefilled.
  const makeLead = async (c: MissedCall) => {
    const d = formatMissedCallDateDDMMYY(c.callDate, c.callTimestamp);
    const tm = formatMissedCallTime12Hr(c.callTime, c.callTimestamp);
    if (st(c) !== 'CONVERTED') await setStatus(c, 'CONVERTED');
    setEditingTourInquiry(null);
    setPrefilledInquiryPhone(c.phoneNumber || '');
    setPrefilledInquiryName(hasName(c.callerName) ? String(c.callerName).trim() : '');
    setPrefilledInquiryNotes(c.notes
      ? `${c.notes} (Detected on ${c.deviceName || c.employeeName || 'Android'} at ${d} ${tm})`
      : `Missed call detected on ${c.deviceName || c.employeeName || 'Rizwan Phone'} on ${d} at ${tm}`);
    setIsAddTourInquiryOpen(true);
  };

  const name = (c: MissedCall) => (hasName(c.callerName) ? String(c.callerName) : c.phoneNumber);
  const time = (c: MissedCall) => formatMissedCallTime12Hr(c.callTime, c.callTimestamp);

  const actions = (c: MissedCall, compact = false) => (
    <div className={`flex items-center gap-1.5 ${compact ? 'flex-nowrap justify-end' : 'flex-wrap'}`} onClick={(e) => e.stopPropagation()}>
      <IconBtn icon={Phone} label={compact ? undefined : 'Call'} primary href={`tel:${digits(c.phoneNumber).slice(-10)}`} />
      <IconBtn icon={MessageCircle} href={waUrl(c.phoneNumber)} />
      {st(c) === 'PENDING' && <IconBtn icon={Check} label={compact ? undefined : 'Called'} onClick={() => setStatus(c, 'CALLED BACK')} />}
      {st(c) !== 'CONVERTED' && <IconBtn icon={UserPlus} label={compact ? undefined : 'Lead'} onClick={() => makeLead(c)} />}
    </div>
  );
  const statusSelect = (c: MissedCall) => (
    <select value={st(c)} disabled={busy === (c.id || c.uniqueCallId)} onClick={(e) => e.stopPropagation()} onChange={(e) => setStatus(c, e.target.value as MissedCallStatus)}
      className="h-8 px-2 text-[12px] bg-white outline-none cursor-pointer" style={{ border: `1px solid ${T.line}`, borderRadius: T.id === 'd' ? 6 : 10, color: INK }}>
      {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
    </select>
  );

  const item = (c: MissedCall, k: number) => {
    const n = Number(c.callCount || 1);
    if (T.id === 'c') {
      return (
        <div key={c.id || k} className="p-3.5 bg-white flex items-center gap-3" style={{ borderRadius: 20, boxShadow: '0 10px 24px -18px rgba(40,30,10,.45)' }}>
          <span className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ background: st(c) === 'PENDING' ? 'linear-gradient(135deg,#F0624D,#C4321E)' : st(c) === 'CONVERTED' ? 'linear-gradient(135deg,#0B7A3E,#10B981)' : 'linear-gradient(135deg,#FF9A3D,#EF7B10)' }}><PhoneMissed size={18} /></span>
          <div className="flex-1 min-w-0">
            <div className="text-[14px] font-extrabold truncate">{name(c)}{n > 1 && <span className="ml-1.5 text-[11px] font-bold" style={{ color: '#C4321E' }}>×{n}</span>}</div>
            <div className="text-[11.5px]" style={{ color: T.mut }}>{time(c)} · {c.employeeName || c.deviceName}</div>
            <div className="mt-2">{actions(c, true)}</div>
          </div>
          <div className="hidden sm:block">{statusSelect(c)}</div>
        </div>
      );
    }
    if (T.id === 'a') {
      return (
        <div key={c.id || k} className="p-3.5" style={T.card}>
          <div className="flex items-center gap-3">
            <Avatar text={hasName(c.callerName) ? initials(String(c.callerName)) : '#'} tone={st(c) === 'PENDING' ? 'due' : 'ok'} i={k} />
            <div className="flex-1 min-w-0"><div className="text-[14.5px] font-bold truncate">{name(c)}{n > 1 && <span className="ml-1.5 text-[11px] font-bold" style={{ color: '#C4321E' }}>×{n}</span>}</div><div className="text-[11.5px]" style={{ color: T.mut }}>{hasName(c.callerName) ? `${c.phoneNumber} · ` : ''}{time(c)}</div></div>
            <Pill text={LABEL[st(c)]} tone={tone(st(c))} />
          </div>
          <div className="mt-3 flex items-center gap-2">{actions(c, true)}<span className="flex-1" />{statusSelect(c)}</div>
        </div>
      );
    }
    return (
      <div key={c.id || k} className="flex items-center gap-3 py-2.5" style={{ borderBottom: `1px solid ${T.line}` }}>
        <Avatar text={hasName(c.callerName) ? initials(String(c.callerName)) : '#'} tone={st(c) === 'PENDING' ? 'due' : 'ok'} i={k} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2"><span className="text-[14px] font-bold truncate">{name(c)}</span>{n > 1 && <span className="text-[11px] font-bold" style={{ color: '#C4321E' }}>×{n}</span>}<Pill text={LABEL[st(c)]} tone={tone(st(c))} /></div>
          <div className="text-[11.5px]" style={{ color: T.mut }}>{hasName(c.callerName) ? `${c.phoneNumber} · ` : ''}{time(c)} · {c.employeeName || c.deviceName}</div>
        </div>
        <div className="hidden md:block">{statusSelect(c)}</div>
        {actions(c, true)}
      </div>
    );
  };

  return (
    <div>
      <Hero title="Missed Calls" sub={`${cnt.PENDING || 0} pending`}>
        <Kpis onDark={T.heroDark} items={[
          { l: 'Pending', v: String(cnt.PENDING || 0), c: '#C4321E' },
          { l: 'Called back', v: String(cnt['CALLED BACK'] || 0), c: '#EF7B10' },
          { l: 'Lead bana', v: String(cnt.CONVERTED || 0), c: '#0B7A3E' },
          { l: 'Not interested', v: String(cnt['NOT INTERESTED'] || 0), c: INK },
          { l: 'Total', v: String(cnt.all), c: '#0284C7' },
        ]} />
      </Hero>
      <Body>
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center mb-3">
          <SearchBox value={q} onChange={setQ} placeholder="Naam ya number…" />
          <Chips value={f} onChange={(v) => setF(v as F)} items={[
            { id: 'PENDING', label: `Pending ${cnt.PENDING || 0}` }, { id: 'CALLED BACK', label: `Called ${cnt['CALLED BACK'] || 0}` },
            { id: 'CONVERTED', label: `Lead ${cnt.CONVERTED || 0}` }, { id: 'NOT INTERESTED', label: `No ${cnt['NOT INTERESTED'] || 0}` }, { id: 'all', label: `All ${cnt.all}` },
          ]} />
        </div>
        {days.map((d) => (
          <div key={d.date} className="mb-5">
            <div className="flex items-center gap-2 mb-2 text-[11px] font-bold uppercase tracking-[.1em]" style={{ color: T.mut }}>
              <span className="w-2 h-2 rounded-full" style={{ background: '#C4321E' }} />{d.date} <span className="font-semibold">{d.calls.length}</span>
            </div>
            <div className={T.id === 'a' || T.id === 'c' ? 'grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3' : ''} style={T.id === 'd' || T.id === 'b' ? {} : undefined}>
              {d.calls.map(item)}
            </div>
          </div>
        ))}
        {total === 0 && <div className="text-center text-[13px] py-10" style={{ color: T.mut }}>Koi missed call nahi.</div>}
      </Body>
    </div>
  );
};
