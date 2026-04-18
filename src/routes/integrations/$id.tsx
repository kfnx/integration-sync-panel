import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import {
  ArrowLeft,
  CheckCircle2,
  GitMerge,
  History,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { fetchSyncPreview } from '#/lib/api'
import { formatRelativeTime } from '#/lib/utils'
import { useIntegrationsStore, isConflict } from '#/store/integrations'
import { StatusPill } from '#/components/ui/status-pill'
import { Button } from '#/components/ui/button'
import { EmptyState } from '#/components/ui/empty-state'
import { ApiErrorBanner } from '#/components/api-error'
import { ChangeReviewCard } from '#/components/change-review'
import { HistoryList } from '#/components/history-list'

export const Route = createFileRoute('/integrations/$id')({
  component: IntegrationDetail,
  beforeLoad: ({ params }) => {
    const { getIntegration } = useIntegrationsStore.getState()
    if (!getIntegration(params.id)) throw notFound()
  },
})

type Tab = 'overview' | 'history'

function IntegrationDetail() {
  const { id } = Route.useParams()
  const integration = useIntegrationsStore((s) =>
    s.integrations.find((i) => i.id === id),
  )!
  const preview = useIntegrationsStore((s) => s.previews[id])
  const history = useIntegrationsStore((s) => s.history[id] ?? [])
  const setPreview = useIntegrationsStore((s) => s.setPreview)
  const clearPreview = useIntegrationsStore((s) => s.clearPreview)
  const setDecision = useIntegrationsStore((s) => s.setDecision)
  const applySync = useIntegrationsStore((s) => s.applySync)
  const setStatus = useIntegrationsStore((s) => s.setStatus)

  const [tab, setTab] = useState<Tab>('overview')
  const [justApplied, setJustApplied] = useState<null | {
    version: number
    count: number
  }>(null)

  const syncMutation = useMutation({
    mutationFn: () => fetchSyncPreview(id),
    onMutate: () => {
      setJustApplied(null)
      setStatus(id, 'syncing')
    },
    onSuccess: (response) => {
      setPreview(id, response.data.sync_approval)
    },
    onError: () => {
      setStatus(id, 'error')
    },
  })

  const changes = preview?.approval.changes ?? []
  const unresolvedConflicts = useMemo(
    () =>
      changes.filter(
        (c) => isConflict(c) && preview?.decisions[c.id]?.resolution === 'pending',
      ),
    [changes, preview],
  )
  const hasChanges = changes.length > 0
  const canApply = hasChanges && unresolvedConflicts.length === 0

  const handleApply = () => {
    const event = applySync(id, 'applied')
    setJustApplied({ version: event.version, count: event.changes.length })
  }

  const handleCancel = () => {
    applySync(id, 'cancelled')
    clearPreview(id)
  }

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All integrations
      </Link>

      <div className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-surface-2)] text-base font-semibold">
              {integration.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold">{integration.name}</h1>
                <StatusPill status={integration.status} />
              </div>
              <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
                Version <span className="mono">v{integration.version}</span>{' '}
                &middot; Last sync {formatRelativeTime(integration.lastSyncAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {preview ? (
              <Button variant="secondary" onClick={handleCancel}>
                Discard preview
              </Button>
            ) : null}
            <Button
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncMutation.isPending ? 'animate-spin' : ''}`}
              />
              {syncMutation.isPending ? 'Fetching preview…' : 'Sync Now'}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-[var(--color-border)]">
        <TabButton active={tab === 'overview'} onClick={() => setTab('overview')}>
          Overview
        </TabButton>
        <TabButton active={tab === 'history'} onClick={() => setTab('history')}>
          <History className="mr-1.5 h-3.5 w-3.5" />
          History
          <span className="ml-1.5 text-[var(--color-fg-subtle)]">
            {history.length}
          </span>
        </TabButton>
      </div>

      {tab === 'overview' ? (
        <div className="space-y-4">
          {syncMutation.isError ? (
            <ApiErrorBanner
              error={syncMutation.error}
              onRetry={() => syncMutation.mutate()}
            />
          ) : null}

          {justApplied ? (
            <div className="card flex items-start gap-3 border-[var(--color-success)]/40 bg-[var(--color-success)]/5 p-4 text-[var(--color-success)]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold">
                  Merged · now at v{justApplied.version}
                </p>
                <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
                  {justApplied.count} change{justApplied.count === 1 ? '' : 's'}{' '}
                  recorded in history.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setJustApplied(null)}
              >
                <XCircle className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : null}

          {!preview && !syncMutation.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="No pending changes"
              description="Trigger a sync to fetch incoming changes from the external system and preview them before they're applied."
            />
          ) : null}

          {preview ? (
            <>
              <PreviewSummary
                changeCount={changes.length}
                conflictCount={unresolvedConflicts.length}
                fetchedAt={preview.fetchedAt}
                applicationName={preview.approval.application_name}
              />
              <div className="space-y-3">
                {changes.map((change) => {
                  const decision = preview.decisions[change.id]
                  return (
                    <ChangeReviewCard
                      key={change.id}
                      change={change}
                      resolution={decision?.resolution ?? 'external'}
                      onResolve={(resolution) =>
                        setDecision(id, change, resolution)
                      }
                    />
                  )
                })}
              </div>
              <div className="card sticky bottom-4 flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="text-xs text-[var(--color-fg-muted)]">
                  {canApply ? (
                    <>Ready to merge {changes.length} change{changes.length === 1 ? '' : 's'}.</>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[var(--color-warning)]">
                      <GitMerge className="h-3.5 w-3.5" />
                      Resolve {unresolvedConflicts.length} conflict
                      {unresolvedConflicts.length === 1 ? '' : 's'} to continue.
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button onClick={handleApply} disabled={!canApply}>
                    Apply merge
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      ) : (
        <HistoryList events={history} />
      )}
    </div>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px inline-flex items-center border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? 'border-[var(--color-accent)] text-[var(--color-fg)]'
          : 'border-transparent text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]'
      }`}
    >
      {children}
    </button>
  )
}

function PreviewSummary({
  changeCount,
  conflictCount,
  fetchedAt,
  applicationName,
}: {
  changeCount: number
  conflictCount: number
  fetchedAt: string
  applicationName: string
}) {
  return (
    <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="text-sm font-semibold">
          Preview from {applicationName}
        </p>
        <p className="mt-0.5 text-xs text-[var(--color-fg-muted)]">
          Fetched {formatRelativeTime(fetchedAt)} · Nothing is applied until
          you merge.
        </p>
      </div>
      <div className="flex items-center gap-3 text-xs">
        <span className="inline-flex items-center gap-1 text-[var(--color-fg)]">
          <span className="mono text-base font-semibold">{changeCount}</span>
          changes
        </span>
        <span
          className={`inline-flex items-center gap-1 ${
            conflictCount > 0
              ? 'text-[var(--color-warning)]'
              : 'text-[var(--color-fg-muted)]'
          }`}
        >
          <span className="mono text-base font-semibold">{conflictCount}</span>
          conflicts
        </span>
      </div>
    </div>
  )
}

export { Route as IntegrationRoute }
