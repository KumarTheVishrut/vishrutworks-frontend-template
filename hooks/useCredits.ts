// hooks/useCredits.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api-client';

export interface Credits {
  balance: number;
  plan: string;
}

export const useCredits = () => {
  return useQuery<Credits>({
    queryKey: ['credits'],
    queryFn: async () => {
      const { data } = await apiClient.get('/user/credits');
      return data;
    },
    staleTime: 30_000,
  });
};
