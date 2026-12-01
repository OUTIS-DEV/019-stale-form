import { EDITABLE_FIELDS, type Customer, type CustomerChanges } from '../shared/types.js';

export type FieldChange = { field: string; from: string; to: string };

/** In-memory customer records. A restart brings back the seed data. */
export function createCustomerStore(seed: Customer[], now: () => number) {
  const customers = new Map(seed.map((customer) => [customer.id, { ...customer }]));

  return {
    list(): Customer[] {
      return [...customers.values()].map((customer) => ({ ...customer }));
    },

    get(id: string): Customer | undefined {
      const customer = customers.get(id);
      return customer && { ...customer };
    },

    /** Applies the changes and reports which fields actually changed. */
    update(id: string, changes: CustomerChanges): { customer: Customer; changed: FieldChange[] } | undefined {
      const current = customers.get(id);
      if (!current) return undefined;
      const changed: FieldChange[] = [];
      for (const field of EDITABLE_FIELDS) {
        const next = changes[field];
        if (next !== undefined && next !== current[field]) {
          changed.push({ field, from: current[field], to: next });
          current[field] = next;
        }
      }
      if (changed.length) current.updatedAt = new Date(now()).toISOString();
      return { customer: { ...current }, changed };
    },
  };
}

export type CustomerStore = ReturnType<typeof createCustomerStore>;
