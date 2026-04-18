import { Link, createFileRoute } from '@tanstack/react-router'
import { ChevronRight, AlertCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useIntegrationsStore } from '#/store/integrations'
import { StatusPill } from '#/components/ui/status-pill'
import { formatRelativeTime } from '#/lib/utils'
import type { IntegrationStatus } from '#/lib/types'

export const Route = createFileRoute('/')({ component: IntegrationsList })

const FILTERS: Array<{ id: 'all' | IntegrationStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'conflict', label: 'Conflicts' },
  { id: 'error', label: 'Errors' },
  { id: 'syncing', label: 'Syncing' },
  { id: 'synced', label: 'Synced' },
]

function IntegrationsList() {
  const integrations = useIntegrationsStore((s) => s.integrations)
  const [filter, setFilter] = useState<'all' | IntegrationStatus>('all')

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: integrations.length }
    for (const i of integrations) c[i.status] = (c[i.status] ?? 0) + 1
    return c
  }, [integrations])

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? integrations
        : integrations.filter((i) => i.status === filter),
    [integrations, filter],
  )

  const needsAttention = integrations.filter(
    (i) => i.status === 'conflict' || i.status === 'error',
  ).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Integrations</h1>
        <p className="text-sm text-[var(--color-fg-muted)]">
          {needsAttention > 0 ? (
            <span className="inline-flex items-center gap-1.5 text-[var(--color-warning)]">
              <AlertCircle className="h-3.5 w-3.5" />
              {needsAttention} integration{needsAttention === 1 ? '' : 's'} need
              {needsAttention === 1 ? 's' : ''} review
            </span>
          ) : (
            'All integrations are up to date.'
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--color-border)] pb-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === f.id
                ? 'bg-[var(--color-surface-2)] text-[var(--color-fg)]'
                : 'text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]'
            }`}
          >
            {f.label}
            <span className="ml-1.5 text-[var(--color-fg-subtle)]">
              {counts[f.id] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="card divide-y divide-[var(--color-border)] overflow-hidden">
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-[var(--color-fg-muted)]">
            No integrations in this view.
          </p>
        ) : (
          filtered.map((integration) => (
            <Link
              key={integration.id}
              to="/integrations/$id"
              params={{ id: integration.id }}
              className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[var(--color-surface-2)]/50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-2)] text-sm font-semibold text-[var(--color-fg)]">
                {integration.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">
                    {integration.name}
                  </p>
                  <span className="text-xs text-[var(--color-fg-subtle)] mono">
                    v{integration.version}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--color-fg-muted)]">
                  Last sync {formatRelativeTime(integration.lastSyncAt)}
                  {integration.status === 'conflict' && integration.conflictCount ? (
                    <>
                      {' · '}
                      <span className="text-[var(--color-warning)]">
                        {integration.conflictCount} conflict
                        {integration.conflictCount === 1 ? '' : 's'}
                      </span>
                    </>
                  ) : null}
                </p>
              </div>
              <StatusPill status={integration.status} />
              <ChevronRight className="h-4 w-4 text-[var(--color-fg-subtle)]" />
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
