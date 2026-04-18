import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)]/40 px-6 py-10 text-center">
      {icon ? (
        <div className="text-[var(--color-fg-subtle)]">{icon}</div>
      ) : null}
      <div>
        <p className="text-sm font-medium text-[var(--color-fg)]">{title}</p>
        {description ? (
          <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  )
}
