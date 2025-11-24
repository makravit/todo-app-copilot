import * as React from 'react';
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({ className, ...props }, ref) => {
  return <select ref={ref} className={"border border-gray-300 rounded-md h-10 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 " + (className||'')} {...props} />;
});
Select.displayName = 'Select';
