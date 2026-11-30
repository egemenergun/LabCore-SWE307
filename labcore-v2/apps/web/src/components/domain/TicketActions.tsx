/** Owner: Emin İbrahimoğlu (Frontend) */
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { CheckCheck, Play, UserCog } from 'lucide-react';
import { resolveTicketSchema, type FaultTicketDTO, type ResolveTicketInput } from '@labcore/shared';
import { useAssignTicket, useResolveTicket, useStartTicket } from '../../api/tickets';
import { useUsers } from '../../api/users';
import { useCurrentUser } from '../../auth/AuthProvider';
import { reportError } from '../../lib/forms';
import { canTicket } from '../../lib/permissions';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Select, Textarea } from '../ui/Field';
import { RowActions } from '../ui/Table';

type Modal = 'assign' | 'resolve' | null;

export function TicketActions({ ticket: t }: { ticket: FaultTicketDTO }) {
  const user = useCurrentUser();
  const [modal, setModal] = useState<Modal>(null);
  const close = () => setModal(null);
  const start = useStartTicket();

  const canAssign = canTicket(user.role, 'assign', t.status);
  const isAssignee = t.assignedTo?.id === user.id;
  // Mirrors the API: a ticket may be started by its assignee, or by any technician while it is unassigned.
  const canStart = canTicket(user.role, 'start', t.status) && (isAssignee || !t.assignedTo);
  const canResolve = canTicket(user.role, 'resolve', t.status) && isAssignee;
  if (!canAssign && !canStart && !canResolve) return null;

  return (
    <RowActions>
      {canAssign && (
        <Button size="sm" variant="secondary" onClick={() => setModal('assign')}>
          <UserCog className="size-3.5" /> {t.assignedTo ? 'Reassign' : 'Assign'}
        </Button>
      )}
      {canStart && (
        <Button
          size="sm"
          loading={start.isPending}
          onClick={() =>
            start.mutate(t.id, {
              onSuccess: () => toast.success(`Ticket #${t.id} started.`),
              onError: (e) => reportError(e),
            })
          }
        >
          {!start.isPending && <Play className="size-3.5" />} Start
        </Button>
      )}
      {canResolve && (
        <Button size="sm" onClick={() => setModal('resolve')}>
          <CheckCheck className="size-3.5" /> Resolve
        </Button>
      )}
      <AssignDialog ticket={t} open={modal === 'assign'} onClose={close} />
      <ResolveDialog ticket={t} open={modal === 'resolve'} onClose={close} />
    </RowActions>
  );
}

function AssignDialog({ ticket: t, open, onClose }: { ticket: FaultTicketDTO; open: boolean; onClose: () => void }) {
  const techs = useUsers('technician', open);
  const assign = useAssignTicket();
  const [techId, setTechId] = useState('');
  const selected = techId || String(t.assignedTo?.id ?? '');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`${t.assignedTo ? 'Reassign' : 'Assign'} ticket #${t.id}`}
      description={`${t.equipment.assetCode} ${t.equipment.name}`}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={assign.isPending}>
            Back
          </Button>
          <Button
            loading={assign.isPending}
            disabled={!selected || Number(selected) === t.assignedTo?.id}
            onClick={() =>
              assign.mutate(
                { id: t.id, body: { technicianId: Number(selected) } },
                {
                  onSuccess: (res) => {
                    toast.success(`Ticket #${res.id} assigned to ${res.assignedTo?.fullName ?? 'technician'}.`);
                    onClose();
                  },
                  onError: (e) => reportError(e),
                },
              )
            }
          >
            Assign
          </Button>
        </>
      }
    >
      <Select label="Technician" value={selected} onChange={(e) => setTechId(e.target.value)} disabled={techs.isPending} hint={techs.isError ? 'Could not load technicians.' : undefined}>
        <option value="" disabled>
          {techs.isPending ? 'Loading…' : 'Select a technician'}
        </option>
        {techs.data
          ?.filter((u) => u.isActive)
          .map((u) => (
            <option key={u.id} value={u.id}>
              {u.fullName}
            </option>
          ))}
      </Select>
    </Dialog>
  );
}

function ResolveDialog({ ticket: t, open, onClose }: { ticket: FaultTicketDTO; open: boolean; onClose: () => void }) {
  const resolve = useResolveTicket();
  const form = useForm<ResolveTicketInput>({ resolver: zodResolver(resolveTicketSchema), defaultValues: { resolutionNote: '' } });

  function close() {
    form.reset();
    onClose();
  }
  const submit = form.handleSubmit((body) =>
    resolve.mutate(
      { id: t.id, body },
      {
        onSuccess: () => {
          toast.success(`Ticket #${t.id} resolved — ${t.equipment.name} is available again.`);
          close();
        },
        onError: (e) => reportError(e, form.setError),
      },
    ),
  );

  return (
    <Dialog
      open={open}
      onClose={close}
      title={`Resolve ticket #${t.id}`}
      description={`${t.equipment.assetCode} ${t.equipment.name} — ${t.issueDescription}`}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={resolve.isPending}>
            Back
          </Button>
          <Button type="submit" form="resolve-form" loading={resolve.isPending}>
            Mark as resolved
          </Button>
        </>
      }
    >
      <form id="resolve-form" onSubmit={submit} noValidate>
        <Textarea label="Resolution note" error={form.formState.errors.resolutionNote?.message} placeholder="What was fixed or replaced?" {...form.register('resolutionNote')} />
      </form>
    </Dialog>
  );
}
