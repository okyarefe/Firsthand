import type { Request } from '../types';
import { lastActivity } from '../utils/requests';
import { useData } from './useData';

export function useRequests(): Request[] {
  const { customers, requests } = useData();
  const customersById = new Map(customers.map((item) => [item.id, item]));

  return requests
    .flatMap((request) => {
      const customer = customersById.get(request.customerId);
      return customer ? [{ ...request, customer }] : [];
    })
    .sort((a, b) => lastActivity(b).getTime() - lastActivity(a).getTime());
}
