import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyTheme, getSavedTheme } from './utils/theme';

// Apply the saved look before first paint (look only, no data involved)
applyTheme(getSavedTheme());

// Gracefully handle benign stream cancellation AbortErrors and transient background Failed to fetch in preview iframe
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  const msg = typeof reason === 'string' ? reason : reason?.message || '';
  const stack = reason?.stack ? String(reason.stack) : '';
  const isTransientBgFetch =
    msg === 'Failed to fetch' &&
    (!stack ||
      stack.includes('@vite/client') ||
      stack.includes('firebase') ||
      stack.includes('googleapis') ||
      stack.includes('chrome-extension://'));
  if (
    reason?.name === 'AbortError' ||
    msg.includes('signal is aborted') ||
    msg.includes('aborted without reason') ||
    msg.includes('The user aborted a request') ||
    isTransientBgFetch
  ) {
    if (isTransientBgFetch) {
      console.warn('Transient background network fetch skipped:', msg);
    }
    event.preventDefault();
  }
});

window.addEventListener('error', (event) => {
  const msg = typeof event.message === 'string' ? event.message : '';
  if (
    event.error?.name === 'AbortError' ||
    msg.includes('signal is aborted') ||
    msg.includes('aborted without reason')
  ) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(<App />);

