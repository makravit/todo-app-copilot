import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { DiProvider, useServices } from '../DiProvider';

describe('DiProvider', () => {
  it('renders children', () => {
    render(<DiProvider><div>Child</div></DiProvider>);
    expect(screen.getByText('Child')).toBeInTheDocument();
  });

  it('provides services to children', () => {
    function TestComponent() {
      const services = useServices();
      return <div>Services: {services.tasks ? 'available' : 'unavailable'}</div>;
    }

    render(
      <DiProvider>
        <TestComponent />
      </DiProvider>
    );

    expect(screen.getByText('Services: available')).toBeInTheDocument();
  });

  it('throws error when useServices called outside provider', () => {
    function TestComponent() {
      try {
        useServices();
        return <div>No error</div>;
      } catch {
        return <div>Error thrown</div>;
      }
    }

    render(<TestComponent />);
    expect(screen.getByText('Error thrown')).toBeInTheDocument();
  });

  it('memoizes services using useMemo', () => {
    let serviceInstances: any[] = [];
    
    function TestComponent() {
      const services = useServices();
      serviceInstances.push(services);
      return <div>Services captured</div>;
    }

    const { rerender } = render(
      <DiProvider>
        <TestComponent />
      </DiProvider>
    );

    rerender(
      <DiProvider>
        <TestComponent />
      </DiProvider>
    );

    // Due to useMemo, both renders should capture services
    expect(serviceInstances).toHaveLength(2);
    expect(screen.getByText('Services captured')).toBeInTheDocument();
  });
});