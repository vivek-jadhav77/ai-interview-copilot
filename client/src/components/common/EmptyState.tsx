import { motion } from 'framer-motion';
import { LucideIcon, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2 }}
    className="flex flex-col items-center justify-center py-14 px-8 text-center"
  >
    {/* Icon container — flat, no glow */}
    <div className="empty-state-icon">
      <Icon className="w-7 h-7 text-muted-foreground" />
    </div>

    <h3 className="text-base font-semibold text-foreground mb-1.5">{title}</h3>
    <p className="text-sm text-muted-foreground max-w-xs mb-6 leading-relaxed">
      {description}
    </p>

    {action && (
      <button onClick={action.onClick} className="btn-primary btn-sm">
        {action.label}
      </button>
    )}
  </motion.div>
);

// ── Error state ──────────────────────────────────────────────────────────────
interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export const ErrorState = ({
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  onRetry,
}: ErrorStateProps) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.2 }}
    className="flex flex-col items-center justify-center py-14 text-center"
  >
    <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950 flex items-center justify-center mb-4">
      <AlertCircle className="w-6 h-6 text-red-500 dark:text-red-400" />
    </div>

    <h3 className="text-base font-semibold text-foreground mb-1.5">{title}</h3>
    <p className="text-sm text-muted-foreground mb-6 max-w-xs leading-relaxed">
      {description}
    </p>

    {onRetry && (
      <button onClick={onRetry} className="btn-secondary btn-sm">
        Try Again
      </button>
    )}
  </motion.div>
);
