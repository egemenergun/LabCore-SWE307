import { format, addDays } from 'date-fns';

export function formatDate(iso: string | null | undefined): string {
  return iso ? format(new Date(iso), 'd MMM yyyy') : '—';
}

export function formatDateTime(iso: string | null | undefined): string {
  return iso ? format(new Date(iso), 'd MMM yyyy, HH:mm') : '—';
}

/** Compact timestamp for dense tables, e.g. "1 Dec, 00:20". */
export function formatShort(iso: string): string {
  return format(new Date(iso), 'd MMM, HH:mm');
}

/** Value for <input type="date"> (local date, yyyy-MM-dd). */
export function toDateInput(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function daysFromNow(days: number): Date {
  return addDays(new Date(), days);
}

/** End of the chosen local day as an ISO string (used as dueAt). */
export function endOfDayIso(dateInput: string): string {
  const [y, m, d] = dateInput.split('-').map(Number);
  return new Date(y, m - 1, d, 23, 59, 0).toISOString();
}

export function formatHours(hours: number | null): string {
  if (hours === null) return '—';
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${hours.toFixed(1)} h`;
  return `${(hours / 24).toFixed(1)} days`;
}

export function entityLabel(entity: string): string {
  return entity === 'fault_ticket' ? 'Fault ticket' : entity.charAt(0).toUpperCase() + entity.slice(1);
}

/** "in_progress" -> "In progress", "FaultTicketCreated" -> "Fault ticket created". */
export function humanize(value: string): string {
  const s = value.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, (_, a: string, b: string) => `${a} ${b.toLowerCase()}`);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
