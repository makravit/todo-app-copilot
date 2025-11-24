import React from 'react';
import { Task } from '../domain/Task';
import { TaskService } from '../state/TaskService';
import { TaskItem } from './TaskItem';

interface Props {
  tasks: Task[];
  service: TaskService;
  variant: 'pending' | 'completed';
  onChange?: () => void;
}

export const TaskList: React.FC<Props> = ({ tasks, service, variant, onChange }) => {
  if (tasks.length === 0) {
    return <div role="status" className="text-sm italic border border-dashed border-gray-300 rounded-md p-4 bg-gray-50">No {variant === 'pending' ? 'pending' : 'completed'} tasks.</div>;
  }
  return (
    <ul aria-label={`${variant} tasks`} role="list" className="list-none m-0 p-0 space-y-3">
      {tasks.map(t => <TaskItem key={t.id} task={t} service={service} onChange={onChange} />)}
    </ul>
  );
};
