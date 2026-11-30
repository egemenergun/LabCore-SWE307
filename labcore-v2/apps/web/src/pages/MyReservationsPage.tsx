/** Owner: Emin İbrahimoğlu (Frontend) */
import { useState } from 'react';
import { Link } from 'react-router';
import { ClipboardList } from 'lucide-react';
import { useReservations } from '../api/reservations';
import { ReservationActions } from '../components/domain/ReservationActions';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { Pagination } from '../components/ui/Pagination';
import { Table, TableWrap, Td, Th, Tr } from '../components/ui/Table';
import { cn } from '../lib/cn';
import { formatDate } from '../lib/format';

const PAGE_SIZE = 10;

export function MyReservationsPage() {
  const [page, setPage] = useState(1);
  const q = useReservations({ page, pageSize: PAGE_SIZE });

  return (
    <>
      <PageHeader title="My reservations" subtitle="Track your requests and loans. Overdue items are highlighted." />
      <Card>
        <DataState
          {...q}
          isEmpty={q.data?.items.length === 0}
          empty={
            <EmptyState
              icon={ClipboardList}
              title="You have no reservations yet"
              description="Find a device in the catalogue and send your first request."
              action={
                <Link to="/equipment">
                  <Button size="sm">Browse equipment</Button>
                </Link>
              }
            />
          }
        >
          {q.data && (
            <>
              <TableWrap className="rounded-none">
                <Table>
                  <thead>
                    <tr>
                      <Th>Equipment</Th>
                      <Th>Purpose</Th>
                      <Th>Requested</Th>
                      <Th>Due</Th>
                      <Th>Status</Th>
                      <Th align="right">Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.items.map((r) => (
                      <Tr key={r.id} className={cn(r.isOverdue && 'bg-rose-50/70 even:bg-rose-50/70')}>
                        <Td>
                          <Link to={`/equipment/${r.equipment.id}`} className="font-medium text-slate-900 hover:text-brand-700 hover:underline">
                            {r.equipment.name}
                          </Link>
                          <span className="block font-mono text-xs text-slate-500">{r.equipment.assetCode}</span>
                        </Td>
                        <Td className="max-w-xs truncate" title={r.purpose}>{r.purpose}</Td>
                        <Td>{formatDate(r.createdAt)}</Td>
                        <Td className={cn(r.isOverdue && 'font-semibold text-rose-700')}>{formatDate(r.dueAt)}</Td>
                        <Td>
                          <div className="flex flex-col items-start gap-1">
                            <StatusBadge status={r.status} />
                            {r.isOverdue && <span className="text-xs font-semibold text-rose-700">Overdue — please return</span>}
                            {r.status === 'rejected' && r.decisionNote && <span className="max-w-48 text-xs text-slate-500">{r.decisionNote}</span>}
                          </div>
                        </Td>
                        <Td align="right">
                          <ReservationActions reservation={r} />
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </TableWrap>
              <Pagination page={page} pageSize={PAGE_SIZE} total={q.data.total} onChange={setPage} />
            </>
          )}
        </DataState>
      </Card>
    </>
  );
}
