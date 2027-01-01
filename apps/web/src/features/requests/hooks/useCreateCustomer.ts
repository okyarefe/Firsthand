import { useMutation, useQueryClient } from '@tanstack/react-query';
import { customersQuery } from '../api/queries';
import { createCustomer } from '../api/requests.api';

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () => queryClient.invalidateQueries(customersQuery),
  });
}
