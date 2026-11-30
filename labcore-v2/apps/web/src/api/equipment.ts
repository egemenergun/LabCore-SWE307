import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateEquipmentInput,
  EquipmentDTO,
  EquipmentDetailDTO,
  EquipmentQuery,
  Paginated,
  UpdateEquipmentInput,
} from '@labcore/shared';
import { apiFetch } from './client';
import { invalidateData } from './keys';

type ListParams = Partial<Pick<EquipmentQuery, 'q' | 'status' | 'category' | 'page' | 'pageSize'>>;

export function useEquipmentList(params: ListParams) {
  return useQuery({
    queryKey: ['equipment', 'list', params],
    queryFn: () => apiFetch<Paginated<EquipmentDTO>>('/equipment', { query: params }),
    placeholderData: keepPreviousData,
  });
}

export function useEquipmentCategories() {
  return useQuery({
    queryKey: ['equipment', 'categories'],
    queryFn: async () => (await apiFetch<{ categories: string[] }>('/equipment/categories')).categories,
  });
}

export function useEquipmentDetail(id: number) {
  return useQuery({
    queryKey: ['equipment', 'detail', id],
    queryFn: () => apiFetch<EquipmentDetailDTO>(`/equipment/${id}`),
  });
}

export function useCreateEquipment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateEquipmentInput) => apiFetch<EquipmentDTO>('/equipment', { method: 'POST', body }),
    onSuccess: () => invalidateData(qc),
  });
}

export function useUpdateEquipment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateEquipmentInput }) =>
      apiFetch<EquipmentDTO>(`/equipment/${id}`, { method: 'PATCH', body }),
    onSuccess: () => invalidateData(qc),
  });
}

export function useRetireEquipment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiFetch<EquipmentDTO>(`/equipment/${id}/retire`, { method: 'POST' }),
    onSuccess: () => invalidateData(qc),
  });
}
