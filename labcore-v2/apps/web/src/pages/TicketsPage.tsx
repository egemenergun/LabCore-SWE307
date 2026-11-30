/** Owner: Emin İbrahimoğlu (Frontend) */
import { useState } from 'react';
import { Link } from 'react-router';
import { Wrench } from 'lucide-react';
import { TICKET_PRIORITIES, TICKET_STATUSES, STATUS_LABELS, type TicketPriority, type TicketStatus } from '@labcore/shared';
import { useTickets } from '../api/tickets';
import { useCurrentUser } from '../auth/AuthProvider';
import { TicketActions } from '../components/domain/TicketActions';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { Select } from '../components/ui/Field';
import { PageHeader } from '../components/ui/PageHeader';
import { Pagination } from '../components/ui/Pagination';
import { Table, TableWrap, Td, Th, Tr } from '../components/ui/Table';
import { formatShort } from '../lib/format';

const PAGE_SIZE = 10;

export function TicketsPage() {
  const { role } = useCurrentUser();
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [priority, setPriority] = useState<TicketPriority | ''>('');
  const [mine, setMine] = useState(role === 'technician');
  const [page, setPage] = useState(1);
  const q = useTickets({ status: status || undefined, priority: priority || undefined, assignedTo: mine ? 'me' : undefined, page, pageSize: PAGE_SIZE });
  const filtered = !!(status || priority || mine);

  return (
    <>
      <PageHeader
        title="Fault tickets"
        subtitle={role === 'technician' ? 'Tickets assigned to you are shown first. Start work, then resolve with a note.' : 'Track faults reported at return and manage technician assignment.'}
      />
      <Card>
        <div className="flex flex-wrap items-end gap-3 border-b border-slate-100 p-4">
          <Select
            label="Status"
            wrapperClassName="w-44"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as TicketStatus | '');
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {TICKET_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
          <Select
            label="Priority"
            wrapperClassName="w-44"
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value as TicketPriority | '');
              setPage(1);
            }}
          >
            <option value="">All priorities</option>
            {TICKET_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </Select>
          <label className="flex h-10 cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={mine}
              onChange={(e) => {
                setMine(e.target.checked);
                setPage(1);
              }}
              className="size-4 rounded border-slate-300 accent-brand-600"
            />
            Assigned to me
          </label>
        </div>
        <DataState
          {...q}
          isEmpty={q.data?.items.length === 0}
          empty={
            <EmptyState
              icon={Wrench}
              title={filtered ? 'No tickets match your filters' : 'No fault tickets'}
              description={filtered ? 'Adjust the filters to see more tickets.' : 'Tickets are created automatically when equipment is returned faulty.'}
            />
          }
        >
          {q.data && (
            <>
              <TableWrap className="rounded-none">
                <Table>
                  <thead>
                    <tr>
                      <Th>Ticket</Th>
                      <Th>Equipment</Th>
                      <Th>Issue</Th>
                      <Th>People</Th>
                      <Th>Timeline</Th>
                      <Th>Status / priority</Th>
                      <Th align="right">Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.items.map((t) => (
                      <Tr key={t.id}>
                        <Td className="font-mono text-xs">#{t.id}</Td>
                        <Td>
                          <Link to={`/equipment/${t.equipment.id}`} className="font-medium text-slate-900 hover:text-brand-700 hover:underline">
                            {t.equipment.name}
                          </Link>
                          <span className="block font-mono text-xs text-slate-500">{t.equipment.assetCode}</span>
                        </Td>
                        <Td className="min-w-40 max-w-56">
                          <p className="line-clamp-2" title={t.issueDescription}>{t.issueDescription}</p>
                          {t.resolutionNote && <p className="mt-1 line-clamp-2 text-xs text-emerald-700" title={t.resolutionNote}>Fix: {t.resolutionNote}</p>}
                        </Td>
                        <Td className="text-xs whitespace-nowrap">
                          <span className="block text-slate-500">Reported by <span className="font-medium text-slate-800">{t.reportedBy.fullName}</span></span>
                          <span className="block text-slate-500">Assignee <span className="font-medium text-slate-800">{t.assignedTo?.fullName ?? 'Unassigned'}</span></span>
                        </Td>
                        <Td className="text-xs whitespace-nowrap text-slate-500">
                          <span className="block">Opened {formatShort(t.createdAt)}</span>
                          {t.startedAt && <span className="block">Started {formatShort(t.startedAt)}</span>}
                          {t.resolvedAt && <span className="block">Resolved {formatShort(t.resolvedAt)}</span>}
                        </Td>
                        <Td>
                          <div className="flex flex-col items-start gap-1.5">
                            <StatusBadge status={t.status} />
                            <PriorityBadge priority={t.priority} />
                          </div>
                        </Td>
                        <Td align="right">
                          <TicketActions ticket={t} />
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
