import type { IntegrationStatus } from '#/lib/types'
import { cn } from '#/lib/utils'

const LABEL: Record<IntegrationStatus, string> = {
  synced: 'Synced',
  syncing: 'Syncing',
  conflict: 'Conflict',
  error: 'Error',
}

const DOT: Record<IntegrationStatus, string> = {
  synced: 'bg-[var(--color-success)]',
  syncing: 'bg-[var(--color-info)] animate-pulse',
  conflict: 'bg-[var(--color-warning)]',
  error: 'bg-[var(--color-danger)]',
}

const TEXT: Record<IntegrationStatus, string> = {
  synced: 'text-[var(--color-success)]',
  syncing: 'text-[var(--color-info)]',
  conflict: 'text-[var(--color-warning)]',
  error: 'text-[var(--color-danger)]',
}

export function StatusPill({
  status,
  className,
}: {
  status: IntegrationStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1 text-xs font-medium',
        TEXT[status],
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT[status])} />
      {LABEL[status]}
    </span>
  )
}
