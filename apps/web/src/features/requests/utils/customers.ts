import type { Customer, Request } from '../types';
import { countNewVideos, isWaiting, lastActivity } from './requests';

export type CustomerSummary = {
  customer: Customer;
  requests: number;
  newVideos: number;
  waiting: boolean;
  lastActivity: number;
};

export function customerPath(customer: Pick<Customer, 'id'>) {
  return `/customers/${customer.id}`;
}

export function getCustomerLabel({
  name,
  company,
}: Pick<Customer, 'name' | 'company'>) {
  return company ? `${name}, ${company}` : name;
}

export function summarizeCustomers(
  customers: Customer[],
  requests: Request[],
): CustomerSummary[] {
  return customers.map((customer) => {
    const own = requests.filter(
      (request) => request.customer.id === customer.id,
    );
    return {
      customer,
      requests: own.length,
      newVideos: own.reduce(
        (total, request) => total + countNewVideos(request),
        0,
      ),
      waiting: own.some(isWaiting),
      lastActivity: Math.max(
        customer.createdAt.getTime(),
        ...own.map((request) => lastActivity(request).getTime()),
      ),
    };
  });
}

export function sortByNews(customers: CustomerSummary[]) {
  return customers.toSorted(
    (a, b) =>
      Number(b.newVideos > 0) - Number(a.newVideos > 0) ||
      b.lastActivity - a.lastActivity,
  );
}

export function sortByName(customers: Customer[]) {
  return customers.toSorted((a, b) =>
    getCustomerLabel(a).localeCompare(getCustomerLabel(b)),
  );
}

// "Zoe" also finds "Zoë"
function simplify(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function matchesSearch(customer: Customer, search: string) {
  const text = simplify(`${getCustomerLabel(customer)} ${customer.email ?? ''}`);
  return simplify(search)
    .split(/\s+/)
    .every((word) => text.includes(word));
}
