import { ArrowRight, Check, GitMerge, Lock, Server } from 'lucide-react'
import type { Resolution, SyncChange } from '#/lib/types'
import { cn, formatValue } from '#/lib/utils'
import { computeLocalValue, isConflict } from '#/store/integrations'

type Props = {
  change: SyncChange
  resolution: Resolution
  onResolve: (resolution: Resolution) => void
}

export function ChangeReviewCard({ change, resolution, onResolve }: Props) {
  const conflict = isConflict(change)
  const localValue = computeLocalValue(change.field_name, change.current_value)

  return (
    <div
      className={cn(
        'card overflow-hidden',
        conflict && resolution === 'pending'
          ? 'border-[var(--color-warning)]/40'
          : '',
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface-2)]/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-sm bg-[var(--color-bg)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
            {change.change_type}
          </span>
          <span className="mono text-xs text-[var(--color-fg)]">
            {change.field_name}
          </span>
        </div>
        {conflict ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-warning)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--color-warning)]">
            <GitMerge className="h-3 w-3" /> Conflict
          </span>
        ) : (
          <span className="text-[10px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
            Auto-apply
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-px bg-[var(--color-border)] md:grid-cols-2">
        <ValuePane
          label="Local"
          icon={<Lock className="h-3.5 w-3.5" />}
          value={formatValue(localValue)}
          selected={resolution === 'local'}
          selectable={conflict}
          onSelect={() => onResolve('local')}
        />
        <ValuePane
          label="Incoming · external"
          icon={<Server className="h-3.5 w-3.5" />}
          value={
            change.change_type === 'DELETE'
              ? '(removed)'
              : formatValue(change.new_value)
          }
          selected={resolution === 'external'}
          selectable={conflict}
          onSelect={() => onResolve('external')}
        />
      </div>

      {!conflict ? (
        <div className="flex items-center gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs text-[var(--color-fg-muted)]">
          <span className="mono">{formatValue(change.current_value)}</span>
          <ArrowRight className="h-3 w-3" />
          <span className="mono text-[var(--color-fg)]">
            {formatValue(change.new_value)}
          </span>
        </div>
      ) : null}
    </div>
  )
}

function ValuePane({
  label,
  icon,
  value,
  selected,
  selectable,
  onSelect,
}: {
  label: string
  icon: React.ReactNode
  value: string
  selected: boolean
  selectable: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      disabled={!selectable}
      onClick={onSelect}
      className={cn(
        'group flex flex-col items-start gap-1.5 bg-[var(--color-surface)] px-4 py-3 text-left transition-colors',
        selectable && 'cursor-pointer hover:bg-[var(--color-surface-2)]',
        selected &&
          selectable &&
          'bg-[var(--color-accent)]/8 ring-1 ring-inset ring-[var(--color-accent)]/40',
        !selectable && 'cursor-default',
      )}
    >
      <div className="flex w-full items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 text-[var(--color-fg-muted)]">
          {icon}
          {label}
        </span>
        {selected && selectable ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)]">
            <Check className="h-3 w-3" /> Selected
          </span>
        ) : null}
      </div>
      <span className="mono break-all text-sm text-[var(--color-fg)]">
        {value}
      </span>
    </button>
  )
}
