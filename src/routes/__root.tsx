import { Link, Outlet, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { Workflow } from 'lucide-react'

import '../styles.css'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <header className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-bg)]/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--color-accent)]/15 text-[var(--color-accent)]">
              <Workflow className="h-4 w-4" />
            </span>
            <span>Portier</span>
            <span className="text-[var(--color-fg-muted)]">/ Integrations</span>
          </Link>
          <div className="flex items-center gap-2 text-xs text-[var(--color-fg-muted)]">
            <span className="hidden sm:inline">workspace</span>
            <span className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2 py-1 mono">
              acme-prod
            </span>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
      <TanStackDevtools
        config={{ position: 'bottom-right' }}
        plugins={[
          {
            name: 'TanStack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
    </div>
  )
}
