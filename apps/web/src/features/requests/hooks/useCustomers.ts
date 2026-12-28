import { useData } from './useData';

export function useCustomers() {
  return useData().customers;
}
