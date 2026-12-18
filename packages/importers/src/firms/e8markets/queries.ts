export interface Operation {
  name: string;
  /** The field under `data` that holds `{ nodes, totalRows }`. */
  root: string;
  step: string;
  query: string;
}

const list = (name: string, root: string, filterType: string, nodes: string) =>
  `query ${name}($filter: ${filterType}, $pagination: PaginationArg, $sort: [SortArg]) { ` +
  `${root}(filter: $filter, pagination: $pagination, sort: $sort) { nodes { ${nodes} } totalRows } }`;

// Asks only for what the results are worked out from, and for no credentials.
export const GET_ACCOUNTS: Operation = {
  name: 'getAccounts',
  root: 'accounts',
  step: 'accounts',
  query: list(
    'getAccounts',
    'accounts',
    'AccountEntityFilterInput',
    'id account_id account_type_name account_subtype_name start_datetime end_datetime close_datetime ' +
      'initial_deposit balance state fail_reasons created_at',
  ),
};

export const GET_TRADE_HISTORY: Operation = {
  name: 'getTradeHistory',
  root: 'trade_history',
  step: 'trades',
  query: list(
    'getTradeHistory',
    'trade_history',
    'TradeHistoryEntityFilterInput',
    'id trade_id open_datetime volume symbol open_price stop_loss take_profit close_datetime close_price ' +
      'swap commission profit type',
  ),
};

const ORDER_SELECTION =
  'id order_number payment_datetime state price item_description order_type product { account_type } created_at';

const ordersQuery = (accounts: string): Operation => ({
  name: 'getOrders',
  root: 'orders',
  step: 'orders',
  query: list('getOrders', 'orders', 'OrderEntityFilterInput', `${ORDER_SELECTION} accounts { ${accounts} }`),
});

// `account_id` ties an order to its accounts; the dashboard itself asks only for `account_type_name` there.
export const GET_ORDERS = ordersQuery('account_id account_type_name');
/** The selection exactly as the dashboard sends it, for when the server refuses our added field. */
export const GET_ORDERS_AS_PAGE = ordersQuery('account_type_name');

export const GET_WITHDRAWALS: Operation = {
  name: 'getWithdrawals',
  root: 'withdrawals',
  step: 'payouts',
  query: list(
    'getWithdrawals',
    'withdrawals',
    'WithdrawalEntityFilterInput',
    'id withdrawal_datetime completed fully_completed requested_amount amount profit_share ' +
      'account { account_id } decline_reason created_at',
  ),
};
