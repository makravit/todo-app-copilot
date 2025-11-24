import { Task } from '../domain/Task';
import { TaskRepository } from '../domain/ports/TaskRepository';

const STORAGE_KEY = 'todo.app.tasks.v1';

interface Persisted {
  version: 1;
  tasks: Task[];
}

function load(): Persisted {
  const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
  if (!raw) return { version: 1, tasks: [] };
  try {
    const parsed = JSON.parse(raw) as Persisted;
    if (parsed.version !== 1 || !Array.isArray(parsed.tasks)) return { version: 1, tasks: [] };
    return parsed;
  } catch {
    return { version: 1, tasks: [] };
  }
}

function save(data: Persisted) {
  globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(data));
}

export class LocalStorageTaskRepository implements TaskRepository {
  async listAll(): Promise<Task[]> {
    return load().tasks.slice();
  }
  async add(task: Task): Promise<void> {
    const state = load();
    state.tasks.push(task);
    save(state);
  }
  async update(task: Task): Promise<void> {
    const state = load();
    const idx = state.tasks.findIndex(t => t.id === task.id);
    if (idx >= 0) {
      state.tasks[idx] = task;
      save(state);
    }
  }
  async delete(id: string): Promise<void> {
    const state = load();
    const next = state.tasks.filter(t => t.id !== id);
    state.tasks = next;
    save(state);
  }
}
