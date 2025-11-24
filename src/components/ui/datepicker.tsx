import * as React from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { format } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { Button } from './button';
import * as Dialog from '@radix-ui/react-dialog';

interface DatePickerProps {
  value: string | null;
  onChange: (iso: string | null) => void;
  id?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({ value, onChange, id }) => {
  const [open, setOpen] = React.useState(false);
  const selected = value ? new Date(value + 'T00:00:00') : undefined;
  function handleSelect(d?: Date) {
    if (!d) { onChange(null); } else { onChange(format(d, 'yyyy-MM-dd')); }
    setOpen(false);
  }
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div className="flex items-center gap-2" id={id}>
        <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700" aria-label="Due date value">{value ? value : 'No due date'}</span>
        <Dialog.Trigger asChild>
          <Button size="sm" type="button" variant="outline" aria-label="Pick due date"><CalendarDays className="w-4 h-4" /></Button>
        </Dialog.Trigger>
        {value && <Button size="sm" type="button" variant="outline" onClick={() => onChange(null)} aria-label="Clear date">Clear</Button>}
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/30" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-md p-4 shadow focus:outline-none w-[22rem]">
          <DayPicker mode="single" selected={selected} onSelect={handleSelect} />
          <Dialog.Close asChild>
            <Button size="sm" type="button" variant="outline" className="mt-2">Close</Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
