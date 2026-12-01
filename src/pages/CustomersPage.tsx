import { useEffect, useState } from 'react';
import type { Customer } from '../../shared/types';
import { fetchCustomers } from '../api/customers';
import { CustomerForm } from '../components/CustomerForm';
import { CustomerList } from '../components/CustomerList';

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCustomers()
      .then((list) => {
        if (cancelled) return;
        setCustomers(list);
        setSelectedId(list[0]?.id ?? null);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : String(error));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleSaved(saved: Customer) {
    setCustomers((list) => list?.map((customer) => (customer.id === saved.id ? saved : customer)) ?? null);
  }

  if (loadError) return <div className="page"><p role="alert" className="error">{loadError}</p></div>;
  if (!customers) return <div className="page"><p className="muted">Loading customers…</p></div>;

  const selected = customers.find((customer) => customer.id === selectedId) ?? null;

  return (
    <div className="page">
      <h1>Customers</h1>
      <div className="layout">
        <CustomerList customers={customers} selectedId={selectedId} onSelect={setSelectedId} />
        {selected
          ? <CustomerForm customer={selected} onSaved={handleSaved} />
          : <p className="card muted">Pick a customer to edit their details.</p>}
      </div>
    </div>
  );
}
