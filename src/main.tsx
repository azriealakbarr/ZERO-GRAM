import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import './i18n';
import { router } from '@/app/router';
import { registerServiceWorker } from '@/pwa/register-sw';
import { ZeroGramProvider } from '@/store/zerogram-store';
import '@/styles/tokens.css';

registerServiceWorker();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ZeroGramProvider>
      <RouterProvider router={router} />
    </ZeroGramProvider>
  </StrictMode>,
);
