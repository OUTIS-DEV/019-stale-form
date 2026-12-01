import type { Customer } from '../../shared/types';
import { TierBadge } from './TierBadge';

type Props = {
  customers: Customer[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function CustomerList({ customers, selectedId, onSelect }: Props) {
  return (
    <nav className="card customer-list" aria-label="Customers">
      <ul>
        {customers.map((customer) => (
          <li key={customer.id}>
            <button
              type="button"
              aria-pressed={customer.id === selectedId}
              className={customer.id === selectedId ? 'selected' : undefined}
              onClick={() => onSelect(customer.id)}
            >
              <span className="customer-name">{customer.name}</span>
              <span className="muted small">{customer.accountNumber}</span>
              <TierBadge tier={customer.tier} />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
