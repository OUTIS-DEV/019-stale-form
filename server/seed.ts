import type { Customer } from '../shared/types.js';

const SEEDED_AT = '2028-03-01T09:00:00.000Z';

/** The four trade customers every fresh start begins with. */
export function seedCustomers(): Customer[] {
  return [
    {
      id: 'c_1001',
      accountNumber: 'NP-1001',
      tier: 'Key account',
      name: 'Marlow Fresh Foods',
      email: 'accounts@marlowfresh.example',
      phone: '0161 496 0732',
      deliveryNotes: 'Loading bay at the rear. Deliver before 7am.',
      updatedAt: SEEDED_AT,
    },
    {
      id: 'c_1002',
      accountNumber: 'NP-1002',
      tier: 'Wholesale',
      name: 'Hollin & Daughters',
      email: 'orders@hollin.example',
      phone: '0113 496 0185',
      deliveryNotes: 'Ring the bell twice; the shop is upstairs.',
      updatedAt: SEEDED_AT,
    },
    {
      id: 'c_1003',
      accountNumber: 'NP-1003',
      tier: 'Trade',
      name: 'The Copper Kettle Café',
      email: 'hello@copperkettle.example',
      phone: '0117 496 0451',
      deliveryNotes: '',
      updatedAt: SEEDED_AT,
    },
    {
      id: 'c_1004',
      accountNumber: 'NP-1004',
      tier: 'Trade',
      name: 'Ashby Street Deli',
      email: 'deli@ashbystreet.example',
      phone: '020 7946 0928',
      deliveryNotes: 'Closed on Mondays.',
      updatedAt: SEEDED_AT,
    },
  ];
}
