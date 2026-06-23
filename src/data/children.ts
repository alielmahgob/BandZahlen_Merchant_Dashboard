import type { Child } from '@/types';

/**
 * Mock children used to simulate the wristband verification step.
 * Only minimal, non-sensitive fields are kept — see the Child type.
 */
export const MOCK_CHILDREN: Child[] = [
  { id: 'c1', displayName: 'Mia K.', classYear: 'Year 4 · Class 4B', bandStatus: 'active', paymentRuleStatus: 'allowed', balanceStatus: 'sufficient' },
  { id: 'c2', displayName: 'Leon', classYear: 'Year 6 · Class 6A', bandStatus: 'active', paymentRuleStatus: 'allowed', balanceStatus: 'sufficient' },
  { id: 'c3', displayName: 'Sophie', classYear: 'Year 3 · Class 3C', bandStatus: 'active', paymentRuleStatus: 'allowed', balanceStatus: 'sufficient' },
  { id: 'c4', displayName: 'Noah B.', classYear: 'Year 5 · Class 5A', bandStatus: 'active', paymentRuleStatus: 'allowed', balanceStatus: 'sufficient' },
];

/** Pick a child deterministically so the demo feels varied but reproducible. */
export function pickChild(seed: number): Child {
  return MOCK_CHILDREN[seed % MOCK_CHILDREN.length];
}
