/** Owner: Ertuğrul Doğan (UX/UI) — LabCore design system. */
import type { ReactNode } from 'react';
import { errorMessage } from '../../api/client';
import { ErrorState } from './EmptyState';
import { TableSkeleton } from './Skeleton';

interface DataStateProps {
  isPending: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
  isEmpty: boolean;
  empty: ReactNode;
  skeleton?: ReactNode;
  children: ReactNode;
}

/** Renders the loading skeleton, error state, empty state or the content of a query-backed list. */
export function DataState({ isPending, isError, error, refetch, isEmpty, empty, skeleton, children }: DataStateProps) {
  if (isPending) return <>{skeleton ?? <TableSkeleton />}</>;
  if (isError) return <ErrorState message={errorMessage(error)} onRetry={refetch} />;
  if (isEmpty) return <>{empty}</>;
  return <>{children}</>;
}
