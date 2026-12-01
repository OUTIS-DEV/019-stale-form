import type { ApiError, Customer, CustomerChanges } from '../../shared/types';

const NETWORK_MESSAGE = "We couldn't reach the server. Check your connection and try again.";

async function request<T>(path: string, init: RequestInit | undefined, fallback: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new Error(NETWORK_MESSAGE);
  }
  const body = (await response.json().catch(() => null)) as (T & Partial<ApiError>) | null;
  if (!response.ok) throw new Error(body?.message ?? `${fallback} (HTTP ${response.status}).`);
  return body as T;
}

export async function fetchCustomers(): Promise<Customer[]> {
  const body = await request<{ customers: Customer[] }>('/api/customers', undefined, 'Could not load customers');
  return body.customers;
}

/** Saves the edited fields of one customer and returns the stored record. */
export async function saveCustomer(id: string, changes: CustomerChanges): Promise<Customer> {
  const body = await request<{ customer: Customer }>(
    `/api/customers/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(changes),
    },
    'Could not save the customer',
  );
  return body.customer;
}
