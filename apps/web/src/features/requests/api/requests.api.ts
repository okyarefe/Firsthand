import type {
  Customer,
  CustomerDetails,
  Request,
  SavedRequest,
} from '../types';
import { type Data, getStartData, newLink } from './exampleData';

// Works on example data for now. These functions will call the real API.

let data = getStartData();

const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function save(updated: Partial<Data>) {
  data = { ...data, ...updated };
  listeners.forEach((listener) => listener());
}

export function getData() {
  return data;
}

export function createCustomer(details: CustomerDetails) {
  const customer: Customer = {
    ...details,
    id: crypto.randomUUID(),
    createdAt: new Date(),
  };
  save({ customers: [...data.customers, customer] });
  return customer;
}

export function createRequest(customer: Customer, question: string): Request {
  const request: SavedRequest = {
    id: crypto.randomUUID(),
    customerId: customer.id,
    question,
    link: newLink(),
    createdAt: new Date(),
    active: true,
    videos: [],
  };
  save({ requests: [request, ...data.requests] });
  return { ...request, customer };
}

export function updateRequest(updated: Request) {
  save({
    requests: data.requests.map((request) =>
      request.id === updated.id
        ? { ...updated, customerId: updated.customer.id }
        : request,
    ),
  });
}
