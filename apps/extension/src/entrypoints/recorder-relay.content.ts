import { browser } from 'wxt/browser';
import { defineContentScript } from 'wxt/utils/define-content-script';
import { isRecorderEvent, type RecorderMessage } from '../recorder/capture/protocol';

// Registered only while a recording is under way, and only for the sites the trader chose to record.
export default defineContentScript({
  matches: ['https://*/*'],
  registration: 'runtime',
  runAt: 'document_start',
  main() {
    window.addEventListener('message', (event) => {
      if (event.source !== window || event.origin !== window.location.origin || !isRecorderEvent(event.data)) return;
      const message: RecorderMessage = { recorder: event.data.captured };
      // With the recorder's page closed there is nobody to tell, and nothing is kept.
      void browser.runtime.sendMessage(message).catch(() => undefined);
    });
  },
});
