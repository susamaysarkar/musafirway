import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  CalendarClock,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Compass,
  CreditCard,
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PlaneTakeoff,
  Search,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../services/adminApi';
import { AdminToastProvider, formatDateTimeIN } from '../components/admin/AdminUI';
import { BrandMark } from '../components/common/BrandMark';

interface NavItem {
  to: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  end?: boolean;
  permission?: string;
  section: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, section: 'Overview' },
  { to: '/admin/leads', label: 'Leads & Pipeline', icon: Inbox, permission: 'leads:view', section: 'CRM' },
  { to: '/admin/customers', label: 'Customers', icon: Users, permission: 'customers:view', section: 'CRM' },
  { to: '/admin/follow-ups', label: 'Follow-Ups', icon: CalendarClock, permission: 'followups:view', section: 'CRM' },
  { to: '/admin/bookings', label: 'Bookings', icon: Briefcase, permission: 'bookings:view', section: 'Reservations & Finance' },
  { to: '/admin/finance', label: 'Payments & Finance', icon: CreditCard, permission: 'payments:view', section: 'Reservations & Finance' },
  { to: '/admin/operations', label: 'Departures & Ops', icon: PlaneTakeoff, permission: 'operations:view', section: 'Operations' },
  { to: '/admin/destinations', label: 'Destinations', icon: Globe, permission: 'destinations:manage', section: 'Catalog & CMS' },
  { to: '/admin/packages', label: 'Tour Packages', icon: Compass, permission: 'tours:manage', section: 'Catalog & CMS' },
  { to: '/admin/cms', label: 'Website CMS', icon: FolderKanban, permission: 'cms:manage', section: 'Catalog & CMS' },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3, permission: 'reports:view', section: 'Administration' },
  { to: '/admin/employees', label: 'Employees & RBAC', icon: Shield, permission: 'employees:view', section: 'Administration' },
  { to: '/admin/activity', label: 'Audit & Alerts', icon: Activity, section: 'Administration' },
];

