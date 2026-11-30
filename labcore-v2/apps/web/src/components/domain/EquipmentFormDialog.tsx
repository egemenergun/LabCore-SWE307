/** Owner: Emin İbrahimoğlu (Frontend) */
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { createEquipmentSchema, type CreateEquipmentInput, type EquipmentDTO } from '@labcore/shared';
import { useCreateEquipment, useEquipmentCategories, useUpdateEquipment } from '../../api/equipment';
import { reportError } from '../../lib/forms';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Input, Textarea } from '../ui/Field';

const empty: CreateEquipmentInput = { assetCode: '', name: '', category: '', labLocation: '', description: '' };

/** Add (equipment === null) or edit an equipment item. */
export function EquipmentFormDialog({ equipment, open, onClose }: { equipment: EquipmentDTO | null; open: boolean; onClose: () => void }) {
  const create = useCreateEquipment();
  const update = useUpdateEquipment();
  const categories = useEquipmentCategories();
  const form = useForm<CreateEquipmentInput>({ resolver: zodResolver(createEquipmentSchema), defaultValues: empty });
  const { errors } = form.formState;
  const pending = create.isPending || update.isPending;

  useEffect(() => {
    if (open) {
      form.reset(
        equipment
          ? {
              assetCode: equipment.assetCode,
              name: equipment.name,
              category: equipment.category,
              labLocation: equipment.labLocation,
              description: equipment.description ?? '',
            }
          : empty,
      );
    }
  }, [open, equipment, form]);

  const submit = form.handleSubmit((values) => {
    const body = { ...values, description: values.description?.trim() || null };
    const opts = {
      onSuccess: () => {
        toast.success(equipment ? `${values.name} updated.` : `${values.name} added to the catalogue.`);
        onClose();
      },
      onError: (e: unknown) => reportError(e, form.setError),
    };
    if (equipment) update.mutate({ id: equipment.id, body }, opts);
    else create.mutate(body, opts);
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={equipment ? 'Edit equipment' : 'Add equipment'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form="equipment-form" loading={pending}>
            {equipment ? 'Save changes' : 'Add equipment'}
          </Button>
        </>
      }
    >
      <form id="equipment-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Input label="Asset code" placeholder="LAB-113" error={errors.assetCode?.message} {...form.register('assetCode')} />
        <Input label="Name" error={errors.name?.message} {...form.register('name')} />
        <Input label="Category" list="equipment-categories" error={errors.category?.message} {...form.register('category')} />
        <datalist id="equipment-categories">
          {categories.data?.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <Input label="Lab location" error={errors.labLocation?.message} {...form.register('labLocation')} />
        <Textarea wrapperClassName="sm:col-span-2" label="Description (optional)" error={errors.description?.message} {...form.register('description')} />
      </form>
    </Dialog>
  );
}
