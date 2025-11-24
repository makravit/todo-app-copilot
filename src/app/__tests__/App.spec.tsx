import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../App';
import { DiProvider } from '../providers/DiProvider';
import { ToastProvider } from '../../shared/toast/ToastContext';

describe('App', () => {
  it('renders main app container', () => {
    render(
      <DiProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </DiProvider>
    );
    // The app-root test id may not exist, so check for heading
    expect(screen.getByText('To-Do App')).toBeInTheDocument();
  });
});