import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AuditLogDTO, Paginated } from '@labcore/shared';
import { apiFetch } from './client';

type Params = {
  entity?: AuditLogDTO['entity'];
  entityId?: number;
  page?: number;
  pageSize?: number;
};

export function useAuditLogs(params: Params) {
  return useQuery({
    queryKey: ['audit', 'list', params],
    queryFn: () => apiFetch<Paginated<AuditLogDTO>>('/audit-logs', { query: params }),
    placeholderData: keepPreviousData,
  });
}
