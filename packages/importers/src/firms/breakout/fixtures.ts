// Account, order and fill shapes recorded from Breakout on 16 Dec 2026, with invented ids and figures.
// The payout row has the fields the dashboard's own table reads.
export const SECRETS = {
  email: 'trader@example.test',
  firstname: 'Testfirst',
  phone: '+10000000000',
  customer: 'cus_TEST0000',
  affiliate: 'aff_TEST0000',
  password: 'pw_TEST0000',
  wallet: '0xfeedfacefeedfacefeedfacefeedfacefeedface',
} as const;

export const USER_ID = '77777777-0000-4000-8000-000000000077';
export const accountCode = (n: number) => `TEST000${n}AAAABBBB`;
export const dashed = (n: number) => `TEST-000${n}-AAAA-BBBB`;
const day = (n: number) => `2026-07-${String(n).padStart(2, '0')}T10:00:00.000000Z`;

interface AccountOptions {
  status?: string;
  funded?: boolean;
  previous?: string | null;
  balance?: number;
  total?: number;
}

export const orderRow = (n: number, total = 85) => ({
  id: `0d000000-0000-4000-8000-00000000000${n}`,
  short_oid: `X000000${n}`,
  firstname: SECRETS.firstname,
  lastname: 'Testlast',
  email: SECRETS.email,
  phone: SECRETS.phone,
  status: 'COMPLETED',
  platformStatus: 'CREATED',
  productName: '1 Step / Classic',
  productSize: 10000,
  total,
  affiliateCode: SECRETS.affiliate,
  customerId: SECRETS.customer,
  dateCreated: day(n),
  addOns: 'N/A',
});

export const accountRow = (n: number, options: AccountOptions = {}) => {
  const { status = 'ACTIVE', funded = false, previous = null, balance = 9962.3518 } = options;
  return {
    id: `a0000000-0000-4000-8000-00000000000${n}`,
    accountCode: accountCode(n),
    platform: 'BREAKOUT',
    primaryPassword: SECRETS.password,
    firstname: SECRETS.firstname,
    lastname: 'Testlast',
    email: SECRETS.email,
    funded,
    status,
    dateCreated: day(n),
    dateUpdated: '0001-01-01T00:00:00',
    orders: previous ? [] : [orderRow(n, options.total)],
    previousTradingAccountCode: previous,
    customerId: SECRETS.customer,
    accountMetrics: { startingBalance: 10000, currentBalance: balance, accountPnlTotal: balance - 10000 },
  };
};

export const profileRow = (n: number, type = 'EVALUATION', status = 'ACTIVE', phase = '1') => ({
  id: `a0000000-0000-4000-8000-00000000000${n}`,
  accountNumber: accountCode(n),
  accountType: type,
  accountStatus: status,
  accountPhase: phase,
  certificateUrl: '',
  date: day(n),
});

const fill = (tx: string, type: 'buy' | 'sell', price: string, cost: string, fee: string, seconds: number) => ({
  pair: 'XYZ100/USD',
  class: 'external_pair',
  transaction_id: tx,
  order_transaction_id: `O-${tx}`,
  time: `${seconds}.973916`,
  type,
  order_type: 'market',
  price,
  cost,
  fee,
  volume: '3.30870000',
  margin: '8649.12580',
  leverage: '10',
  maker: false,
});

const OPENED = 1782900000;

/** One round trip: a long opened at 26141.47828 and stopped out at 26140.55610, for -37.65 after fees. */
export const roundTrip = (n: number) => [
  {
    ...fill(`XCLOSE${n}`, 'sell', '26140.55610', '86491.25796', '17.29825', OPENED + 3146),
    position_transaction_id: `XOPEN${n}`,
  },
  { ...fill(`XOPEN${n}`, 'buy', '26141.47828', '86494.30918', '17.29886', OPENED), position_status: 'closed' },
];

export const openFill = (n: number) => ({
  ...fill(`XOPEN${n}`, 'sell', '44000.0', '4400.0', '0.88', OPENED),
  position_status: 'open',
});

export const payoutRow = (n: number, account: string, status = 'COMPLETED', amount: unknown = 412.5) => ({
  id: `11110000-0000-4000-8000-00000000000${n}`,
  account,
  amount,
  status,
  dateCreated: day(20 + n),
  network: 'ERC-20',
  wallet: SECRETS.wallet,
});
