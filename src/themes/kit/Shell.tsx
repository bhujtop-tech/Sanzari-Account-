import React, { useState } from 'react';
import {
  Plane, CalendarDays, Luggage, WalletCards, FileText, PhoneMissed, Package, Users,
  CircleDollarSign, BarChart3, Settings, Calculator, Sparkles, History, Plus, FolderPlus,
  Menu, X, Search, LogOut, Megaphone, LayoutGrid, Bell,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { NavTab, MoreSection } from '../../types';
import { FullTheme, GRAD, INK, TOKENS, Tokens } from './tokens';

export const ThemeCtx = React.createContext<{ T: Tokens; openDrawer: () => void }>({ T: TOKENS.b, openDrawer: () => {} });
export const useT = () => React.useContext(ThemeCtx);

type Item = { icon: React.FC<any>; label: string; tab: NavTab; more?: MoreSection; badge?: number };

export const TITLES: Record<string, { t: string; s: string }> = {
  home: { t: 'Dashboard', s: 'Aaj ka poora hisaab' },
  stock: { t: 'Tour Dates', s: 'Folders, seats aur collection' },
  sales: { t: 'Tour Bookings', s: 'Saari bookings aur baaki' },
  accounts: { t: 'Wallets & Khata', s: 'Har wallet ka hisaab' },
  inquiries: { t: 'Inquiries & Leads', s: 'Follow-up aur naye leads' },
  missed_calls: { t: 'Missed Calls', s: 'Call back karna baaki' },
  packages: { t: 'Tour Packages', s: 'Packages aur PDF' },
  customers: { t: 'Passengers Manifest', s: 'Har group ke yatri' },
  commission: { t: 'Mustak Commission', s: 'Commission aur payout' },
  reports: { t: 'Reports & P&L', s: 'Revenue, kharcha aur profit' },
  expenses: { t: 'Expenses', s: 'Saare kharche' },
  settings: { t: 'Settings', s: 'Theme, data aur business' },
  logs: { t: 'Activity Logs', s: 'Kisne kya kiya' },
  users: { t: 'Users & Staff', s: 'Staff access' },
  monthly: { t: 'Monthly Folders', s: 'Mahine ka hisaab' },
  products: { t: 'Tour Dates', s: 'Folders' },
  vendors: { t: 'Vendors', s: '' },
  purchases: { t: 'Purchases', s: '' },
};

/* ---------------- Page header (4 looks) ---------------- */
export const Hero: React.FC<{ title: string; sub?: string; onBooking?: () => void; cta?: string; children?: React.ReactNode }> = ({ title, sub, onBooking, cta = 'Nayi booking', children }) => {
  const { T, openDrawer } = useT();
  const btn = onBooking && (
    <button onClick={onBooking} className="flex items-center gap-1.5 h-10 px-3.5 sm:px-4 text-[13px] font-bold text-white cursor-pointer active:scale-95 transition-transform shrink-0"
      style={{ background: T.primary, borderRadius: T.id === 'd' ? 8 : T.id === 'c' ? 14 : 12, boxShadow: T.id === 'd' ? 'none' : '0 10px 20px -10px rgba(239,123,16,.8)' }}>
      <Plus size={16} strokeWidth={2.6} /><span className="hidden sm:inline">{cta}</span>
    </button>
  );
  const menuBtn = (dark: boolean, round: boolean) => (
    <button onClick={openDrawer} className="md:hidden w-10 h-10 flex items-center justify-center shrink-0"
      style={{ borderRadius: round ? 20 : 10, background: dark ? 'rgba(255,255,255,.1)' : round ? '#fff' : 'transparent', boxShadow: round && !dark ? '0 4px 12px -6px rgba(0,0,0,.25)' : 'none' }}>
      <Menu size={19} />
    </button>
  );
  const search = (bg: string, color: string, r: number) => (
    <div className="hidden lg:flex items-center gap-2 h-10 w-64 px-3 text-[13px]" style={{ background: bg, color, borderRadius: r }}><Search size={15} />Search…</div>
  );

  if (T.id === 'b')
    return (
      <div className="relative overflow-hidden text-white px-4 sm:px-8 pt-4 sm:pt-6 pb-14" style={{ background: INK }}>
        <div className="pointer-events-none absolute -right-16 -top-24 w-[340px] h-[340px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(239,123,16,.35), transparent 70%)' }} />
        <div className="relative flex items-center gap-3">
          {menuBtn(true, true)}
          <div className="min-w-0 flex-1">
            {sub && <div className="text-[12px] sm:text-[13px]" style={{ color: '#A9A397' }}>{sub}</div>}
            <div className="text-[22px] sm:text-[28px] font-extrabold tracking-[-0.03em] leading-tight truncate">{title}</div>
          </div>
          {search('rgba(255,255,255,.1)', '#A9A397', 12)}
          {btn}
        </div>
        {children && <div className="relative">{children}</div>}
      </div>
    );
  if (T.id === 'a')
    return (
      <>
        <div className="sticky top-0 z-30 flex items-center gap-3 px-3 sm:px-7 h-16 bg-white/95 backdrop-blur" style={{ borderBottom: '1px solid #EEEAE3' }}>
          {menuBtn(false, false)}
          <div className="min-w-0 flex-1">
            <div className="text-[18px] sm:text-[20px] font-bold leading-tight truncate">{title}</div>
            {sub && <div className="text-[11.5px] truncate" style={{ color: T.mut }}>{sub}</div>}
          </div>
          {search('#fff', '#A3A09A', 12)}
          <span className="hidden sm:flex w-10 h-10 items-center justify-center rounded-xl" style={{ border: '1px solid #E6E2DB' }}><Bell size={17} /></span>
          {btn}
        </div>
        {children && <div className="px-3 sm:px-7 pt-4">{children}</div>}
      </>
    );
  if (T.id === 'c')
    return (
      <div className="px-4 sm:px-8 pt-4 sm:pt-6">
        <div className="flex items-center gap-2">
          {menuBtn(false, true)}
          <div className="flex-1" />
          {search('#fff', '#A3A09A', 16)}
          <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-[0_4px_12px_-6px_rgba(0,0,0,.25)]"><Bell size={17} /></span>
          {btn}
        </div>
        <div className="mt-3 text-[28px] sm:text-[34px] font-extrabold tracking-[-0.04em] leading-tight">{title}</div>
        {sub && <div className="text-[13px]" style={{ color: T.mut }}>{sub}</div>}
        {children && <div className="pt-3">{children}</div>}
      </div>
    );
  return (
    <div className="px-4 sm:px-9 pt-3 sm:pt-4" >
      <div className="flex items-center gap-2 text-[12px]" style={{ color: '#9A968F' }}>
        {menuBtn(false, false)}
        <span className="hidden md:inline">Sanzari</span><span className="hidden md:inline">/</span><span>{title}</span>
      </div>
      <div className="flex items-end gap-3 mt-2 pb-3" style={{ borderBottom: '1px solid #EFEFEF' }}>
        <div className="min-w-0 flex-1">
          <div className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-tight truncate">{title}</div>
          {sub && <div className="text-[12.5px]" style={{ color: '#9A968F' }}>{sub}</div>}
        </div>
        {search('#F5F5F3', '#A3A09A', 8)}
        {btn}
      </div>
      {children && <div className="pt-4">{children}</div>}
    </div>
  );
};

/* ---------------- Shell ---------------- */
export const Shell: React.FC<{ theme: FullTheme; children: React.ReactNode; ownHero?: boolean }> = ({ theme, children, ownHero }) => {
  const T = TOKENS[theme];
  const S = T.side;
  const {
    activeTab, setActiveTab, activeMoreSection, setActiveMoreSection, missedCalls,
    setIsAddTourBookingOpen, setIsAddTourBatchOpen, setIsAddTourInquiryOpen,
    setIsAiAssistantOpen, setIsTourCalculatorOpen, setIsPackageExplainerOpen,
  } = useData();
  const { lockApp, currentUserProfile } = useAuth() as any;
  const [drawer, setDrawer] = useState(false);

  const pendingCalls = (missedCalls || []).filter((c: any) => (c.status || 'PENDING').toUpperCase() === 'PENDING').length;
  const groups: { g: string; items: Item[] }[] = [
    { g: 'Main', items: [
      { icon: Plane, label: 'Dashboard', tab: 'home' },
      { icon: CalendarDays, label: 'Tour Dates', tab: 'stock' },
      { icon: Luggage, label: 'Tour Bookings', tab: 'sales' },
      { icon: WalletCards, label: 'Wallets & Khata', tab: 'accounts' },
    ] },
    { g: 'Leads', items: [
      { icon: FileText, label: 'Inquiries & Leads', tab: 'more', more: 'inquiries' },
      { icon: PhoneMissed, label: 'Missed Calls', tab: 'more', more: 'missed_calls', badge: pendingCalls },
    ] },
    { g: 'Management', items: [
      { icon: Package, label: 'Tour Packages & PDF', tab: 'more', more: 'packages' },
      { icon: Users, label: 'Passengers Manifest', tab: 'more', more: 'customers' },
      { icon: CircleDollarSign, label: 'Mustak Commission', tab: 'more', more: 'commission' },
      { icon: BarChart3, label: 'Reports & P&L', tab: 'more', more: 'reports' },
      { icon: History, label: 'Activity Logs', tab: 'more', more: 'logs' },
      { icon: Settings, label: 'Settings', tab: 'more', more: 'settings' },
    ] },
  ];
  const isOn = (it: Item) => (it.tab === 'more' ? activeTab === 'more' && activeMoreSection === it.more : activeTab === it.tab);
  const go = (it: Item) => {
    if (it.more) setActiveMoreSection(it.more);
    setActiveTab(it.tab);
    setDrawer(false);
    window.scrollTo({ top: 0 });
  };
  const key = activeTab === 'more' ? String(activeMoreSection) : activeTab;
  const title = TITLES[key] || { t: 'Sanzari', s: '' };
  const userName = currentUserProfile?.name || 'Staff';

  const quick = [
    { icon: Plus, label: 'Booking', on: () => setIsAddTourBookingOpen(true), primary: true },
    { icon: FileText, label: 'Inquiry', on: () => setIsAddTourInquiryOpen(true) },
    { icon: FolderPlus, label: 'Tour date', on: () => setIsAddTourBatchOpen(true) },
  ];
  const tools = [
    { icon: Calculator, label: 'Tour Calculator', on: () => setIsTourCalculatorOpen(true) },
    { icon: Sparkles, label: 'Ask AI', on: () => setIsAiAssistantOpen(true) },
    { icon: Megaphone, label: 'Package Explainer', on: () => setIsPackageExplainerOpen(true) },
  ];
  const dark = theme === 'b';

  const navRow = (it: { icon: React.FC<any>; label: string; badge?: number }, on: boolean, onClick: () => void) => {
    if (theme === 'c')
      return (
        <button key={it.label} onClick={onClick} className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-2xl text-[13px] font-bold cursor-pointer" style={on ? { background: '#fff', boxShadow: '0 6px 14px -10px rgba(0,0,0,.3)' } : {}}>
          <span className="w-8 h-8 rounded-[11px] flex items-center justify-center" style={on ? { background: GRAD, color: '#fff' } : { background: '#fff', color: '#EF7B10' }}><it.icon size={15} /></span>
          <span className="flex-1 text-left" style={{ color: S.text }}>{it.label}</span>
          {!!it.badge && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: '#FFE6CC', color: '#C25E00' }}>{it.badge}</span>}
        </button>
      );
    return (
      <button key={it.label} onClick={onClick}
        className={`w-full flex items-center cursor-pointer transition-colors ${theme === 'd' ? 'gap-2.5 px-2 py-1.5 rounded-md text-[13px]' : 'gap-3 px-3 py-2 rounded-xl text-[13px]'}`}
        style={on ? { background: S.activeBg, color: S.activeText, fontWeight: theme === 'd' ? 600 : 700 } : { color: S.text, fontWeight: 500 }}>
        <span style={{ color: on ? S.activeText : theme === 'd' ? '#9A968F' : undefined }}><it.icon size={theme === 'd' ? 15 : 16} /></span>
        <span className="flex-1 text-left">{it.label}</span>
        {!!it.badge && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: dark ? (on ? 'rgba(255,255,255,.25)' : '#3A2414') : '#FFF1E3', color: dark ? (on ? '#fff' : '#FFB066') : '#C25E00' }}>{it.badge}</span>}
      </button>
    );
  };

  const side = (
    <div className="flex flex-col h-full" style={{ background: S.bg, color: S.text, borderRight: theme === 'a' || theme === 'd' ? `1px solid ${S.line}` : 'none' }}>
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <span className="w-10 h-10 bg-white flex items-center justify-center shrink-0" style={{ borderRadius: S.logoRadius, border: theme === 'a' || theme === 'd' ? `1px solid ${S.line}` : 'none' }}>
          <span className="text-[12px] font-black tracking-tight" style={{ color: INK }}>SZ</span>
        </span>
        <div className="min-w-0">
          <div className="text-[14px] font-bold leading-tight" style={{ color: dark ? '#fff' : INK }}>Sanzari Tourism</div>
          <div className="text-[11px]" style={{ color: S.mut }}>Accounts · Tourism</div>
        </div>
        <button onClick={() => setDrawer(false)} className="ml-auto md:hidden p-1.5 rounded-lg" style={{ color: S.mut }}><X size={18} /></button>
      </div>
      {theme === 'd' ? (
        <div className="px-3 pb-2 space-y-0.5">
          {quick.map((q) => (
            <button key={q.label} onClick={() => { q.on(); setDrawer(false); }} className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-[13px] cursor-pointer" style={{ color: S.text }}>
              <span style={{ color: '#9A968F' }}><q.icon size={15} /></span>Naya {q.label.toLowerCase()}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 px-4 pb-3">
          {quick.map((q) => (
            <button key={q.label} onClick={() => { q.on(); setDrawer(false); }}
              className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold cursor-pointer active:scale-95 transition-transform"
              style={{ borderRadius: theme === 'c' ? 16 : 12, ...(q.primary ? { background: GRAD, color: '#fff' } : { background: S.quickBg, color: S.quickText, boxShadow: theme === 'c' ? '0 6px 14px -10px rgba(0,0,0,.3)' : 'none' }) }}>
              <q.icon size={16} />{q.label}
            </button>
          ))}
        </div>
      )}
      <nav className="flex-1 overflow-y-auto px-3 pb-3 no-scrollbar">
        {groups.map((g) => (
          <div key={g.g}>
            <div className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-[.12em]" style={{ color: S.group }}>{g.g}</div>
            {g.items.map((it) => navRow(it, isOn(it), () => go(it)))}
          </div>
        ))}
        <div className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-[.12em]" style={{ color: S.group }}>Tools</div>
        {tools.map((t) => navRow(t, false, () => { t.on(); setDrawer(false); }))}
      </nav>
      <div className="flex items-center gap-3 px-5 py-4" style={{ borderTop: `1px solid ${S.line}` }}>
        <span className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold text-white" style={{ background: theme === 'd' ? INK : GRAD }}>{userName.slice(0, 1).toUpperCase()}</span>
        <div className="min-w-0 flex-1"><div className="text-[12.5px] font-semibold truncate" style={{ color: dark ? '#fff' : INK }}>{userName}</div><div className="text-[10.5px]" style={{ color: S.mut }}>Theme {theme.toUpperCase()} · {T.name}</div></div>
        {lockApp && <button onClick={lockApp} title="Lock" className="p-2 rounded-lg cursor-pointer" style={{ background: S.quickBg, color: S.mut }}><LogOut size={15} /></button>}
      </div>
    </div>
  );

  const tabs: Item[] = [
    { icon: LayoutGrid, label: 'Home', tab: 'home' },
    { icon: CalendarDays, label: 'Tours', tab: 'stock' },
    { icon: Luggage, label: 'Bookings', tab: 'sales' },
    { icon: WalletCards, label: 'Khata', tab: 'accounts' },
  ];
  const moreOn = activeTab === 'more';

  const bottomNav = () => {
    if (theme === 'b')
      return (
        <nav className="md:hidden fixed left-3.5 right-3.5 bottom-3 z-40 h-[60px] rounded-[30px] flex items-center justify-around shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)]" style={{ background: INK }}>
          {tabs.map((t) => (
            <button key={t.label} onClick={() => go(t)} className="w-14 h-12 flex items-center justify-center cursor-pointer" style={{ color: isOn(t) ? '#fff' : '#8A857C' }}>
              <span className="w-9 h-9 rounded-full flex items-center justify-center" style={isOn(t) ? { background: GRAD } : {}}><t.icon size={19} /></span>
            </button>
          ))}
          <button onClick={() => setDrawer(true)} className="w-14 h-12 flex items-center justify-center cursor-pointer" style={{ color: moreOn ? '#FFB066' : '#8A857C' }}><Menu size={19} /></button>
        </nav>
      );
    if (theme === 'c')
      return (
        <nav className="md:hidden fixed left-3 right-3 bottom-3 z-40 h-[64px] rounded-[22px] bg-white flex items-center justify-around shadow-[0_10px_30px_-12px_rgba(40,30,10,.35)]">
          {tabs.slice(0, 2).map((t) => (
            <button key={t.label} onClick={() => go(t)} className="flex flex-col items-center gap-0.5 text-[10px] font-bold cursor-pointer" style={{ color: isOn(t) ? '#EF7B10' : '#A39E95' }}><t.icon size={19} />{t.label}</button>
          ))}
          <button onClick={() => setIsAddTourBookingOpen(true)} className="w-[52px] h-[52px] -mt-7 rounded-[18px] text-white flex items-center justify-center cursor-pointer shadow-[0_10px_20px_-8px_rgba(239,123,16,.9)]" style={{ background: GRAD }}><Plus size={24} strokeWidth={2.6} /></button>
          {tabs.slice(2).map((t) => (
            <button key={t.label} onClick={() => go(t)} className="flex flex-col items-center gap-0.5 text-[10px] font-bold cursor-pointer" style={{ color: isOn(t) ? '#EF7B10' : '#A39E95' }}><t.icon size={19} />{t.label}</button>
          ))}
        </nav>
      );
    if (theme === 'd')
      return (
        <nav className="md:hidden fixed left-0 right-0 bottom-0 z-40 h-[56px] bg-white flex items-center justify-around" style={{ borderTop: '1px solid #EFEFEF' }}>
          {tabs.map((t) => (
            <button key={t.label} onClick={() => go(t)} className="flex flex-col items-center gap-1 cursor-pointer" style={{ color: isOn(t) ? INK : '#B3AFA8' }}>
              <t.icon size={18} strokeWidth={isOn(t) ? 2.2 : 1.7} /><span className="w-1 h-1 rounded-full" style={{ background: isOn(t) ? INK : 'transparent' }} />
            </button>
          ))}
          <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-1 cursor-pointer" style={{ color: moreOn ? INK : '#B3AFA8' }}><Menu size={18} /><span className="w-1 h-1" /></button>
        </nav>
      );
    return (
      <nav className="md:hidden fixed left-0 right-0 bottom-0 z-40 h-[64px] bg-white flex items-center justify-around pb-1" style={{ borderTop: '1px solid #EEEAE3' }}>
        {tabs.map((t) => (
          <button key={t.label} onClick={() => go(t)} className="flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer" style={{ color: isOn(t) ? '#EF7B10' : '#9A968F' }}><t.icon size={19} />{t.label}</button>
        ))}
        <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer" style={{ color: moreOn ? '#EF7B10' : '#9A968F' }}><Menu size={19} />More</button>
      </nav>
    );
  };

  return (
    <ThemeCtx.Provider value={{ T, openDrawer: () => setDrawer(true) }}>
      <div className="min-h-screen md:flex" style={{ background: T.appBg, color: INK }}>
        <div className="hidden md:block w-64 shrink-0 sticky top-0 h-screen sz-side">{side}</div>
        {drawer && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
            <div className="absolute left-0 top-0 bottom-0 w-[82vw] max-w-[310px] shadow-2xl">{side}</div>
          </div>
        )}
        <div className="flex-1 min-w-0">
          {ownHero ? children : (
            <>
              <Hero title={title.t} sub={title.s} onBooking={() => setIsAddTourBookingOpen(true)} />
              {T.sheet ? (
                <div className="relative -mt-8 px-2.5 sm:px-6">
                  <div className="rounded-[24px] bg-white p-3 sm:p-6 shadow-[0_14px_30px_-24px_rgba(0,0,0,.45)] min-h-[60vh]">{children}</div>
                </div>
              ) : (
                <div className={theme === 'd' ? 'px-3 sm:px-9 pt-4' : theme === 'c' ? 'px-3 sm:px-8 pt-4' : 'px-2.5 sm:px-7 pt-4'}>{children}</div>
              )}
            </>
          )}
          <div className="h-28 md:h-8" />
        </div>
        {bottomNav()}
      </div>
    </ThemeCtx.Provider>
  );
};

