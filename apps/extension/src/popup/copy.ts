import type { SyncOutcome, SyncRefusal } from '@onlyroi/store';

export const POPUP_COPY = {
  title: 'Only ROI',
  loading: 'Checking this page…',
  crashed: {
    title: 'Something went wrong',
    body: 'This page stopped working. Your data is safe in this browser. Reloading usually fixes it.',
    reload: 'Reload',
  },
  close: 'Close panel',
  connect: {
    button: 'Connect prop firm',
    title: 'Connect a prop firm',
    back: 'Back',
    help: 'Pick a firm to open its dashboard. Log in there, click this icon again and press Sync.',
    helpFullPage:
      'Pick a firm and its dashboard opens. Log in there if you are asked; it is read for you and you are brought back here.',
    search: 'Search by name',
    categoriesLabel: 'Market',
    categories: { cfd: 'CFD', futures: 'Futures', perps: 'Perps' },
    emptyCategory: (category: string) => `No ${category} firms yet.`,
    noMatch: 'No firm matches that search.',
    connected: 'Connected',
    syncing: 'Syncing\u2026',
    beta: 'Beta',
  },
  rail: { label: 'Sections' },
  home: {
    net: 'Net result',
    roi: 'ROI',
    payouts: 'Payouts',
    fees: 'Fees',
    curve: {
      allTime: 'All time',
      label: (since: string) => `Net result over time since ${since}: payouts received minus challenge fees`,
    },
    challenges: 'Challenges bought',
    passRate: 'Pass rate',
    passRates: { phase1: 'Phase 1 passed', phase2: 'Phase 2 passed', overall: 'Reached funded' },
    firmCount: (count: number) => `${count} prop ${count === 1 ? 'firm' : 'firms'} connected`,
    yourFirms: 'Your firms',
    previousFirm: 'Previous firms',
    nextFirm: 'More firms',
    openDashboard: 'Open full dashboard',
    empty: {
      title: 'No prop firm connected yet',
      body: 'Sync a firm to see what it has really cost and paid you.',
      blank: '—',
      done: '(done)',
      onFirm: (firm: string) => `You are on ${firm}`,
      steps: {
        open: 'Open your prop firm and log in',
        sync: 'Press Sync now in this panel',
        see: 'See payouts against fees',
      },
    },
    showcase: {
      title: 'See what prop trading has really paid you',
      body: 'Sync a firm and your payouts, fees and real ROI appear here. One click, nothing to type.',
      onFirm: (firm: string) => `You are on ${firm}. Sync it and your payouts, fees and real ROI appear here.`,
      sync: (firm: string) => `Sync ${firm}`,
      fullPage: 'Open Settings, choose your prop firm, and its history is read for you.',
    },
    open: (firm: string) => `Open ${firm}`,
    resync: (firm: string) => `Sync ${firm} again`,
    resyncing: (firm: string) => `Syncing ${firm}`,
    states: {
      'needs-login': 'Log in to update',
      'importer-broken': 'Being fixed',
      failed: 'Last sync failed',
      'other-login': 'Different login',
    },
  },
  ready: {
    detected: (firm: string) => `${firm} detected`,
    neverSynced: 'Not synced yet',
    lastSynced: (when: string) => `Last synced ${when}`,
    sync: 'Sync now',
    success: 'Sync successful',
  },
  running: {
    title: (firm: string) => `Syncing ${firm}…`,
    starting: 'Getting things ready…',
    steps: {
      orders: 'Reading your purchases…',
      purchases: 'Reading your purchases…',
      accounts: 'Reading your accounts…',
      payouts: 'Reading your payouts…',
      trades: 'Reading your trades…',
    },
    close: 'You can close this panel. Keep the browser and the tab open.',
    badge: 'Syncing',
    stopped: {
      'tab-closed': (firm: string) =>
        `The ${firm} sync stopped because its tab was closed. Nothing from it was saved. Sync again to start over.`,
      stalled: (firm: string) =>
        `The ${firm} sync stopped responding. Nothing from it was saved. Sync again to start over.`,
      dismiss: 'Dismiss',
    },
    cancel: (firm: string) => `Cancel syncing ${firm}`,
    inProgress: {
      title: (firm: string) => `${firm} is syncing`,
      body: 'A sync of this firm is already running. If you cancel it, nothing it has read is saved.',
      cancel: 'Cancel sync',
      keep: 'Keep syncing',
    },
    timeLeft: (seconds: number) =>
      seconds < 60
        ? `about ${Math.max(5, Math.ceil(seconds / 5) * 5)} sec left`
        : `about ${Math.ceil(seconds / 60)} min left`,
    indicator: (count: number) => (count === 1 ? 'A firm is syncing' : `${count} firms are syncing`),
    // The badge counts the syncs once there is more than one, so none goes unnoticed behind the first.
    badgeFor: (count: number) => (count === 1 ? 'Syncing' : `Syncing ${count}`),
    keepOpen: "Keep the browser and the firm's tab open until it finishes.",
    short: (percent: number | null) => (percent === null ? 'Syncing' : `Syncing ${percent}%`),
  },
  openFirms: {
    sync: (count: number) => (count === 1 ? 'Sync now' : `Sync ${count} firms`),
    hint: (names: readonly string[]) =>
      `Reads ${names.join(', ')} from the open ${names.length === 1 ? 'tab' : 'tabs'}`,
  },
  ended: {
    failed: (firm: string) =>
      `The ${firm} sync stopped before it finished, so nothing was saved. Press Sync to try again.`,
    broken: (firm: string) => `The ${firm} import is being fixed. Your existing data is safe.`,
    sync: 'Sync again',
    dismiss: 'Dismiss',
  },
  outcomes: {
    success: 'Up to date',
    'needs-login': 'Log in to this firm, then press Sync again.',
    'importer-broken': 'This firm’s import is being fixed. Your existing data is safe.',
    failed: 'The sync stopped before it finished, so nothing was saved. Press Sync to try again.',
    'other-login':
      'This is a different login from the one already synced for this firm, so nothing was saved. To switch logins, delete this firm’s data in Settings first.',
  } satisfies Record<SyncOutcome, string>,
  refused: {
    status: 'Sync not saved',
    close: 'Close',
    'other-login': {
      title: 'This is a different login',
      body: (firm: string) =>
        `Another ${firm} login is already synced here, so nothing was saved. To switch logins, delete this firm’s data in Settings first.`,
      action: 'Open Settings',
    },
  } satisfies { status: string; close: string } & Record<
    SyncRefusal,
    { title: string; body(firm: string): string; action: string }
  >,
} as const;
