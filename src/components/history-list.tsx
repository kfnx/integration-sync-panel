import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleSlash,
  Clock,
  XCircle,
} from 'lucide-react'
import type { SyncEvent, SyncEventStatus } from '#/lib/types'
import { formatTimestamp, formatValue } from '#/lib/utils'
import { EmptyState } from '#/components/ui/empty-state'

const STATUS_META: Record<
  SyncEventStatus,
  { icon: React.ElementType; label: string; color: string }
> = {
  applied: { icon: CheckCircle2, label: 'Applied', color: 'text-[var(--color-success)]' },
  partial: { icon: Clock, label: 'Partial', color: 'text-[var(--color-warning)]' },
  cancelled: {
    icon: CircleSlash,
    label: 'Cancelled',
    color: 'text-[var(--color-fg-muted)]',
  },
  failed: { icon: XCircle, label: 'Failed', color: 'text-[var(--color-danger)]' },
}

export function HistoryList({ events }: { events: SyncEvent[] }) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={<Clock className="h-6 w-6" />}
        title="No sync history yet"
        description="Past syncs and the changes they applied will appear here."
      />
    )
  }

  return (
    <ol className="relative space-y-3 border-l border-[var(--color-border)] pl-6">
      {events.map((event) => (
        <EventRow key={event.id} event={event} />
      ))}
    </ol>
  )
}

function EventRow({ event }: { event: SyncEvent }) {
  const [open, setOpen] = useState(false)
  const meta = STATUS_META[event.status]
  const Icon = meta.icon
  const hasChanges = event.changes.length > 0

  return (
    <li className="relative">
      <span
        className={`absolute -left-[30px] top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-bg)] ${meta.color}`}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="card overflow-hidden">
        <button
          onClick={() => hasChanges && setOpen((o) => !o)}
          disabled={!hasChanges}
          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--color-surface-2)]/50 disabled:cursor-default disabled:hover:bg-transparent"
        >
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{event.summary}</span>
              <span className={`text-xs ${meta.color}`}>{meta.label}</span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-fg-muted)]">
              {formatTimestamp(event.timestamp)} · v{event.version}
            </p>
          </div>
          {hasChanges ? (
            open ? (
              <ChevronDown className="h-4 w-4 text-[var(--color-fg-subtle)]" />
            ) : (
              <ChevronRight className="h-4 w-4 text-[var(--color-fg-subtle)]" />
            )
          ) : null}
        </button>
        {open && hasChanges ? (
          <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] bg-[var(--color-surface)]/40">
            {event.changes.map((c, i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2 text-xs"
              >
                <span className="mono truncate text-[var(--color-fg-muted)]">
                  {c.field}
                </span>
                <div className="flex items-center gap-2 mono">
                  <span className="text-[var(--color-fg-subtle)] line-through">
                    {formatValue(c.from)}
                  </span>
                  <ArrowRight className="h-3 w-3 text-[var(--color-fg-subtle)]" />
                  <span className="text-[var(--color-fg)]">
                    {formatValue(c.to)}
                  </span>
                </div>
                <span className="justify-self-end text-[10px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
                  via {c.resolution}
                </span>
              </div>
            ))}
            {event.errorMessage ? (
              <div className="px-4 py-2 text-xs text-[var(--color-danger)]">
                {event.errorMessage}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  )
}
