describe('TaskService error and edge cases', () => {
  function makeRepo() {
    return new InMemoryRepo();
  }
  function makeLogger() {
    return new Logger('debug');
  }
  it('returns error for title >200 chars', async () => {
    const svc = makeService();
    const res = await svc.add('x'.repeat(201));
    expect(res.ok).toBe(false);
    expect(res.error?.message).toMatch(/too long/);
  });
  it('returns error for invalid due date', async () => {
    const svc = makeService();
    // Test a date that passes regex but is invalid (February 30th)
    const res = await svc.add('Valid', 2, '2025-02-30');
    expect(res.ok).toBe(false);
    expect(res.error?.message).toMatch(/invalid due date/i);
  });
  it('returns error for invalid due date format', async () => {
    const svc = makeService();
    // Test a completely invalid format
    const res = await svc.add('Valid', 2, 'not-a-date');
    expect(res.ok).toBe(false);
    expect(res.error?.message).toMatch(/invalid due date/i);
  });
  it('returns error for invalid due date in update', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null }]
    }, makeLogger());
    const res = await svc.update({ id: '1', title: 'Valid', priority: 2, dueDate: '2025-02-30', completed: false, completedAt: null });
    expect(res.ok).toBe(false);
    expect(res.error?.message).toMatch(/invalid due date/i);
  });
  it('returns error for invalid title in update', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null }]
    }, makeLogger());
    const res = await svc.update({ id: '1', title: '', priority: 2, dueDate: null, completed: false, completedAt: null });
    expect(res.ok).toBe(false);
    expect(res.error?.message).toMatch(/required/i);
  });
  it('returns error if repo.add throws', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      add: () => { throw new Error('fail'); }
    }, makeLogger());
    const res = await svc.add('Valid');
    expect(res.ok).toBe(false);
    expect(res.error?.kind).toBe('StorageError');
  });
  it('returns error if repo.update throws', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      update: () => { throw new Error('fail'); },
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null }]
    }, makeLogger());
    const res = await svc.update({ id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null });
    expect(res.ok).toBe(false);
    expect(res.error?.kind).toBe('StorageError');
  });
  it('returns error if repo.delete throws', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      delete: () => { throw new Error('fail'); },
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null }]
    }, makeLogger());
    const res = await svc.delete('1');
    expect(res.ok).toBe(false);
    expect(res.error?.kind).toBe('StorageError');
  });
  it('returns NotFound for update/delete missing id', async () => {
    const svc = new TaskService({ ...makeRepo(), listAll: async () => [] }, makeLogger());
    const res1 = await svc.update({ id: 'missing', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null });
    expect(res1.ok).toBe(false);
    expect(res1.error?.kind).toBe('NotFound');
    const res2 = await svc.delete('missing');
    expect(res2.ok).toBe(false);
    expect(res2.error?.kind).toBe('NotFound');
  });
  it('returns NotFound for complete/undo missing id', async () => {
    const svc = new TaskService({ ...makeRepo(), listAll: async () => [] }, makeLogger());
    const res1 = await svc.complete('missing');
    expect(res1.ok).toBe(false);
    expect(res1.error?.kind).toBe('NotFound');
    const res2 = await svc.undo('missing');
    expect(res2.ok).toBe(false);
    expect(res2.error?.kind).toBe('NotFound');
  });
  it('returns ok for complete already completed', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: true, completedAt: '2025-11-23T10:00:00.000Z' }]
    }, makeLogger());
    const res = await svc.complete('1');
    expect(res.ok).toBe(true);
    expect(res.value?.completed).toBe(true);
  });
  it('returns ok for undo not completed', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null }]
    }, makeLogger());
    const res = await svc.undo('1');
    expect(res.ok).toBe(true);
    expect(res.value?.completed).toBe(false);
  });
  it('returns error if repo.update throws in complete', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      update: () => { throw new Error('fail'); },
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null }]
    }, makeLogger());
    const res = await svc.complete('1');
    expect(res.ok).toBe(false);
    expect(res.error?.kind).toBe('StorageError');
  });
  it('returns error if repo.update throws in undo for completed task', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      update: () => { throw new Error('fail'); },
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: true, completedAt: '2025-11-23T10:00:00.000Z' }]
    }, makeLogger());
    const res = await svc.undo('1');
    expect(res.ok).toBe(false);
    expect(res.error?.kind).toBe('StorageError');
  });
  it('undo returns ok for not-completed task even if repo.update throws', async () => {
    const svc = new TaskService({
      ...makeRepo(),
      update: () => { throw new Error('fail'); },
      listAll: async () => [{ id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null }]
    }, makeLogger());
    const res = await svc.undo('1');
    expect(res.ok).toBe(true);
    expect(res.value?.completed).toBe(false);
  });
  it('sortPending: different due dates comparison', () => {
    const svc = makeService();
    const tasks = [
      { id: '1', title: 'A', priority: 2, dueDate: '2025-12-31', completed: false, completedAt: null },
      { id: '2', title: 'B', priority: 2, dueDate: '2025-01-01', completed: false, completedAt: null }
    ];
    const sorted = (svc as any).sortPending(tasks);
    expect(sorted.map((t: any) => t.title)).toEqual(['B', 'A']); // Earlier date first
  });
  it('sortPending: no due date vs with due date', () => {
    const svc = makeService();
    const tasks = [
      { id: '1', title: 'A', priority: 2, dueDate: null, completed: false, completedAt: null },
      { id: '2', title: 'B', priority: 2, dueDate: '2025-12-31', completed: false, completedAt: null }
    ];
    const sorted = (svc as any).sortPending(tasks);
    expect(sorted.map((t: any) => t.title)).toEqual(['B', 'A']); // Due date first, then no due date
  });
  it('sortPending: equal due dates, different order', () => {
    const svc = makeService();
    const tasks = [
      { id: '1', title: 'B', priority: 2, dueDate: '2025-12-31', completed: false, completedAt: null },
      { id: '2', title: 'A', priority: 2, dueDate: '2025-12-31', completed: false, completedAt: null }
    ];
    const sorted = (svc as any).sortPending(tasks);
    expect(sorted.map((t: any) => t.title)).toEqual(['A', 'B']);
  });
  it('sortCompleted: tie-breaker and ordering', () => {
    const svc = makeService();
    const tasks = [
      { id: '1', title: 'A', priority: 2, dueDate: null, completed: true, completedAt: '2025-11-23T10:00:00.000Z' },
      { id: '2', title: 'B', priority: 2, dueDate: null, completed: true, completedAt: '2025-11-23T10:00:00.000Z' },
      { id: '3', title: 'C', priority: 2, dueDate: null, completed: true, completedAt: '2025-11-23T11:00:00.000Z' }
    ];
    const sorted = (svc as any).sortCompleted(tasks);
    expect(sorted.map((t: any) => t.title)).toEqual(['C', 'A', 'B']);
  });
  it('sortCompleted: equal completion times are sorted alphabetically', () => {
    const svc = makeService();
    const tasks = [
      { id: '1', title: 'B', priority: 2, dueDate: null, completed: true, completedAt: '2025-11-23T10:00:00.000Z' },
      { id: '2', title: 'A', priority: 2, dueDate: null, completed: true, completedAt: '2025-11-23T10:00:00.000Z' }
    ];
    const sorted = (svc as any).sortCompleted(tasks);
    expect(sorted.map((t: any) => t.title)).toEqual(['A', 'B']);
  });
});
import { describe, it, expect, beforeEach, vi } from 'vitest';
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

