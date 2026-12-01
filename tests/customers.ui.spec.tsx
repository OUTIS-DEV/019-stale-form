// The admin page against the real API. Two tests fail on the starter until the
// bug is fixed.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import {
  details, form, formValues, getCustomer, pickCustomer, retype, routeFetchTo, SEEDED, startApi,
  type RecordedRequest, type RunningApi,
} from './helpers';

let api: RunningApi;
let requests: RecordedRequest[];
let restoreFetch: () => void;
beforeEach(async () => {
  api = await startApi();
  requests = [];
  restoreFetch = routeFetchTo(api.origin, requests);
});
afterEach(async () => {
  restoreFetch();
  await api.close();
});

async function openAdmin() {
  render(<App />);
  await screen.findByRole('heading', { name: 'Customers', level: 1 });
}

const patches = () => requests.filter((request) => request.method === 'PATCH');

describe('customer admin page', () => {
  it('opens on the first customer with their saved details', async () => {
    await openAdmin();

    expect(form().getByRole('heading', { level: 2 })).toHaveTextContent('Marlow Fresh Foods');
    expect(formValues()).toEqual(details(SEEDED.marlow));
  });

  it('saves changes to the first customer', async () => {
    await openAdmin();
    await retype('Phone', '0161 496 0800');
    await userEvent.click(form().getByRole('button', { name: 'Save changes' }));

    expect(await form().findByRole('status')).toHaveTextContent('Saved.');
    expect(patches()).toEqual([
      { method: 'PATCH', path: '/api/customers/c_1001', body: { ...details(SEEDED.marlow), phone: '0161 496 0800' } },
    ]);
    expect(await getCustomer(api, 'c_1001')).toMatchObject({ ...SEEDED.marlow, phone: '0161 496 0800' });
  });

  it('shows the details of the customer you pick', async () => {
    await openAdmin();
    await pickCustomer('NP-1002');

    expect(form().getByRole('heading', { level: 2 })).toHaveTextContent('Hollin & Daughters');
    expect(formValues()).toEqual(details(SEEDED.hollin));
  });

  it('saves the picked customer with their own details', async () => {
    await openAdmin();
    await pickCustomer('NP-1002');
    await retype('Phone', '0113 496 0999');
    await userEvent.click(form().getByRole('button', { name: 'Save changes' }));

    await form().findByRole('status');
    expect(patches()).toEqual([
      { method: 'PATCH', path: '/api/customers/c_1002', body: { ...details(SEEDED.hollin), phone: '0113 496 0999' } },
    ]);
    expect(await getCustomer(api, 'c_1002')).toMatchObject({ ...SEEDED.hollin, phone: '0113 496 0999' });
    expect(await getCustomer(api, 'c_1001')).toMatchObject(SEEDED.marlow);
  });

  it("shows the API's message when an email is refused", async () => {
    await openAdmin();
    await retype('Email', 'accounts@marlowfresh');
    await userEvent.click(form().getByRole('button', { name: 'Save changes' }));

    expect(await form().findByRole('alert')).toHaveTextContent('Enter an email address like orders@example.co.uk.');
    expect(await getCustomer(api, 'c_1001')).toMatchObject(SEEDED.marlow);
  });
});
