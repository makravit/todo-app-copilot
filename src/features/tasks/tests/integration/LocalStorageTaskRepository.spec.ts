import { describe, it, expect, beforeEach } from 'vitest';
import { LocalStorageTaskRepository } from '../../infra/LocalStorageTaskRepository';
import { Task } from '../../domain/Task';

function makeTask(id: string): Task { return { id, title: 'T'+id, priority: 2, dueDate: null, completed: false, completedAt: null }; }

describe('LocalStorageTaskRepository', () => {
  beforeEach(() => {
    if (!globalThis.localStorage) {
      let store: Record<string, string> = {};
      globalThis.localStorage = {
        getItem: (key: string) => store[key] ?? null,
        setItem: (key: string, value: string) => { store[key] = value; },
        removeItem: (key: string) => { delete store[key]; },
        clear: () => { store = {}; },
      } as Storage;
    }
    globalThis.localStorage.clear();
  });
  it('persists add and listAll', async () => {
    const repo = new LocalStorageTaskRepository();
    await repo.add(makeTask('1'));
    await repo.add(makeTask('2'));
    const all = await repo.listAll();
    expect(all.length).toBe(2);
  });
  it('updates task', async () => {
    const repo = new LocalStorageTaskRepository();
    await repo.add(makeTask('1'));
    const t = (await repo.listAll())[0];
    t.title = 'Changed';
    await repo.update(t);
    const again = await repo.listAll();
    expect(again[0].title).toBe('Changed');
  });
  it('deletes task', async () => {
    const repo = new LocalStorageTaskRepository();
    await repo.add(makeTask('1'));
    await repo.delete('1');
    const all = await repo.listAll();
    expect(all.length).toBe(0);
  });

  it('handles invalid version in localStorage (covers error path)', async () => {
    // Set invalid data with wrong version
    globalThis.localStorage.setItem('todo.app.tasks.v1', JSON.stringify({
      version: 2, // Wrong version
      tasks: []
    }));
    
    const repo = new LocalStorageTaskRepository();
    const all = await repo.listAll();
    
    // Should return empty array due to invalid version
    expect(all.length).toBe(0);
  });

  it('handles invalid tasks format in localStorage (covers error path)', async () => {
    // Set invalid data with tasks not being an array  
    globalThis.localStorage.setItem('todo.app.tasks.v1', JSON.stringify({
      version: 1,
      tasks: "invalid" // Not an array
    }));
    
    const repo = new LocalStorageTaskRepository();
    const all = await repo.listAll();
    
    // Should return empty array due to invalid tasks format
    expect(all.length).toBe(0);
  });

  it('handles invalid JSON in localStorage (covers catch block)', async () => {
    // Set invalid JSON to trigger the catch block
    globalThis.localStorage.setItem('todo.app.tasks.v1', 'invalid-json{[');
    
    const repo = new LocalStorageTaskRepository();
    const all = await repo.listAll();
    
    // Should return empty array due to JSON parsing error
    expect(all.length).toBe(0);
  });

  it('update method handles non-existent task gracefully', async () => {
    const repo = new LocalStorageTaskRepository();
    
    // Ensure localStorage starts empty
    globalThis.localStorage.clear();
    
    // Try to update a task that doesn't exist - use makeTask helper
    const nonExistentTask = makeTask('non-existent-id');
    await repo.update(nonExistentTask);
    
    // Should not crash and storage should remain empty
    const tasks = await repo.listAll();
    expect(tasks).toEqual([]);
  });
});
