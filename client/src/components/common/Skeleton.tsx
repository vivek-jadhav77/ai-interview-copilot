import { cn } from '@/utils/helpers';

interface SkeletonProps {
  className?: string;
}

// ── Base skeleton — single element ──────────────────────────────────────────
export const Skeleton = ({ className }: SkeletonProps) => (
  <div
    className={cn(
      'skeleton rounded-md',
      // Explicit light/dark base colors for skeleton shimmer
      'bg-zinc-200 dark:bg-zinc-800',
      className
    )}
  />
);

// ── Card skeleton — matches StatCard layout ──────────────────────────────────
export const CardSkeleton = () => (
  <div className="app-card p-6 space-y-4">
    <div className="flex items-center justify-between">
      <Skeleton className="h-9 w-9 rounded-lg" />
      <Skeleton className="h-5 w-16 rounded-md" />
    </div>
    <Skeleton className="h-7 w-20" />
    <Skeleton className="h-4 w-36" />
  </div>
);

// ── Table row skeleton ───────────────────────────────────────────────────────
export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-2">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 p-3 rounded-lg">
        <Skeleton className="h-9 w-9 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-7 w-16 rounded-full" />
      </div>
    ))}
  </div>
);

// ── List item skeleton ──────────────────────────────────────────────────────
export const ListSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-start gap-3">
        <Skeleton className="h-5 w-5 rounded mt-0.5 flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      </div>
    ))}
  </div>
);

// ── Form skeleton ──────────────────────────────────────────────────────────
export const FormSkeleton = () => (
  <div className="space-y-5">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    ))}
    <Skeleton className="h-9 w-full rounded-lg mt-2" />
  </div>
);

// ── Text skeleton — paragraph lines ─────────────────────────────────────────
export const TextSkeleton = ({ lines = 3 }: { lines?: number }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton
        key={i}
        className={cn(
          'h-4',
          i === lines - 1 ? 'w-3/4' : 'w-full'
        )}
      />
    ))}
  </div>
);
