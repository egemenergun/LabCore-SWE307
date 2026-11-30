/** Owner: Emin İbrahimoğlu (Frontend) */
import { useState } from 'react';
import { Link } from 'react-router';
import { ClipboardCheck } from 'lucide-react';
import type { ReservationQuery } from '@labcore/shared';
import { useReservations } from '../api/reservations';
import { ReservationActions } from '../components/domain/ReservationActions';
import { StatusBadge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { Pagination } from '../components/ui/Pagination';
import { Table, TableWrap, Td, Th, Tr } from '../components/ui/Table';
import { Tabs } from '../components/ui/Tabs';
import { cn } from '../lib/cn';
import { formatDate, formatDateTime } from '../lib/format';

type TabId = 'pending' | 'checked_out' | 'overdue' | 'history';

const TABS: { id: TabId; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'checked_out', label: 'Checked out' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'history', label: 'History' },
];

const QUERIES: Record<TabId, Pick<ReservationQuery, 'status' | 'view'>> = {
  pending: { status: 'pending', view: 'all' },
  checked_out: { status: 'approved', view: 'all' },
  overdue: { view: 'overdue' },
  history: { view: 'history' },
};

const EMPTY: Record<TabId, { title: string; description: string }> = {
  pending: { title: 'No pending requests', description: 'New student requests will appear here for approval.' },
  checked_out: { title: 'Nothing is checked out', description: 'Approved loans that are out of the lab show up here.' },
  overdue: { title: 'No overdue loans', description: 'Every checked-out item is within its due date.' },
  history: { title: 'No history yet', description: 'Completed, rejected and cancelled reservations are listed here.' },
};

const PAGE_SIZE = 10;

export function ReservationsDeskPage() {
  const [tab, setTab] = useState<TabId>('pending');
  const [page, setPage] = useState(1);
  const q = useReservations({ ...QUERIES[tab], page, pageSize: PAGE_SIZE });
  const showActions = tab !== 'history';

  return (
    <>
      <PageHeader title="Reservations desk" subtitle="Approve requests, hand devices over and inspect returns." />
      <div className="mb-4">
        <Tabs
          label="Reservation views"
          tabs={TABS}
          value={tab}
          onChange={(t) => {
            setTab(t);
            setPage(1);
          }}
        />
      </div>
      <Card>
        <DataState
          {...q}
          isEmpty={q.data?.items.length === 0}
          empty={<EmptyState icon={ClipboardCheck} {...EMPTY[tab]} />}
        >
          {q.data && (
            <>
              <TableWrap className="rounded-none">
                <Table>
                  <thead>
                    <tr>
                      <Th>Equipment</Th>
                      <Th>Borrower</Th>
                      <Th>Purpose</Th>
                      <Th>{tab === 'pending' ? 'Requested' : 'Checked out'}</Th>
                      <Th>Due</Th>
                      <Th>Status</Th>
                      {showActions && <Th align="right">Actions</Th>}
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
                        <Td>
                          {r.user.fullName}
                          {r.user.studentNo && <span className="block text-xs text-slate-500">{r.user.studentNo}</span>}
                        </Td>
                        <Td className="max-w-56 truncate" title={r.purpose}>{r.purpose}</Td>
                        <Td>{tab === 'pending' ? formatDate(r.createdAt) : formatDateTime(r.checkedOutAt ?? r.createdAt)}</Td>
                        <Td className={cn(r.isOverdue && 'font-semibold text-rose-700')}>{formatDate(r.dueAt)}</Td>
                        <Td>
                          <div className="flex flex-col items-start gap-1">
                            <StatusBadge status={r.status} />
                            {r.isOverdue && <span className="text-xs font-semibold text-rose-700">Overdue</span>}
                          </div>
                        </Td>
                        {showActions && (
                          <Td align="right">
                            <ReservationActions reservation={r} />
                          </Td>
                        )}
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
