import * as React from 'react';
import { cn } from '@/utils/helpers';

// ── Card Root ───────────────────────────────────────────────────────────────
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    /** Adds a subtle hover shadow and border color change */
    hoverable?: boolean;
  }
>(({ className, hoverable, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'bg-card text-card-foreground rounded-xl border border-border shadow-xs',
      hoverable && 'transition-shadow duration-200 hover:shadow-card-hover hover:border-zinc-300 dark:hover:border-zinc-700',
      className
    )}
    {...props}
  />
));
Card.displayName = 'Card';

// ── Card Header ─────────────────────────────────────────────────────────────
const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-col gap-1.5 p-6', className)}
    {...props}
  />
));
CardHeader.displayName = 'CardHeader';

// ── Card Title ──────────────────────────────────────────────────────────────
const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn('text-base font-semibold leading-none tracking-tight text-foreground', className)}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

// ── Card Description ────────────────────────────────────────────────────────
const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-muted-foreground leading-relaxed', className)}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';

// ── Card Content ────────────────────────────────────────────────────────────
const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('p-6 pt-0', className)}
    {...props}
  />
));
CardContent.displayName = 'CardContent';

// ── Card Footer ─────────────────────────────────────────────────────────────
const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center p-6 pt-0', className)}
    {...props}
  />
));
CardFooter.displayName = 'CardFooter';

// ── Stat Card ── commonly used on dashboards ─────────────────────────────────
interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  iconClassName?: string;
  className?: string;
}

const StatCard = ({
  icon: Icon,
  label,
  value,
  sub,
  iconClassName,
  className,
}: StatCardProps) => (
  <Card className={cn('p-6', className)}>
    <div className="flex items-center justify-between mb-4">
      <div className={cn('icon-container-md rounded-lg', iconClassName ?? 'bg-muted text-muted-foreground')}>
        <Icon className="w-5 h-5" />
      </div>
      {sub && (
        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
          {sub}
        </span>
      )}
    </div>
    <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
    <p className="text-sm text-muted-foreground mt-1">{label}</p>
  </Card>
);

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  StatCard,
};
