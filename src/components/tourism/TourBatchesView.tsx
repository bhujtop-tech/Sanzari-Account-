import React, { useState, useMemo } from 'react';
import {
  Folder,
  MapPin,
  Search,
  ChevronRight,
  Trash2,
  FileDown,
  X,
  BedDouble,
  Ticket,
  Users,
  User,
  Baby,
  Snowflake,
  TrainFront,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { TourBatch } from '../../types';
import { BatchesSkeleton } from '../common/Skeleton';
import { TourPDFExportModal } from './TourPDFExportModal';

interface TourBatchesViewProps {
  onSelectBatch?: (batchId: string) => void;
  onBookTour?: (batchId: string) => void;
}

export const TourBatchesView: React.FC<TourBatchesViewProps> = ({
  onSelectBatch,
}) => {
  const {
    loading,
    tourBatches,
    tourBookings,
    formatCurrency,
    deleteTourBatchById,
  } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [pdfModalBatchId, setPdfModalBatchId] = useState<string | null>(null);
  const [confirmDeleteBatchId, setConfirmDeleteBatchId] = useState<string | null>(null);
  // Folder card look, switchable on the page and remembered on this device
  const [cardStyle, setCardStyleState] = useState<'rail' | 'journey'>(() =>
    (typeof window !== 'undefined' && localStorage.getItem('sz_folder_card_style') === 'journey') ? 'journey' : 'rail'
  );
  const setCardStyle = (v: 'rail' | 'journey') => {
    setCardStyleState(v);
    try { localStorage.setItem('sz_folder_card_style', v); } catch { /* ignore */ }
  };

  // Filtered Tour Batches (must be above early return to follow Rules of Hooks)
  const filteredBatches = useMemo(() => {
    return tourBatches.filter((b) => {
      const q = searchQuery.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.destination.toLowerCase().includes(q) ||
        b.departureDate.includes(q)
      );
    });
  }, [tourBatches, searchQuery]);

  // Order: running first, then upcoming (nearest date first), completed at the bottom (latest first)
  const todayStr = (() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  })();
  // Same rule as the dashboard "Upcoming & Running" card: end = departure + durationDays - 1
  const getBatchEndDate = (b: TourBatch): string => {
    const dep = String(b.departureDate || '');
    const days = Number(b.durationDays) >= 1 ? Number(b.durationDays) : 9;
    const d = new Date(dep + 'T00:00:00');
    if (!dep || isNaN(d.getTime())) return String(b.returnDate || dep);
    d.setDate(d.getDate() + days - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const getBatchPhase = (b: TourBatch): 'running' | 'upcoming' | 'completed' => {
    const dep = String(b.departureDate || '');
    const ret = getBatchEndDate(b);
    if (b.status === 'Cancelled' || (ret && ret < todayStr)) return 'completed';
    if (dep && dep <= todayStr) return 'running';
    return 'upcoming';
  };
  const phaseRank = { running: 0, upcoming: 1, completed: 2 } as const;
  const sortedBatches = [...filteredBatches].sort((a, b) => {
    const pa = getBatchPhase(a);
    const pb = getBatchPhase(b);
    if (pa !== pb) return phaseRank[pa] - phaseRank[pb];
    const da = String(a.departureDate || '');
    const db = String(b.departureDate || '');
    return pa === 'completed' ? db.localeCompare(da) : da.localeCompare(db);
  });
  const daysBetween = (from: string, to: string) =>
    Math.round((new Date(to + 'T00:00:00').getTime() - new Date(from + 'T00:00:00').getTime()) / 86400000);

  if (loading) {
    return <BatchesSkeleton />;
  }

  const handleDeleteBatch = async (e: React.MouseEvent, batch: TourBatch) => {
    e.stopPropagation();
    if (confirmDeleteBatchId !== batch.id) {
      setConfirmDeleteBatchId(batch.id);
      return;
    }
    try {
      await deleteTourBatchById(batch.id);
      setConfirmDeleteBatchId(null);
    } catch (err) {
      console.error('Failed to delete tour folder:', err);
    }
  };

  const handleExportBatchPDF = (e: React.MouseEvent, batch: TourBatch) => {
    e.stopPropagation();
    setPdfModalBatchId(batch.id);
  };

  // Calculate stats for a given batch (excluding cancelled bookings from active capacity/due)
  const getBatchStats = (batchId: string) => {
    const allBatchBookings = tourBookings.filter((bk) => bk.tourBatchId === batchId);
    const bookings = allBatchBookings.filter((bk) => bk.bookingStatus !== 'Cancelled');
    const cancelledCount = allBatchBookings.length - bookings.length;
    const totalPassengers = bookings.reduce((sum, bk) => sum + (bk.membersCount || 1), 0);
    const totalRevenue = bookings.reduce((sum, bk) => sum + (bk.totalAmount || 0), 0);
    const totalAdvance = bookings.reduce((sum, bk) => sum + (bk.advancePaid || 0), 0);
    const totalPending = bookings.reduce(
      (sum, bk) => sum + Math.max(0, (bk.totalAmount || 0) - (bk.advancePaid || 0)),
      0
    );
    let acPax = 0;
    let nonAcPax = 0;
    let flightPax = 0;
    bookings.forEach((bk) => {
      const pax = Number(bk.membersCount || 1);
      const tc = String(bk.travelClass || '').toLowerCase();
      if (tc.includes('flight')) {
        flightPax += pax;
      } else if (tc.includes('sleeper') || tc.includes('non-ac') || tc.includes('non ac')) {
        nonAcPax += pax;
      } else {
        acPax += pax;
      }
    });
    // Passenger breakdown for the folder card (male / female / kids / rooms)
    let maleCount = 0;
    let femaleCount = 0;
    let kidsCount = 0;
    let roomsCount = 0;
    bookings.forEach((bk) => {
      roomsCount += Number(bk.couplesCount || 0);
      const members = Array.isArray(bk.members) ? bk.members : [];
      if (members.length > 0) {
        members.forEach((m) => {
          const age = Number(m?.age);
          if (m?.gender === 'Child' || (Number.isFinite(age) && age > 0 && age < 12)) kidsCount += 1;
          else if (m?.gender === 'Female') femaleCount += 1;
          else maleCount += 1;
        });
      } else {
        kidsCount += Number(bk.kidsCount || 0);
      }
    });
    return {
      bookingsCount: bookings.length,
      maleCount,
      femaleCount,
      kidsCount,
      roomsCount,
      cancelledCount,
      totalPassengers,
      totalRevenue,
      totalAdvance,
      totalPending,
      acPax,
      nonAcPax,
      flightPax,
    };
  };

  const formatShortRate = (val?: number, fallback?: string) => {
    if (!val) return fallback || '—';
    if (val >= 1000 && val % 1000 === 0) return `₹${val / 1000}k`;
    return formatCurrency(val);
  };

  return (
    <div className="space-y-3.5 sm:space-y-5 pb-48 sm:pb-24">
      {/* Search Bar */}
      <div className="bg-white px-3 py-2.5 sm:p-3 rounded-2xl border-2 border-zinc-900 shadow-sm flex items-center gap-2.5 sm:gap-3">
        <Search className="w-4 h-4 text-zinc-500 ml-1 sm:ml-2 shrink-0" />
        <input
          type="text"
          placeholder="Search tour date, destination, or title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-[13px] sm:text-xs text-zinc-900 focus:outline-none placeholder:text-zinc-400 font-medium bg-transparent"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {/* Card look switch (saved on this device) */}
        <div className="flex items-center bg-zinc-100 rounded-xl p-0.5 shrink-0" title="Folder card ka look">
          {([['rail', 'Date rail'], ['journey', 'Journey']] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setCardStyle(k)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                cardStyle === k ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Folders List (1 full-width spacious card per row on mobile; 2-col sm / 3-col lg desktop preserved) */}
      {filteredBatches.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-zinc-900 p-10 sm:p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-zinc-100 text-zinc-900 flex items-center justify-center mx-auto border border-zinc-300">
            <Folder className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-zinc-900">No Tour Folders Yet</h3>
          <p className="text-xs text-zinc-600 max-w-sm mx-auto">
            No tour date folders match your search. Create tour date folders using the header or menu button!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {sortedBatches.map((b, idx) => {
            const stats = getBatchStats(b.id);
            const phase = getBatchPhase(b);
            const prevPhase = idx > 0 ? getBatchPhase(sortedBatches[idx - 1]) : null;
            const showPhaseHeading = phase !== prevPhase;

            // Parse Date for Folder Highlight
            const d = new Date(b.departureDate);
            const isValid = !isNaN(d.getTime());
            const dayNum = isValid ? String(d.getDate()).padStart(2, '0') : b.departureDate.split('-')[2] || '10';
            const monthShort = isValid
              ? d.toLocaleString('en-US', { month: 'short' }).toUpperCase()
              : 'OCT';
            const yearNum = isValid ? d.getFullYear() : b.departureDate.split('-')[0] || '2026';
            const isConfirmingDelete = confirmDeleteBatchId === b.id;

            const phaseLabel = { running: 'Running now', upcoming: 'Upcoming', completed: 'Completed' }[phase];
            return (
              <React.Fragment key={b.id}>
              {showPhaseHeading && (
                <div className="col-span-full flex items-center gap-2 pt-1 sm:pt-2">
                  <span className={`w-2 h-2 rounded-full ${phase === 'running' ? 'bg-emerald-500' : phase === 'upcoming' ? 'bg-orange-500' : 'bg-zinc-400'}`} />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">{phaseLabel}</span>
                  <span className="text-[11px] font-semibold text-zinc-400">
                    {sortedBatches.filter((x) => getBatchPhase(x) === phase).length}
                  </span>
                  <span className="flex-1 h-px bg-zinc-200" />
                </div>
              )}
              <div
                onClick={() => {
                  if (confirmDeleteBatchId) setConfirmDeleteBatchId(null);
                  onSelectBatch && onSelectBatch(b.id);
                }}
                className="bg-white text-zinc-950 rounded-2xl border border-zinc-200 shadow-[0_1px_2px_rgba(20,16,10,0.04),0_12px_32px_-18px_rgba(20,16,10,0.16)] sm:border-2 sm:border-zinc-900 p-0 overflow-hidden flex flex-col justify-between hover:shadow-md active:scale-[0.99] sm:active:scale-100 transition-all group cursor-pointer"
              >
                {/* =========================================================
                    MOBILE-NATIVE CARD LAYOUT (< sm ONLY)
                    Full-width breathable layout — zero clipping or wrap bugs
                    ========================================================= */}
                <div className="hidden">
                  {/* Top Row: Calendar Date Box + Destination/Title + PDF & Delete */}
                  <div className="flex items-start gap-3">
                    <div className="w-[54px] py-1.5 rounded-xl bg-zinc-950 text-white text-center shrink-0">
                      <span className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-300 block leading-none">
                        {monthShort}
                      </span>
                      <span className="text-[22px] font-black tracking-tight text-white block leading-tight my-0.5 font-mono tabular-nums">
                        {dayNum}
                      </span>
                      <span className="text-[9px] font-bold text-zinc-400 block leading-none">
                        {yearNum}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-black text-zinc-950 leading-snug truncate">
                            {b.destination}
                          </h3>
                          <p className="text-xs font-semibold text-zinc-600 truncate mt-0.5">
                            {b.title} <span className="text-zinc-400">·</span>{' '}
                            <span className="text-zinc-500">{b.tourType}</span>
                          </p>
                        </div>

                        {/* Top-Right Compact Actions */}
                        <div
                          className="flex items-center gap-1.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isConfirmingDelete ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => handleDeleteBatch(e, b)}
                                className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-black cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDeleteBatchId(null);
                                }}
                                className="px-2 py-1.5 rounded-lg bg-zinc-100 text-zinc-700 text-[11px] font-bold cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <>
                              {stats.bookingsCount > 0 && (
                                <button
                                  type="button"
                                  onClick={(e) => handleExportBatchPDF(e, b)}
                                  title="Download Group PDF"
                                  className="h-8 px-2.5 rounded-lg bg-emerald-600 active:bg-emerald-700 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                                >
                                  <FileDown size={13} />
                                  <span>PDF</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => handleDeleteBatch(e, b)}
                                title="Delete Tour Folder"
                                className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-500 active:bg-rose-50 active:text-rose-600 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Financial Summary Strip: 3 Crisp Non-Wrapping Columns */}
                  <div className="grid grid-cols-3 divide-x divide-zinc-200 bg-zinc-50 rounded-xl border border-zinc-200 py-2.5 px-1">
                    <div className="px-2 text-center min-w-0">
                      <span className="text-[10px] font-semibold text-zinc-500 block">Bookings</span>
                      <strong className="text-[14px] font-black font-mono tabular-nums text-zinc-950 block mt-0.5 whitespace-nowrap">
                        {stats.bookingsCount}
                      </strong>
                    </div>
                    <div className="px-2 text-center min-w-0">
                      <span className="text-[10px] font-semibold text-zinc-500 block">Received</span>
                      <strong className="text-[13px] font-black font-mono tabular-nums text-emerald-700 block mt-0.5 whitespace-nowrap truncate">
                        {formatCurrency(stats.totalAdvance)}
                      </strong>
                    </div>
                    <div className="px-2 text-center min-w-0">
                      <span className="text-[10px] font-semibold text-zinc-500 block">Baaki Due</span>
                      <strong
                        className={`text-[13px] font-black font-mono tabular-nums block mt-0.5 whitespace-nowrap truncate ${
                          stats.totalPending > 0 ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {formatCurrency(stats.totalPending)}
                      </strong>
                    </div>
                  </div>

                  {/* Clean Readable Rates Row (Zero Truncation!) */}
                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    <div className="bg-zinc-50 rounded-lg py-1.5 px-1 border border-zinc-200/80">
                      <span className="text-[9px] font-bold text-zinc-500 uppercase block leading-none">AC</span>
                      <span className="text-[11px] font-black font-mono tabular-nums text-zinc-900 block mt-1 whitespace-nowrap">
                        {formatShortRate(b.priceAcTrain || b.basePricePerPerson || 16000)}
                      </span>
                    </div>
                    <div className="bg-zinc-50 rounded-lg py-1.5 px-1 border border-zinc-200/80">
                      <span className="text-[9px] font-bold text-zinc-500 uppercase block leading-none">Non-AC</span>
                      <span className="text-[11px] font-black font-mono tabular-nums text-zinc-900 block mt-1 whitespace-nowrap">
                        {formatShortRate(b.priceNonAcTrain, '₹14k')}
                      </span>
                    </div>
                    <div className="bg-zinc-50 rounded-lg py-1.5 px-1 border border-zinc-200/80">
                      <span className="text-[9px] font-bold text-zinc-500 uppercase block leading-none">Flight</span>
                      <span className="text-[11px] font-black font-mono tabular-nums text-zinc-900 block mt-1 whitespace-nowrap">
                        {formatShortRate(b.priceFlight, '₹22k')}
                      </span>
                    </div>
                    <div className="bg-zinc-50 rounded-lg py-1.5 px-1 border border-zinc-200/80">
                      <span className="text-[9px] font-bold text-zinc-500 uppercase block leading-none">Child</span>
                      <span className="text-[11px] font-black font-mono tabular-nums text-zinc-900 block mt-1 whitespace-nowrap">
                        {formatShortRate(b.priceChildHalf, '₹7k')}
                      </span>
                    </div>
                  </div>

                  {/* Mobile Footer: Clean Pax Breakdown + Open Folder CTA */}
                  <div className="pt-2.5 border-t border-zinc-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-700 flex-wrap">
                      <span className="font-black text-zinc-950 font-mono tabular-nums">
                        {stats.totalPassengers} Pax
                      </span>
                      <span className="text-zinc-300">·</span>
                      <span className="text-blue-700 font-extrabold">AC {stats.acPax}</span>
                      <span className="text-zinc-300">·</span>
                      <span className="text-amber-700 font-extrabold">Non-AC {stats.nonAcPax}</span>
                      {stats.cancelledCount > 0 && (
                        <>
                          <span className="text-zinc-300">·</span>
                          <span className="text-rose-600 font-extrabold">{stats.cancelledCount} Canc</span>
                        </>
                      )}
                    </div>
                    <div className="text-xs font-black text-zinc-950 flex items-center gap-0.5 shrink-0">
                      <span>Open</span>
                      <ChevronRight size={15} className="text-zinc-500" />
                    </div>
                  </div>
                </div>

                {/* =========================================================
                    DESKTOP CARD LAYOUT (sm+ ONLY) - clean professional card
                    ========================================================= */}
                {(() => {
                  const dep = String(b.departureDate || '');
                  const totalDays = Number(b.durationDays) >= 1 ? Number(b.durationDays) : 9;
                  const dayOfTour = dep ? daysBetween(dep, todayStr) + 1 : 0;
                  const daysLeft = dep ? daysBetween(todayStr, dep) : 0;
                  const collectedPct = stats.totalRevenue > 0 ? Math.min(100, Math.round((stats.totalAdvance / stats.totalRevenue) * 100)) : 0;
                  const statusPill =
                    phase === 'running'
                      ? { text: `Running · Day ${Math.max(1, dayOfTour)}${totalDays ? ` of ${totalDays}` : ''}`, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
                      : phase === 'upcoming'
                        ? { text: daysLeft === 0 ? 'Today' : daysLeft === 1 ? 'Kal' : `In ${daysLeft} din`, cls: 'bg-orange-50 text-orange-700 border-orange-200' }
                        : { text: b.status === 'Cancelled' ? 'Cancelled' : 'Completed', cls: 'bg-zinc-100 text-zinc-500 border-zinc-200' };
                  const tileCls =
                    phase === 'running'
                      ? 'bg-emerald-600 text-white'
                      : phase === 'upcoming'
                        ? 'bg-[#16140F] text-white'
                        : 'bg-zinc-100 text-zinc-500';
                  const cells: { label: string; value: number; icon?: React.ReactNode; dot?: string }[] = [
                    { label: 'Bookings', value: stats.bookingsCount },
                    { label: 'Total pax', value: stats.totalPassengers },
                    { label: 'Male', value: stats.maleCount, dot: 'bg-sky-500' },
                    { label: 'Female', value: stats.femaleCount, dot: 'bg-pink-500' },
                    { label: 'Kids', value: stats.kidsCount, dot: 'bg-amber-500' },
                    { label: 'Rooms', value: stats.roomsCount, icon: <BedDouble size={12} /> },
                    { label: 'AC', value: stats.acPax, icon: <Snowflake size={12} /> },
                    { label: 'Non-AC', value: stats.nonAcPax, icon: <TrainFront size={12} /> },
                  ];
                  const railCls =
                    phase === 'running'
                      ? 'bg-gradient-to-b from-emerald-600 to-emerald-800 text-white'
                      : phase === 'upcoming'
                        ? 'bg-[#16140F] text-white'
                        : 'bg-zinc-200 text-zinc-500';
                  const railText =
                    phase === 'running'
                      ? `Running · Day ${Math.max(1, dayOfTour)}/${totalDays}`
                      : phase === 'upcoming'
                        ? daysLeft === 0 ? 'Aaj departure' : daysLeft === 1 ? 'Kal departure' : `In ${daysLeft} din`
                        : b.status === 'Cancelled' ? 'Cancelled' : 'Completed';
                  const railCells: { label: string; value: number; icon: React.ReactNode; tone: string }[] = [
                    { label: 'Bookings', value: stats.bookingsCount, icon: <Ticket size={11} />, tone: 'text-zinc-950' },
                    { label: 'Total pax', value: stats.totalPassengers, icon: <Users size={11} />, tone: 'text-zinc-950' },
                    { label: 'Male', value: stats.maleCount, icon: <User size={11} />, tone: 'text-sky-600' },
                    { label: 'Female', value: stats.femaleCount, icon: <User size={11} />, tone: 'text-pink-600' },
                    { label: 'Kids', value: stats.kidsCount, icon: <Baby size={11} />, tone: 'text-amber-600' },
                    { label: 'Rooms', value: stats.roomsCount, icon: <BedDouble size={11} />, tone: 'text-violet-600' },
                    { label: 'AC', value: stats.acPax, icon: <Snowflake size={11} />, tone: 'text-emerald-700' },
                    { label: 'Non-AC', value: stats.nonAcPax, icon: <TrainFront size={11} />, tone: 'text-orange-700' },
                  ];
                  void statusPill; void tileCls; void cells;
                  const actionsEl = (
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            {isConfirmingDelete ? (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteBatch(e, b)}
                                  className="px-2 py-1 rounded-md bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Confirm delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteBatchId(null)}
                                  className="px-2 py-1 rounded-md bg-zinc-100 text-zinc-700 text-[11px] font-semibold cursor-pointer"
                                >
                                  No
                                </button>
                              </>
                            ) : (
                              <>
                                {stats.bookingsCount > 0 && (
                                  <button
                                    type="button"
                                    onClick={(e) => handleExportBatchPDF(e, b)}
                                    title="Download Group Bookings & Payment PDF"
                                    className="h-8 px-2 rounded-md text-zinc-600 hover:bg-zinc-100 text-[12px] font-semibold flex items-center gap-1 cursor-pointer"
                                  >
                                    <FileDown size={14} />
                                    PDF
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteBatch(e, b)}
                                  title="Delete Tour Folder"
                                  className="h-8 w-8 rounded-md text-zinc-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSelectBatch && onSelectBatch(b.id)}
                                  className="h-8 pl-3 pr-2 rounded-lg bg-[#16140F] text-white text-[12px] font-semibold flex items-center gap-0.5 cursor-pointer"
                                >
                                  Open
                                  <ChevronRight size={14} />
                                </button>
                              </>
                            )}
                          </div>
                  );
                  const tagsEl = (
                    <div className="flex items-center gap-1.5 min-w-0">
                      {stats.flightPax > 0 && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 whitespace-nowrap">✈️ {stats.flightPax}</span>
                      )}
                      {stats.cancelledCount > 0 && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 whitespace-nowrap">
                          {stats.cancelledCount} canc.
                        </span>
                      )}
                    </div>
                  );

                  if (cardStyle === 'journey') {
                    const doneDays = phase === 'completed' ? totalDays : phase === 'running' ? Math.max(0, Math.min(totalDays, dayOfTour) - 1) : 0;
                    const currentIdx = phase === 'running' ? Math.max(0, Math.min(totalDays, dayOfTour) - 1) : -1;
                    const endLabel = (() => {
                      const d2 = new Date((b.departureDate || '') + 'T00:00:00');
                      if (isNaN(d2.getTime())) return '';
                      d2.setDate(d2.getDate() + totalDays - 1);
                      return d2.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                    })();
                    const startLabel = isValid ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
                    const journeyText =
                      phase === 'running' ? `Day ${Math.max(1, dayOfTour)} of ${totalDays}` : phase === 'upcoming' ? railText : `${totalDays} din poore`;
                    return (
                      <div className={`flex flex-col flex-1 gap-3 p-3.5 sm:p-4 ${phase === 'completed' ? 'opacity-85' : ''}`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-[52px] h-[52px] rounded-2xl border-2 flex flex-col items-center justify-center shrink-0 ${phase === 'completed' ? 'border-zinc-300 text-zinc-500' : 'border-zinc-950 text-zinc-950'}`}>
                            <span className="text-[10px] font-bold text-orange-600 leading-none">{monthShort}</span>
                            <span className="text-[22px] font-extrabold leading-none mt-0.5 tabular-nums">{dayNum}</span>
                          </div>
                          <div className="min-w-0 flex-1 pt-0.5">
                            <h3 className="text-[16px] font-bold text-zinc-950 truncate leading-snug">{b.destination}</h3>
                            <p className="text-xs text-zinc-500 truncate mt-0.5">{b.title} · {b.tourType}</p>
                          </div>
                          <span className={`shrink-0 text-[11px] font-semibold px-2 py-1 rounded-full border whitespace-nowrap ${statusPill.cls}`}>
                            {phase === 'running' ? '● Running' : statusPill.text}
                          </span>
                        </div>

                        {/* Tour journey timeline */}
                        <div className="rounded-xl bg-zinc-50 px-3 py-2.5">
                          <div className="flex items-center justify-between text-[11px] mb-2">
                            <span className="text-zinc-500">Tour journey</span>
                            <span className="font-bold text-zinc-900">{journeyText}</span>
                          </div>
                          <div className="flex items-center">
                            {Array.from({ length: Math.min(totalDays, 12) }, (_, i) => {
                              const isDone = i < doneDays;
                              const isNow = i === currentIdx;
                              const last = i === Math.min(totalDays, 12) - 1;
                              return (
                                <div key={i} className={`flex items-center ${last ? '' : 'flex-1'}`}>
                                  <span
                                    className={`rounded-full shrink-0 ${
                                      isNow
                                        ? 'w-4 h-4 bg-white border-[4px] border-orange-500 ring-4 ring-orange-500/15'
                                        : isDone
                                          ? 'w-3 h-3 bg-emerald-600'
                                          : 'w-3 h-3 bg-white border-2 border-zinc-300'
                                    }`}
                                  />
                                  {!last && <span className={`flex-1 h-[3px] ${i < doneDays ? 'bg-emerald-600' : 'bg-zinc-200'}`} />}
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-1.5">
                            <span>{startLabel}</span>
                            <span>{endLabel}</span>
                          </div>
                        </div>

                        {/* Stat chips */}
                        <div className="flex flex-wrap gap-1.5">
                          {railCells.map((c) => (
                            <span key={c.label} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-[12px]">
                              <span className={c.tone}>{c.icon}</span>
                              <span className="text-zinc-500">{c.label}</span>
                              <b className={`tabular-nums ${c.tone}`}>{c.value}</b>
                            </span>
                          ))}
                        </div>

                        {/* Money */}
                        <div>
                          <div className="flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[11px] text-zinc-500">Collected {collectedPct}%</div>
                              <div className="text-[15px] font-bold text-emerald-700 tabular-nums truncate">
                                {formatCurrency(stats.totalAdvance)}
                                <span className="text-[11px] font-normal text-zinc-400"> / {formatCurrency(stats.totalRevenue)}</span>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-[11px] text-zinc-500">Baaki</div>
                              <div className={`text-[15px] font-bold tabular-nums ${stats.totalPending > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                                {stats.totalPending > 0 ? formatCurrency(stats.totalPending) : 'Clear'}
                              </div>
                            </div>
                          </div>
                          <div className="h-1.5 rounded-full bg-zinc-100 mt-2 overflow-hidden">
                            <div className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-600" style={{ width: `${collectedPct}%` }} />
                          </div>
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-2">
                          {tagsEl}
                          {actionsEl}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div className={`flex flex-1 items-stretch ${phase === 'completed' ? 'opacity-85' : ''}`}>
                      {/* Left date rail: colour = status */}
                      <div className={`w-[72px] shrink-0 flex flex-col items-center pt-4 pb-3 ${railCls}`}>
                        <span className="text-[11px] font-semibold tracking-[0.15em] opacity-85 leading-none">{monthShort}</span>
                        <span className="text-[34px] font-extrabold leading-none mt-1 tabular-nums tracking-tight">{dayNum}</span>
                        <span className="text-[10px] opacity-75 mt-1">{yearNum}</span>
                        <div className="flex-1" />
                        <span className="[writing-mode:vertical-rl] rotate-180 text-[10px] font-semibold tracking-[0.18em] uppercase opacity-90 whitespace-nowrap">
                          {railText}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 p-3.5 sm:p-4 flex flex-col gap-3">
                        <div className="min-w-0">
                          <h3 className="text-[16px] sm:text-[17px] font-bold text-zinc-950 truncate leading-snug">{b.destination}</h3>
                          <p className="text-xs text-zinc-500 truncate mt-0.5">
                            {b.title} · {b.tourType}
                          </p>
                        </div>

                        {/* 4 x 2 grid */}
                        <div className="grid grid-cols-4 rounded-xl border border-zinc-100 overflow-hidden">
                          {railCells.map((c, i) => (
                            <div
                              key={c.label}
                              className={`px-2 py-2 min-w-0 ${i % 4 !== 0 ? 'border-l border-zinc-100' : ''} ${i >= 4 ? 'border-t border-zinc-100' : ''}`}
                            >
                              <div className={`text-[17px] font-bold tabular-nums leading-tight ${c.tone}`}>{c.value}</div>
                              <div className="flex items-center gap-1 text-[10.5px] text-zinc-500 mt-0.5 min-w-0">
                                
                                <span className="truncate">{c.label}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Money */}
                        <div>
                          <div className="flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[11px] text-zinc-500">Collected {collectedPct}%</div>
                              <div className="text-[15px] font-bold text-emerald-700 tabular-nums truncate">
                                {formatCurrency(stats.totalAdvance)}
                                <span className="text-[11px] font-normal text-zinc-400"> / {formatCurrency(stats.totalRevenue)}</span>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-[11px] text-zinc-500">Baaki</div>
                              <div className={`text-[15px] font-bold tabular-nums ${stats.totalPending > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                                {stats.totalPending > 0 ? formatCurrency(stats.totalPending) : 'Clear'}
                              </div>
                            </div>
                          </div>
                          <div className="h-1.5 rounded-full bg-zinc-100 mt-2 overflow-hidden">
                            <div className="h-full rounded-full bg-emerald-600" style={{ width: `${collectedPct}%` }} />
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-auto flex items-center justify-between gap-2">
                          {tagsEl}
                          {actionsEl}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      <TourPDFExportModal
        isOpen={Boolean(pdfModalBatchId)}
        onClose={() => setPdfModalBatchId(null)}
        initialBatchId={pdfModalBatchId || 'ALL'}
      />
    </div>
  );
};


