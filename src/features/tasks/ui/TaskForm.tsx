import React, { useState, useRef } from 'react';
import { TaskService } from '../../tasks/state/TaskService';
import { useToast } from '../../../shared/toast/ToastContext';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Select } from '../../../components/ui/select';
import { Plus } from 'lucide-react';
import { DatePicker } from '../../../components/ui/datepicker';

interface Props { service: TaskService; onAdded?: () => void; }

export const TaskForm: React.FC<Props> = ({ service, onAdded }) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<number>(2);
  const [dueDate, setDueDate] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement | null>(null);
  const { push } = useToast();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await service.add(title, priority as any, dueDate || null);
    if (!res.ok) {
      setError(res.error.message);
      push({ kind: 'error', message: res.error.message });
      return;
    }
    setTitle(''); setDueDate(''); setPriority(2); setError(null);
    push({ kind: 'success', message: 'Task added' });
    onAdded?.();
    // return focus to title for rapid entry
    titleRef.current?.focus();
  }

  return (
    <form onSubmit={submit} aria-label="Add Task" className="space-y-4" role="form">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1" htmlFor="task-title">Title</label>
          <Input id="task-title" ref={titleRef} aria-describedby={error ? 'task-title-error' : undefined} value={title} onChange={e => setTitle(e.target.value)} required maxLength={200} placeholder="Write a clear task title" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="task-priority">Priority</label>
          <Select id="task-priority" value={priority} onChange={e => setPriority(Number(e.target.value))} aria-label="Priority">
            <option value={1}>High</option>
            <option value={2}>Medium</option>
            <option value={3}>Low</option>
          </Select>
        </div>
        <div className="md:col-span-1">
          <label className="block text-sm font-medium mb-1" htmlFor="task-due-picker">Due Date</label>
          <DatePicker id="task-due-picker" value={dueDate || null} onChange={d => setDueDate(d || '')} />
        </div>
      </div>
      {error && <div id="task-title-error" role="alert" className="text-red-600 text-sm" aria-live="assertive">{error}</div>}
      <div className="flex justify-start">
        <Button size="md" type="submit" variant="default" aria-label="Add task"><Plus className="w-4 h-4" />Add Task</Button>
      </div>
    </form>
  );
};
