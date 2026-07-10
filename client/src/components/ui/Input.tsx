import * as React from 'react';
import { cn } from '@/utils/helpers';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Optional leading icon element */
  startIcon?: React.ReactNode;
  /** Optional trailing icon element */
  endIcon?: React.ReactNode;
  /** Error message — renders red border + message below */
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, startIcon, endIcon, error, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {/* Leading icon */}
        {startIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none flex items-center">
            {startIcon}
          </div>
        )}

        <input
          type={type}
          ref={ref}
          className={cn(
            // Base
            'flex h-9 w-full rounded-lg border bg-background',
            'px-3 py-1 text-sm text-foreground',
            'placeholder:text-muted-foreground',
            'transition-colors duration-150',
            // Focus
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0',
            // Disabled
            'disabled:cursor-not-allowed disabled:opacity-50',
            // File input
            'file:border-0 file:bg-transparent file:text-sm file:font-medium',
            // Normal border
            !error ? 'border-input' : 'border-red-400 dark:border-red-500',
            // Padding adjustments for icons
            startIcon && 'pl-9',
            endIcon && 'pr-9',
            className
          )}
          {...props}
        />

        {/* Trailing icon */}
        {endIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground flex items-center">
            {endIcon}
          </div>
        )}

        {/* Error message */}
        {error && (
          <p className="mt-1.5 text-xs text-red-500 dark:text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
