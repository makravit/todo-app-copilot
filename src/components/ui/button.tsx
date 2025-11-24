import * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'success';
  size?: 'sm' | 'md';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    const base = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none';
    const sizes: Record<string, string> = {
      md: 'text-sm h-10 px-4 gap-2',
      sm: 'text-xs h-8 px-3 gap-1'
    };
    const styles: Record<string, string> = {
      default: 'bg-blue-600 text-white hover:bg-blue-500',
      destructive: 'bg-red-600 text-white hover:bg-red-500',
      outline: 'border border-gray-300 bg-white hover:bg-gray-100 text-gray-900',
      success: 'bg-green-600 text-white hover:bg-green-500'
    };
    return <button ref={ref} className={`${base} ${sizes[size]} ${styles[variant]}${className ? ' ' + className : ''}`} {...props} />;
  }
);
Button.displayName = 'Button';
