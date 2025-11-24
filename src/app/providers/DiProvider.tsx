import React, { createContext, useContext, useMemo } from 'react';
import { LocalStorageTaskRepository } from '../../features/tasks/infra/LocalStorageTaskRepository';
import { Logger } from '../../features/tasks/infra/Logger';
import { TaskService } from '../../features/tasks/state/TaskService';

interface Services {
  tasks: TaskService;
}

const DiContext = createContext<Services | undefined>(undefined);

export const DiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const services = useMemo(() => {
    const logger = new Logger('debug');
    const repo = new LocalStorageTaskRepository();
    const tasks = new TaskService(repo, logger);
    return { tasks };
  }, []);
  return <DiContext.Provider value={services}>{children}</DiContext.Provider>;
};

export function useServices(): Services {
  const ctx = useContext(DiContext);
  if (!ctx) throw new Error('Services not available');
  return ctx;
}
