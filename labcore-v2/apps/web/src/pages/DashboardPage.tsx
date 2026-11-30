/** Owner: Emin İbrahimoğlu (Frontend) */
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { AlertTriangle, CheckCircle2, Clock, PackageCheck, PackageOpen, Timer, Wrench, type LucideIcon } from 'lucide-react';
import { ROLE_LABELS, type FaultTicketDTO, type ReservationDTO } from '@labcore/shared';
import { useDashboardStats } from '../api/dashboard';
import { errorMessage } from '../api/client';
import { useReservations } from '../api/reservations';
import { useTickets } from '../api/tickets';
import { useCurrentUser } from '../auth/AuthProvider';
import { ReservationActions } from '../components/domain/ReservationActions';
import { TicketActions } from '../components/domain/TicketActions';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { cn } from '../lib/cn';
import { formatDate, formatHours } from '../lib/format';

type KpiTone = 'emerald' | 'sky' | 'rose' | 'amber' | 'brand';
const KPI_TONES: Record<KpiTone, string> = {
  emerald: 'bg-emerald-50 text-emerald-600',
  sky: 'bg-sky-50 text-sky-600',
  rose: 'bg-rose-50 text-rose-600',
  amber: 'bg-amber-50 text-amber-600',
  brand: 'bg-brand-50 text-brand-600',
};

function Kpi({ label, value, hint, icon: Icon, tone }: { label: string; value: string | number; hint?: string; icon: LucideIcon; tone: KpiTone }) {
  return (
    <Card className="flex items-start gap-4 p-5">
      <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', KPI_TONES[tone])}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </div>
    </Card>
  );
}

function ListSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-3 p-5">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

function Row({ children, actions, highlight }: { children: ReactNode; actions?: ReactNode; highlight?: boolean }) {
  return (
    <li className={cn('flex flex-wrap items-center justify-between gap-3 px-5 py-3', highlight && 'bg-rose-50/70')}>
      <div className="min-w-0 flex-1">{children}</div>
      {actions}
    </li>
  );
}

function ReservationRow({ r, showUser }: { r: ReservationDTO; showUser?: boolean }) {
  return (
    <Row highlight={r.isOverdue} actions={<ReservationActions reservation={r} />}>
      <Link to={`/equipment/${r.equipment.id}`} className="text-sm font-medium text-slate-900 hover:text-brand-700 hover:underline">
        {r.equipment.name}
      </Link>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
        {showUser && <span>{r.user.fullName} ·</span>}
        <span className={cn(r.isOverdue && 'font-semibold text-rose-700')}>Due {formatDate(r.dueAt)}</span>
        {r.isOverdue ? <span className="font-semibold text-rose-700">Overdue</span> : <StatusBadge status={r.status} />}
      </p>
    </Row>
  );
}

function TicketRow({ t }: { t: FaultTicketDTO }) {
  return (
    <Row actions={<TicketActions ticket={t} />}>
      <p className="text-sm font-medium text-slate-900">
        #{t.id} · {t.equipment.name}
      </p>
      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{t.issueDescription}</p>
      <div className="mt-1.5 flex gap-1.5">
        <PriorityBadge priority={t.priority} />
        <StatusBadge status={t.status} />
      </div>
    </Row>
  );
}

function Panel({ title, description, state, children }: { title: string; description?: string; state: { isPending: boolean; isError: boolean; error: unknown; refetch: () => void; empty: boolean }; children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader title={title} description={description} />
      {state.isPending ? (
        <ListSkeleton />
      ) : state.isError ? (
        <ErrorState message={errorMessage(state.error)} onRetry={state.refetch} />
      ) : state.empty ? (
        <EmptyState icon={CheckCircle2} title="All clear" description="Nothing needs your attention right now." />
      ) : (
        <ul className="divide-y divide-slate-100">{children}</ul>
      )}
    </Card>
  );
}

function StudentAttention() {
  const q = useReservations({ view: 'active', pageSize: 10 });
  const items = q.data?.items ?? [];
  const sorted = [...items].sort((a, b) => Number(b.isOverdue) - Number(a.isOverdue));
  return (
    <Panel title="Needs your attention" description="Your active and overdue loans" state={{ ...q, empty: items.length === 0 }}>
      {sorted.map((r) => (
        <ReservationRow key={r.id} r={r} />
      ))}
    </Panel>
  );
}

