import React, { createContext, useContext, useState, useCallback } from 'react';

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error' | 'info';
  message: string;
}

interface ToastApi {
  messages: ToastMessage[];
  push(msg: Omit<ToastMessage, 'id'>): void;
  remove(id: string): void;
}

const ToastContext = createContext<ToastApi | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode; autoRemoveAfter?: number; disableAutoRemove?: boolean }> = ({ children, autoRemoveAfter = 4000, disableAutoRemove = false }) => {
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  const push = useCallback((msg: Omit<ToastMessage, 'id'>) => {
    const id = crypto.randomUUID();
    setMessages(m => [...m, { ...msg, id }]);
    if (!disableAutoRemove) {
      setTimeout(() => setMessages(m => m.filter(x => x.id !== id)), autoRemoveAfter);
    }
  }, [autoRemoveAfter, disableAutoRemove]);

  const remove = useCallback((id: string) => setMessages(m => m.filter(x => x.id !== id)), []);

  return (
    <ToastContext.Provider value={{ messages, push, remove }}>
      {children}
      <div aria-live="polite" aria-atomic="true" className="fixed top-2 right-2 space-y-2 z-50">
        {messages.map(m => (
          <div key={m.id} role="status" className={
            `px-3 py-2 rounded text-sm shadow ${m.kind === 'error' ? 'bg-red-600 text-white' : m.kind === 'success' ? 'bg-green-600 text-white' : 'bg-gray-800 text-white'}`
          }>
            {m.message}
            <button onClick={() => remove(m.id)} aria-label="Dismiss" className="ml-2 text-xs underline">×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('ToastContext missing');
  return ctx;
}
