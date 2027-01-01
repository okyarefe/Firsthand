import type {
  Customer,
  CustomerDetails,
  Question,
  Recording,
  Request,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL;

// JSON has no dates, so the API sends them as text.
type Json<T> = {
  [Key in keyof T]: T[Key] extends Date
    ? string
    : T[Key] extends Date | null
      ? string | null
      : T[Key] extends (infer Item)[]
        ? Json<Item>[]
        : T[Key];
};

async function callApi<T>(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  body?: object,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include',
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${method} ${path} failed: ${response.status}`);
  }
  return response.json();
}

function toDate(text: string | null) {
  return text === null ? null : new Date(text);
}

function toCustomer(json: Json<Customer>): Customer {
  return { ...json, createdAt: new Date(json.createdAt) };
}

function toRecording(json: Json<Recording>): Recording {
  return {
    ...json,
    uploadedAt: new Date(json.uploadedAt),
    watchedAt: toDate(json.watchedAt),
  };
}

function toQuestion(json: Json<Question>): Question {
  return {
    ...json,
    createdAt: new Date(json.createdAt),
    recordings: json.recordings.map(toRecording),
  };
}

function toRequest(json: Json<Request>): Request {
  return {
    ...json,
    turnedOffAt: toDate(json.turnedOffAt),
    createdAt: new Date(json.createdAt),
    questions: json.questions.map(toQuestion),
  };
}

export async function fetchCustomers() {
  const customers = await callApi<Json<Customer>[]>('GET', '/customers');
  return customers.map(toCustomer);
}

export async function fetchRequests() {
  const requests = await callApi<Json<Request>[]>('GET', '/requests');
  return requests.map(toRequest);
}

export async function createCustomer(details: CustomerDetails) {
  return toCustomer(await callApi('POST', '/customers', details));
}

export async function createRequest(request: {
  customerId: string;
  question: string;
}) {
  return toRequest(await callApi('POST', '/requests', request));
}

export async function updateRequest({
  id,
  active,
}: {
  id: string;
  active: boolean;
}) {
  await callApi('PATCH', `/requests/${id}`, { active });
}
