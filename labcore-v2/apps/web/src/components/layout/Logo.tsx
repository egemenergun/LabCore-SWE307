/** Owner: Ertuğrul Doğan (UX/UI) */
import { FlaskConical } from 'lucide-react';
import { cn } from '../../lib/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn('flex size-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm', className)}>
      <FlaskConical className="size-5" aria-hidden />
    </span>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-lg font-semibold tracking-tight text-slate-900">LabCore</span>
    </span>
  );
}
