import { Task } from '../Task';

export interface TaskRepository {
  listAll(): Promise<Task[]>;
  add(task: Task): Promise<void>;
  update(task: Task): Promise<void>;
  delete(id: string): Promise<void>;
}
