import { CrashScreen, TooltipProvider } from '@onlyroi/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { POPUP_COPY } from './copy';
import { PopupApp } from './popup-app';

export function mountPanel() {
  const root = document.getElementById('root');
  if (!root) return;
  createRoot(root).render(
    <StrictMode>
      <CrashScreen copy={POPUP_COPY.crashed}>
        <TooltipProvider>
          <PopupApp />
        </TooltipProvider>
      </CrashScreen>
    </StrictMode>,
  );
}
