/** Owner: Ertuğrul Doğan (UX/UI) — LabCore design system. */
import type { ComponentProps, ReactNode } from 'react';
import { useId } from 'react';
import { cn } from '../../lib/cn';

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}

function FieldShell({ label, error, hint, className, children }: FieldShellProps) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children({ id, describedBy: error || hint ? msgId : undefined, invalid: !!error })}
      {error ? (
        <p id={msgId} role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p id={msgId} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const control =
  'block w-full rounded-lg border bg-white px-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:bg-slate-100 disabled:text-slate-500';
const border = (invalid: boolean) => (invalid ? 'border-rose-400' : 'border-slate-300');

type Common = { label: string; error?: string; hint?: string; wrapperClassName?: string };

export function Input({ label, error, hint, wrapperClassName, className, ...rest }: Common & ComponentProps<'input'>) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <input id={id} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={cn(control, 'h-10', border(invalid), className)} {...rest} />
      )}
    </FieldShell>
  );
}

export function Textarea({ label, error, hint, wrapperClassName, className, ...rest }: Common & ComponentProps<'textarea'>) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <textarea id={id} rows={3} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={cn(control, 'py-2', border(invalid), className)} {...rest} />
      )}
    </FieldShell>
  );
}

export function Select({ label, error, hint, wrapperClassName, className, children, ...rest }: Common & ComponentProps<'select'>) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <select id={id} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={cn(control, 'h-10 pr-8', border(invalid), className)} {...rest}>
          {children}
        </select>
      )}
    </FieldShell>
  );
}
