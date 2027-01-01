import { useMutation, useQueryClient } from '@tanstack/react-query';
import { requestsQuery } from '../api/queries';
import { updateRequest } from '../api/requests.api';

export function useUpdateRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateRequest,
    onSuccess: () => queryClient.invalidateQueries(requestsQuery),
  });
}
