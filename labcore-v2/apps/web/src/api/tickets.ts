import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AssignTicketInput,
  FaultTicketDTO,
  Paginated,
  ResolveTicketInput,
  TicketQuery,
} from '@labcore/shared';
import { apiFetch } from './client';
import { invalidateData } from './keys';

type ListParams = Partial<Pick<TicketQuery, 'status' | 'priority' | 'assignedTo' | 'page' | 'pageSize'>>;

export function useTickets(params: ListParams) {
  return useQuery({
    queryKey: ['tickets', 'list', params],
    queryFn: () => apiFetch<Paginated<FaultTicketDTO>>('/tickets', { query: params }),
    placeholderData: keepPreviousData,
  });
}

function useAction<TVars, TRes>(fn: (vars: TVars) => Promise<TRes>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => invalidateData(qc) });
}

export const useAssignTicket = () =>
  useAction(({ id, body }: { id: number; body: AssignTicketInput }) =>
    apiFetch<FaultTicketDTO>(`/tickets/${id}/assign`, { method: 'POST', body }),
  );

export const useStartTicket = () =>
  useAction((id: number) => apiFetch<FaultTicketDTO>(`/tickets/${id}/start`, { method: 'POST' }));

export const useResolveTicket = () =>
  useAction(({ id, body }: { id: number; body: ResolveTicketInput }) =>
    apiFetch<FaultTicketDTO>(`/tickets/${id}/resolve`, { method: 'POST', body }),
  );