function makeService() {
  return new TaskService(new InMemoryRepo(), new Logger('debug'));
}

describe('TaskService.add', () => {
  it('creates valid task with defaults', async () => {
    const svc = makeService();
    const r = await svc.add('Test task');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.completed).toBe(false);
      expect(r.value.priority).toBe(2);
      expect(r.value.completedAt).toBeNull();
    }
    const pending = await svc.getPending();
    expect(pending.length).toBe(1);
  });
  it('rejects empty title', async () => {
    const svc = makeService();
    const r = await svc.add('  ');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.kind).toBe('ValidationError');
  });
});

describe('TaskService ordering pending', () => {
  it('orders by priority then dueDate then title', async () => {
    const svc = makeService();
    await svc.add('C low later', 3, '2025-12-31');
    await svc.add('A high no date', 1);
    await svc.add('B high earlier', 1, '2025-01-01');
    const list = await svc.getPending();
    expect(list.map(t => t.title)).toEqual(['B high earlier', 'A high no date', 'C low later']);
  });
  it('orders same priority by dueDate presence, chronological order, then title', async () => {
    const svc = makeService();
    await svc.add('No due', 2);
    await svc.add('Later due', 2, '2025-12-31');
    await svc.add('Earlier due', 2, '2025-01-01');
    await svc.add('Another later due', 2, '2025-12-31');
    const list = await svc.getPending();
    expect(list.map(t => t.title)).toEqual([
      'Earlier due', // earliest date first
      'Another later due', // same later date, alphabetical before 'Later due'
      'Later due', // same later date, comes after alphabetically
      'No due' // tasks without due date come last
    ]);
  });
});

