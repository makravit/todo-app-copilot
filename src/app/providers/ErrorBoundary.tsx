import React from 'react';
import { useToast } from '../../shared/toast/ToastContext';

interface State { hasError: boolean; error?: unknown; }

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(error: unknown): State { return { hasError: true, error }; }
  componentDidCatch(error: unknown, info: unknown) {
    // eslint-disable-next-line no-console
    console.error('Unexpected error', error, info);
  }
  reset = () => this.setState({ hasError: false, error: undefined });
  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="p-4 m-4 border rounded bg-red-50 text-red-800">
          <h2 className="font-semibold mb-2">Something went wrong.</h2>
          <p className="text-sm mb-3">Try again. If the problem persists, reload the page.</p>
          <button onClick={this.reset} className="bg-red-600 text-white px-3 py-1 rounded text-sm">Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const ErrorBoundaryWithToast: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { push } = useToast();
  return (
    <ErrorBoundary>
      {children}
    </ErrorBoundary>
  );
};
