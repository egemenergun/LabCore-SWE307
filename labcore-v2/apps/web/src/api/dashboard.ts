import { useQuery } from '@tanstack/react-query';
import type { DashboardStatsDTO } from '@labcore/shared';
import { apiFetch } from './client';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => apiFetch<DashboardStatsDTO>('/dashboard/stats'),
  });
}
