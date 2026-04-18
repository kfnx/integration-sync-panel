export type IntegrationStatus = 'synced' | 'syncing' | 'conflict' | 'error'

export type Integration = {
  id: string
  name: string
  provider: string
  icon: string
  status: IntegrationStatus
  lastSyncAt: string | null
  version: number
  errorCode?: string
  conflictCount?: number
}

export type ChangeType = 'UPDATE' | 'CREATE' | 'ADD' | 'DELETE'

export type SyncChange = {
  id: string
  field_name: string
  change_type: ChangeType
  current_value?: string | number | null
  new_value?: string | number | null
  entity?: string
}

export type SyncApproval = {
  application_name: string
  changes: SyncChange[]
}

export type SyncApiResponse = {
  code: string
  message: string
  data: {
    sync_approval: SyncApproval
    metadata: Record<string, unknown>
  }
}

export type Resolution = 'local' | 'external' | 'pending'

export type ConflictDecision = {
  changeId: string
  resolution: Resolution
  resolvedValue: string | number | null
}

export type SyncEventStatus = 'applied' | 'partial' | 'cancelled' | 'failed'

export type SyncEvent = {
  id: string
  integrationId: string
  timestamp: string
  version: number
  status: SyncEventStatus
  summary: string
  changes: Array<{
    field: string
    from: string | number | null
    to: string | number | null
    resolution: Resolution
  }>
  errorMessage?: string
}

export type ApiErrorCode =
  | 'missing_config'
  | 'server_error'
  | 'gateway_error'
  | 'network_error'
  | 'unknown'

export class SyncApiError extends Error {
  code: ApiErrorCode
  status: number
  constructor(code: ApiErrorCode, status: number, message: string) {
    super(message)
    this.code = code
    this.status = status
  }
}
