import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { zustandStorage } from '@/store/zustandStorage'
import type { AppSettings, Endpoint, ExportBundleV1, HeaderKV, RequestEvent, TeamMember, TeamRole } from '@/types/mockApi'
import { newId } from '@/lib/id'
import { safeJsonParse } from '@/lib/json'

type MockApiState = {
  endpoints: Endpoint[]
  requests: RequestEvent[]
  team: TeamMember[]
  settings: AppSettings

  addEndpoint: (input: Omit<Endpoint, 'id'>) => string
  updateEndpoint: (id: string, patch: Partial<Omit<Endpoint, 'id'>>) => void
  deleteEndpoint: (id: string) => void
  duplicateEndpoint: (id: string) => string | null

  simulateRequest: (endpointId: string, requestBody?: unknown) => void
  clearRequests: () => void
  deleteRequest: (id: string) => void

  addMember: (input: Omit<TeamMember, 'id'>) => string
  updateMemberRole: (id: string, role: TeamRole) => void
  removeMember: (id: string) => void

  updateSettings: (patch: Partial<AppSettings>) => void
  exportBundle: (includeRequests: boolean) => ExportBundleV1
  importBundle: (bundle: ExportBundleV1) => { ok: true } | { ok: false; error: string }
  resetAll: () => void
}

function normalizeHeaders(headers: HeaderKV[]) {
  return headers
    .map((h) => ({ key: h.key.trim(), value: h.value.trim() }))
    .filter((h) => h.key.length > 0)
}

function initialSettings(): AppSettings {
  return {
    theme: 'system',
    timeFormat: '24h',
    mockBaseUrl: 'https://mock.local',
  }
}

function initialEndpoints(): Endpoint[] {
  return [
    {
      id: newId('ep'),
      name: 'List Users',
      method: 'GET',
      path: '/users',
      enabled: true,
      status: 200,
      latencyMs: 180,
      headers: [{ key: 'Content-Type', value: 'application/json' }],
      bodyTemplate: JSON.stringify(
        {
          users: [
            { id: 'u_1', name: 'Avery', email: 'avery@example.com' },
            { id: 'u_2', name: 'Jordan', email: 'jordan@example.com' },
          ],
        },
        null,
        2,
      ),
    },
    {
      id: newId('ep'),
      name: 'Create Order',
      method: 'POST',
      path: '/orders',
      enabled: true,
      status: 201,
      latencyMs: 320,
      headers: [{ key: 'Content-Type', value: 'application/json' }],
      bodyTemplate: JSON.stringify(
        {
          id: 'ord_123',
          status: 'created',
        },
        null,
        2,
      ),
    },
  ]
}

function initialTeam(): TeamMember[] {
  return [
    { id: newId('tm'), name: 'You', email: 'you@company.com', role: 'Owner' },
    { id: newId('tm'), name: 'Teammate', email: 'teammate@company.com', role: 'Member' },
  ]
}

function makeRequestEvent(endpoint: Endpoint, requestBody?: unknown): RequestEvent {
  const now = Date.now()
  const latencyMs = Math.max(0, Math.round(endpoint.latencyMs + (Math.random() * 80 - 40)))
  const parsed = safeJsonParse(endpoint.bodyTemplate)
  const responseBody = parsed.ok ? parsed.data : endpoint.bodyTemplate
  const query: Record<string, string> = {}
  if (endpoint.method === 'GET') {
    query.limit = '10'
    query.cursor = '0'
  }
  return {
    id: newId('req'),
    endpointId: endpoint.id,
    timestamp: now,
    request: {
      headers: [
        { key: 'User-Agent', value: 'Mock API Tool' },
        { key: 'Accept', value: 'application/json' },
      ],
      query,
      body: requestBody ?? (endpoint.method === 'GET' ? null : { example: true }),
    },
    response: {
      status: endpoint.status,
      headers: normalizeHeaders(endpoint.headers),
      body: responseBody,
    },
    latencyMs,
  }
}

function baseState() {
  return {
    endpoints: initialEndpoints(),
    requests: [] as RequestEvent[],
    team: initialTeam(),
    settings: initialSettings(),
  }
}

export const useMockApiStore = create<MockApiState>()(
  persist(
    (set, get) => ({
      ...baseState(),

      addEndpoint: (input) => {
        const id = newId('ep')
        set((s) => ({ endpoints: [{ ...input, id }, ...s.endpoints] }))
        return id
      },
      updateEndpoint: (id, patch) =>
        set((s) => ({
          endpoints: s.endpoints.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),
      deleteEndpoint: (id) =>
        set((s) => ({ endpoints: s.endpoints.filter((e) => e.id !== id) })),
      duplicateEndpoint: (id) => {
        const target = get().endpoints.find((e) => e.id === id)
        if (!target) return null
        const copyId = newId('ep')
        set((s) => ({
          endpoints: [
            { ...target, id: copyId, name: `${target.name} (copy)` },
            ...s.endpoints,
          ],
        }))
        return copyId
      },

      simulateRequest: (endpointId, requestBody) => {
        const endpoint = get().endpoints.find((e) => e.id === endpointId)
        if (!endpoint || !endpoint.enabled) return
        const evt = makeRequestEvent(endpoint, requestBody)
        set((s) => ({ requests: [evt, ...s.requests].slice(0, 200) }))
      },
      clearRequests: () => set({ requests: [] }),
      deleteRequest: (id) => set((s) => ({ requests: s.requests.filter((r) => r.id !== id) })),

      addMember: (input) => {
        const id = newId('tm')
        set((s) => ({ team: [{ ...input, id }, ...s.team] }))
        return id
      },
      updateMemberRole: (id, role) =>
        set((s) => ({ team: s.team.map((m) => (m.id === id ? { ...m, role } : m)) })),
      removeMember: (id) => set((s) => ({ team: s.team.filter((m) => m.id !== id) })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      exportBundle: (includeRequests) => {
        const state = get()
        return {
          version: 1,
          exportedAt: new Date().toISOString(),
          endpoints: state.endpoints,
          requests: includeRequests ? state.requests : undefined,
          team: state.team,
          settings: state.settings,
        }
      },
      importBundle: (bundle) => {
        if (!bundle || bundle.version !== 1) return { ok: false, error: 'Unsupported export bundle.' }
        if (!Array.isArray(bundle.endpoints) || !Array.isArray(bundle.team) || !bundle.settings)
          return { ok: false, error: 'Invalid export bundle shape.' }

        set({
          endpoints: bundle.endpoints,
          team: bundle.team,
          settings: bundle.settings,
          requests: Array.isArray(bundle.requests) ? bundle.requests : [],
        })
        return { ok: true }
      },
      resetAll: () => set(baseState()),
    }),
    { name: 'mock-api-tool:data', storage: zustandStorage },
  ),
)
