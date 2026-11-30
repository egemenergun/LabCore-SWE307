/** Owner: Ertuğrul Doğan (UX/UI) — LabCore design system. */
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

export function TableWrap({ className, ...rest }: ComponentProps<'div'>) {
  return <div className={cn('max-h-[calc(100vh-17rem)] min-h-24 overflow-auto rounded-xl', className)} {...rest} />;
}

export function Table({ className, ...rest }: ComponentProps<'table'>) {
  return <table className={cn('w-full border-collapse text-left text-sm', className)} {...rest} />;
}

export function Th({ className, align, ...rest }: ComponentProps<'th'> & { align?: 'right' }) {
  return (
    <th
      scope="col"
      className={cn(
        'sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-3 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-slate-500 uppercase',
        align === 'right' && 'text-right',
        className,
      )}
      {...rest}
    />
  );
}

export function Tr({ className, onClick, ...rest }: ComponentProps<'tr'>) {
  return <tr onClick={onClick} className={cn('border-b border-slate-100 last:border-0 odd:bg-white even:bg-slate-50/40 hover:bg-brand-50/50', onClick && 'cursor-pointer', className)} {...rest} />;
}

export function Td({ className, align, ...rest }: ComponentProps<'td'> & { align?: 'right' }) {
  return <td className={cn('px-3 py-3 align-middle text-slate-700', align === 'right' && 'text-right', className)} {...rest} />;
}

/** Right-aligned row of action buttons. */
export function RowActions({ className, ...rest }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-wrap items-center justify-end gap-2 sm:flex-nowrap', className)} onClick={(e) => e.stopPropagation()} {...rest} />;
}
