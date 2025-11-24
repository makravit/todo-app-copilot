import { describe, it, expect, vi, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Modal } from '../modal';
import { Button } from '../button';

describe('Modal', () => {
  afterEach(() => {
    cleanup();
  });
  it('renders with trigger button', () => {
    const trigger = <Button>Open Modal</Button>;
    render(
      <Modal trigger={trigger} title="Test Modal">
        Modal content
      </Modal>
    );
    
    expect(screen.getByRole('button', { name: 'Open Modal' })).toBeInTheDocument();
  });

  it('opens modal when trigger is clicked', () => {
    const trigger = <Button>Open Modal</Button>;
    render(
      <Modal trigger={trigger} title="Test Modal">
        Modal content
      </Modal>
    );
    
    fireEvent.click(screen.getByRole('button', { name: 'Open Modal' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });

  it('shows modal when open prop is true', () => {
    render(
      <Modal open={true} title="Always Open">
        Always visible content
      </Modal>
    );
    
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Always Open')).toBeInTheDocument();
    expect(screen.getByText('Always visible content')).toBeInTheDocument();
  });

  it('calls onOpenChange when modal state changes', () => {
    const onOpenChange = vi.fn();
    const trigger = <Button>Toggle</Button>;
    
    render(
      <Modal trigger={trigger} onOpenChange={onOpenChange} title="Test">
        Content
      </Modal>
    );
    
    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('displays description when provided', () => {
    render(
      <Modal open={true} title="Test Modal" description="This is a test description">
        Modal content
      </Modal>
    );
    
    expect(screen.getByText('This is a test description')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-describedby', 'dialog-desc');
  });

  it('renders footer when provided', () => {
    const footer = (
      <>
        <Button variant="outline">Cancel</Button>
        <Button>Confirm</Button>
      </>
    );
    
    render(
      <Modal open={true} title="With Footer" footer={footer}>
        Content with footer
      </Modal>
    );
    
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
  });

  it('renders close button', () => {
    render(
      <Modal open={true} title="Closable Modal">
        Closable content
      </Modal>
    );
    
    expect(screen.getByLabelText('Close')).toBeInTheDocument();
  });

  it('closes modal when close button is clicked', () => {
    const onOpenChange = vi.fn();
    
    render(
      <Modal open={true} onOpenChange={onOpenChange} title="Closable">
        Content
      </Modal>
    );
    
    fireEvent.click(screen.getByLabelText('Close'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});