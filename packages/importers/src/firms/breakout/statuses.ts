// The three account statuses the dashboard names.
export const BREACHED = 'BREACHED';
export const PASSED = 'PASSED';
export const FINISHED_STATUSES: readonly string[] = [BREACHED, PASSED];

// The payout statuses the dashboard names. Only these three mean the money moved.
export const PAID_PAYOUTS: readonly string[] = ['COMPLETED', 'APPROVED', 'PAID'];
export const REJECTED_PAYOUTS: readonly string[] = ['REJECTED', 'REJECTING', 'FAILED', 'CANCELLED', 'WALLET REJECTED'];
