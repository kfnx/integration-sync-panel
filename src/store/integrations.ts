import { create } from 'zustand'
import type {
  ConflictDecision,
  Integration,
  IntegrationStatus,
  Resolution,
  SyncApproval,
  SyncChange,
  SyncEvent,
  SyncEventStatus,
} from '#/lib/types'
import { MOCK_HISTORY, MOCK_INTEGRATIONS } from '#/lib/mock-data'

type PreviewState = {
  approval: SyncApproval
  decisions: Record<string, ConflictDecision>
  fetchedAt: string
}

type State = {
  integrations: Integration[]
  history: Record<string, SyncEvent[]>
  previews: Record<string, PreviewState>
}

type Actions = {
  getIntegration: (id: string) => Integration | undefined
  setStatus: (id: string, status: IntegrationStatus, patch?: Partial<Integration>) => void
  setPreview: (integrationId: string, approval: SyncApproval) => void
  clearPreview: (integrationId: string) => void
  setDecision: (integrationId: string, change: SyncChange, resolution: Resolution) => void
  applySync: (integrationId: string, status: SyncEventStatus, errorMessage?: string) => SyncEvent
}

/**
 * Local-side "current values" pool — seeds the client's view of fields so that
 * conflicts (local vs external) can be detected and displayed. Treated as the
 * portion of local state that the external system might disagree with.
 */
const LOCAL_VALUES: Record<string, string | number> = {
  'user.email': 'local.user@company.com',
  'user.phone': '+1 555-0100',
  'user.role': 'member',
  'user.status': 'active',
  'user.name': 'Evan Chen',
  'door.battery_level': 82,
  'door.status': 'online',
  'key.status': 'active',
}

export function computeLocalValue(
  field: string,
  externalCurrent: string | number | null | undefined,
) {
  if (field in LOCAL_VALUES) return LOCAL_VALUES[field]
  return externalCurrent ?? null
}

export function isConflict(change: SyncChange) {
  if (change.change_type === 'ADD' || change.change_type === 'CREATE') return false
  if (change.change_type === 'DELETE') {
    const local = computeLocalValue(change.field_name, change.current_value)
    return local !== null && local !== change.current_value
  }
  const local = computeLocalValue(change.field_name, change.current_value)
  if (local === null || local === undefined) return false
  return local !== change.current_value && local !== change.new_value
}

export const useIntegrationsStore = create<State & Actions>((set, get) => ({
  integrations: MOCK_INTEGRATIONS,
  history: MOCK_HISTORY,
  previews: {},

  getIntegration: (id) => get().integrations.find((i) => i.id === id),

  setStatus: (id, status, patch) =>
    set((s) => ({
      integrations: s.integrations.map((i) =>
        i.id === id ? { ...i, ...patch, status } : i,
      ),
    })),

  setPreview: (integrationId, approval) =>
    set((s) => {
      const decisions: Record<string, ConflictDecision> = {}
      for (const change of approval.changes) {
        const resolution: Resolution = isConflict(change) ? 'pending' : 'external'
        decisions[change.id] = {
          changeId: change.id,
          resolution,
          resolvedValue:
            resolution === 'external'
              ? (change.new_value ?? null)
              : (computeLocalValue(change.field_name, change.current_value) ?? null),
        }
      }
      const hasConflicts = approval.changes.some(isConflict)
      return {
        previews: {
          ...s.previews,
          [integrationId]: {
            approval,
            decisions,
            fetchedAt: new Date().toISOString(),
          },
        },
        integrations: s.integrations.map((i) =>
          i.id === integrationId
            ? {
                ...i,
                status: hasConflicts ? 'conflict' : 'syncing',
                conflictCount: approval.changes.filter(isConflict).length,
                errorCode: undefined,
              }
            : i,
        ),
      }
    }),

  clearPreview: (integrationId) =>
    set((s) => {
      const { [integrationId]: _, ...rest } = s.previews
      return { previews: rest }
    }),

  setDecision: (integrationId, change, resolution) =>
    set((s) => {
      const current = s.previews[integrationId]
      if (!current) return s
      const localValue = computeLocalValue(change.field_name, change.current_value)
      const resolvedValue =
        resolution === 'local' ? (localValue ?? null) : (change.new_value ?? null)
      return {
        previews: {
          ...s.previews,
          [integrationId]: {
            ...current,
            decisions: {
              ...current.decisions,
              [change.id]: { changeId: change.id, resolution, resolvedValue },
            },
          },
        },
      }
    }),

  applySync: (integrationId, status, errorMessage) => {
    const state = get()
    const integration = state.integrations.find((i) => i.id === integrationId)!
    const preview = state.previews[integrationId]
    const newVersion = integration.version + 1

    const changes =
      preview?.approval.changes.map((c) => ({
        field: c.field_name,
        from: computeLocalValue(c.field_name, c.current_value) ?? c.current_value ?? null,
        to: preview.decisions[c.id]?.resolvedValue ?? c.new_value ?? null,
        resolution: preview.decisions[c.id]?.resolution ?? 'external',
      })) ?? []

    const summary =
      status === 'failed'
        ? (errorMessage ?? 'Sync failed')
        : status === 'cancelled'
          ? 'Sync cancelled before applying'
          : `${changes.length} change${changes.length === 1 ? '' : 's'} applied`

    const event: SyncEvent = {
      id: `evt_${Date.now()}`,
      integrationId,
      timestamp: new Date().toISOString(),
      version: newVersion,
      status,
      summary,
      changes,
      errorMessage,
    }

    set((s) => {
      const { [integrationId]: _, ...restPreviews } = s.previews
      const newStatus: IntegrationStatus =
        status === 'applied' ? 'synced' : status === 'failed' ? 'error' : integration.status
      return {
        previews: restPreviews,
        history: {
          ...s.history,
          [integrationId]: [event, ...(s.history[integrationId] ?? [])],
        },
        integrations: s.integrations.map((i) =>
          i.id === integrationId
            ? {
                ...i,
                status: newStatus,
                version: status === 'applied' ? newVersion : i.version,
                lastSyncAt: new Date().toISOString(),
                conflictCount: 0,
                errorCode: status === 'failed' ? 'gateway_error' : undefined,
              }
            : i,
        ),
      }
    })

    return event
  },
}))
