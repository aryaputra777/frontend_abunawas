import { describe, expect, it } from 'vitest'
import { useMockApiStore } from '@/store/mockApiStore'
import type { ExportBundleV1 } from '@/types/mockApi'

describe('mockApiStore', () => {
  it('creates an endpoint and simulates a request', () => {
    useMockApiStore.setState({
      endpoints: [],
      requests: [],
      team: [],
      settings: { theme: 'system', timeFormat: '24h', mockBaseUrl: 'https://mock.local' },
    })

    const id = useMockApiStore.getState().addEndpoint({
      name: 'Test',
      method: 'GET',
      path: '/test',
      enabled: true,
      status: 200,
      latencyMs: 10,
      headers: [{ key: 'Content-Type', value: 'application/json' }],
      bodyTemplate: '{"ok":true}',
    })

    useMockApiStore.getState().simulateRequest(id)
    const state = useMockApiStore.getState()

    expect(state.endpoints).toHaveLength(1)
    expect(state.requests).toHaveLength(1)
    expect(state.requests[0]?.endpointId).toBe(id)
  })

  it('exports and imports a bundle', () => {
    useMockApiStore.setState({
      endpoints: [],
      requests: [],
      team: [],
      settings: { theme: 'system', timeFormat: '24h', mockBaseUrl: 'https://mock.local' },
    })

    const id = useMockApiStore.getState().addEndpoint({
      name: 'Export',
      method: 'POST',
      path: '/export',
      enabled: true,
      status: 201,
      latencyMs: 10,
      headers: [],
      bodyTemplate: '{"id":"x"}',
    })
    useMockApiStore.getState().simulateRequest(id)

    const bundle = useMockApiStore.getState().exportBundle(true)
    expect(bundle.version).toBe(1)

    useMockApiStore.setState({ endpoints: [], requests: [], team: [], settings: bundle.settings })
    const res = useMockApiStore.getState().importBundle(bundle as ExportBundleV1)
    expect(res.ok).toBe(true)
    expect(useMockApiStore.getState().endpoints.length).toBeGreaterThan(0)
  })
})

