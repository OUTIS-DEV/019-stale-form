export type CustomerTier = 'Trade' | 'Wholesale' | 'Key account';

/** A trade customer as the API stores and returns it. */
export type Customer = {
  id: string;
  accountNumber: string;
  tier: CustomerTier;
  name: string;
  email: string;
  phone: string;
  deliveryNotes: string;
  /** ISO timestamp of the last saved change. */
  updatedAt: string;
};

/** The fields the admin page can edit. */
export const EDITABLE_FIELDS = ['name', 'email', 'phone', 'deliveryNotes'] as const;
export type EditableField = (typeof EDITABLE_FIELDS)[number];
export type CustomerDetails = Pick<Customer, EditableField>;
export type CustomerChanges = Partial<CustomerDetails>;

/** Every error response: `message` is written to be shown to staff as it is. */
export type ApiError = { code: string; message: string };
