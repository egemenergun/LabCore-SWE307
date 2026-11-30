/** Owner: Emin İbrahimoğlu (Frontend) */
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Plus, Users } from 'lucide-react';
import { ROLES, ROLE_LABELS, createUserSchema, type Role, type UserDTO } from '@labcore/shared';
import { useCreateUser, useUpdateUser, useUsers } from '../api/users';
import { useCurrentUser } from '../auth/AuthProvider';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { DataState } from '../components/ui/DataState';
import { Dialog } from '../components/ui/Dialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Input, Select } from '../components/ui/Field';
import { PageHeader } from '../components/ui/PageHeader';
import { RowActions, Table, TableWrap, Td, Th, Tr } from '../components/ui/Table';
import { reportError } from '../lib/forms';

const formSchema = createUserSchema.extend({
  studentNo: z.string().trim().regex(/^\d{10}$/, 'Student number must be 10 digits').or(z.literal('')),
});
type FormValues = z.infer<typeof formSchema>;

export function UsersPage() {
  const me = useCurrentUser();
  const q = useUsers();
  const update = useUpdateUser();
  const [creating, setCreating] = useState(false);
  const [toggling, setToggling] = useState<UserDTO | null>(null);

  function changeRole(u: UserDTO, role: Role) {
    update.mutate(
      { id: u.id, body: { role } },
      { onSuccess: () => toast.success(`${u.fullName} is now ${ROLE_LABELS[role]}.`), onError: (e) => reportError(e) },
    );
  }

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Create accounts, change roles and deactivate access."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" /> Create user
          </Button>
        }
      />
      <Card>
        <DataState {...q} isEmpty={q.data?.length === 0} empty={<EmptyState icon={Users} title="No users" />}>
          {q.data && (
            <TableWrap className="rounded-none">
              <Table>
                <thead>
                  <tr>
                    <Th>Name</Th>
                    <Th>E-mail</Th>
                    <Th>Student no.</Th>
                    <Th>Role</Th>
                    <Th>Status</Th>
                    <Th align="right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.map((u) => {
                    const self = u.id === me.id;
                    return (
                      <Tr key={u.id}>
                        <Td className="font-medium text-slate-900">
                          {u.fullName}
                          {self && <span className="ml-2 text-xs font-normal text-slate-400">(you)</span>}
                        </Td>
                        <Td>{u.email}</Td>
                        <Td className="font-mono text-xs">{u.studentNo ?? '—'}</Td>
                        <Td>
                          <select
                            aria-label={`Role of ${u.fullName}`}
                            value={u.role}
                            disabled={self || update.isPending}
                            onChange={(e) => changeRole(u, e.target.value as Role)}
                            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-sm disabled:bg-slate-100 disabled:text-slate-500"
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_LABELS[r]}
                              </option>
                            ))}
                          </select>
                        </Td>
                        <Td>
                          <Badge tone={u.isActive ? 'emerald' : 'slate'}>{u.isActive ? 'Active' : 'Deactivated'}</Badge>
                        </Td>
                        <Td align="right">
                          <RowActions>
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={self || update.isPending}
                              title={self ? 'You cannot deactivate your own account' : undefined}
                              onClick={() => setToggling(u)}
                            >
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </Button>
                          </RowActions>
                        </Td>
                      </Tr>
                    );
                  })}
                </tbody>
              </Table>
            </TableWrap>
          )}
        </DataState>
      </Card>

      <CreateUserDialog open={creating} onClose={() => setCreating(false)} />
      <ConfirmDialog
        open={!!toggling}
        title={toggling?.isActive ? 'Deactivate user?' : 'Activate user?'}
        description={
          toggling?.isActive ? (
            <>
              <strong>{toggling.fullName}</strong> will no longer be able to sign in.
            </>
          ) : (
            <>
              <strong>{toggling?.fullName}</strong> will be able to sign in again.
            </>
          )
        }
        confirmLabel={toggling?.isActive ? 'Deactivate' : 'Activate'}
        destructive={toggling?.isActive}
        loading={update.isPending}
        onClose={() => setToggling(null)}
        onConfirm={() => {
          if (!toggling) return;
          update.mutate(
            { id: toggling.id, body: { isActive: !toggling.isActive } },
            {
              onSuccess: () => {
                toast.success(`${toggling.fullName} ${toggling.isActive ? 'deactivated' : 'activated'}.`);
                setToggling(null);
              },
              onError: (e) => {
                reportError(e);
                setToggling(null);
              },
            },
          );
        }}
      />
    </>
  );
}

function CreateUserDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateUser();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { fullName: '', email: '', password: '', role: 'student', studentNo: '' },
  });
  const { errors } = form.formState;
  const role = form.watch('role');

  // The student number only applies to students; clear it (and its error) when another role is chosen.
  useEffect(() => {
    if (role !== 'student') form.setValue('studentNo', '', { shouldValidate: false });
    form.clearErrors('studentNo');
  }, [role, form]);

  function close() {
    form.reset();
    onClose();
  }
  const submit = form.handleSubmit((v) =>
    create.mutate(
      { ...v, studentNo: role === 'student' && v.studentNo ? v.studentNo : null },
      {
        onSuccess: (u) => {
          toast.success(`${u.fullName} was created as ${ROLE_LABELS[u.role]}.`);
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
      title="Create user"
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={create.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="user-form" loading={create.isPending}>
            Create user
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Input wrapperClassName="sm:col-span-2" label="Full name" error={errors.fullName?.message} {...form.register('fullName')} />
        <Input wrapperClassName="sm:col-span-2" label="E-mail" type="email" autoComplete="off" error={errors.email?.message} {...form.register('email')} />
        <Input label="Initial password" type="password" autoComplete="new-password" error={errors.password?.message} {...form.register('password')} />
        <Select label="Role" error={errors.role?.message} {...form.register('role')}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </Select>
        {role === 'student' && <Input wrapperClassName="sm:col-span-2" label="Student number" inputMode="numeric" maxLength={10} error={errors.studentNo?.message} {...form.register('studentNo')} />}
      </form>
    </Dialog>
  );
}
