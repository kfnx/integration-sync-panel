import type { ApiErrorCode, SyncApiResponse } from './types'
import { SyncApiError } from './types'

const SYNC_ENDPOINT = 'https://portier-takehometest.onrender.com/api/v1/data/sync'

function codeForStatus(status: number): ApiErrorCode {
  if (status === 502) return 'gateway_error'
  if (status >= 500) return 'server_error'
  if (status >= 400) return 'missing_config'
  return 'unknown'
}

export async function fetchSyncPreview(
  integrationId: string,
  signal?: AbortSignal,
): Promise<SyncApiResponse> {
  let res: Response
  const url = `${SYNC_ENDPOINT}?application_id=${encodeURIComponent(integrationId)}`
  try {
    res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new SyncApiError(
      'network_error',
      0,
      'Could not reach the sync service. Check your connection and try again.',
    )
  }

  if (!res.ok) {
    const code = codeForStatus(res.status)
    let message = `Sync failed with status ${res.status}`
    try {
      const body = await res.json()
      if (body?.message) message = body.message
    } catch {
      /* ignore — server returned non-JSON */
    }
    throw new SyncApiError(code, res.status, message)
  }

  const body = (await res.json()) as SyncApiResponse
  if (!body?.data?.sync_approval) {
    throw new SyncApiError(
      'unknown',
      res.status,
      'Sync response was malformed — missing sync_approval.',
    )
  }
  return body
}
