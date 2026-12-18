import { CrashScreen } from '@onlyroi/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RECORDER_COPY } from '../../recorder/copy';
import { RecorderApp } from '../../recorder/ui/recorder-app';
import '../../styles/app.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <CrashScreen copy={RECORDER_COPY.crashed}>
        <RecorderApp />
      </CrashScreen>
    </StrictMode>,
  );
}
