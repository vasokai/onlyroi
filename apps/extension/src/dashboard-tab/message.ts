export const FOCUS_DASHBOARD = 'onlyroi/focus-dashboard';

export function isFocusRequest(message: unknown): boolean {
  return typeof message === 'object' && message !== null && 'kind' in message && message.kind === FOCUS_DASHBOARD;
}
