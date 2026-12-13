import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  FileDown,
  Users,
  User,
  IndianRupee,
  CheckSquare,
  Square,
  Folder,
  Sparkles,
  ListOrdered,
} from 'lucide-react';
import { TourBooking, TourBatch } from '../../types';
import { useData } from '../../context/DataContext';
import {
  generateTourGroupPDF,
  MembersDisplayMode,
  AmountDisplayPreset,
} from '../../utils/generateTourGroupPDF';

interface TourPDFExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBatchId?: string;
  initialPaymentFilter?: 'ALL' | 'Due' | 'Paid';
  customBookings?: TourBooking[];
}

export const TourPDFExportModal: React.FC<TourPDFExportModalProps> = ({
  isOpen,
  onClose,
  initialBatchId = 'ALL',
  initialPaymentFilter = 'ALL',
  customBookings,
}) => {
  const { tourBookings, tourBatches, formatCurrency } = useData();

  const [selectedBatchId, setSelectedBatchId] = useState<string>(initialBatchId);
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | 'Due' | 'Paid'>(initialPaymentFilter);
  const [membersMode, setMembersMode] = useState<MembersDisplayMode>('all_members');
  const [amountPreset, setAmountPreset] = useState<AmountDisplayPreset>('all_amounts');
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('portrait');

  // Individual column toggles
  const [showBookingIdAndDate, setShowBookingIdAndDate] = useState(true);
  const [showCustomerName, setShowCustomerName] = useState(true);
  const [showCustomerPhone, setShowCustomerPhone] = useState(true);
  const [showCity, setShowCity] = useState(true);
  const [showPaxCount, setShowPaxCount] = useState(true);
  const [showTravelClass, setShowTravelClass] = useState(true);
  const [showSpecialNotes, setShowSpecialNotes] = useState(true);

  const [showTopSummaryCards, setShowTopSummaryCards] = useState(true);
  const [showTotalAmount, setShowTotalAmount] = useState(true);
  const [showAdvanceAmount, setShowAdvanceAmount] = useState(true);
  const [showAccountAndMode, setShowAccountAndMode] = useState(true);
  const [showDueAmount, setShowDueAmount] = useState(true);
  const [showPaymentStatus, setShowPaymentStatus] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setSelectedBatchId(initialBatchId || 'ALL');
      setPaymentFilter(initialPaymentFilter || 'ALL');
    }
  }, [isOpen, initialBatchId, initialPaymentFilter]);

  const applyAmountPreset = (preset: AmountDisplayPreset) => {
    setAmountPreset(preset);
    switch (preset) {
      case 'all_amounts':
        setShowTotalAmount(true);
        setShowAdvanceAmount(true);
        setShowAccountAndMode(true);
        setShowDueAmount(true);
        setShowPaymentStatus(true);
        setShowTopSummaryCards(true);
        break;
      case 'due_only':
        setShowTotalAmount(false);
        setShowAdvanceAmount(false);
        setShowAccountAndMode(false);
        setShowDueAmount(true);
        setShowPaymentStatus(true);
        setShowTopSummaryCards(true);
        break;
      case 'advance_only':
        setShowTotalAmount(false);
        setShowAdvanceAmount(true);
        setShowAccountAndMode(true);
        setShowDueAmount(false);
        setShowPaymentStatus(false);
        setShowTopSummaryCards(true);
        break;
      case 'advance_and_due':
        setShowTotalAmount(false);
        setShowAdvanceAmount(true);
        setShowAccountAndMode(true);
        setShowDueAmount(true);
        setShowPaymentStatus(true);
        setShowTopSummaryCards(true);
        break;
      case 'no_amounts':
        setShowTotalAmount(false);
        setShowAdvanceAmount(false);
        setShowAccountAndMode(false);
        setShowDueAmount(false);
        setShowPaymentStatus(false);
        setShowTopSummaryCards(true);
        break;
    }
  };

  const applyQuickTemplate = (
    template: 'full_all' | 'first_person_summary' | 'due_collection' | 'hotel_manager_no_money' | 'passenger_serial'
  ) => {
    if (template === 'full_all') {
      setPaymentFilter('ALL');
      setMembersMode('all_members');
      setShowBookingIdAndDate(true);
      setShowCustomerName(true);
      setShowCustomerPhone(true);
      setShowCity(true);
      setShowPaxCount(true);
      setShowTravelClass(true);
      setShowSpecialNotes(true);
      setOrientation('portrait');
      applyAmountPreset('all_amounts');
    } else if (template === 'first_person_summary') {
      setPaymentFilter('ALL');
      setMembersMode('first_person_only');
      setShowBookingIdAndDate(true);
      setShowCustomerName(true);
      setShowCustomerPhone(true);
      setShowCity(true);
      setShowPaxCount(true);
      setShowTravelClass(true);
      setShowSpecialNotes(false);
      setOrientation('portrait');
      applyAmountPreset('all_amounts');
    } else if (template === 'due_collection') {
      setPaymentFilter('Due');
      setMembersMode('first_person_only');
      setShowBookingIdAndDate(true);
      setShowCustomerName(true);
      setShowCustomerPhone(true);
      setShowCity(true);
      setShowPaxCount(true);
      setShowTravelClass(false);
      setShowSpecialNotes(false);
      setOrientation('portrait');
      applyAmountPreset('all_amounts');
    } else if (template === 'hotel_manager_no_money') {
      setPaymentFilter('ALL');
      setMembersMode('all_members');
      setShowBookingIdAndDate(true);
      setShowCustomerName(true);
      setShowCustomerPhone(true);
      setShowCity(true);
      setShowPaxCount(true);
      setShowTravelClass(true);
      setShowSpecialNotes(true);
      setOrientation('portrait');
      applyAmountPreset('no_amounts');
    } else if (template === 'passenger_serial') {
      setPaymentFilter('ALL');
      setMembersMode('one_row_per_member');
      setShowBookingIdAndDate(true);
      setShowCustomerName(true);
      setShowCustomerPhone(true);
      setShowCity(false);
      setShowPaxCount(false);
      setShowTravelClass(true);
      setShowSpecialNotes(true);
      setOrientation('portrait');
      applyAmountPreset('no_amounts');
    }
  };

  // Active (non-cancelled) bookings filtered by selected batch & payment filter
  const activeTourBookings = useMemo(
    () => (customBookings || tourBookings).filter((b) => b.bookingStatus !== 'Cancelled'),
    [customBookings, tourBookings]
  );

  const targetBookings = useMemo(() => {
    const byBatch =
      selectedBatchId === 'ALL'
        ? activeTourBookings
        : activeTourBookings.filter((b) => b.tourBatchId === selectedBatchId);

    return byBatch.filter((b) => {
      const tot = Number(b.totalAmount || 0);
      const adv = Number(b.advancePaid || 0);
      const due = Math.max(0, tot - adv);
      const isPaid = due === 0 && tot > 0;
      if (paymentFilter === 'Paid' && !isPaid) return false;
      if (paymentFilter === 'Due' && isPaid) return false;
      return true;
    });
  }, [activeTourBookings, selectedBatchId, paymentFilter]);

  const previewStats = useMemo(() => {
    const pax = targetBookings.reduce(
      (sum, b) => sum + (Number(b.membersCount) || (Array.isArray(b.members) ? b.members.length : 1)),
      0
    );
    const total = targetBookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const adv = targetBookings.reduce((sum, b) => sum + Number(b.advancePaid || 0), 0);
    const due = targetBookings.reduce(
      (sum, b) => sum + Math.max(0, Number(b.totalAmount || 0) - Number(b.advancePaid || 0)),
      0
    );
    return { bookingsCount: targetBookings.length, pax, total, adv, due };
  }, [targetBookings]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (targetBookings.length === 0) return;

    const selectedBatch: TourBatch | null =
      selectedBatchId !== 'ALL'
        ? tourBatches.find((b) => b.id === selectedBatchId) || null
        : null;

    const filterTitle =
      paymentFilter === 'Due'
        ? 'BAAKI / DUE PAYMENT BOOKINGS'
        : paymentFilter === 'Paid'
        ? 'FULL PAID BOOKINGS'
        : 'ALL CONFIRMED BOOKINGS';

    generateTourGroupPDF(targetBookings, {
      batch: selectedBatch,
      title: selectedBatch
        ? `${selectedBatch.title} - ${selectedBatch.destination}`
        : filterTitle,
      filterLabel: `${filterTitle} • ${targetBookings.length} Bookings (${previewStats.pax} PAX)`,
      orientation,
      paymentFilter,
      membersMode,
      showBookingIdAndDate,
      showCustomerName,
      showCustomerPhone,
      showCity,
      showPaxCount,
      showTravelClass,
      showSpecialNotes,
      showTopSummaryCards,
      showTotalAmount,
      showAdvanceAmount,
      showAccountAndMode,
      showDueAmount,
      showPaymentStatus,
    });

    onClose();
  };

  // Single-line full-width option row — crystal clear, zero truncation
  const OptionRow = ({
    checked,
    onChange,
    label,
  }: {
    checked: boolean;
    onChange: (v: boolean) => void;
    label: string;
  }) => (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-full px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-3 transition-colors cursor-pointer text-left ${
        checked
          ? 'bg-zinc-950 text-white border-zinc-950'
          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
      }`}
    >
      <span className="flex items-center gap-2.5">
        {checked ? (
          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
        ) : (
          <Square className="w-4 h-4 text-zinc-400 shrink-0" />
        )}
        <span>{label}</span>
      </span>
      <span
        className={`text-[10px] font-black uppercase tracking-wide shrink-0 ${
          checked ? 'text-emerald-400' : 'text-zinc-400'
        }`}
      >
        {checked ? 'ON' : 'OFF'}
      </span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-70 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-xs overflow-hidden sm:overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white text-zinc-950 rounded-t-3xl sm:rounded-3xl shadow-2xl border-t-2 sm:border-2 border-zinc-900 overflow-hidden my-0 sm:my-auto max-h-[94dvh] sm:max-h-[92vh] flex flex-col">
        {/* Mobile bottom-sheet grab handle */}
        <div className="sm:hidden flex justify-center pt-2 pb-0.5 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-300" />
        </div>

        {/* Header */}
        <div className="bg-white px-4 py-3 sm:px-5 sm:py-3.5 border-b border-zinc-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black shrink-0">
              <FileDown className="w-4.5 h-4.5 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black tracking-tight text-zinc-950 truncate">
                Download Simple PDF
              </h2>
              <p className="text-[11px] text-zinc-500 font-semibold truncate">
                Cancelled bookings automatically excluded
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 flex items-center justify-center text-zinc-700 hover:text-black transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-3.5 sm:p-5 overflow-y-auto overscroll-contain space-y-3.5 text-xs flex-1 bg-zinc-50">
          {/* Quick Presets (Single-line clean list / horizontal scroll on tiny mobile) */}
          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 space-y-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
              <Sparkles size={13} className="text-amber-500" />
              <span>Quick Presets</span>
            </span>
            <div className="space-y-1.5">
              {[
                {
                  id: 'full_all' as const,
                  title: 'Full All Details',
                  sub: 'All members + Total, Advance & Baaki',
                },
                {
                  id: 'first_person_summary' as const,
                  title: '1st Person + Payment',
                  sub: 'Lead customer + PAX + Payment details',
                },
                {
                  id: 'due_collection' as const,
                  title: 'Only Baaki Due List',
                  sub: 'Sirf pending payment wali bookings',
                },
                {
                  id: 'hotel_manager_no_money' as const,
                  title: 'Hotel / Bus Manager List (No Money)',
                  sub: 'All members + phone + room (bina rate ke)',
                },
                {
                  id: 'passenger_serial' as const,
                  title: '1-by-1 Passenger Serial List',
                  sub: 'Har passenger ki alag serial line (No Money)',
                },
              ].map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyQuickTemplate(tpl.id)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-950 hover:text-white hover:border-zinc-950 group text-left transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <span className="font-black text-xs">{tpl.title}</span>
                  <span className="text-[10px] text-zinc-500 group-hover:text-zinc-300 truncate">
                    {tpl.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 1. Folder & Payment Filter */}
          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 space-y-2.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
              <Folder size={13} />
              <span>1. Tour Folder &amp; Booking Filter</span>
            </span>

            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-300 focus:border-zinc-900 rounded-xl px-3 py-2.5 text-zinc-950 font-bold text-xs focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Tour Folders ({activeTourBookings.length} Active)</option>
              {tourBatches.map((b) => {
                const cnt = activeTourBookings.filter((bk) => bk.tourBatchId === b.id).length;
                return (
                  <option key={b.id} value={b.id}>
                    {b.title} - {b.destination} ({cnt} Active)
                  </option>
                );
              })}
            </select>

            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'ALL' as const, label: 'All Active' },
                { id: 'Due' as const, label: 'Payment Baaki' },
                { id: 'Paid' as const, label: 'Full Paid' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPaymentFilter(st.id)}
                  className={`py-2 px-2 rounded-xl border font-black text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    paymentFilter === st.id
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Members Display Mode */}
          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 space-y-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
              <Users size={13} />
              <span>2. Passengers Display Mode</span>
            </span>

            <div className="space-y-1.5">
              {[
                {
                  id: 'all_members' as const,
                  icon: <Users size={14} />,
                  title: 'All Members (Family / Group List)',
                },
                {
                  id: 'first_person_only' as const,
                  icon: <User size={14} />,
                  title: 'Single / 1st Customer Name Only',
                },
                {
                  id: 'one_row_per_member' as const,
                  icon: <ListOrdered size={14} />,
                  title: `1-by-1 Serial Passenger Rows (${previewStats.pax} Rows)`,
                },
              ].map((mode) => {
                const active = membersMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setMembersMode(mode.id)}
                    className={`w-full px-3 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {mode.icon}
                      <span>{mode.title}</span>
                    </span>
                    <span className={`text-[10px] font-black ${active ? 'text-emerald-400' : 'text-zinc-400'}`}>
                      {active ? 'SELECTED' : 'SELECT'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Amount & Payment Options */}
          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 space-y-2.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
              <IndianRupee size={13} />
              <span>3. Amount &amp; Payment Options</span>
            </span>

            {/* Single-line Horizontal Scroll Amount Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {[
                { id: 'all_amounts' as const, label: 'All Amounts' },
                { id: 'due_only' as const, label: 'Only Baaki Due' },
                { id: 'advance_only' as const, label: 'Only Advance' },
                { id: 'advance_and_due' as const, label: 'Advance + Due' },
                { id: 'no_amounts' as const, label: 'No Amounts' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applyAmountPreset(item.id)}
                  className={`py-1.5 px-3 rounded-lg border font-black text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    amountPreset === item.id
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Single-line Full-width Checkboxes */}
            <div className="space-y-1.5">
              <OptionRow
                checked={showTopSummaryCards}
                onChange={setShowTopSummaryCards}
                label="Top Summary Line (Bookings, PAX & Totals)"
              />
              <OptionRow
                checked={showTotalAmount}
                onChange={setShowTotalAmount}
                label="Total Package Amount (₹)"
              />
              <OptionRow
                checked={showAdvanceAmount}
                onChange={setShowAdvanceAmount}
                label="Advance / Received Amount (₹)"
              />
              <OptionRow
                checked={showAccountAndMode}
                onChange={setShowAccountAndMode}
                label="Account & Payment Mode (Sahil / Rizwan • UPI / Cash)"
              />
              <OptionRow
                checked={showDueAmount}
                onChange={setShowDueAmount}
                label="Baaki / Due Amount (₹)"
              />
              <OptionRow
                checked={showPaymentStatus}
                onChange={setShowPaymentStatus}
                label="Payment Status (Full Paid / Due)"
              />
            </div>
          </div>

          {/* 4. Booking Details & Page Layout */}
          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-zinc-800">
                4. Booking Details &amp; Page Size
              </span>

              <div className="flex items-center gap-1 bg-zinc-100 p-0.5 rounded-lg border border-zinc-200">
                <button
                  type="button"
                  onClick={() => setOrientation('portrait')}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-black cursor-pointer ${
                    orientation === 'portrait'
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  Portrait (Vertical)
                </button>
                <button
                  type="button"
                  onClick={() => setOrientation('landscape')}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-black cursor-pointer ${
                    orientation === 'landscape'
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  Landscape (Wide)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <OptionRow
                checked={showCustomerName}
                onChange={setShowCustomerName}
                label="Customer Name"
              />
              <OptionRow
                checked={showCustomerPhone}
                onChange={setShowCustomerPhone}
                label="Mobile Number"
              />
              <OptionRow
                checked={showCity}
                onChange={setShowCity}
                label="City / Village"
              />
              <OptionRow
                checked={showBookingIdAndDate}
                onChange={setShowBookingIdAndDate}
                label="Booking ID & Tour Date"
              />
              <OptionRow
                checked={showPaxCount}
                onChange={setShowPaxCount}
                label="Total PAX Count"
              />
              <OptionRow
                checked={showTravelClass}
                onChange={setShowTravelClass}
                label="Travel Class (AC / Non-AC / Sleeper)"
              />
              <OptionRow
                checked={showSpecialNotes}
                onChange={setShowSpecialNotes}
                label="Room & Special Notes"
              />
            </div>
          </div>

          {/* Live Summary Strip */}
          <div className="p-3.5 rounded-2xl bg-zinc-950 text-white flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">
                Ready for PDF Export
              </span>
              <span className="text-xs sm:text-sm font-black text-white">
                {previewStats.bookingsCount} Active Bookings • {previewStats.pax} PAX
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-emerald-400 font-bold">
                Recd: {formatCurrency(previewStats.adv)}
              </span>
              <span className="text-rose-400 font-bold">
                Baaki: {formatCurrency(previewStats.due)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white px-3.5 py-3 sm:px-5 sm:py-3.5 border-t border-zinc-200 flex items-center justify-between gap-2 sm:gap-3 shrink-0 safe-bottom sm:pb-3.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold rounded-xl text-xs border border-zinc-300 transition-colors cursor-pointer shrink-0"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={previewStats.bookingsCount === 0}
            className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-95"
          >
            <FileDown className="w-4 h-4 stroke-[2.5] shrink-0" />
            <span>
              Download PDF ({previewStats.bookingsCount} • {previewStats.pax} PAX)
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
