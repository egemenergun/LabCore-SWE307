/** Owner: Emin İbrahimoğlu (Frontend) */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Cpu, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import { EQUIPMENT_STATUSES, STATUS_LABELS, type EquipmentDTO, type EquipmentStatus } from '@labcore/shared';
import { useEquipmentCategories, useEquipmentList, useRetireEquipment } from '../api/equipment';
import { useCurrentUser } from '../auth/AuthProvider';
import { EquipmentFormDialog } from '../components/domain/EquipmentFormDialog';
import { RequestDialog } from '../components/domain/RequestDialog';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataState } from '../components/ui/DataState';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input, Select } from '../components/ui/Field';
import { PageHeader } from '../components/ui/PageHeader';
import { Pagination } from '../components/ui/Pagination';
import { RowActions, Table, TableWrap, Td, Th, Tr } from '../components/ui/Table';
import { reportError } from '../lib/forms';
import { isStaffLike } from '../lib/permissions';

const PAGE_SIZE = 10;

export function EquipmentPage() {
  const { role } = useCurrentUser();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<EquipmentStatus | ''>('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [requesting, setRequesting] = useState<EquipmentDTO | null>(null);
  const [editing, setEditing] = useState<EquipmentDTO | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [retiring, setRetiring] = useState<EquipmentDTO | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const list = useEquipmentList({ q: q || undefined, status: status || undefined, category: category || undefined, page, pageSize: PAGE_SIZE });
  const categories = useEquipmentCategories();
  const retire = useRetireEquipment();
  const staff = isStaffLike(role);
  const filtered = !!(q || status || category);
  const cols = 5 + (role === 'technician' ? 0 : 1);

  return (
    <>
      <PageHeader
        title="Equipment"
        subtitle="Browse the lab catalogue and check what is available right now."
        actions={
          staff && (
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" /> Add equipment
            </Button>
          )
        }
      />
      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-[1fr_12rem_12rem]">
          <Input label="Search" type="search" placeholder="Name, asset code or location" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select
            label="Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as EquipmentStatus | '');
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {EQUIPMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
          <Select
            label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {categories.data?.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <DataState
          {...list}
          isEmpty={list.data?.items.length === 0}
          skeleton={<TableSkeleton rows={8} cols={cols} />}
          empty={
            <EmptyState
              icon={Cpu}
              title={filtered ? 'No equipment matches your filters' : 'No equipment yet'}
              description={filtered ? 'Try a different search term or clear the filters.' : 'Equipment added by lab staff will show up here.'}
              action={
                filtered && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSearch('');
                      setStatus('');
                      setCategory('');
                    }}
                  >
                    Clear filters
                  </Button>
                )
              }
            />
          }
        >
          {list.data && (
            <>
              <TableWrap className="rounded-none">
                <Table>
                  <thead>
                    <tr>
                      <Th>Asset</Th>
                      <Th>Name</Th>
                      <Th>Category</Th>
                      <Th>Location</Th>
                      <Th>Status</Th>
                      {role !== 'technician' && <Th align="right">Actions</Th>}
                    </tr>
                  </thead>
                  <tbody>
                    {list.data.items.map((e) => (
                      <Tr key={e.id} onClick={() => navigate(`/equipment/${e.id}`)}>
                        <Td className="font-mono text-xs whitespace-nowrap text-slate-500">{e.assetCode}</Td>
                        <Td>
                          <Link to={`/equipment/${e.id}`} onClick={(ev) => ev.stopPropagation()} className="font-medium text-slate-900 hover:text-brand-700 hover:underline">
                            {e.name}
                          </Link>
                        </Td>
                        <Td>{e.category}</Td>
                        <Td>{e.labLocation}</Td>
                        <Td>
                          <StatusBadge status={e.status} />
                        </Td>
                        {role !== 'technician' && (
                          <Td align="right">
                            <RowActions>
                              {role === 'student' && e.status === 'available' && (
                                <Button size="sm" onClick={() => setRequesting(e)}>
                                  <Send className="size-3.5" /> Request
                                </Button>
                              )}
                              {staff && e.status !== 'retired' && (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  aria-label={`Edit ${e.name}`}
                                  onClick={() => {
                                    setEditing(e);
                                    setFormOpen(true);
                                  }}
                                >
                                  <Pencil className="size-3.5" /> Edit
                                </Button>
                              )}
                              {staff && e.status === 'available' && (
                                <Button size="sm" variant="secondary" aria-label={`Retire ${e.name}`} onClick={() => setRetiring(e)}>
                                  <Trash2 className="size-3.5" /> Retire
                                </Button>
                              )}
                            </RowActions>
                          </Td>
                        )}
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </TableWrap>
              <Pagination page={page} pageSize={PAGE_SIZE} total={list.data.total} onChange={setPage} />
            </>
          )}
        </DataState>
      </Card>

      <RequestDialog equipment={requesting} open={!!requesting} onClose={() => setRequesting(null)} />
      <EquipmentFormDialog equipment={editing} open={formOpen} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={!!retiring}
        title="Retire equipment?"
        description={
          <>
            <strong>{retiring?.name}</strong> ({retiring?.assetCode}) will be removed from circulation. This cannot be undone.
          </>
        }
        confirmLabel="Retire"
        destructive
        loading={retire.isPending}
        onClose={() => setRetiring(null)}
        onConfirm={() => {
          if (!retiring) return;
          retire.mutate(retiring.id, {
            onSuccess: () => {
              toast.success(`${retiring.name} retired.`);
              setRetiring(null);
            },
            onError: (e) => {
              reportError(e);
              setRetiring(null);
            },
          });
        }}
      />
    </>
  );
}
