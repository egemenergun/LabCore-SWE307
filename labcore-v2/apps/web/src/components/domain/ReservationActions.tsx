/** Owner: Emin İbrahimoğlu (Frontend) */
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Check, Undo2, X } from 'lucide-react';
import {
  TICKET_PRIORITIES,
  rejectReservationSchema,
  returnReservationSchema,
  type RejectReservationInput,
  type ReservationDTO,
  type TicketPriority,
} from '@labcore/shared';
import {
  useApproveReservation,
  useCancelReservation,
  useRejectReservation,
  useReturnReservation,
} from '../../api/reservations';
import { useCurrentUser } from '../../auth/AuthProvider';
import { reportError, zodFieldErrors } from '../../lib/forms';
import { canReservation } from '../../lib/permissions';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Dialog } from '../ui/Dialog';
import { Select, Textarea } from '../ui/Field';
import { RowActions } from '../ui/Table';

type Modal = 'cancel' | 'approve' | 'reject' | 'return' | null;

/** Role- and status-aware action buttons for one reservation, with their dialogs. */
export function ReservationActions({ reservation: r }: { reservation: ReservationDTO }) {
  const { role } = useCurrentUser();
  const [modal, setModal] = useState<Modal>(null);
  const close = () => setModal(null);
  const cancel = useCancelReservation();
  const approve = useApproveReservation();

  const canCancel = canReservation(role, 'cancel', r.status);
  const canApprove = canReservation(role, 'approve', r.status);
  const canReject = canReservation(role, 'reject', r.status);
  const canReturn = canReservation(role, 'return_ok', r.status);
  if (!canCancel && !canApprove && !canReject && !canReturn) return null;

  const label = `${r.equipment.assetCode} · ${r.equipment.name}`;

  return (
    <RowActions>
      {canCancel && (
        <Button size="sm" variant="secondary" onClick={() => setModal('cancel')}>
          <X className="size-3.5" /> Cancel
        </Button>
      )}
      {canApprove && (
        <Button size="sm" onClick={() => setModal('approve')}>
          <Check className="size-3.5" /> Approve
        </Button>
      )}
      {canReject && (
        <Button size="sm" variant="secondary" onClick={() => setModal('reject')}>
          Reject
        </Button>
      )}
      {canReturn && (
        <Button size="sm" onClick={() => setModal('return')}>
          <Undo2 className="size-3.5" /> Return
        </Button>
      )}

      <ConfirmDialog
        open={modal === 'cancel'}
        title="Cancel this request?"
        description={`Your pending request for ${label} will be withdrawn and the item becomes available again.`}
        confirmLabel="Cancel request"
        destructive
        loading={cancel.isPending}
        onClose={close}
        onConfirm={() =>
          cancel.mutate(r.id, {
            onSuccess: () => {
              toast.success('Reservation cancelled.');
              close();
            },
            onError: (e) => {
              reportError(e);
              close();
            },
          })
        }
      />
      <ConfirmDialog
        open={modal === 'approve'}
        title="Approve and hand over?"
        description={
          <>
            Approve <strong>{r.user.fullName}</strong>&rsquo;s request for {label}. The equipment is marked as checked out.
          </>
        }
        confirmLabel="Approve"
        loading={approve.isPending}
        onClose={close}
        onConfirm={() =>
          approve.mutate(r.id, {
            onSuccess: () => {
              toast.success(`Approved — ${r.equipment.name} is checked out to ${r.user.fullName}.`);
              close();
            },
            onError: (e) => {
              reportError(e);
              close();
            },
          })
        }
      />
      <RejectDialog reservation={r} open={modal === 'reject'} onClose={close} />
      <ReturnDialog reservation={r} open={modal === 'return'} onClose={close} />
    </RowActions>
  );
}

function RejectDialog({ reservation: r, open, onClose }: { reservation: ReservationDTO; open: boolean; onClose: () => void }) {
  const reject = useRejectReservation();
  const form = useForm<RejectReservationInput>({ resolver: zodResolver(rejectReservationSchema), defaultValues: { reason: '' } });
  const { errors } = form.formState;

  function close() {
    form.reset();
    onClose();
  }
  const submit = form.handleSubmit((body) =>
    reject.mutate(
      { id: r.id, body },
      {
        onSuccess: () => {
          toast.success('Request rejected.');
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
      title="Reject request"
      description={`${r.user.fullName} · ${r.equipment.assetCode} ${r.equipment.name}`}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={reject.isPending}>
            Back
          </Button>
          <Button variant="danger" type="submit" form="reject-form" loading={reject.isPending}>
            Reject request
          </Button>
        </>
      }
    >
      <form id="reject-form" onSubmit={submit} noValidate>
        <Textarea label="Reason (shown to the student)" error={errors.reason?.message} placeholder="e.g. Device is reserved for the exam week" {...form.register('reason')} />
      </form>
    </Dialog>
  );
}

function ReturnDialog({ reservation: r, open, onClose }: { reservation: ReservationDTO; open: boolean; onClose: () => void }) {
  const ret = useReturnReservation();
  const [condition, setCondition] = useState<'ok' | 'faulty'>('ok');
  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function close() {
    setCondition('ok');
    setIssue('');
    setPriority('medium');
    setErrors({});
    onClose();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = returnReservationSchema.safeParse(
      condition === 'ok' ? { condition } : { condition, issueDescription: issue, priority },
    );
    if (!parsed.success) {
      setErrors(zodFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    ret.mutate(
      { id: r.id, body: parsed.data },
      {
        onSuccess: ({ ticket }) => {
          if (ticket) {
            toast.success(
              `Fault ticket #${ticket.id} created and assigned to ${ticket.assignedTo?.fullName ?? 'no technician yet'}. ${r.equipment.name} is now under maintenance.`,
              { duration: 8000 },
            );
          } else {
            toast.success(`${r.equipment.name} returned in good condition and is available again.`);
          }
          close();
        },
        onError: (err) => reportError(err),
      },
    );
  }

  const options = [
    { value: 'ok', title: 'Returned OK', hint: 'Equipment is available again.' },
    { value: 'faulty', title: 'Faulty', hint: 'Locks the item and opens a fault ticket.' },
  ] as const;

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Return inspection"
      description={`${r.equipment.assetCode} ${r.equipment.name} · borrowed by ${r.user.fullName}`}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={ret.isPending}>
            Back
          </Button>
          <Button type="submit" form="return-form" variant={condition === 'faulty' ? 'danger' : 'primary'} loading={ret.isPending}>
            {condition === 'faulty' ? 'Report fault & return' : 'Confirm return'}
          </Button>
        </>
      }
    >
      <form id="return-form" onSubmit={submit} noValidate className="space-y-4">
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium text-slate-700">Condition on return</legend>
          {options.map((o) => (
            <label
              key={o.value}
              className={`flex cursor-pointer gap-3 rounded-xl border p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
                condition === o.value ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input type="radio" name="condition" value={o.value} checked={condition === o.value} onChange={() => setCondition(o.value)} className="mt-1 accent-brand-600" />
              <span>
                <span className="block text-sm font-medium text-slate-900">{o.title}</span>
                <span className="block text-xs text-slate-500">{o.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {condition === 'faulty' && (
          <>
            <Textarea label="Issue description" value={issue} onChange={(e) => setIssue(e.target.value)} error={errors.issueDescription} placeholder="What is wrong with the device?" />
            <Select label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} error={errors.priority}>
              {TICKET_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </option>
              ))}
            </Select>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              The ticket is assigned automatically to the technician with the fewest open tickets.
            </p>
          </>
        )}
      </form>
    </Dialog>
  );
}