describe('TaskService complete & undo', () => {
  it('moves task from pending to completed and back', async () => {
    const svc = makeService();
    const addRes = await svc.add('Finish report');
    if (!addRes.ok) throw new Error('add failed');
    const id = addRes.value.id;
    const fixed = new Date('2025-11-23T10:00:00Z');
    const completeRes = await svc.complete(id, () => fixed);
    expect(completeRes.ok).toBe(true);
    const pendingAfterComplete = await svc.getPending();
    expect(pendingAfterComplete.length).toBe(0);
    const completed = await svc.getCompleted();
    expect(completed.length).toBe(1);
    expect(completed[0].completedAt).toBe(fixed.toISOString());
    const undoRes = await svc.undo(id);
    expect(undoRes.ok).toBe(true);
    const pendingAfterUndo = await svc.getPending();
    expect(pendingAfterUndo.length).toBe(1);
  });
});

describe('TaskService update and delete', () => {
  it('updates task fields and reorders', async () => {
    const svc = makeService();
    const a = await svc.add('Alpha', 2);
    const b = await svc.add('Bravo', 3);
    if (!b.ok) throw new Error();
    const updated = { ...b.value, priority: 1 };
    const upRes = await svc.update(updated);
    expect(upRes.ok).toBe(true);
    const pending = await svc.getPending();
    expect(pending[0].id).toBe(updated.id);
  });
  it('deletes task', async () => {
    const svc = makeService();
    const a = await svc.add('Task to delete');
    if (!a.ok) throw new Error();
    const delRes = await svc.delete(a.value.id);
    expect(delRes.ok).toBe(true);
    const pending = await svc.getPending();
    expect(pending.length).toBe(0);
  });

  it('returns error when updating non-existent task', async () => {
    const svc = makeService();
    const fakeTask = { id: 'fake-id', title: 'Test', priority: 1, dueDate: null, completed: false, completedAt: null };
    const result = await svc.update(fakeTask);
    expect(result.ok).toBe(false);
    expect(result.error.kind).toBe('NotFound');
  });

  it('returns error when deleting non-existent task', async () => {
    const svc = makeService();
    const result = await svc.delete('fake-id');
    expect(result.ok).toBe(false);
    expect(result.error.kind).toBe('NotFound');
  });

  it('returns error when completing non-existent task', async () => {
    const svc = makeService();
    const result = await svc.complete('fake-id');
    expect(result.ok).toBe(false);
    expect(result.error.kind).toBe('NotFound');
  });

  it('returns error when undoing non-existent task', async () => {
    const svc = makeService();
    const result = await svc.undo('fake-id');
    expect(result.ok).toBe(false);
    expect(result.error.kind).toBe('NotFound');
  });

  it('returns task when completing already completed task', async () => {
    const svc = makeService();
    const addRes = await svc.add('Test task');
    if (!addRes.ok) throw new Error();
    
    const completeRes1 = await svc.complete(addRes.value.id);
    expect(completeRes1.ok).toBe(true);
    
    const completeRes2 = await svc.complete(addRes.value.id);
    expect(completeRes2.ok).toBe(true);
    expect(completeRes2.value.completed).toBe(true);
  });

  it('returns task when undoing already pending task', async () => {
    const svc = makeService();
    const addRes = await svc.add('Test task');
    if (!addRes.ok) throw new Error();
    
    const undoRes = await svc.undo(addRes.value.id);
    expect(undoRes.ok).toBe(true);
    expect(undoRes.value.completed).toBe(false);
  });
});
