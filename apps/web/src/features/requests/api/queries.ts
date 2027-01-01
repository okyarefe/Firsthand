import { queryOptions } from '@tanstack/react-query';
import { fetchCustomers, fetchRequests } from './requests.api';

export const customersQuery = queryOptions({
  queryKey: ['customers'],
  queryFn: fetchCustomers,
});

export const requestsQuery = queryOptions({
  queryKey: ['requests'],
  queryFn: fetchRequests,
  refetchInterval: 30_000, // new videos show up by themselves
});
