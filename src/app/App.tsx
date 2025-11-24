import React, { useEffect, useState } from 'react';
import { useServices } from './providers/DiProvider';
import { ToastProvider } from '../shared/toast/ToastContext';
import { ErrorBoundaryWithToast } from './providers/ErrorBoundary';
import { Task } from '../features/tasks/domain/Task';
import { TaskForm } from '../features/tasks/ui/TaskForm';
import { TaskList } from '../features/tasks/ui/TaskList';

export const App: React.FC = () => {
  const { tasks: svc } = useServices();
  const [pending, setPending] = useState<Task[]>([]);
  const [completed, setCompleted] = useState<Task[]>([]);

  async function refresh() {
    setPending(await svc.getPending());
    setCompleted(await svc.getCompleted());
  }

  useEffect(() => { refresh(); }, []);

  return (
    <ToastProvider>
    <ErrorBoundaryWithToast>
    <main className="p-4 max-w-2xl mx-auto" role="main">
      <h1 className="text-2xl font-semibold mb-4">To-Do App</h1>
      <section aria-labelledby="add-heading" className="mb-6">
        <h2 id="add-heading" className="text-xl mb-2">Add Task</h2>
        <TaskForm onAdded={refresh} service={svc} />
      </section>
      <div className="grid md:grid-cols-2 gap-6">
        <section aria-labelledby="pending-heading">
          <h2 id="pending-heading" className="text-xl mb-2">Pending</h2>
          <TaskList variant="pending" tasks={pending} onChange={refresh} service={svc} />
        </section>
        <section aria-labelledby="completed-heading">
          <h2 id="completed-heading" className="text-xl mb-2">Completed</h2>
          <TaskList variant="completed" tasks={completed} onChange={refresh} service={svc} />
        </section>
      </div>
    </main>
    </ErrorBoundaryWithToast>
    </ToastProvider>
  );
};
