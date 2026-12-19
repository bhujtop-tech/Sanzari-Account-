// Shared helpers for theme B (Dark Hero). Read-only maths on data already loaded.
import { TourBatch, TourBooking } from '../../types';

export const BK = "#16140F";
export const BGRAD = 'linear-gradient(135deg,#FF9A3D,#EF7B10 55%,#D9620A)';

export const todayStr = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};

export const batchEnd = (b: TourBatch): string => {
  const dep = String(b.departureDate || '');
  const days = Number(b.durationDays) >= 1 ? Number(b.durationDays) : 9;
  const d = new Date(dep + 'T00:00:00');
  if (!dep || isNaN(d.getTime())) return String(b.returnDate || dep);
  d.setDate(d.getDate() + days - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export type Phase = 'running' | 'upcoming' | 'completed';
export const batchPhase = (b: TourBatch): Phase => {
  const t = todayStr();
  const dep = String(b.departureDate || '');
  const end = batchEnd(b);
  if (b.status === 'Cancelled' || (end && end < t)) return 'completed';
  if (dep && dep <= t) return 'running';
  return 'upcoming';
};

export const daysFrom = (from: string, to: string) => {
  const a = new Date(from + 'T00:00:00').getTime();
  const b = new Date(to + 'T00:00:00').getTime();
  if (isNaN(a) || isNaN(b)) return 0;
  return Math.round((b - a) / 86400000);
};

export const batchStats = (batchId: string, bookings: TourBooking[]) => {
  const list = bookings.filter((bk) => bk.tourBatchId === batchId && bk.bookingStatus !== 'Cancelled');
  const pax = list.reduce((s, bk) => s + (Number(bk.membersCount) || 1), 0);
  const total = list.reduce((s, bk) => s + (Number(bk.totalAmount) || 0), 0);
  const paid = list.reduce((s, bk) => s + (Number(bk.advancePaid) || 0), 0);
  const due = list.reduce((s, bk) => s + Math.max(0, (Number(bk.totalAmount) || 0) - (Number(bk.advancePaid) || 0)), 0);
  return { count: list.length, pax, total, paid, due, pct: total > 0 ? Math.round((paid / total) * 100) : 0 };
};

export const bookingDue = (b: TourBooking) =>
  Math.max(0, Number(b.balanceDue ?? (Number(b.totalAmount) || 0) - (Number(b.advancePaid) || 0)) || 0);

export const shortMoney = (n: number) => {
  const v = Math.round(Number(n) || 0);
  if (Math.abs(v) >= 10000000) return `₹${(v / 10000000).toFixed(2)}Cr`;
  if (Math.abs(v) >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  return `₹${v.toLocaleString('en-IN')}`;
};

export const monthShort = (iso: string) => {
  const d = new Date(String(iso) + 'T00:00:00');
  if (isNaN(d.getTime())) return { mon: '', day: '', year: '' };
  return {
    mon: d.toLocaleString('en-IN', { month: 'short' }).toUpperCase(),
    day: String(d.getDate()).padStart(2, '0'),
    year: String(d.getFullYear()),
  };
};

export const initials = (name: string) =>
  String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();

export const batchFull = (batchId: string, bookings: TourBooking[]) => {
  const all = bookings.filter((bk) => bk.tourBatchId === batchId);
  const list = all.filter((bk) => bk.bookingStatus !== 'Cancelled');
  let male = 0, female = 0, kids = 0, rooms = 0, ac = 0, nonAc = 0, flight = 0;
  list.forEach((bk) => {
    const pax = Number(bk.membersCount || 1);
    const tc = String(bk.travelClass || '').toLowerCase();
    if (tc.includes('flight')) flight += pax;
    else if (tc.includes('sleeper') || tc.includes('non-ac') || tc.includes('non ac')) nonAc += pax;
    else ac += pax;
    rooms += Number(bk.couplesCount || 0);
    const members = Array.isArray(bk.members) ? bk.members : [];
    if (members.length) {
      members.forEach((m: any) => {
        const age = Number(m?.age);
        if (m?.gender === 'Child' || (Number.isFinite(age) && age > 0 && age < 12)) kids += 1;
        else if (m?.gender === 'Female') female += 1;
        else male += 1;
      });
    } else kids += Number(bk.kidsCount || 0);
  });
  return { ...batchStats(batchId, bookings), male, female, kids, rooms, ac, nonAc, flight, cancelled: all.length - list.length };
};