function StaffAttention() {
  const pending = useReservations({ status: 'pending', view: 'all', pageSize: 5 });
  const overdue = useReservations({ view: 'overdue', pageSize: 5 });
  return (
    <div className="space-y-6">
      <Panel title="Pending requests" description="Waiting for approval" state={{ ...pending, empty: pending.data?.items.length === 0 }}>
        {pending.data?.items.map((r) => <ReservationRow key={r.id} r={r} showUser />)}
      </Panel>
      <Panel title="Overdue loans" description="Past their due date" state={{ ...overdue, empty: overdue.data?.items.length === 0 }}>
        {overdue.data?.items.map((r) => <ReservationRow key={r.id} r={r} showUser />)}
      </Panel>
    </div>
  );
}

function TechnicianAttention() {
  const q = useTickets({ assignedTo: 'me', pageSize: 50 });
  const open = (q.data?.items ?? []).filter((t) => t.status !== 'resolved');
  return (
    <Panel title="Needs your attention" description="Your open and in-progress tickets" state={{ ...q, empty: open.length === 0 }}>
      {open.map((t) => (
        <TicketRow key={t.id} t={t} />
      ))}
    </Panel>
  );
}

export function DashboardPage() {
  const user = useCurrentUser();
  const stats = useDashboardStats();
  const s = stats.data;
  const openTickets = s ? s.tickets.open + s.tickets.inProgress : 0;

  return (
    <>
      <PageHeader title={`Welcome back, ${user.fullName.split(' ')[0]}`} subtitle={`${ROLE_LABELS[user.role]} · here is what is happening in the lab today.`} />

      {stats.isError ? (
        <Card className="mb-6">
          <ErrorState message={errorMessage(stats.error)} onRetry={() => stats.refetch()} />
        </Card>
      ) : (
        <section aria-label="Key figures" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {!s ? (
            Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[92px] rounded-xl" />)
          ) : (
            <>
              <Kpi label="Available" value={s.equipment.available} hint={`of ${s.equipment.total} items`} icon={PackageOpen} tone="emerald" />
              <Kpi label="Checked out" value={s.equipment.checkedOut} hint={`${s.equipment.reserved} reserved`} icon={PackageCheck} tone="sky" />
              <Kpi label="Under maintenance" value={s.equipment.underMaintenance} icon={Wrench} tone="rose" />
              <Kpi label="Open tickets" value={openTickets} hint={`${s.tickets.open} open · ${s.tickets.inProgress} in progress`} icon={AlertTriangle} tone="amber" />
              <Kpi label="Overdue loans" value={s.reservations.overdue} hint={`${s.reservations.pending} ${s.reservations.pending === 1 ? 'request' : 'requests'} pending`} icon={Clock} tone={s.reservations.overdue > 0 ? 'rose' : 'emerald'} />
              <Kpi label="Avg. resolution time" value={formatHours(s.tickets.avgResolutionHours)} hint={`${s.tickets.resolvedLast30Days} resolved in 30 days`} icon={Timer} tone="brand" />
            </>
          )}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {user.role === 'student' && <StudentAttention />}
          {(user.role === 'staff' || user.role === 'admin') && <StaffAttention />}
          {user.role === 'technician' && <TechnicianAttention />}
        </div>
        <Card className="self-start overflow-hidden">
          <CardHeader title="Most fault-prone equipment" description="By number of fault tickets" />
          {!s ? (
            stats.isError ? (
              <EmptyState title="Unavailable" description="Statistics could not be loaded." />
            ) : (
              <ListSkeleton />
            )
          ) : s.mostFaultyEquipment.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="No faults recorded" description="Equipment with fault tickets will be ranked here." />
          ) : (
            <ol className="divide-y divide-slate-100">
              {s.mostFaultyEquipment.map((e, i) => (
                <li key={e.equipmentId} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{i + 1}</span>
                  <Link to={`/equipment/${e.equipmentId}`} className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900 hover:text-brand-700">{e.name}</span>
                    <span className="block font-mono text-xs text-slate-500">{e.assetCode}</span>
                  </Link>
                  <span className="text-sm font-semibold text-rose-600 tabular-nums">
                    {e.ticketCount} <span className="text-xs font-normal text-slate-500">{e.ticketCount === 1 ? 'ticket' : 'tickets'}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </>
  );
}
