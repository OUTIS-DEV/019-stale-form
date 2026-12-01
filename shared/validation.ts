import { EDITABLE_FIELDS, type CustomerChanges } from './types';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+() -]{6,20}$/;

export type Validation = { ok: true; changes: CustomerChanges } | { ok: false; code: string; message: string };

/** Checks a PATCH body. Only the editable fields are accepted; all of them are optional. */
export function validateChanges(body: unknown): Validation {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, code: 'invalid_body', message: 'Send the changed fields as a JSON object.' };
  }
  const input = body as Record<string, unknown>;
  const unknownField = Object.keys(input).find((key) => !(EDITABLE_FIELDS as readonly string[]).includes(key));
  if (unknownField) {
    return { ok: false, code: 'unknown_field', message: `"${unknownField}" cannot be changed here.` };
  }
  for (const field of EDITABLE_FIELDS) {
    if (input[field] !== undefined && typeof input[field] !== 'string') {
      return { ok: false, code: `invalid_${field}`, message: `${field} must be text.` };
    }
  }
  const changes = input as CustomerChanges;
  if (changes.name !== undefined && (!changes.name.trim() || changes.name.length > 80)) {
    return { ok: false, code: 'invalid_name', message: 'Business names are 1 to 80 characters.' };
  }
  if (changes.email !== undefined && !EMAIL.test(changes.email.trim())) {
    return { ok: false, code: 'invalid_email', message: 'Enter an email address like orders@example.co.uk.' };
  }
  if (changes.phone !== undefined && changes.phone.trim() && !PHONE.test(changes.phone.trim())) {
    return { ok: false, code: 'invalid_phone', message: 'Phone numbers use digits, spaces, + and brackets only.' };
  }
  if (changes.deliveryNotes !== undefined && changes.deliveryNotes.length > 500) {
    return { ok: false, code: 'invalid_delivery_notes', message: 'Delivery notes are up to 500 characters.' };
  }
  return {
    ok: true,
    changes: Object.fromEntries(
      Object.entries(changes).map(([field, value]) => [field, field === 'deliveryNotes' ? value : (value as string).trim()]),
    ) as CustomerChanges,
  };
}
