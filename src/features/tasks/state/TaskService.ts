import { v4 as uuid } from 'uuid';
import { Task, Priority, isValidDueDate, normalizeTitle } from '../domain/Task';
import { TaskRepository } from '../domain/ports/TaskRepository';
import { Logger } from '../infra/Logger';
import { Result, ok, err } from '../domain/Result';

export class TaskService {
  constructor(private repo: TaskRepository, private logger: Logger) {}

  private validateTitle(title: string): Result<string> {
    const trimmed = normalizeTitle(title);
    if (!trimmed) return err({ kind: 'ValidationError', message: 'Title required' });
    if (trimmed.length > 200) return err({ kind: 'ValidationError', message: 'Title too long' });
    return ok(trimmed);
  }

  private validateDueDate(d?: string | null): Result<string | null> {
    if (!d) return ok(null);
    if (!isValidDueDate(d)) return err({ kind: 'ValidationError', message: 'Invalid due date' });
    return ok(d);
  }

  async add(title: string, priority?: Priority, dueDate?: string | null): Promise<Result<Task>> {
    const vt = this.validateTitle(title);
    if (!vt.ok) return vt;
    const vd = this.validateDueDate(dueDate ?? null);
    if (!vd.ok) return vd;
    const task: Task = {
      id: uuid(),
      title: vt.value,
      priority: priority ?? 2,
      dueDate: vd.value,
      completed: false,
      completedAt: null
    };
    try {
      await this.repo.add(task);
      this.logger.info('task.added', { id: task.id, title: task.title, priority: task.priority, dueDate: task.dueDate });
      return ok(task);
    } catch (e) {
      return err({ kind: 'StorageError', message: 'Failed to add task', cause: e });
    }
  }

  async update(task: Task): Promise<Result<Task>> {
    const vt = this.validateTitle(task.title);
    if (!vt.ok) return vt;
    const vd = this.validateDueDate(task.dueDate ?? null);
    if (!vd.ok) return vd;
    const existing = (await this.repo.listAll()).find(t => t.id === task.id);
    if (!existing) return err({ kind: 'NotFound', message: 'Task not found' });
    const updated: Task = { ...existing, ...task, title: vt.value, dueDate: vd.value };
    try {
      await this.repo.update(updated);
      this.logger.info('task.edited', { id: updated.id, before: existing, after: updated });
      return ok(updated);
    } catch (e) {
      return err({ kind: 'StorageError', message: 'Failed to update task', cause: e });
    }
  }

  async delete(id: string): Promise<Result<void>> {
    const existing = (await this.repo.listAll()).find(t => t.id === id);
    if (!existing) return err({ kind: 'NotFound', message: 'Task not found' });
    try {
      await this.repo.delete(id);
      this.logger.info('task.deleted', { id });
      return ok(undefined);
    } catch (e) {
      return err({ kind: 'StorageError', message: 'Failed to delete', cause: e });
    }
  }

  async complete(id: string, now: () => Date = () => new Date()): Promise<Result<Task>> {
    const tasks = await this.repo.listAll();
    const t = tasks.find(t => t.id === id);
    if (!t) return err({ kind: 'NotFound', message: 'Task not found' });
    if (t.completed) return ok(t);
    const updated: Task = { ...t, completed: true, completedAt: now().toISOString() };
    try {
      await this.repo.update(updated);
      this.logger.info('task.completed', { id: updated.id, completedAt: updated.completedAt });
      return ok(updated);
    } catch (e) {
      return err({ kind: 'StorageError', message: 'Failed to complete', cause: e });
    }
  }

  async undo(id: string): Promise<Result<Task>> {
    const tasks = await this.repo.listAll();
    const t = tasks.find(t => t.id === id);
    if (!t) return err({ kind: 'NotFound', message: 'Task not found' });
    if (!t.completed) return ok(t); // no-op
    const updated: Task = { ...t, completed: false, completedAt: null };
    try {
      await this.repo.update(updated);
      this.logger.info('task.uncompleted', { id: updated.id });
      return ok(updated);
    } catch (e) {
      return err({ kind: 'StorageError', message: 'Failed to undo', cause: e });
    }
  }

  private sortPending(tasks: Task[]): Task[] {
    return tasks
      .filter(t => !t.completed)
      .sort((a, b) => {
        if (a.priority !== b.priority) return a.priority - b.priority;
        const aDue = a.dueDate ?? null;
        const bDue = b.dueDate ?? null;
        if (aDue && bDue && aDue !== bDue) return aDue < bDue ? -1 : 1;
        if (aDue && !bDue) return -1;
        if (!aDue && bDue) return 1;
        return a.title.localeCompare(b.title);
      });
  }

  private sortCompleted(tasks: Task[]): Task[] {
    return tasks
      .filter(t => t.completed && t.completedAt)
      .sort((a, b) => {
        if (a.completedAt === b.completedAt) return a.title.localeCompare(b.title);
        return a.completedAt! > b.completedAt! ? -1 : 1;
      });
  }

  async getPending(): Promise<Task[]> {
    const all = await this.repo.listAll();
    const list = this.sortPending(all);
    this.logger.info('list.pending.viewed', { count: list.length });
    return list;
  }

  async getCompleted(): Promise<Task[]> {
    const all = await this.repo.listAll();
    const list = this.sortCompleted(all);
    this.logger.info('list.completed.viewed', { count: list.length });
    return list;
  }
}
