import React, { useState, useRef, useEffect } from 'react';
import { Task } from '../domain/Task';
import { TaskService } from '../state/TaskService';
import { useToast } from '../../../shared/toast/ToastContext';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Select } from '../../../components/ui/select';
import { Check, Undo2, Edit3, Trash2, Save, X } from 'lucide-react';
import { Modal } from '../../../components/ui/modal';
import { Tooltip } from '../../../components/ui/tooltip';
import { DatePicker } from '../../../components/ui/datepicker';

interface Props {
  task: Task;
  service: TaskService;
  onChange?: () => void;
}

export const TaskItem: React.FC<Props> = ({ task, service, onChange }) => {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editPriority, setEditPriority] = useState<number>(task.priority);
  const [editDue, setEditDue] = useState(task.dueDate || '');
  const [showDelete, setShowDelete] = useState(false);
  const itemRef = useRef<HTMLLIElement | null>(null);
  const { push } = useToast();

  async function toggleComplete() {
    if (task.completed) {
      await service.undo(task.id);
      push({ kind: 'info', message: 'Task marked pending' });
    } else {
      await service.complete(task.id);
      push({ kind: 'success', message: 'Task completed' });
    }
    onChange?.();
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    const updated = { ...task, title: editTitle, priority: editPriority as any, dueDate: editDue || null };
    const result = await service.update(updated);
    
    if (result.ok) {
      // Only exit edit mode if update succeeded
      setEditing(false);
      onChange?.();
      push({ kind: 'success', message: 'Task updated' });
    } else {
      // Reset local state to original values since update failed
      setEditTitle(task.title);
      setEditPriority(task.priority);
      setEditDue(task.dueDate || '');
      push({ kind: 'error', message: result.error.message });
      // Stay in edit mode so user can fix the issue
    }
    
    // focus item for continuity
    itemRef.current?.focus();
  }

  async function performDelete() {
    await service.delete(task.id);
    onChange?.();
    push({ kind: 'info', message: 'Task deleted' });
  }

  useEffect(() => {
    if (editing) {
      // focus first input in edit form
      const input = itemRef.current?.querySelector('input[type="text"]') as HTMLInputElement | null;
      input?.focus();
    }
  }, [editing]);

  function handleKey(e: React.KeyboardEvent) {
    if (!editing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      const form = itemRef.current?.querySelector('form');
      form?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    } else if (e.key === 'Escape') {
      setEditing(false);
      itemRef.current?.focus();
    }
  }

  return (
    <li ref={itemRef} tabIndex={0} onKeyDown={handleKey} className="border rounded-md p-4 mb-3 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" data-testid={`task-${task.id}`}> 
      {editing ? (
        <form onSubmit={saveEdit} className="space-y-4" aria-label={`Edit ${task.title}`}> 
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} required maxLength={200} />
            </div>
            <div>
              <Select aria-label="Priority" value={editPriority} onChange={e => setEditPriority(Number(e.target.value))}>
                <option value={1}>High</option>
                <option value={2}>Medium</option>
                <option value={3}>Low</option>
              </Select>
            </div>
            <div className="md:col-span-3">
              <DatePicker value={editDue || null} onChange={d => setEditDue(d || '')} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" type="submit" variant="success" aria-label="Save changes"><Save className="w-4 h-4" />Save</Button>
            <Button size="sm" type="button" onClick={() => setEditing(false)} variant="outline" aria-label="Cancel edit"><X className="w-4 h-4" />Cancel</Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-base break-words max-w-[16rem]">{task.title}</span>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-200 font-semibold tracking-wide">{task.priority === 1 ? 'High' : task.priority === 2 ? 'Medium' : 'Low'}</span>
                {task.dueDate && <span className="text-xs text-gray-600">Due {task.dueDate}</span>}
                {task.completed && task.completedAt && (
                  <span className="text-xs text-green-700">Done {new Date(task.completedAt).toLocaleString()}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Tooltip label={task.completed ? 'Undo completion' : 'Mark complete'}>
              <Button size="sm" aria-label={task.completed ? 'Undo completion' : 'Mark complete'} onClick={toggleComplete} variant={task.completed ? 'outline' : 'default'}>
                {task.completed ? <><Undo2 className="w-4 h-4" />Undo</> : <><Check className="w-4 h-4" />Complete</>}
              </Button>
            </Tooltip>
            <Tooltip label="Edit task">
              <Button size="sm" aria-label="Edit task" onClick={() => setEditing(true)} variant="outline"><Edit3 className="w-4 h-4" />Edit</Button>
            </Tooltip>
            <Modal title="Delete Task" description="Are you sure you want to delete this task?" footer={<>
              <Button size="sm" variant="outline" onClick={() => setShowDelete(false)}>Cancel</Button>
              <Button size="sm" variant="destructive" onClick={() => { performDelete(); setShowDelete(false); }}>Delete</Button>
            </>} open={showDelete} onOpenChange={setShowDelete}>
              <p className="text-sm">{task.title}</p>
            </Modal>
            <Tooltip label="Delete task">
              <Button size="sm" aria-label="Delete task" onClick={() => setShowDelete(true)} variant="destructive"><Trash2 className="w-4 h-4" />Delete</Button>
            </Tooltip>
          </div>
        </div>
      )}
    </li>
  );
};
