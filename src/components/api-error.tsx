import { AlertTriangle, RefreshCw, Server, ShieldAlert, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { SyncApiError } from '#/lib/types'
import { Button } from '#/components/ui/button'

type Props = {
  error: unknown
  onRetry?: () => void
}

type Display = {
  icon: ReactNode
  title: string
  description: string
  tone: 'warn' | 'error'
}

function describe(error: unknown): Display {
  if (error instanceof SyncApiError) {
    switch (error.code) {
      case 'missing_config':
        return {
          icon: <ShieldAlert className="h-5 w-5" />,
          title: `Integration not configured (${error.status})`,
          description:
            error.message ||
            'This integration is missing required configuration. Check credentials and field mappings, then try again.',
          tone: 'warn',
        }
      case 'server_error':
        return {
          icon: <Server className="h-5 w-5" />,
          title: `Sync service error (${error.status})`,
          description:
            error.message ||
            'The sync service ran into an unexpected error. The team has been notified — try again in a moment.',
          tone: 'error',
        }
      case 'gateway_error':
        return {
          icon: <WifiOff className="h-5 w-5" />,
          title: `Upstream integration unavailable (${error.status})`,
          description:
            error.message ||
            "The external integration isn't responding right now. This is usually temporary.",
          tone: 'error',
        }
      case 'network_error':
        return {
          icon: <WifiOff className="h-5 w-5" />,
          title: 'Network error',
          description: error.message,
          tone: 'error',
        }
      default:
        return {
          icon: <AlertTriangle className="h-5 w-5" />,
          title: `Sync failed (${error.status})`,
          description: error.message,
          tone: 'error',
        }
    }
  }
  return {
    icon: <AlertTriangle className="h-5 w-5" />,
    title: 'Something went wrong',
    description:
      error instanceof Error
        ? error.message
        : 'Unknown error. Please try again.',
    tone: 'error',
  }
}

export function ApiErrorBanner({ error, onRetry }: Props) {
  const display = describe(error)
  const toneClass =
    display.tone === 'warn'
      ? 'border-[var(--color-warning)]/40 bg-[var(--color-warning)]/5 text-[var(--color-warning)]'
      : 'border-[var(--color-danger)]/40 bg-[var(--color-danger)]/5 text-[var(--color-danger)]'
  return (
    <div className={`card flex items-start gap-3 p-4 ${toneClass}`}>
      <div className="mt-0.5 shrink-0">{display.icon}</div>
      <div className="flex-1">
        <p className="text-sm font-semibold">{display.title}</p>
        <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
          {display.description}
        </p>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      ) : null}
    </div>
  )
}
