import type { Integration, SyncEvent } from './types'

export const MOCK_INTEGRATIONS: Integration[] = [
  {
    id: 'salesforce',
    name: 'Salesforce',
    provider: 'salesforce',
    icon: 'SF',
    status: 'synced',
    lastSyncAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    version: 42,
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    provider: 'hubspot',
    icon: 'HS',
    status: 'conflict',
    lastSyncAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    version: 17,
    conflictCount: 3,
  },
  {
    id: 'stripe',
    name: 'Stripe',
    provider: 'stripe',
    icon: 'ST',
    status: 'synced',
    lastSyncAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    version: 88,
  },
  {
    id: 'slack',
    name: 'Slack',
    provider: 'slack',
    icon: 'SL',
    status: 'syncing',
    lastSyncAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    version: 9,
  },
  {
    id: 'intercom',
    name: 'Intercom',
    provider: 'intercom',
    icon: 'IC',
    status: 'error',
    lastSyncAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    version: 3,
    errorCode: 'gateway_error',
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    provider: 'zendesk',
    icon: 'ZD',
    status: 'synced',
    lastSyncAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    version: 55,
  },
]

export const MOCK_HISTORY: Record<string, SyncEvent[]> = {
  salesforce: [
    {
      id: 'evt_sf_1',
      integrationId: 'salesforce',
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      version: 42,
      status: 'applied',
      summary: '4 fields updated',
      changes: [
        { field: 'user.email', from: 'j@old.com', to: 'j@company.com', resolution: 'external' },
        { field: 'user.phone', from: '+1 555-0100', to: '+1 555-0199', resolution: 'external' },
        { field: 'user.role', from: 'member', to: 'admin', resolution: 'external' },
        { field: 'user.status', from: 'active', to: 'active', resolution: 'local' },
      ],
    },
    {
      id: 'evt_sf_2',
      integrationId: 'salesforce',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
      version: 41,
      status: 'applied',
      summary: '1 field updated',
      changes: [
        { field: 'door.battery_level', from: 82, to: 74, resolution: 'external' },
      ],
    },
  ],
  hubspot: [
    {
      id: 'evt_hs_1',
      integrationId: 'hubspot',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      version: 17,
      status: 'partial',
      summary: '2 of 3 changes applied · 1 skipped',
      changes: [
        { field: 'user.email', from: 'j@old.com', to: 'j.smith@newdomain.com', resolution: 'pending' },
        { field: 'user.phone', from: '+1 555-0100', to: '+1 555-0101', resolution: 'external' },
        { field: 'user.role', from: 'member', to: 'owner', resolution: 'local' },
      ],
    },
  ],
  stripe: [
    {
      id: 'evt_sp_1',
      integrationId: 'stripe',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
      version: 88,
      status: 'applied',
      summary: '6 fields updated',
      changes: [
        { field: 'user.status', from: 'suspended', to: 'active', resolution: 'external' },
      ],
    },
  ],
  slack: [],
  intercom: [
    {
      id: 'evt_ic_1',
      integrationId: 'intercom',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      version: 3,
      status: 'failed',
      summary: 'Gateway error — upstream unavailable',
      changes: [],
      errorMessage: 'Integration client server down (502)',
    },
  ],
  zendesk: [
    {
      id: 'evt_zd_1',
      integrationId: 'zendesk',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      version: 55,
      status: 'applied',
      summary: '2 fields updated',
      changes: [
        { field: 'key.status', from: 'revoked', to: 'active', resolution: 'local' },
      ],
    },
  ],
}
