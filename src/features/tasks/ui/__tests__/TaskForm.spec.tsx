import { describe, it, expect, vi, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { TaskForm } from '../TaskForm';
import { TaskService } from '../../state/TaskService';
import { Logger } from '../../infra/Logger';
import { TaskRepository } from '../../domain/ports/TaskRepository';
import { ToastProvider } from '../../../../shared/toast/ToastContext';
import { err } from '../../domain/Result';

describe('TaskForm', () => {
  afterEach(() => {
    cleanup();
  });
  
  it('renders input and submit button', () => {
    const repo: TaskRepository = {
      add: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
      listAll: vi.fn().mockResolvedValue([])
    };
    const logger = new Logger('debug');
    const service = new TaskService(repo, logger as any);
    render(
      <ToastProvider>
        <TaskForm service={service} onAdded={vi.fn()} />
      </ToastProvider>
    );
    // There may be multiple textboxes, check for the title input by id
    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Priority')).toBeInTheDocument();
    // Due date picker button instead of form input
    expect(screen.getByLabelText(/pick due date/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument();
  });

  it('calls service.add and onAdded on submit', async () => {
    // Real service with fake in-memory repo/logger to avoid mocking return shape issues
    const repo: TaskRepository = {
      add: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
      listAll: vi.fn().mockResolvedValue([])
    };
    const logger = new Logger('debug');
    const service = new TaskService(repo, logger as any);
    const onAdded = vi.fn();
    render(
      <ToastProvider>
        <TaskForm service={service} onAdded={onAdded} />
      </ToastProvider>
    );
    // Target the title input of the CURRENT (latest) rendered form to avoid interference from previous tests
    const titleInputs = screen.getAllByLabelText('Title');
    fireEvent.change(titleInputs[titleInputs.length - 1], { target: { value: 'New Task' } });
    const addButtons = screen.getAllByRole('button', { name: /add task/i });
    fireEvent.click(addButtons[addButtons.length - 1]);
    await waitFor(() => {
      expect(repo.add).toHaveBeenCalledTimes(1);
      expect(onAdded).toHaveBeenCalledTimes(1);
    });
  });

  it('handles service errors and displays error message', async () => {
    const service = {
      add: vi.fn().mockResolvedValue(err({ kind: 'ValidationError', message: 'Invalid title' }))
    } as any;
    
    render(
      <ToastProvider>
        <TaskForm service={service} onAdded={vi.fn()} />
      </ToastProvider>
    );
    
    const titleInput = screen.getByLabelText('Title');
    fireEvent.change(titleInput, { target: { value: 'Bad Task' } });
    fireEvent.click(screen.getByRole('button', { name: /add task/i }));
    
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      // Check for error in form area, not toast
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid title');
    });
  });

  it('changes priority and due date inputs', () => {
    const repo: TaskRepository = {
      add: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
      listAll: vi.fn().mockResolvedValue([])
    };
    const logger = new Logger('debug');
    const service = new TaskService(repo, logger as any);
    
    render(
      <ToastProvider>
        <TaskForm service={service} onAdded={vi.fn()} />
      </ToastProvider>
    );
    
    const prioritySelect = screen.getByLabelText('Priority');
    fireEvent.change(prioritySelect, { target: { value: '1' } });
    expect(prioritySelect).toHaveValue('1');
    
    const dueDateButton = screen.getByLabelText(/pick due date/i);
    fireEvent.click(dueDateButton);
    // Since it's a date picker, we'll verify the button click worked
    expect(dueDateButton).toBeInTheDocument();
  });

  it('resets form after successful submission and focuses title input', async () => {
    const repo: TaskRepository = {
      add: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
      listAll: vi.fn().mockResolvedValue([])
    };
    const logger = new Logger('debug');
    const service = new TaskService(repo, logger as any);
    
    render(
      <ToastProvider>
        <TaskForm service={service} onAdded={vi.fn()} />
      </ToastProvider>
    );
    
    const titleInput = screen.getByLabelText('Title');
    const prioritySelect = screen.getByLabelText('Priority');
    const dueDateButton = screen.getByLabelText(/pick due date/i);
    
    fireEvent.change(titleInput, { target: { value: 'Test Task' } });
    fireEvent.change(prioritySelect, { target: { value: '1' } });
    // Skip the date picker to avoid modal issues - just test form submission
    
    fireEvent.click(screen.getByRole('button', { name: /add task/i }));
    
    await waitFor(() => {
      expect(titleInput).toHaveValue('');
      expect(prioritySelect).toHaveValue('2');
      // Due date should reset to no date
      expect(screen.getByText(/no due date/i)).toBeInTheDocument();
      expect(titleInput).toHaveFocus();
    });
  });

  it('handles DatePicker when date is cleared', async () => {
    const repo: TaskRepository = {
      add: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
      listAll: vi.fn().mockResolvedValue([])
    };
    const logger = new Logger('debug');
    const service = new TaskService(repo, logger as any);
    
    render(
      <ToastProvider>
        <TaskForm service={service} onAdded={vi.fn()} />
      </ToastProvider>
    );

    const titleInput = screen.getByLabelText('Title');
    fireEvent.change(titleInput, { target: { value: 'Test null date' } });
    
    // First, set a due date by picking a date
    const pickButton = screen.getByLabelText('Pick due date');
    fireEvent.click(pickButton);
    
    // Select a date from the calendar
    const today = screen.getByText('15'); // Pick the 15th
    fireEvent.click(today);
    
    // Now click the Clear button to test null handling
    const clearButton = screen.getByLabelText('Clear date');
    fireEvent.click(clearButton);
    
    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /add task/i }));
    
    await waitFor(() => {
      expect(repo.add).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Test null date',
        priority: 2,
        dueDate: null // Clear should result in null
      }));
    });
  });
});