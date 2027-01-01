import { useMutation, useQueryClient } from '@tanstack/react-query';
import { requestsQuery } from '../api/queries';
import { createRequest } from '../api/requests.api';

export function useCreateRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createRequest,
    onSuccess: () => queryClient.invalidateQueries(requestsQuery),
  });
}
