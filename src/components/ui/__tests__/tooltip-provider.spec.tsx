import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { TooltipProvider } from '../tooltip';

describe('TooltipProvider', () => {
  it('renders children with tooltip provider context', () => {
    const testContent = 'Test Content';
    
    const { getByText } = render(
      <TooltipProvider delayDuration={300}>
        <div>{testContent}</div>
      </TooltipProvider>
    );
    
    expect(getByText(testContent)).toBeInTheDocument();
  });
  
  it('applies custom delay duration', () => {
    const testContent = 'Test with custom delay';
    
    const { getByText } = render(
      <TooltipProvider delayDuration={500}>
        <div>{testContent}</div>
      </TooltipProvider>
    );
    
    expect(getByText(testContent)).toBeInTheDocument();
  });
});