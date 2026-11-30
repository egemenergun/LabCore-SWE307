/** Owner: Emin İbrahimoğlu (Frontend) */
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Info } from 'lucide-react';
import { BUSINESS_RULES, createReservationSchema, type EquipmentDTO } from '@labcore/shared';
import { useCreateReservation } from '../../api/reservations';
import { useReservations } from '../../api/reservations';
import { daysFromNow, endOfDayIso, toDateInput } from '../../lib/format';
import { reportError } from '../../lib/forms';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Input, Textarea } from '../ui/Field';

const { DEFAULT_LOAN_DAYS, MAX_LOAN_DAYS, MAX_ACTIVE_RESERVATIONS_PER_STUDENT: MAX_ACTIVE } = BUSINESS_RULES;

const formSchema = z.object({
  purpose: createReservationSchema.shape.purpose,
  dueDate: z
    .string()
    .min(1, 'Choose a due date')
    .refine((v) => v >= toDateInput(new Date()), 'Due date cannot be in the past')
    .refine((v) => v <= toDateInput(daysFromNow(MAX_LOAN_DAYS)), `Loans are limited to ${MAX_LOAN_DAYS} days`),
});
type FormValues = z.infer<typeof formSchema>;

export function RequestDialog({ equipment, open, onClose }: { equipment: EquipmentDTO | null; open: boolean; onClose: () => void }) {
  const create = useCreateReservation();
  const active = useReservations({ view: 'active', pageSize: 1 }, open);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { purpose: '', dueDate: toDateInput(daysFromNow(DEFAULT_LOAN_DAYS)) },
  });
  const { errors } = form.formState;

  function close() {
    form.reset({ purpose: '', dueDate: toDateInput(daysFromNow(DEFAULT_LOAN_DAYS)) });
    onClose();
  }

  const submit = form.handleSubmit((v) => {
    if (!equipment) return;
    // Never ask for more than MAX_LOAN_DAYS from "now" (the last allowed day ends before the limit).
    const limit = daysFromNow(MAX_LOAN_DAYS).getTime() - 60_000;
    const dueAt = new Date(Math.min(new Date(endOfDayIso(v.dueDate)).getTime(), limit)).toISOString();
    create.mutate(
      { equipmentId: equipment.id, purpose: v.purpose, dueAt },
      {
        onSuccess: () => {
          toast.success(`Request sent for ${equipment.name}. Lab staff will review it.`);
          close();
        },
        onError: (e) => reportError(e, form.setError),
      },
    );
  });

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Request equipment"
      description={equipment ? `${equipment.assetCode} · ${equipment.name} — ${equipment.labLocation}` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={create.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="request-form" loading={create.isPending}>
            Send request
          </Button>
        </>
      }
    >
      <form id="request-form" onSubmit={submit} noValidate className="space-y-4">
        <Textarea label="Purpose" error={errors.purpose?.message} placeholder="e.g. IoT sensor prototype for the SWE307 term project" {...form.register('purpose')} />
        <Input
          label="Due date"
          type="date"
          min={toDateInput(new Date())}
          max={toDateInput(daysFromNow(MAX_LOAN_DAYS))}
          error={errors.dueDate?.message}
          hint={`Default is ${DEFAULT_LOAN_DAYS} days, maximum ${MAX_LOAN_DAYS} days.`}
          {...form.register('dueDate')}
        />
        <div className="flex gap-2 rounded-lg bg-brand-50 px-3 py-2.5 text-xs text-brand-800">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            You may hold at most <strong>{MAX_ACTIVE} active reservations</strong> (pending + checked out)
            {active.data ? <> — you currently have <strong>{active.data.total}</strong></> : null}. Overdue equipment must be returned before you can request more.
          </p>
        </div>
      </form>
    </Dialog>
  );
}
