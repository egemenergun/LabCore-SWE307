/** Owner: Ertuğrul Doğan (UX/UI) — LabCore design system. */
import type { ReactNode } from 'react';
import type { EquipmentStatus, ReservationStatus, TicketPriority, TicketStatus } from '@labcore/shared';
import { ROLE_LABELS, STATUS_LABELS, type Role } from '@labcore/shared';
import { cn } from '../../lib/cn';

export type Tone = 'emerald' | 'amber' | 'sky' | 'rose' | 'slate' | 'brand';

const tones: Record<Tone, { box: string; dot: string }> = {
  emerald: { box: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
  amber: { box: 'bg-amber-50 text-amber-800 ring-amber-600/25', dot: 'bg-amber-500' },
  sky: { box: 'bg-sky-50 text-sky-700 ring-sky-600/20', dot: 'bg-sky-500' },
  rose: { box: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500' },
  slate: { box: 'bg-slate-100 text-slate-600 ring-slate-500/20', dot: 'bg-slate-400' },
  brand: { box: 'bg-brand-50 text-brand-700 ring-brand-600/20', dot: 'bg-brand-500' },
};

export function Badge({ tone = 'slate', dot = true, children, className }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset', tones[tone].box, className)}>
      {dot && <span aria-hidden className={cn('size-1.5 rounded-full', tones[tone].dot)} />}
      {children}
    </span>
  );
}

type AnyStatus = EquipmentStatus | ReservationStatus | TicketStatus;

const STATUS_TONE: Record<AnyStatus, Tone> = {
  available: 'emerald',
  reserved: 'amber',
  checked_out: 'sky',
  under_maintenance: 'rose',
  retired: 'slate',
  pending: 'amber',
  approved: 'sky',
  rejected: 'slate',
  cancelled: 'slate',
  returned_ok: 'emerald',
  returned_faulty: 'rose',
  open: 'rose',
  in_progress: 'amber',
  resolved: 'emerald',
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>;
}

const PRIORITY_TONE: Record<TicketPriority, Tone> = { high: 'rose', medium: 'amber', low: 'slate' };

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <Badge tone={PRIORITY_TONE[priority]} dot={false}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <Badge tone="brand" dot={false}>
      {ROLE_LABELS[role]}
    </Badge>
  );
}
