import { describe, it, expect } from 'vitest';
import { TaskRepository } from '../../domain/ports/TaskRepository';
import { Task } from '../../domain/Task';

describe('TaskRepository interface', () => {
  it('can be implemented with required methods', async () => {
    class DummyRepo implements TaskRepository {
      tasks: Task[] = [];
      async listAll() { return this.tasks; }
      async add(task: Task) { this.tasks.push(task); }
      async update(task: Task) { const i = this.tasks.findIndex(t => t.id === task.id); if (i>=0) this.tasks[i]=task; }
      async delete(id: string) { this.tasks = this.tasks.filter(t => t.id !== id); }
    }
    const repo = new DummyRepo();
    const t: Task = { id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null };
    await repo.add(t);
    expect((await repo.listAll()).length).toBe(1);
    await repo.update({ ...t, title: 'B' });
    expect((await repo.listAll())[0].title).toBe('B');
    await repo.delete('1');
    expect((await repo.listAll()).length).toBe(0);
  });
});