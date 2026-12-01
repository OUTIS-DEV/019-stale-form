import type { AddressInfo } from 'node:net';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createApp } from '../server/app';
import { createLogger } from '../server/logger';
import type { Customer, CustomerDetails } from '../shared/types';

export type RunningApi = {
  origin: string;
  logs: string[];
  close: () => Promise<void>;
};

/** Starts the real API on a free port with fresh seed data and a fixed clock. */
export async function startApi(): Promise<RunningApi> {
  const clock = Date.parse('2028-03-14T18:30:00.000Z');
  const logs: string[] = [];
  const server = createApp({ now: () => clock, log: createLogger(() => clock, (line) => logs.push(line)) });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    origin: `http://127.0.0.1:${port}`,
    logs,
    close: () => new Promise((resolve, reject) => {
      if (!server.listening) return resolve();
      server.closeAllConnections();
      server.close((error) => (error ? reject(error) : resolve()));
    }),
  };
}

export type RecordedRequest = { method: string; path: string; body: unknown };

/**
 * Lets the app's relative fetch('/api/...') calls reach the test API, and
 * records every request so tests can check what the page actually sent.
 */
export function routeFetchTo(origin: string, requests: RecordedRequest[] = []): () => void {
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === 'string' && input.startsWith('/')) {
      requests.push({
        method: init?.method ?? 'GET',
        path: input,
        body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
      });
      return realFetch(`${origin}${input}`, init);
    }
    return realFetch(input, init);
  }) as typeof fetch;
  return () => {
    globalThis.fetch = realFetch;
  };
}

export async function getCustomer(api: RunningApi, id: string): Promise<Customer> {
  const response = await fetch(`${api.origin}/api/customers/${id}`);
  return ((await response.json()) as { customer: Customer }).customer;
}

export async function patchCustomer(api: RunningApi, id: string, body: unknown) {
  const response = await fetch(`${api.origin}/api/customers/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

/** The seeded customers, in list order, as a fresh API returns them. */
export const SEEDED = {
  marlow: { id: 'c_1001', name: 'Marlow Fresh Foods', email: 'accounts@marlowfresh.example', phone: '0161 496 0732', deliveryNotes: 'Loading bay at the rear. Deliver before 7am.' },
  hollin: { id: 'c_1002', name: 'Hollin & Daughters', email: 'orders@hollin.example', phone: '0113 496 0185', deliveryNotes: 'Ring the bell twice; the shop is upstairs.' },
  copper: { id: 'c_1003', name: 'The Copper Kettle Café', email: 'hello@copperkettle.example', phone: '0117 496 0451', deliveryNotes: '' },
  ashby: { id: 'c_1004', name: 'Ashby Street Deli', email: 'deli@ashbystreet.example', phone: '020 7946 0928', deliveryNotes: 'Closed on Mondays.' },
} satisfies Record<string, CustomerDetails & { id: string }>;

/** The edit form, as staff see it. */
export function form() {
  return within(screen.getByRole('form', { name: 'Customer details' }));
}

/** What the four fields currently show. */
export function formValues(): CustomerDetails {
  const f = form();
  return {
    name: (f.getByLabelText('Business name') as HTMLInputElement).value,
    email: (f.getByLabelText('Email') as HTMLInputElement).value,
    phone: (f.getByLabelText('Phone') as HTMLInputElement).value,
    deliveryNotes: (f.getByLabelText('Delivery notes') as HTMLTextAreaElement).value,
  };
}

/** Clicks a customer in the list by its account number (names can change). */
export async function pickCustomer(accountNumber: string) {
  const list = within(screen.getByRole('navigation', { name: 'Customers' }));
  await userEvent.click(list.getByRole('button', { name: new RegExp(accountNumber) }));
}

/** Replaces the text of one field. */
export async function retype(label: string, value: string) {
  const field = form().getByLabelText(label);
  await userEvent.clear(field);
  if (value) await userEvent.type(field, value);
}

export function details({ name, email, phone, deliveryNotes }: CustomerDetails): CustomerDetails {
  return { name, email, phone, deliveryNotes };
}
