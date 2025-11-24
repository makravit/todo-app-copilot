import { test, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ToastProvider, useToast } from '../ToastContext';

test('provider renders children', () => {
  render(
    <ToastProvider disableAutoRemove>
      <div>Test Content</div>
    </ToastProvider>
  );
  expect(screen.getByText('Test Content')).toBeInTheDocument();
});

test('useToast throws outside provider', () => {
  const originalError = console.error;
  console.error = vi.fn();

  expect(() => {
    function TestComponent() {
      useToast();
      return null;
    }
    render(<TestComponent />);
  }).toThrow(/ToastContext missing/);

  console.error = originalError;
});

test('displays and dismisses toast messages', () => {
  function TestComponent() {
    const { push } = useToast();
    return (
      <button onClick={() => push({ message: 'Test message', kind: 'info' })}>
        Add Toast
      </button>
    );
  }

  render(
    <ToastProvider disableAutoRemove>
      <TestComponent />
    </ToastProvider>
  );

  fireEvent.click(screen.getByText('Add Toast'));
  expect(screen.getByText('Test message')).toBeInTheDocument();

  // Test dismiss functionality
  fireEvent.click(screen.getByLabelText('Dismiss'));
  expect(screen.queryByText('Test message')).not.toBeInTheDocument();
});

test('shows success toast with correct styling', () => {
  function TestComponent() {
    const { push } = useToast();
    return (
      <button onClick={() => push({ message: 'Success message', kind: 'success' })}>
        Add Success Toast
      </button>
    );
  }

  render(
    <ToastProvider disableAutoRemove>
      <TestComponent />
    </ToastProvider>
  );

  fireEvent.click(screen.getByText('Add Success Toast'));
  const toastMessage = screen.getByRole('status');
  expect(toastMessage).toHaveClass('bg-green-600', 'text-white');
});

test('shows error toast with correct styling', () => {
  function TestComponent() {
    const { push } = useToast();
    return (
      <button onClick={() => push({ message: 'Error message', kind: 'error' })}>
        Add Error Toast
      </button>
    );
  }

  const { container } = render(
    <ToastProvider disableAutoRemove>
      <TestComponent />
    </ToastProvider>
  );

  fireEvent.click(screen.getByText('Add Error Toast'));
  const toastMessage = container.querySelector('.bg-red-600');
  expect(toastMessage).toHaveClass('bg-red-600', 'text-white');
});

test('auto-removes toast after timeout when enabled', async () => {
  vi.useFakeTimers();
  
  function TestComponent() {
    const { push } = useToast();
    return (
      <button onClick={() => push({ message: 'Auto remove message', kind: 'info' })}>
        Add Auto Remove Toast
      </button>
    );
  }

  render(
    <ToastProvider autoRemoveAfter={100} disableAutoRemove={false}>
      <TestComponent />
    </ToastProvider>
  );

  fireEvent.click(screen.getByText('Add Auto Remove Toast'));
  expect(screen.getByText('Auto remove message')).toBeInTheDocument();

  // Fast forward time to trigger auto-removal
  vi.advanceTimersByTime(101);
  
  // Wait for React to process state updates
  await vi.runAllTimersAsync();
  
  expect(screen.queryByText('Auto remove message')).not.toBeInTheDocument();

  vi.useRealTimers();
});