import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateReservationInput,
  FaultTicketDTO,
  Paginated,
  RejectReservationInput,
  ReservationDTO,
  ReservationQuery,
  ReturnReservationInput,
} from '@labcore/shared';
import { apiFetch } from './client';
import { invalidateData } from './keys';

type ListParams = Partial<Pick<ReservationQuery, 'status' | 'view' | 'page' | 'pageSize'>>;

export function useReservations(params: ListParams, enabled = true) {
  return useQuery({
    queryKey: ['reservations', 'list', params],
    queryFn: () => apiFetch<Paginated<ReservationDTO>>('/reservations', { query: params }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

function useAction<TVars, TRes>(fn: (vars: TVars) => Promise<TRes>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => invalidateData(qc) });
}

export const useCreateReservation = () =>
  useAction((body: CreateReservationInput) => apiFetch<ReservationDTO>('/reservations', { method: 'POST', body }));

export const useCancelReservation = () =>
  useAction((id: number) => apiFetch<ReservationDTO>(`/reservations/${id}/cancel`, { method: 'POST' }));

export const useApproveReservation = () =>
  useAction((id: number) => apiFetch<ReservationDTO>(`/reservations/${id}/approve`, { method: 'POST' }));

export const useRejectReservation = () =>
  useAction(({ id, body }: { id: number; body: RejectReservationInput }) =>
    apiFetch<ReservationDTO>(`/reservations/${id}/reject`, { method: 'POST', body }),
  );

export const useReturnReservation = () =>
  useAction(({ id, body }: { id: number; body: ReturnReservationInput }) =>
    apiFetch<{ reservation: ReservationDTO; ticket: FaultTicketDTO | null }>(`/reservations/${id}/return`, {
      method: 'POST',
      body,
    }),
  );
