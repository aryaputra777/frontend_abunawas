import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '@/pages/Dashboard'
import { useMockApiStore } from '@/store/mockApiStore'

describe('Dashboard', () => {
  it('renders metrics cards', () => {
    useMockApiStore.setState({
      endpoints: [
        {
          id: 'ep_1',
          name: 'Test',
          method: 'GET',
          path: '/test',
          enabled: true,
          status: 200,
          latencyMs: 10,
          headers: [],
          bodyTemplate: '{"ok":true}',
        },
      ],
      requests: [],
      team: [],
      settings: { theme: 'system', timeFormat: '24h', mockBaseUrl: 'https://mock.local' },
    })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    )

    expect(screen.getByText('Endpoints')).toBeInTheDocument()
    expect(screen.getByText('Requests')).toBeInTheDocument()
    expect(screen.getByText('Last 24h')).toBeInTheDocument()
    expect(screen.getByText('Top Endpoint')).toBeInTheDocument()
  })
})

