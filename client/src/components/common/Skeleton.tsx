import { cn } from '@/utils/format';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-surface-2', className)} aria-hidden="true">
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-linear-to-r from-transparent via-fg/5 to-transparent" />
    </div>
  );
}

export function CardGridSkeleton({ count = 6, className, itemClassName = 'h-80' }: { count?: number; className?: string; itemClassName?: string }) {
  return (
    <div className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3', className)} role="status" aria-label="Loading content">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={cn('rounded-3xl', itemClassName)} />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center" role="alert">
      <p className="font-heading text-lg tracking-wide uppercase">Something went wrong</p>
      <p className="mt-2 text-sm text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-primary btn-sm mt-5">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message }: { title: string; message?: string }) {
  return (
    <div className="card mx-auto max-w-lg p-10 text-center">
      <p className="font-heading text-xl tracking-wide uppercase">{title}</p>
      {message && <p className="mt-2 text-sm text-muted">{message}</p>}
    </div>
  );
}
