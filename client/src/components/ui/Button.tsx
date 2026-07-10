import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/helpers';

const buttonVariants = cva(
  // Base styles shared by all variants
  [
    'inline-flex items-center justify-center gap-2',
    'rounded-lg text-sm font-medium',
    'border transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:pointer-events-none',
    'select-none cursor-pointer whitespace-nowrap',
  ],
  {
    variants: {
      variant: {
        /** Solid blue — primary call to action */
        default:
          'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 hover:border-blue-700',
        /** Neutral surface — secondary actions */
        secondary:
          'bg-secondary text-secondary-foreground border-border hover:bg-muted',
        /** Ghost — low-emphasis, icon buttons */
        ghost:
          'bg-transparent text-muted-foreground border-transparent hover:bg-accent hover:text-accent-foreground',
        /** Outline — medium emphasis, alternative to secondary */
        outline:
          'bg-transparent text-foreground border-border hover:bg-accent hover:text-accent-foreground',
        /** Destructive — irreversible actions */
        danger:
          'bg-transparent text-red-600 dark:text-red-400 border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950',
        /** Link style — inline, no background */
        link:
          'bg-transparent text-blue-600 dark:text-blue-400 border-transparent underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        sm:   'h-8 px-3 text-xs rounded-md gap-1.5',
        md:   'h-9 px-4',
        lg:   'h-10 px-6',
        xl:   'h-11 px-8 text-base',
        icon: 'h-9 w-9 p-0',
        'icon-sm': 'h-8 w-8 p-0',
        'icon-lg': 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Shows a spinner when true and disables the button */
  loading?: boolean;
  /** Renders as a different element (e.g., 'a') while keeping button styles */
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="h-4 w-4 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            {children}
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
