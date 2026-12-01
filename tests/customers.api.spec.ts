// The customers API contract. These pass on the starter: keep them passing.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getCustomer, patchCustomer, SEEDED, startApi, type RunningApi } from './helpers';

let api: RunningApi;
beforeEach(async () => { api = await startApi(); });
afterEach(async () => { await api.close(); });

describe('customers API', () => {
  it('lists the four seeded customers in order', async () => {
    const response = await fetch(`${api.origin}/api/customers`);
    const { customers } = await response.json();

    expect(response.status).toBe(200);
    expect(customers.map((customer: { id: string }) => customer.id)).toEqual(['c_1001', 'c_1002', 'c_1003', 'c_1004']);
  });

  it('updates only the customer named in the URL and logs what changed', async () => {
    const { status, body } = await patchCustomer(api, 'c_1002', { phone: '0113 496 0999' });

    expect(status).toBe(200);
    expect(body.customer).toMatchObject({ ...SEEDED.hollin, phone: '0113 496 0999', updatedAt: '2028-03-14T18:30:00.000Z' });
    expect(await getCustomer(api, 'c_1001')).toMatchObject(SEEDED.marlow);
    expect(api.logs).toContain('18:30:00.000 [audit] c_1002 updated: phone "0113 496 0185" -> "0113 496 0999"');
  });

  it('refuses an invalid email with a message staff can read', async () => {
    const { status, body } = await patchCustomer(api, 'c_1003', { email: 'not-an-email' });

    expect(status).toBe(400);
    expect(body).toEqual({ code: 'invalid_email', message: 'Enter an email address like orders@example.co.uk.' });
    expect(await getCustomer(api, 'c_1003')).toMatchObject(SEEDED.copper);
  });

  it('refuses fields that cannot be edited', async () => {
    const { status, body } = await patchCustomer(api, 'c_1004', { accountNumber: 'NP-9999' });

    expect(status).toBe(400);
    expect(body.code).toBe('unknown_field');
  });

  it('answers 404 for an unknown customer', async () => {
    const { status, body } = await patchCustomer(api, 'c_9999', { phone: '0161 496 0000' });

    expect(status).toBe(404);
    expect(body.code).toBe('customer_not_found');
  });
});
