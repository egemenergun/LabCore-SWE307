import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateUserInput, Role, UpdateUserInput, UserDTO } from '@labcore/shared';
import { apiFetch } from './client';
import { invalidateData } from './keys';

export function useUsers(role?: Role, enabled = true) {
  return useQuery({
    queryKey: ['users', 'list', role ?? 'all'],
    queryFn: async () => (await apiFetch<{ items: UserDTO[] }>('/users', { query: { role } })).items,
    enabled,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateUserInput) => apiFetch<UserDTO>('/users', { method: 'POST', body }),
    onSuccess: () => invalidateData(qc),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateUserInput }) =>
      apiFetch<UserDTO>(`/users/${id}`, { method: 'PATCH', body }),
    onSuccess: () => invalidateData(qc),
  });
}
