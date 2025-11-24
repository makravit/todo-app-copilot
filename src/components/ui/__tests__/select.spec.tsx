import { describe, it, expect, vi, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Select } from '../select';

describe('Select', () => {
  afterEach(() => {
    cleanup();
  });
  it('renders with options', () => {
    render(
      <Select>
        <option value="1">Option 1</option>
        <option value="2">Option 2</option>
        <option value="3">Option 3</option>
      </Select>
    );
    
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
    expect(screen.getByText('Option 3')).toBeInTheDocument();
  });

  it('handles value and onChange', () => {
    const handleChange = vi.fn();
    render(
      <Select value="2" onChange={handleChange}>
        <option value="1">Option 1</option>
        <option value="2">Option 2</option>
        <option value="3">Option 3</option>
      </Select>
    );
    
    const select = screen.getByRole('combobox');
    expect(select).toHaveValue('2');
    
    fireEvent.change(select, { target: { value: '3' } });
    expect(handleChange).toHaveBeenCalled();
  });

  it('applies default classes', () => {
    render(<Select><option>Test</option></Select>);
    const select = screen.getByRole('combobox');
    expect(select).toHaveClass('border', 'rounded-md', 'h-10', 'px-3', 'bg-white');
  });

  it('applies custom className', () => {
    render(<Select className="custom-class"><option>Test</option></Select>);
    const select = screen.getByRole('combobox');
    expect(select).toHaveClass('custom-class');
  });

  it('forwards id prop', () => {
    render(<Select id="test-select"><option>Test</option></Select>);
    const select = screen.getByRole('combobox');
    expect(select).toHaveAttribute('id', 'test-select');
  });

  it('can be disabled', () => {
    render(<Select disabled><option>Test</option></Select>);
    const select = screen.getByRole('combobox');
    expect(select).toBeDisabled();
  });

  it('supports required attribute', () => {
    render(<Select required><option>Test</option></Select>);
    const select = screen.getByRole('combobox');
    expect(select).toBeRequired();
  });

  it('forwards ref', () => {
    const ref = { current: null };
    render(<Select ref={ref}><option>Test</option></Select>);
    expect(ref.current).toBeInstanceOf(HTMLSelectElement);
  });
});