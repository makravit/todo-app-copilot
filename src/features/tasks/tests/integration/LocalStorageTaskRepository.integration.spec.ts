import { describe, it, expect, beforeEach } from 'vitest';
import { LocalStorageTaskRepository } from '../../infra/LocalStorageTaskRepository';
import { Task } from '../../domain/Task';

describe('LocalStorageTaskRepository integration', () => {
  let repo: LocalStorageTaskRepository;
  beforeEach(() => {
    localStorage.clear();
    repo = new LocalStorageTaskRepository('test-tasks');
  });
  it('adds, lists, updates, deletes tasks', async () => {
    const t: Task = { id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null };
    await repo.add(t);
    let all = await repo.listAll();
    expect(all.length).toBe(1);
    await repo.update({ ...t, title: 'B' });
    all = await repo.listAll();
    expect(all[0].title).toBe('B');
    await repo.delete('1');
    all = await repo.listAll();
    expect(all.length).toBe(0);
  });
  it('persists tasks in localStorage', async () => {
    const t: Task = { id: '2', title: 'Persist', priority: 1, dueDate: null, completed: false, completedAt: null };
    await repo.add(t);
    const repo2 = new LocalStorageTaskRepository('test-tasks');
    const all = await repo2.listAll();
    expect(all.length).toBe(1);
    expect(all[0].title).toBe('Persist');
  });
});