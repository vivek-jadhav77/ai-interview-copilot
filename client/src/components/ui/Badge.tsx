import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/helpers';

const badgeVariants = cva(
  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border transition-colors duration-150',
  {
    variants: {
      variant: {
        /** Neutral default */
        default:
          'bg-secondary text-secondary-foreground border-border',
        /** Blue — primary accent information */
        primary:
          'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
        /** Green — success, passing score, active */
        success:
          'bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800',
        /** Amber — warning, in-progress, medium score */
        warning:
          'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
        /** Red — error, fail, hard difficulty */
        danger:
          'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800',
        /** Zinc — truly neutral, secondary info */
        neutral:
          'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700',
        /** Outline only — minimal badge */
        outline:
          'bg-transparent text-foreground border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant }), className)}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';

// ── Convenience score badge ─────────────────────────────────────────────────
// Maps a 0–100 score to the appropriate semantic color
export const ScoreBadge = ({ score }: { score: number }) => {
  const variant =
    score >= 85 ? 'success' :
    score >= 70 ? 'warning' :
    score >= 50 ? 'warning' :
    'danger';
  const label =
    score >= 85 ? 'Excellent' :
    score >= 70 ? 'Good' :
    score >= 50 ? 'Average' :
    'Needs Work';

  return (
    <Badge variant={variant}>
      {score}% · {label}
    </Badge>
  );
};

// ── Difficulty badge ────────────────────────────────────────────────────────
export const DifficultyBadge = ({ difficulty }: { difficulty: string }) => {
  const variant =
    difficulty === 'easy'   ? 'success' :
    difficulty === 'medium' ? 'warning' :
    'danger';

  return (
    <Badge variant={variant}>
      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
    </Badge>
  );
};

export { Badge, badgeVariants };
