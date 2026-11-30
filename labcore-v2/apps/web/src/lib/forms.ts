import { toast } from 'sonner';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import type { ZodError } from 'zod';
import { ApiError, errorMessage } from '../api/client';

/** Toasts a readable message and maps VALIDATION_ERROR details onto form fields. */
export function reportError<T extends FieldValues>(error: unknown, setError?: UseFormSetError<T>) {
  if (error instanceof ApiError && error.code === 'VALIDATION_ERROR' && setError) {
    const fields = error.fieldErrors();
    for (const [name, message] of Object.entries(fields)) setError(name as Path<T>, { type: 'server', message });
    toast.error(Object.keys(fields).length ? 'Please fix the highlighted fields.' : errorMessage(error));
    return;
  }
  toast.error(errorMessage(error));
}

export function zodFieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.');
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
