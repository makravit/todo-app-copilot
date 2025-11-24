import { describe, it, expect, vi, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { format } from 'date-fns';
import { DatePicker } from '../datepicker';

// Mock DayPicker to allow us to trigger the onSelect callback directly
vi.mock('react-day-picker', () => ({
  DayPicker: ({ onSelect }: { onSelect?: (date?: Date) => void }) => {
    return (
      <div data-testid="day-picker">
        <button 
          data-testid="select-undefined"
          onClick={() => onSelect?.(undefined)}
        >
          Select Undefined
        </button>
        <button 
          data-testid="select-date"
          onClick={() => onSelect?.(new Date(2025, 0, 15))}
        >
          Select Date
        </button>
      </div>
    );
  }
}));

describe('DatePicker', () => {
  afterEach(() => {
    cleanup();
  });
  it('renders with no date selected', () => {
    render(<DatePicker value={null} onChange={vi.fn()} />);
    
    expect(screen.getByText('No due date')).toBeInTheDocument();
    expect(screen.getByLabelText('Pick due date')).toBeInTheDocument();
    expect(screen.queryByLabelText('Clear date')).not.toBeInTheDocument();
  });

  it('renders with date selected', () => {
    render(<DatePicker value="2025-12-31" onChange={vi.fn()} />);
    
    expect(screen.getByText('2025-12-31')).toBeInTheDocument();
    expect(screen.getByLabelText('Pick due date')).toBeInTheDocument();
    expect(screen.getByLabelText('Clear date')).toBeInTheDocument();
  });

  it('opens calendar when pick button is clicked', () => {
    render(<DatePicker value={null} onChange={vi.fn()} />);
    
    fireEvent.click(screen.getByLabelText('Pick due date'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('clears date when clear button is clicked', () => {
    const onChange = vi.fn();
    render(<DatePicker value="2025-12-31" onChange={onChange} />);
    
    fireEvent.click(screen.getByLabelText('Clear date'));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('applies id prop to container', () => {
    render(<DatePicker value={null} onChange={vi.fn()} id="test-datepicker" />);
    
    expect(screen.getByLabelText('Pick due date').closest('div')).toHaveAttribute('id', 'test-datepicker');
  });

  it('displays value in accessible format', () => {
    render(<DatePicker value="2025-01-15" onChange={vi.fn()} />);
    
    const valueDisplay = screen.getByLabelText('Due date value');
    expect(valueDisplay).toHaveTextContent('2025-01-15');
  });

  it('calls onChange when date is selected in calendar', () => {
    const onChange = vi.fn();
    render(<DatePicker value={null} onChange={onChange} />);
    
    // Open calendar
    fireEvent.click(screen.getByLabelText('Pick due date'));
    
    // Select a date using our mocked DayPicker
    fireEvent.click(screen.getByTestId('select-date'));
    
    expect(onChange).toHaveBeenCalledWith('2025-01-15');
  });

  it('calls onChange with null when undefined date is selected', () => {
    const onChange = vi.fn();
    render(<DatePicker value={null} onChange={onChange} />);
    
    // Open calendar
    fireEvent.click(screen.getByLabelText('Pick due date'));
    
    // Test when undefined date is selected
    fireEvent.click(screen.getByTestId('select-undefined'));
    
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('handles undefined date in selected state correctly', () => {
    const onChange = vi.fn();
    render(<DatePicker value="2025-01-01" onChange={onChange} />);
    
    // Test the selected state calculation with value
    expect(screen.getByText('2025-01-01')).toBeInTheDocument();
  });

  it('handles null value in selected state', () => {
    const onChange = vi.fn();
    render(<DatePicker value={null} onChange={onChange} />);
    
    // Test the selected state calculation with null
    expect(screen.getByText('No due date')).toBeInTheDocument();
  });
});