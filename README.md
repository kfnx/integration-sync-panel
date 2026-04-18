# Portier — Integration Sync Panel

Take-home submission for **Senior Frontend (AI Native)**.

A web-app integration sync panel that demonstrates bidirectional data
synchronization with safe, transparent conflict resolution and an
auditable version history.

## Quickstart

### Docker (recommended)

```bash
docker build -t portier-sync .
docker run --rm -p 8080:8080 portier-sync
```

Then open <http://localhost:8080>.

### Local development

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build to ./dist
npm run preview    # preview the built bundle
npm test           # vitest (not used yet — placeholder)
```

## What's in scope

- **Integrations list** — status (`synced`, `syncing`, `conflict`, `error`),
  last-sync relative time, version, per-status filter tabs, and a
  "needs review" header summary.
- **Integration detail** — summary, **Sync Now** button, preview of
  incoming changes before applying anything. `Sync Now` is wired to the
  real API at
  `https://portier-takehometest.onrender.com/api/v1/data/sync`.
- **Conflict resolution** — field-level conflict detection with a
  side-by-side Local vs. Incoming pane. Clicking either pane picks that
  side; the merge button is disabled until every conflict is resolved.
- **Sync history & versioning** — per-integration timeline of past sync
  events with status (applied / partial / cancelled / failed), expandable
  change list showing `from → to` and which side won.
- **Error states** — distinct, actionable messaging for the API error
  contract:
  - `4xx` → "integration not configured / invalid parameter"
  - `500` → "sync service error"
  - `502` → "upstream integration unavailable"
  - network failure (offline, CORS, DNS) → separate "network error" state

## Architecture

```
src/
├── lib/                    # pure, framework-free logic
│   ├── api.ts              # the single source of truth for the /sync call
│   ├── types.ts            # domain types (Integration, SyncChange, …) + SyncApiError
│   ├── mock-data.ts        # seeded integrations + per-integration history
│   └── utils.ts            # cn(), formatRelativeTime, formatValue
├── store/
│   └── integrations.ts     # Zustand store + conflict detection (isConflict)
├── components/
│   ├── api-error.tsx       # maps SyncApiError → banner UI
│   ├── change-review.tsx   # per-change card (auto-apply / conflict)
│   ├── history-list.tsx    # timeline + expandable diff
│   └── ui/                 # primitives: button, status pill, skeleton, empty state
└── routes/
    ├── __root.tsx          # layout + dev-only devtools
    ├── index.tsx           # GET /  — integrations list
    └── integrations/
        └── $id.tsx         # GET /integrations/:id  — detail, preview, merge, history tabs
```

### Layering

- **UI (`routes/`, `components/`)** — presentational; dispatches into the
  store and React Query; never calls `fetch` directly.
- **Business logic (`store/integrations.ts`)** — conflict detection,
  preview state machine, decision tracking, version bumping, history
  writes. Framework-agnostic except for Zustand wiring.
- **API (`lib/api.ts`)** — the only file that speaks HTTP. Normalizes
  responses and error status codes into domain-typed `SyncApiError`s.

### State model

Instead of a fire-and-forget sync button, the flow is a two-phase commit:

1. **`Sync Now`** fetches the `sync_approval` from the API and stores
   it in `store.previews[integrationId]`. Nothing is "applied" yet.
2. Each change gets a `ConflictDecision` — auto-set to `external` for
   plain changes, left `pending` for conflicts so the user must choose.
3. **`Apply merge`** writes a `SyncEvent` to history, bumps `version`,
   clears the preview. **`Discard preview`** records a `cancelled`
   event and rolls back without changing the integration version.

A field counts as a **conflict** when the local value differs from both
`current_value` (what the external system thinks we had) and
`new_value` (what it's proposing). `ADD`/`CREATE` changes are never
conflicts; `DELETE` is a conflict iff the local value no longer matches.

### Why React Query _and_ Zustand?

- **React Query** owns the single remote operation (`/sync`), giving us
  loading/error/retry state, abort semantics, and cache out of the box.
- **Zustand** owns client-side domain state (list, previews, decisions,
  history). It's intentionally not React Query because these are not
  server queries — they're local reducers over local data.

The boundary is: React Query's `onSuccess` hands the response to the
Zustand store, which is the single writer for durable state.

## API contract

The `Sync Now` button calls:

```
GET https://portier-takehometest.onrender.com/api/v1/data/sync?application_id=<id>
```

The endpoint requires the `application_id` query parameter. Valid IDs
(as of writing, per the server's error message): `salesforce`,
`hubspot`, `stripe`, `slack`, `zendesk`, `intercom`.

All six seeded integrations in the list use these IDs, so clicking
`Sync Now` on any of them exercises the real API.

## Assumptions

- **Frontend-only.** Nothing is persisted server-side. Refreshing the
  page resets decisions and history to seed values. This is explicitly
  allowed by the brief.
- **Local values are seeded.** Since there's no local DB, the store
  carries a small `LOCAL_VALUES` dictionary to simulate what the local
  system thinks each field currently holds. Conflict detection reads
  from this dictionary and compares against the API response.
- **Status transitions are optimistic.** `Sync Now` flips the
  integration to `syncing` immediately, then to `conflict` or
  `syncing`-ready based on the preview. `error` is only set on a
  network/API failure.
- **Dark-only theme.** Visual polish is explicitly not the primary
  evaluation axis, so I didn't build a theme toggle.
- **No auth / no tenant scoping.** Single hard-coded workspace label.

## Tech stack

- **Framework:** Vite + React 19 + TypeScript, scaffolded via
  `@tanstack/cli create --router-only` (file-based routing).
- **Routing:** TanStack Router (file-based, type-safe).
- **Server state:** TanStack Query.
- **Client state:** Zustand.
- **Styling:** Tailwind CSS v4 (CSS-variable design tokens, no UI kit
  to keep the bundle lean).
- **Icons:** lucide-react.

## Design decisions worth calling out

- **No shadcn / no component kit.** Only three tiny primitives
  (`Button`, `StatusPill`, `Skeleton`, `EmptyState`). The brief said
  visual polish isn't primary — keeping the surface area small makes
  the business logic easier to find during review.
- **Preview is a first-class state, not a modal.** Users can navigate
  away and come back; the preview survives until explicitly applied or
  discarded.
- **Conflicts block merge; non-conflicts auto-apply.** This keeps the
  happy path fast while making dangerous choices deliberate.
- **History is append-only and typed.** `SyncEvent.changes` records
  which side won each field, so "why does this record look like this?"
  has an answer later.
- **Errors are distinguishable, not just red.** `SyncApiError` carries
  a semantic `code` (`missing_config`, `server_error`, `gateway_error`,
  `network_error`) that drives icon, tone, and copy separately from
  the status number.

## What I'd add next

- Persist previews/history to `localStorage` so a refresh doesn't blow
  away in-progress reviews.
- Unit tests for `isConflict` and the preview → apply state machine.
- Bulk "accept all local" / "accept all external" affordance when the
  preview has many conflicts of the same kind.
- Server-sent events (or polling) to reflect `syncing` → `synced`
  transitions without a manual refresh.
