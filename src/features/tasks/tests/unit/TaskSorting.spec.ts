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

describe('TaskService Sorting Edge Cases', () => {
  it('sorts pending tasks alphabetically when due dates are equal', async () => {
    const repo = new InMemoryRepo();
    const service = new TaskService(repo, new Logger('debug'));
    
    // Add tasks with identical due dates to test alphabetical sorting
    await service.add('Task B', 2, '2025-12-31');
    await service.add('Task A', 2, '2025-12-31');
    
    const pending = await service.getPending();
    // When due dates are equal, should fall through to title comparison
    expect(pending[0].title).toBe('Task A'); // A comes before B alphabetically
    expect(pending[1].title).toBe('Task B');
  });

  it('sorts pending tasks by due date chronologically', async () => {
    const repo = new InMemoryRepo();
    const service = new TaskService(repo, new Logger('debug'));
    
    // Add tasks with different due dates to test chronological sorting
    await service.add('Later task', 2, '2025-12-31');
    await service.add('Earlier task', 2, '2025-01-15');
    
    const pending = await service.getPending();
    expect(pending[0].title).toBe('Earlier task');
    expect(pending[1].title).toBe('Later task');
  });

  it('places tasks with due dates before tasks without due dates', async () => {
    const repo = new InMemoryRepo();
    const service = new TaskService(repo, new Logger('debug'));
    
    // Add tasks to test that tasks with due dates come before tasks without
    await service.add('Has due date', 2, '2025-12-31');
    await service.add('No due date', 2, null);
    
    const pending = await service.getPending();
    expect(pending[0].title).toBe('Has due date');  // Due date tasks come first
    expect(pending[1].title).toBe('No due date');   // No due date tasks come second
  });

  it('sorts completed tasks alphabetically when completion times are equal', async () => {
    const repo = new InMemoryRepo();
    const service = new TaskService(repo, new Logger('debug'));
    
    // Create tasks with same completion time to test alphabetical sorting
    const fixedTime = () => new Date('2025-11-23T10:00:00Z');
    
    await service.add('Task B', 2);
    await service.add('Task A', 2);
    
    // Complete both with same time
    const tasks = await repo.listAll();
    await service.complete(tasks[0].id, fixedTime);
    await service.complete(tasks[1].id, fixedTime);
    
    const completed = await service.getCompleted();
    // Should be sorted alphabetically when completion times are equal
    expect(completed[0].title).toBe('Task A');
    expect(completed[1].title).toBe('Task B');
  });

  it('sorts completed tasks by completion time with most recent first', async () => {
    const repo = new InMemoryRepo();
    const service = new TaskService(repo, new Logger('debug'));
    
    await service.add('Later completed', 2);
    await service.add('Earlier completed', 2);
    
    const tasks = await repo.listAll();
    
    // Complete with different times
    await service.complete(tasks[0].id, () => new Date('2025-11-23T12:00:00Z')); // Later
    await service.complete(tasks[1].id, () => new Date('2025-11-23T10:00:00Z')); // Earlier
    
    const completed = await service.getCompleted();
    // More recent completion should come first (later completed first)
    expect(completed[0].title).toBe('Later completed');
    expect(completed[1].title).toBe('Earlier completed');
  });
});