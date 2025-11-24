import { describe, it, expect, beforeEach } from 'vitest';
import { LocalStorageTaskRepository } from '../../infra/LocalStorageTaskRepository';
import { Logger } from '../../infra/Logger';
import { TaskService } from '../../state/TaskService';

class CaptureLogger extends Logger {
  entries: any[] = [];
  override log(level: any, event: string, data?: unknown) {
    this.entries.push({ level, event, data });
    super.log(level, event, data);
  }
}

describe('TaskService integration with LocalStorage', () => {
  let svc: TaskService; let logger: CaptureLogger;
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
    logger = new CaptureLogger('debug');
    svc = new TaskService(new LocalStorageTaskRepository(), logger);
  });
  it('add -> complete -> undo flows update storage and logs', async () => {
    const add = await svc.add('Integration Task', 1, null);
    expect(add.ok).toBe(true);
    const id = add.ok ? add.value.id : '';
    const complete = await svc.complete(id, () => new Date('2025-11-23T11:00:00Z'));
    expect(complete.ok).toBe(true);
    const undo = await svc.undo(id);
    expect(undo.ok).toBe(true);
    const pending = await svc.getPending();
    expect(pending.length).toBe(1);
    const completed = await svc.getCompleted();
    expect(completed.length).toBe(0);
    const events = logger.entries.map(e => e.event);
    expect(events).toContain('task.added');
    expect(events).toContain('task.completed');
    expect(events).toContain('task.uncompleted');
    expect(events).toContain('list.pending.viewed');
    expect(events).toContain('list.completed.viewed');
  });
});
