import { useCallback, useEffect, useRef, useState } from 'react';
import { browser } from 'wxt/browser';
import { isRecorderMessage, type Captured } from '../capture/protocol';
import type { Exchange, RawRecording, StorageNote } from '../types';

const noteKey = (note: StorageNote) => `${note.area}:${note.key}`;

function add(recording: RawRecording, captured: Captured): RawRecording {
  if (captured.what === 'exchange') return { ...recording, exchanges: [...recording.exchanges, captured.exchange] };
  if (captured.what === 'storage') {
    const notes = new Map([...recording.storage, ...captured.notes].map((note) => [noteKey(note), note]));
    return { ...recording, storage: [...notes.values()] };
  }
  const open = recording.exchanges.find((exchange) => exchange.kind === 'socket' && exchange.url === captured.url);
  const socket: Exchange = open ?? {
    kind: 'socket',
    method: 'GET',
    url: captured.url,
    requestHeaders: [],
    authScheme: null,
    requestBody: null,
    status: 101,
    contentType: '',
    body: null,
    messages: [],
  };
  const grown = { ...socket, messages: [...socket.messages, captured.message] };
  return {
    ...recording,
    exchanges: open
      ? recording.exchanges.map((exchange) => (exchange === open ? grown : exchange))
      : [...recording.exchanges, grown],
  };
}

const EMPTY: RawRecording = { exchanges: [], storage: [] };

/** What the recorded tabs have loaded so far. It lives in this page's memory and nowhere else. */
export function useRecording(listening: boolean) {
  const [recording, setRecording] = useState<RawRecording>(EMPTY);
  const active = useRef(listening);
  active.current = listening;

  useEffect(() => {
    const hear = (message: unknown) => {
      if (active.current && isRecorderMessage(message)) setRecording((current) => add(current, message.recorder));
    };
    browser.runtime.onMessage.addListener(hear);
    return () => browser.runtime.onMessage.removeListener(hear);
  }, []);

  return [recording, useCallback(() => setRecording(EMPTY), [])] as const;
}