export const AdminLayout: React.FC = () => {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Global search state
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<any | null>(null);

  const { data: notifData } = useQuery({
    queryKey: ['admin', 'notifications'],
    queryFn: () => adminApi.listNotifications(),
    refetchInterval: 30000,
  });

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (searchTerm.trim().length < 2) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await adminApi.globalSearch(searchTerm.trim());
        setSearchResults(res);
        setSearchOpen(true);
      } catch {
        setSearchResults(null);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const sections = Array.from(new Set(visibleNav.map((i) => i.section)));

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumbLabel =
    pathSegments.length <= 1
      ? 'Executive Overview'
      : pathSegments
          .slice(1)
          .map((s) => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))
          .join(' / ');

  const handleMarkAllRead = async () => {
    await adminApi.markAllNotificationsRead();
    qc.invalidateQueries({ queryKey: ['admin', 'notifications'] });
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/admin/login');
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#0F1E18] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link to="/admin" className="flex items-center gap-2.5 overflow-hidden">
          <BrandMark className="h-8 w-8 shrink-0" variant="clay" />
          {(!collapsed || isMobile) && (
            <div className="truncate">
              <div className="font-serif text-base font-semibold tracking-tight text-white">
                MusafirWay
              </div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-emerald-300/80">
                Every Journey Has a Story.
              </div>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar width"
            className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {sections.map((sec) => (
          <div key={sec}>
            {(!collapsed || isMobile) && (
              <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {sec}
              </div>
            )}
            <div className="space-y-0.5">
              {visibleNav
                .filter((i) => i.section === sec)
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-emerald-500/20 text-white ring-1 ring-emerald-400/30'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0 text-emerald-300/90" />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>Open Public Website</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <AdminToastProvider>
      <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 transition-all duration-200 lg:block ${
            collapsed ? 'w-[68px]' : 'w-64'
          }`}
        >
          <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-[75] flex lg:hidden">
            <div className="w-64 shadow-2xl">{renderSidebarContent(true)}</div>
            <div
              className="flex-1 bg-slate-950/50"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin sidebar"
                className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Link to="/admin" className="hover:text-slate-800">
                    Admin
                  </Link>
                  <span>/</span>
                  <span className="font-medium text-slate-800">{breadcrumbLabel}</span>
                </div>
              </div>
            </div>

            {/* Global Search */}
            <div className="relative max-w-md flex-1">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => searchResults && setSearchOpen(true)}
                  placeholder="Search leads, customers, bookings (BK-…), packages…"
                  className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-forest focus:bg-white focus:outline-none"
                />
              </div>

              {searchOpen && searchResults && (
                <div className="absolute left-0 right-0 top-10 z-50 max-h-96 overflow-y-auto rounded-lg border border-slate-200 bg-white p-3 shadow-xl">
                  <div className="flex items-center justify-between pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <span>Global Search Results</span>
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {['leads', 'customers', 'bookings', 'tours', 'destinations'].map((group) => {
                    const rows = searchResults[group] || [];
                    if (!rows.length) return null;
                    return (
                      <div key={group} className="mb-2.5 last:mb-0">
                        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {group}
                        </div>
                        {rows.map((r: any) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchTerm('');
                              if (group === 'leads') navigate(`/admin/leads/${r.id}`);
                              else if (group === 'customers') navigate(`/admin/customers/${r.id}`);
                              else if (group === 'bookings') navigate(`/admin/bookings/${r.id}`);
                              else if (group === 'tours') navigate('/admin/packages');
                              else navigate('/admin/destinations');
                            }}
                            className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs hover:bg-slate-100"
                          >
                            <span className="font-medium text-slate-800">
                              {r.fullName || r.bookingTitle || r.title || r.name}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {r.leadCode || r.customerCode || r.bookingCode || r.country || r.durationLabel}
                            </span>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                  {Object.values(searchResults).every((arr: any) => !arr?.length) && (
                    <div className="py-4 text-center text-xs text-slate-500">
                      No matching records found.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Actions: Notifications & Profile */}
            <div className="flex items-center gap-2.5">
              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label="Notifications"
                  className="relative rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                >
                  <Bell className="h-4 w-4" />
                  {(notifData?.unreadCount || 0) > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {notifData!.unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 top-11 z-50 w-80 rounded-lg border border-slate-200 bg-white shadow-xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="text-xs font-semibold text-slate-900">
                        Notifications ({notifData?.unreadCount || 0} unread)
                      </span>
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-forest hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                      {(notifData?.items || []).slice(0, 10).map((n: any) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={async () => {
                            if (!n.isRead) {
                              await adminApi.markNotificationRead(n.id);
                              qc.invalidateQueries({ queryKey: ['admin', 'notifications'] });
                            }
                            setNotifOpen(false);
                            if (n.linkUrl) navigate(n.linkUrl);
                          }}
                          className={`block w-full px-4 py-3 text-left transition hover:bg-slate-50 ${
                            n.isRead ? 'opacity-70' : 'bg-emerald-50/30'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                            {!n.isRead && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                          <span className="mt-1 block text-[10px] text-slate-400">
                            {formatDateTimeIN(n.createdAt)}
                          </span>
                        </button>
                      ))}
                      {!(notifData?.items || []).length && (
                        <div className="p-6 text-center text-xs text-slate-500">
                          All caught up — no notifications.
                        </div>
                      )}
                    </div>
                    <div className="border-t border-slate-100 px-4 py-2 text-center">
                      <Link
                        to="/admin/activity"
                        className="text-xs font-medium text-forest hover:underline"
                      >
                        View full Notification &amp; Audit Center →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((o) => !o)}
                  className="flex items-center gap-2.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-left hover:bg-slate-50"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-xs font-semibold text-white">
                    {user?.fullName?.charAt(0) || 'A'}
                  </div>
                  <div className="hidden md:block">
                    <div className="text-xs font-semibold leading-tight text-slate-900">
                      {user?.fullName}
                    </div>
                    <div className="text-[10px] text-slate-500">{user?.roleLabel}</div>
                  </div>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-12 z-50 w-60 rounded-lg border border-slate-200 bg-white p-2 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <div className="text-xs font-semibold text-slate-900">{user?.fullName}</div>
                      <div className="text-[11px] text-slate-500">{user?.email}</div>
                      <span className="mt-1.5 inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        {user?.roleLabel} · {user?.department}
                      </span>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link
                        to="/admin/reports"
                        className="flex items-center gap-2 rounded px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5 text-slate-400" /> Business Reports
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2 rounded px-3 py-1.5 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Main View Outlet */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>

          {/* Admin Panel Footer */}
          <footer className="border-t border-slate-200 bg-white px-4 py-3 text-[11px] text-slate-500 sm:px-6 lg:px-8 print:hidden">
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <span>
                © {new Date().getFullYear()} <strong className="font-semibold text-slate-700">MusafirWay</strong> — Every Journey Has a Story.
              </span>
              <span>MusafirWay Tour &amp; Travel Management Platform · CRM · Finance · CMS</span>
            </div>
          </footer>
        </div>
      </div>
    </AdminToastProvider>
  );
};

export default AdminLayout;

