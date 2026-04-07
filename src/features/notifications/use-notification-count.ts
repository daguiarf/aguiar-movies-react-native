import { useQuery } from '@tanstack/react-query';
import { getNotificationCount } from '@/api/notifications';

export function useNotificationCount() {
  return useQuery({
    queryKey: ['notifications', 'count'],
    queryFn: getNotificationCount,
    refetchInterval: 30_000,
  });
}
