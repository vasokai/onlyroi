const CHANNEL = 'onlyroi:data-changed';

/** Background, popup and dashboard are separate pages of one origin; this tells the others to re-read. */
export function announceDataChanged() {
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage(null);
  channel.close();
}

export function onDataChanged(listener: () => void): () => void {
  const channel = new BroadcastChannel(CHANNEL);
  channel.addEventListener('message', listener);
  return () => channel.close();
}
