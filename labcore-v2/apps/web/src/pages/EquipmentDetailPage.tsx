/** Owner: Emin İbrahimoğlu (Frontend) */
import { Link, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useEquipmentDetail } from '../api/equipment';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';
import { errorMessage } from '../api/client';
import { PageHeader } from '../components/ui/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { Table, TableWrap, Td, Th, Tr } from '../components/ui/Table';
import { formatDate, formatDateTime } from '../lib/format';

export function EquipmentDetailPage() {
  const id = Number(useParams().id);
  const q = useEquipmentDetail(id);

  const back = (
    <Link to="/equipment" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700">
      <ArrowLeft className="size-4" /> Back to equipment
    </Link>
  );

  if (q.isPending) {
    return (
      <>
        {back}
        <div role="status" aria-label="Loading" className="space-y-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </>
    );
  }
  if (q.isError) {
    return (
      <>
        {back}
        <Card>
          <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />
        </Card>
      </>
    );
  }

  const e = q.data;
  const info: [string, string][] = [
    ['Asset code', e.assetCode],
    ['Category', e.category],
    ['Lab location', e.labLocation],
    ['Added', formatDate(e.createdAt)],
    ['Last updated', formatDateTime(e.updatedAt)],
  ];

  return (
    <>
      {back}
      <PageHeader title={e.name} subtitle={e.description ?? 'No description provided.'} actions={<StatusBadge status={e.status} />} />
      <Card className="mb-6">
        <dl className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-3 lg:grid-cols-5">
          {info.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{k}</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader title="Reservation history" description="Most recent first" />
          {e.reservations.length === 0 ? (
            <EmptyState title="No reservations yet" description="Nobody has requested this item so far." />
          ) : (
            <TableWrap className="max-h-96 rounded-none">
              <Table>
                <thead>
                  <tr>
                    <Th>Borrower</Th>
                    <Th>Purpose</Th>
                    <Th>Requested</Th>
                    <Th>Due</Th>
                    <Th>Returned</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {e.reservations.map((r) => (
                    <Tr key={r.id}>
                      <Td className="font-medium text-slate-900">{r.user.fullName}</Td>
                      <Td className="max-w-xs truncate" title={r.purpose}>{r.purpose}</Td>
                      <Td>{formatDate(r.createdAt)}</Td>
                      <Td className={r.isOverdue ? 'font-medium text-rose-600' : undefined}>{formatDate(r.dueAt)}</Td>
                      <Td>{formatDate(r.returnedAt)}</Td>
                      <Td>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={r.status} />
                          {r.isOverdue && <span className="text-xs font-medium text-rose-600">Overdue</span>}
                        </div>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          )}
        </Card>

        <Card>
          <CardHeader title="Fault ticket history" />
          {e.tickets.length === 0 ? (
            <EmptyState title="No fault tickets" description="This equipment has never been reported faulty." />
          ) : (
            <TableWrap className="max-h-96 rounded-none">
              <Table>
                <thead>
                  <tr>
                    <Th>Ticket</Th>
                    <Th>Issue</Th>
                    <Th>Priority</Th>
                    <Th>Assigned to</Th>
                    <Th>Opened</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {e.tickets.map((t) => (
                    <Tr key={t.id}>
                      <Td className="font-mono text-xs">#{t.id}</Td>
                      <Td className="max-w-xs truncate" title={t.issueDescription}>{t.issueDescription}</Td>
                      <Td>
                        <PriorityBadge priority={t.priority} />
                      </Td>
                      <Td>{t.assignedTo?.fullName ?? 'Unassigned'}</Td>
                      <Td>{formatDate(t.createdAt)}</Td>
                      <Td>
                        <StatusBadge status={t.status} />
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          )}
        </Card>
      </div>
    </>
  );
}
