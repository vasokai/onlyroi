export const TABS = {
  readMe: 'Read me',
  summary: 'Summary',
  monthly: 'Monthly',
  byFirm: 'By firm',
  challenges: 'Challenges',
  accounts: 'Accounts',
  payouts: 'Payouts',
  trades: 'Trades',
} as const;

export const BACKUP_TABS = {
  info: 'Backup info',
  records: 'Backup records',
  settled: 'Backup settled',
  corrections: 'Backup corrections',
  connections: 'Backup connections',
} as const;

export const SUMMARY_LABELS = {
  payoutsReceived: 'Payouts received (money actually paid to the trader)',
  feesPaid: 'Challenge fees paid',
  net: 'Net result (payouts received minus challenge fees paid)',
  roi: 'ROI percent (net result divided by challenge fees paid)',
  payoutsPending: 'Payouts requested but not yet paid',
  challengeCount: 'Challenges bought',
  feesUnknownCount: 'Challenges whose fee is not known (left out of fees paid)',
  payoutCount: 'Payouts received (count)',
  tradeCount: 'Trades',
} as const;

export const README = [
  'Only ROI: a full export of one trader’s prop firm history.',
  'It was made by the Only ROI browser extension from data kept in the trader’s own browser.',
  '',
  'All money is in US dollars. All times are UTC, written as ISO 8601.',
  'An empty cell means the firm did not report that value.',
  '',
  'Tabs to read:',
  'Summary: the worked-out totals. Start here.',
  'Monthly: one row per month. netResult = payoutsReceived - feesPaid. tradingProfitOrLoss is profit inside the accounts, which is not cash until a payout.',
  'By firm: the same totals for each prop firm.',
  'Challenges: one row per challenge bought. feePaid is what it cost; feeSource says whether the firm reported it, it was estimated, or the trader typed it in.',
  'Accounts: one row per trading account. A challenge moves through several accounts as it passes phases; nextAccountId links one to the next.',
  'Payouts: one row per payout. amountReceived is what the trader was paid: amountListedByFirm times traderSharePercent.',
  'Trades: one row per closed trade. profitOrLoss is the result of the trade. stopLossPrice and takeProfitPrice are price levels, not money.',
  '',
  'The tabs whose names start with "Backup" hold the same history in the form the extension restores from.',
  'Leave them as they are if this file may be used to restore.',
  '',
  'Never in this file, because the extension never keeps them: passwords, card or bank details, payout wallet addresses.',
] as const;
