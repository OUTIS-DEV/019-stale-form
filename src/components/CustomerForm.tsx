import { useState, type FormEvent } from 'react';
import type { Customer, CustomerDetails } from '../../shared/types';
import { saveCustomer } from '../api/customers';
import { formatUpdatedAt } from '../lib/dates';
import { TierBadge } from './TierBadge';

type Props = {
  customer: Customer;
  onSaved: (customer: Customer) => void;
};

type Message = { kind: 'saved' | 'error'; text: string };

/** The edit form for one customer. Staff change the fields, then press Save. */
export function CustomerForm({ customer, onSaved }: Props) {
  // The form keeps its own draft so typing does not touch the list until Save.
  const [draft, setDraft] = useState<CustomerDetails>({
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    deliveryNotes: customer.deliveryNotes,
  });
  const [message, setMessage] = useState<Message | null>(null);
  const [saving, setSaving] = useState(false);

  function change(field: keyof CustomerDetails, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const saved = await saveCustomer(customer.id, draft);
      onSaved(saved);
      setMessage({ kind: 'saved', text: 'Saved.' });
    } catch (error) {
      setMessage({ kind: 'error', text: error instanceof Error ? error.message : String(error) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card customer-form" aria-label="Customer details" onSubmit={(event) => void handleSubmit(event)}>
      <div className="form-header">
        <h2>{customer.name}</h2>
        <p className="muted small">
          Account {customer.accountNumber} · <TierBadge tier={customer.tier} /> · Last updated {formatUpdatedAt(customer.updatedAt)}
        </p>
      </div>
      <label>
        Business name
        <input value={draft.name} maxLength={80} required onChange={(event) => change('name', event.target.value)} />
      </label>
      <label>
        Email
        <input type="email" value={draft.email} required onChange={(event) => change('email', event.target.value)} />
      </label>
      <label>
        Phone
        <input type="tel" value={draft.phone} onChange={(event) => change('phone', event.target.value)} />
      </label>
      <label>
        Delivery notes
        <textarea value={draft.deliveryNotes} rows={3} maxLength={500} onChange={(event) => change('deliveryNotes', event.target.value)} />
      </label>
      <div className="form-actions">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={message.kind}>{message.text}</p>}
      </div>
    </form>
  );
}
