import { useSuspenseQuery } from '@tanstack/react-query';
import { customersQuery } from '../api/queries';

export function useCustomers() {
  return useSuspenseQuery(customersQuery).data;
}
