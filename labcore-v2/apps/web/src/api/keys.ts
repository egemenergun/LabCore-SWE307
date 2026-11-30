import type { QueryClient } from '@tanstack/react-query';

/**
 * After any mutation refresh every data screen (lists, details, dashboard KPIs, audit log).
 * Deliberately fire-and-forget: returning the promise would keep the mutation pending until the refetch is done, and a
 * row that disappears from its list in the meantime would unmount before its `mutate` callbacks (success toast, closing the dialog) run.
 */
export function invalidateData(qc: QueryClient): void {
  void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
}
