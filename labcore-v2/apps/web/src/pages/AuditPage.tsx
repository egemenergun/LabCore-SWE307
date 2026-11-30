/** Owner: Emin İbrahimoğlu (Frontend) */
import { useState } from 'react';
import { ArrowRight, ScrollText } from 'lucide-react';
import type { AuditLogDTO } from '@labcore/shared';
import { useAuditLogs } from '../api/audit';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { Select } from '../components/ui/Field';
import { PageHeader } from '../components/ui/PageHeader';
import { Pagination } from '../components/ui/Pagination';
import { Table, TableWrap, Td, Th, Tr } from '../components/ui/Table';
import { entityLabel, formatDateTime, humanize } from '../lib/format';

const PAGE_SIZE = 15;
const ENTITIES: AuditLogDTO['entity'][] = ['equipment', 'reservation', 'fault_ticket', 'user'];

export function AuditPage() {
  const [entity, setEntity] = useState<AuditLogDTO['entity'] | ''>('');
  const [page, setPage] = useState(1);
  const q = useAuditLogs({ entity: entity || undefined, page, pageSize: PAGE_SIZE });

  return (
    <>
      <PageHeader title="Audit log" subtitle="Every state change in the system, newest first." />
      <Card>
        <div className="border-b border-slate-100 p-4">
          <Select
            label="Entity"
            wrapperClassName="w-52"
            value={entity}
            onChange={(e) => {
              setEntity(e.target.value as AuditLogDTO['entity'] | '');
              setPage(1);
            }}
          >
            <option value="">All entities</option>
            {ENTITIES.map((e) => (
              <option key={e} value={e}>
                {entityLabel(e)}
              </option>
            ))}
          </Select>
        </div>
        <DataState
          {...q}
          isEmpty={q.data?.items.length === 0}
          empty={<EmptyState icon={ScrollText} title="No audit events" description="Events appear here as soon as something changes." />}
        >
          {q.data && (
            <>
              <TableWrap className="rounded-none">
                <Table>
                  <thead>
                    <tr>
                      <Th>Time</Th>
                      <Th>Actor</Th>
                      <Th>Entity</Th>
                      <Th>Event</Th>
                      <Th>Transition</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.items.map((l) => (
                      <Tr key={l.id}>
                        <Td className="whitespace-nowrap text-slate-500">{formatDateTime(l.createdAt)}</Td>
                        <Td className="font-medium text-slate-900">{l.actor?.fullName ?? <span className="font-normal text-slate-400">System</span>}</Td>
                        <Td>
                          <Badge tone="slate" dot={false}>
                            {entityLabel(l.entity)} #{l.entityId}
                          </Badge>
                        </Td>
                        <Td>{humanize(l.action)}</Td>
                        <Td>
                          {l.fromStatus || l.toStatus ? (
                            <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap">
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">{l.fromStatus ? humanize(l.fromStatus) : '—'}</span>
                              <ArrowRight className="size-3 text-slate-400" aria-label="to" />
                              <span className="rounded bg-brand-50 px-1.5 py-0.5 font-medium text-brand-700">{l.toStatus ? humanize(l.toStatus) : '—'}</span>
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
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
