import type { CustomerTier } from '../../shared/types';

const TIER_CLASS: Record<CustomerTier, string> = {
  'Key account': 'tier tier-key',
  Wholesale: 'tier tier-wholesale',
  Trade: 'tier',
};

export function TierBadge({ tier }: { tier: CustomerTier }) {
  return <span className={TIER_CLASS[tier]}>{tier}</span>;
}
