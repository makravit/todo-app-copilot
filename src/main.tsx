import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { DiProvider } from './app/providers/DiProvider';
import { TooltipProvider } from './components/ui/tooltip';
import './app/styles.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}

createRoot(rootElement).render(
  <React.StrictMode>
    <DiProvider>
      <TooltipProvider delayDuration={300}>
        <App />
      </TooltipProvider>
    </DiProvider>
  </React.StrictMode>
);
