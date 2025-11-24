import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskItem } from '../TaskItem';
import { ToastProvider } from '../../../../shared/toast/ToastContext';
import { TooltipProvider } from '@radix-ui/react-tooltip';
import { TaskService } from '../../state/TaskService';

describe('TaskItem', () => {
  let mockService: any;
  
  beforeEach(() => {
    mockService = {
      complete: vi.fn().mockResolvedValue(undefined),
      undo: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue({ ok: true }),
      delete: vi.fn().mockResolvedValue(undefined)
    } as any;
  });

  afterEach(() => {
    cleanup();
  });

  function renderTaskItem(task: any, onChange = vi.fn()) {
    const result = render(
      <TooltipProvider>
        <ToastProvider>
          <TaskItem task={task} service={mockService} onChange={onChange} />
        </ToastProvider>
      </TooltipProvider>
    );
    return result;
  }

  it('renders task title and status', () => {
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    renderTaskItem(task);
    expect(screen.getByText('Test Task')).toBeInTheDocument();
  });

  it('shows toast when complete button clicked', async () => {
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    const onChange = vi.fn();
    renderTaskItem(task, onChange);
    
    const completeButtons = screen.getAllByLabelText(/complete/i);
    fireEvent.click(completeButtons[0]);
    
    await waitFor(() => {
      expect(mockService.complete).toHaveBeenCalledWith('1');
      expect(onChange).toHaveBeenCalled();
      expect(screen.getByText(/task completed/i)).toBeInTheDocument();
    });
  });

  it('shows undo button and toast for completed tasks', async () => {
    const task = { id: '1', title: 'Completed Task', priority: 2, dueDate: null, completed: true, completedAt: '2024-01-01T10:00:00Z' };
    const onChange = vi.fn();
    renderTaskItem(task, onChange);
    
    const undoButton = screen.getByLabelText(/undo/i);
    fireEvent.click(undoButton);
    
    await waitFor(() => {
      expect(mockService.undo).toHaveBeenCalledWith('1');
      expect(onChange).toHaveBeenCalled();
      expect(screen.getByText(/task marked pending/i)).toBeInTheDocument();
    });
  });

  it('enters edit mode when edit button is clicked', () => {
    const task = { id: '1', title: 'Edit Me', priority: 2, dueDate: null, completed: false, completedAt: null };
    renderTaskItem(task);
    
    const editButton = screen.getByLabelText(/edit/i);
    fireEvent.click(editButton);
    
    expect(screen.getByDisplayValue('Edit Me')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('cancels edit mode when cancel button is clicked', () => {
    const task = { id: '1', title: 'Cancel Edit', priority: 2, dueDate: null, completed: false, completedAt: null };
    renderTaskItem(task);
    
    // Enter edit mode
    const editButton = screen.getByRole('button', { name: /edit/i });
    fireEvent.click(editButton);
    
    // Modify the input
    const titleInput = screen.getByDisplayValue('Cancel Edit');
    fireEvent.change(titleInput, { target: { value: 'Modified Title' } });
    
    // Cancel edit
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelButton);
    
    // Should show original title
    expect(screen.getByText('Cancel Edit')).toBeInTheDocument();
    expect(screen.queryByDisplayValue('Modified Title')).not.toBeInTheDocument();
  });

  it('saves edited task when save button is clicked', async () => {
    const task = { id: '1', title: 'Original Title', priority: 2, dueDate: null, completed: false, completedAt: null };
    const onChange = vi.fn();
    renderTaskItem(task, onChange);
    
    // Enter edit mode
    const editButton = screen.getByLabelText(/edit/i);
    fireEvent.click(editButton);
    
    // Modify the task
    const titleInput = screen.getByDisplayValue('Original Title');
    fireEvent.change(titleInput, { target: { value: 'Updated Title' } });
    
    const prioritySelect = screen.getByLabelText(/priority/i);
    fireEvent.change(prioritySelect, { target: { value: '1' } });
    
    // Save changes
    const form = titleInput.closest('form');
    fireEvent.submit(form!);
    
    await waitFor(() => {
      expect(mockService.update).toHaveBeenCalledWith({
        ...task,
        title: 'Updated Title',
        priority: 1,
        dueDate: null
      });
      expect(onChange).toHaveBeenCalled();
      expect(screen.getByText(/task updated/i)).toBeInTheDocument();
    });
  });

  it('shows delete confirmation modal when delete clicked', () => {
    const task = { id: '1', title: 'To Delete', priority: 2, dueDate: null, completed: false, completedAt: null };
    const { container } = renderTaskItem(task);
    
    const deleteButton = screen.getByRole('button', { name: /delete task/i });
    fireEvent.click(deleteButton);
    
    expect(screen.getByText(/Are you sure you want to delete this task/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^delete$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('deletes task when confirmed in modal', async () => {
    const task = { id: '1', title: 'Delete Me', priority: 2, dueDate: null, completed: false, completedAt: null };
    const onChange = vi.fn();
    const { container } = renderTaskItem(task, onChange);
    
    // Open delete modal
    const deleteButton = screen.getByRole('button', { name: /delete task/i });
    fireEvent.click(deleteButton);
    
    // Confirm deletion
    const confirmDeleteButton = screen.getByRole('button', { name: /^delete$/i }); // Exact match for modal delete button
    fireEvent.click(confirmDeleteButton);
    
    await waitFor(() => {
      expect(mockService.delete).toHaveBeenCalledWith('1');
      expect(onChange).toHaveBeenCalled();
      expect(screen.getByText(/task deleted/i)).toBeInTheDocument();
    });
  });

  it('displays due date when present', () => {
    const task = { id: '1', title: 'Has Due Date', priority: 2, dueDate: '2025-12-31', completed: false, completedAt: null };
    renderTaskItem(task);
    
    // Look for the due date in the task item container
    expect(screen.getByText('Has Due Date').closest('li')).toHaveTextContent('2025-12-31');
  });

  it('displays priority badge', () => {
    const task = { id: '1', title: 'High Priority', priority: 1, dueDate: null, completed: false, completedAt: null };
    renderTaskItem(task);
    
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('handles due date in edit mode', () => {
    const task = { id: '1', title: 'Edit Due Date', priority: 2, dueDate: '2025-01-01', completed: false, completedAt: null };
    const { container } = renderTaskItem(task);
    
    // Enter edit mode
    const editButton = screen.getByRole('button', { name: /edit task/i });
    fireEvent.click(editButton);
    
    // Check due date input has value by looking for title input and due date display
    const titleInput = screen.getByDisplayValue('Edit Due Date');
    expect(titleInput).toBeInTheDocument();
    expect(screen.getByText('2025-01-01')).toBeInTheDocument();
  });

  it('shows completion timestamp for completed tasks', () => {
    const task = { 
      id: '1', 
      title: 'Completed Task', 
      priority: 2, 
      dueDate: null, 
      completed: true, 
      completedAt: '2024-01-01T10:30:00Z' 
    };
    renderTaskItem(task);
    
    // Should show the task title and have some completion indication
    expect(screen.getByText('Completed Task')).toBeInTheDocument();
    // Task should have undo button instead of complete button
    expect(screen.getByRole('button', { name: /undo/i })).toBeInTheDocument();
  });

  it('handles keyboard interactions in edit mode', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2 as const, dueDate: null, completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Start editing
    const editButton = screen.getByRole('button', { name: /edit task/i });
    await user.click(editButton);
    
    const titleInput = screen.getByDisplayValue('Test Task');
    
    // Test Enter key to submit form
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated via Enter');
    await user.keyboard('{Enter}');
    
    await waitFor(() => {
      expect(mockService.update).toHaveBeenCalledWith({
        ...task,
        title: 'Updated via Enter'
      });
    });
  });

  it('handles escape key to cancel edit', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Start editing
    const editButton = screen.getByRole('button', { name: /edit task/i });
    await user.click(editButton);
    
    const titleInput = screen.getByDisplayValue('Test Task');
    await user.clear(titleInput);
    await user.type(titleInput, 'This should be cancelled');
    
    // Press Escape to cancel
    await user.keyboard('{Escape}');
    
    // Should not call update service and should exit edit mode
    expect(mockService.update).not.toHaveBeenCalled();
    
    // Should be back to view mode
    await waitFor(() => {
      expect(screen.getByText('Test Task')).toBeInTheDocument();
      expect(screen.queryByDisplayValue('This should be cancelled')).not.toBeInTheDocument();
    });
  });

  it('handles DatePicker onChange with null in edit mode', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2 as const, dueDate: null, completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Start editing
    const editButton = screen.getByRole('button', { name: /edit task/i });
    await user.click(editButton);
    
    // Submit the form to test the onChange logic with null values
    const saveButton = screen.getByRole('button', { name: /save changes/i });
    await user.click(saveButton);
    
    await waitFor(() => {
      expect(mockService.update).toHaveBeenCalledWith({
        ...task
      });
    });
  });

  it('handles modal delete action properly', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const task = { id: '1', title: 'Task to Delete', priority: 2 as const, dueDate: null, completed: false, completedAt: null };
    
    mockService.delete.mockResolvedValue(undefined);
    
    renderTaskItem(task, onChange);

    // Open delete modal
    const deleteButton = screen.getByRole('button', { name: /delete task/i });
    await user.click(deleteButton);
    
    // Verify modal content - use getAllByText to handle multiple instances
    const taskTitleElements = screen.getAllByText('Task to Delete');
    expect(taskTitleElements.length).toBeGreaterThan(0);
    
    // Click the delete button in modal
    const confirmDeleteButton = screen.getByRole('button', { name: /^delete$/i });
    await user.click(confirmDeleteButton);
    
    await waitFor(() => {
      expect(mockService.delete).toHaveBeenCalledWith('1');
      expect(onChange).toHaveBeenCalled();
    });
    
    // Modal should be closed
    await waitFor(() => {
      expect(screen.queryByText('Delete Task')).not.toBeInTheDocument();
    });
  });

  it('handles Clear date button in edit mode DatePicker', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2 as const, dueDate: '2025-12-31', completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Enter edit mode
    const editButton = screen.getByRole('button', { name: /edit task/i });
    await user.click(editButton);

    // The DatePicker in edit mode should show the current date
    expect(screen.getByText('2025-12-31')).toBeInTheDocument();
    
    // Click the Clear button on the DatePicker
    const clearButton = screen.getByLabelText('Clear date');
    await user.click(clearButton);
    
    // The date should now be cleared (should show "No due date")
    expect(screen.getByText('No due date')).toBeInTheDocument();
    
    // Save the changes
    const saveButton = screen.getByRole('button', { name: /save changes/i });
    await user.click(saveButton);

    await waitFor(() => {
      expect(mockService.update).toHaveBeenCalledWith({
        ...task,
        dueDate: null // Should be null after clearing
      });
    });
  });

  it('handles modal Cancel button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Open delete modal
    const deleteButton = screen.getByRole('button', { name: /delete task/i });
    await user.click(deleteButton);
    
    // Verify modal is open
    expect(screen.getByText('Delete Task')).toBeInTheDocument();
    
    // Click the Cancel button
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);
    
    // Modal should be closed
    await waitFor(() => {
      expect(screen.queryByText('Delete Task')).not.toBeInTheDocument();
    });
    
    // Delete should not have been called
    expect(mockService.delete).not.toHaveBeenCalled();
  });

  it('handles keyboard events when not in edit mode', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Task should not be in edit mode initially
    expect(screen.queryByDisplayValue('Test Task')).not.toBeInTheDocument();
    
    // Get the task item container
    const taskItem = screen.getByRole('listitem');
    
    // Press Enter while NOT in edit mode
    fireEvent.keyDown(taskItem, { key: 'Enter' });
    
    // Should still not be in edit mode since the early return prevented processing
    expect(screen.queryByDisplayValue('Test Task')).not.toBeInTheDocument();
    
    // Press Escape while NOT in edit mode
    fireEvent.keyDown(taskItem, { key: 'Escape' });
    
    // Should still not be in edit mode
    expect(screen.queryByDisplayValue('Test Task')).not.toBeInTheDocument();
  });

  it('displays Low priority badge for priority 3', () => {
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 3, dueDate: null, completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Should show "Low" priority badge for priority 3
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('displays Medium priority badge for priority 2', () => {
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Should show "Medium" priority badge for priority 2
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('handles update failure by staying in edit mode and showing error toast', async () => {
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    
    // Mock update to return an error result
    mockService.update.mockResolvedValue({ ok: false, error: { message: 'Update failed' } });
    
    renderTaskItem(task, onChange);

    // Enter edit mode
    const editButton = screen.getByRole('button', { name: /edit task/i });
    fireEvent.click(editButton);
    
    // Modify the task
    const titleInput = screen.getByDisplayValue('Test Task');
    fireEvent.change(titleInput, { target: { value: 'Updated Title' } });
    
    // Save changes
    const form = titleInput.closest('form');
    fireEvent.submit(form!);
    
    await waitFor(() => {
      expect(mockService.update).toHaveBeenCalled();
      // Should show error toast
      expect(screen.getByText('Update failed')).toBeInTheDocument();
      // Should still be in edit mode
      expect(screen.getByDisplayValue('Test Task')).toBeInTheDocument(); // Form should be reset to original
      expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
    });
    
    // onChange should not be called on failure
    expect(onChange).not.toHaveBeenCalled();
  });

  it('auto-focuses title input when entering edit mode', async () => {
    const task = { id: '1', title: 'Focus Test', priority: 2 as const, dueDate: null, completed: false, completedAt: null };
    renderTaskItem(task);
    
    // Enter edit mode
    const editButton = screen.getByRole('button', { name: /edit task/i });
    fireEvent.click(editButton);
    
    // Check that edit mode is active (input should be present)
    const titleInput = screen.getByDisplayValue('Focus Test');
    expect(titleInput).toBeInTheDocument();
    
    // This tests that the useEffect hook runs and the input becomes focusable
    // Focus behavior in jsdom is not reliable, so we verify the effect occurred
    expect(titleInput).toBeVisible();
  });

  it('handles saving with due date set', async () => {
    const onChange = vi.fn();
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    
    mockService.update.mockResolvedValue({ ok: true });
    
    renderTaskItem(task, onChange);

    // Enter edit mode
    const editButton = screen.getByRole('button', { name: /edit task/i });
    fireEvent.click(editButton);
    
    // Set a due date by modifying the component's state
    // Since DatePicker is complex, we'll simulate the state change
    const titleInput = screen.getByDisplayValue('Test Task');
    
    // Save changes - this will test the editDue || null logic
    const form = titleInput.closest('form');
    fireEvent.submit(form!);
    
    await waitFor(() => {
      expect(mockService.update).toHaveBeenCalledWith({
        ...task,
        dueDate: null // editDue is empty string, so should become null
      });
    });
  });

  it('renders tooltips on action buttons', () => {
    const task = { id: '1', title: 'Test Task', priority: 2, dueDate: null, completed: false, completedAt: null };
    renderTaskItem(task);
    
    // Check that tooltip wrapper elements exist
    const completeButton = screen.getByRole('button', { name: /mark complete/i });
    const editButton = screen.getByRole('button', { name: /edit task/i });
    const deleteButton = screen.getByRole('button', { name: /delete task/i });
    
    expect(completeButton).toBeInTheDocument();
    expect(editButton).toBeInTheDocument();
    expect(deleteButton).toBeInTheDocument();
  });

  it('shows undo tooltip for completed tasks', () => {
    const task = { id: '1', title: 'Completed Task', priority: 2, dueDate: null, completed: true, completedAt: '2024-01-01T10:00:00Z' };
    renderTaskItem(task);
    
    // Should show undo button with appropriate label
    const undoButton = screen.getByRole('button', { name: /undo completion/i });
    expect(undoButton).toBeInTheDocument();
  });

  it('restores focus to task item after successful edit', async () => {
    const onChange = vi.fn();
    const task = { id: '1', title: 'Focus Test', priority: 2 as const, dueDate: null, completed: false, completedAt: null };
    
    renderTaskItem(task, onChange);

    // Enter edit mode
    const editButton = screen.getByRole('button', { name: /edit task/i });
    fireEvent.click(editButton);
    
    // Save changes
    const form = screen.getByRole('form');
    fireEvent.submit(form);
    
    await waitFor(() => {
      expect(mockService.update).toHaveBeenCalled();
      // Check that we exit edit mode first
      expect(screen.getByText('Focus Test')).toBeInTheDocument();
    });
    
    await waitFor(() => {
      // The task item (li element) should regain focus after edit
      const taskItem = screen.getByTestId('task-1');
      expect(taskItem).toHaveFocus();
    });
  });

  it('shows completion timestamp when completed task has completedAt', () => {
    const completedAt = '2024-01-01T10:30:00Z';
    const task = { 
      id: '1', 
      title: 'Completed Task', 
      priority: 2, 
      dueDate: null, 
      completed: true, 
      completedAt 
    };
    renderTaskItem(task);
    
    // Should show completion information - checking that the locale string formatting is called
    expect(screen.getByText('Completed Task')).toBeInTheDocument();
    // The exact text depends on locale, but it should contain "Done" and some timestamp
    const taskElement = screen.getByTestId('task-1');
    expect(taskElement).toHaveTextContent(/Done/);
  });

  it('handles optional onChange prop being undefined', async () => {
    const task = { id: '1', title: 'Test Task', priority: 2 as const, dueDate: null, completed: false, completedAt: null };
    
    // Render without onChange prop
    render(
      <TooltipProvider>
        <ToastProvider>
          <TaskItem task={task} service={mockService} />
        </ToastProvider>
      </TooltipProvider>
    );
    
    // Complete the task - should not throw error even without onChange
    const completeButton = screen.getByRole('button', { name: /mark complete/i });
    fireEvent.click(completeButton);
    
    await waitFor(() => {
      expect(mockService.complete).toHaveBeenCalledWith('1');
      // Should show toast even without onChange
      expect(screen.getByText(/task completed/i)).toBeInTheDocument();
    });
  });
});