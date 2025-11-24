import { describe, it, expect } from 'vitest';
import { TaskService } from '../../state/TaskService';
import { Logger } from '../../infra/Logger';
import { TaskRepository } from '../../domain/ports/TaskRepository';
import { Task } from '../../domain/Task';

class InMemoryRepo implements TaskRepository {
  tasks: Task[] = [];
  async listAll() { return this.tasks.slice(); }
  async add(task: Task) { this.tasks.push(task); }
  async update(task: Task) { const i = this.tasks.findIndex(t => t.id === task.id); if (i>=0) this.tasks[i]=task; }
  async delete(id: string) { this.tasks = this.tasks.filter(t => t.id !== id); }
}

describe('TaskService Date Validation', () => {
  it('validates invalid date format that passes regex but fails date check', async () => {
    const service = new TaskService(new InMemoryRepo(), new Logger('debug'));
    
    // Test a date that passes regex pattern but is invalid
    const result = await service.add('Test task', 2, '2025-02-30');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toMatch(/invalid due date/i);
    }
  });

  it('validates another invalid date format', async () => {
    const service = new TaskService(new InMemoryRepo(), new Logger('debug'));
    
    // Another invalid date that passes regex but fails date validation
    const result = await service.add('Test task', 2, '2025-13-01');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toMatch(/invalid due date/i);
    }
  });

  it('validates invalid date in update operation', async () => {
    const repo = new InMemoryRepo();
    repo.tasks = [{ id: '1', title: 'Existing', priority: 2, dueDate: null, completed: false, completedAt: null }];
    const service = new TaskService(repo, new Logger('debug'));
    
    // Test invalid date in update operation
    const result = await service.update({ 
      id: '1', 
      title: 'Updated', 
      priority: 2, 
      dueDate: '2025-02-30', 
      completed: false, 
      completedAt: null 
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toMatch(/invalid due date/i);
    }
  });
});