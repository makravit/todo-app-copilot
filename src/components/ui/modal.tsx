import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

export interface ModalProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ trigger, open, onOpenChange, title, description, children, footer }) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
      <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95%] max-w-sm rounded-md bg-white p-4 shadow-lg focus:outline-none" aria-describedby={description ? 'dialog-desc' : undefined}>
        <div className="flex justify-between items-start mb-2">
          <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          <Dialog.Close aria-label="Close" className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4" /></Dialog.Close>
        </div>
        {description && <Dialog.Description id="dialog-desc" className="text-sm text-gray-600 mb-3">{description}</Dialog.Description>}
        <div className="mb-4">{children}</div>
        {footer && <div className="mt-2 flex justify-end gap-2">{footer}</div>}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
