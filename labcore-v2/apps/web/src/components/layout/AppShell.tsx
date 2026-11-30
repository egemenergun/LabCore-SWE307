/** Owner: Ertuğrul Doğan (UX/UI) */
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { ClipboardList, Cpu, LayoutDashboard, LogOut, Menu, ScrollText, Users, Wrench, X, type LucideIcon } from 'lucide-react';
import type { Role } from '@labcore/shared';
import { useCurrentUser, useAuth } from '../../auth/AuthProvider';
import { cn } from '../../lib/cn';
import { RoleBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Logo } from './Logo';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
  end?: boolean;
}

const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['student', 'staff', 'technician', 'admin'], end: true },
  { to: '/equipment', label: 'Equipment', icon: Cpu, roles: ['student', 'staff', 'technician', 'admin'] },
  { to: '/my-reservations', label: 'My reservations', icon: ClipboardList, roles: ['student'] },
  { to: '/reservations', label: 'Reservations desk', icon: ClipboardList, roles: ['staff', 'admin'] },
  { to: '/tickets', label: 'Fault tickets', icon: Wrench, roles: ['staff', 'technician', 'admin'] },
  { to: '/audit', label: 'Audit log', icon: ScrollText, roles: ['staff', 'admin'] },
  { to: '/users', label: 'Users', icon: Users, roles: ['admin'] },
];

function Nav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex-1 space-y-1 px-3 py-4">
      {NAV.filter((n) => n.roles.includes(role)).map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            )
          }
        >
          <n.icon className="size-[18px]" aria-hidden />
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function AppShell() {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => setDrawer(false), [location.pathname]);

  async function onLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      toast.error('Could not sign out. Please try again.');
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex h-16 items-center border-b border-slate-100 px-5">
          <Logo />
        </div>
        <Nav role={user.role} />
        <p className="px-5 py-4 text-xs text-slate-400">İstinye University · SWE307</p>
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setDrawer(false)} aria-hidden />
          <aside id="mobile-nav" className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
              <Logo />
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
                <X className="size-5" />
              </button>
            </div>
            <Nav role={user.role} onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            aria-expanded={drawer}
            aria-controls="mobile-nav"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm leading-tight font-medium text-slate-900">{user.fullName}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <RoleBadge role={user.role} />
            <Button variant="secondary" size="sm" onClick={onLogout} loading={loggingOut} aria-label="Sign out">
              {!loggingOut && <LogOut className="size-4" />}
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[90rem] flex-1 px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
