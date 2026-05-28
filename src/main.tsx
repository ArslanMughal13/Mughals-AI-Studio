import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Silence benign environment HMR WebSocket disconnects or closures
if (typeof window !== 'undefined') {
const isBenignError = (message: string) => {
    const msg = String(message).toLowerCase();
    return (
      msg.includes('websocket') ||
      msg.includes('vite') ||
      msg.includes('hmr') ||
      msg.includes('closed without opened') ||
      msg.includes('connection status')
    );
  };

  window.addEventListener('unhandledrejection', (event) => {
    const errorStr = event.reason ? (event.reason.message || String(event.reason)) : '';
    if (isBenignError(errorStr)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });

  window.addEventListener('error', (event) => {
    const errorStr = event.message || '';
    if (isBenignError(errorStr)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
