import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { TaskList } from '../TaskList';
import { ToastProvider } from '../../../../shared/toast/ToastContext';
import { TooltipProvider } from '@radix-ui/react-tooltip';
import { TaskService } from '../../state/TaskService';

describe('TaskList', () => {
  const mockService = {} as unknown as TaskService;
  it('renders list of tasks', () => {
    const tasks = [
      { id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null },
      { id: '2', title: 'B', priority: 1, dueDate: null, completed: true, completedAt: '2025-11-23T10:00:00.000Z' }
    ];
    render(
      <TooltipProvider>
        <ToastProvider>
          <TaskList tasks={tasks} service={mockService} variant="pending" />
        </ToastProvider>
      </TooltipProvider>
    );
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('B')).toBeInTheDocument();
  });
});