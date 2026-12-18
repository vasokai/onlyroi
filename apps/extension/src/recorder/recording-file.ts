import type { Recording } from './types';

const hostOf = (site: string | undefined) => {
  try {
    return new URL(site ?? '').hostname.replace(/^(www|app|api|dashboard|portal|trader|hub)\./, '');
  } catch {
    return 'firm';
  }
};

/** A plain text file: it opens anywhere, and a trader can read it before sending it. */
export function recordingFile(recording: Recording, day: Date): { name: string; text: string } {
  return {
    name: `only-roi-recording-${hostOf(recording.sites[0])}-${day.toISOString().slice(0, 10)}.txt`,
    text: `${JSON.stringify(recording, null, 2)}\n`,
  };
}

export function saveFile({ name, text }: { name: string; text: string }) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  URL.revokeObjectURL(url);
}
