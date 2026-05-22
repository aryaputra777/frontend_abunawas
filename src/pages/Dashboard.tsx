import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useMockApiStore } from '@/store/mockApiStore'
import { formatRelativeTime } from '@/lib/time'

export default function Dashboard() {
  const navigate = useNavigate()
  const endpoints = useMockApiStore((s) => s.endpoints)
  const requests = useMockApiStore((s) => s.requests)
  const simulateRequest = useMockApiStore((s) => s.simulateRequest)

  const [simulateEndpointId, setSimulateEndpointId] = useState<string>(() => endpoints[0]?.id ?? '')

  const metrics = useMemo(() => {
    const totalEndpoints = endpoints.length
    const totalRequests = requests.length
    const since = Date.now() - 24 * 60 * 60 * 1000
    const last24h = requests.filter((r) => r.timestamp >= since).length

    const counts = new Map<string, number>()
    for (const r of requests) counts.set(r.endpointId, (counts.get(r.endpointId) ?? 0) + 1)
    let topEndpointId: string | null = null
    let topCount = 0
    for (const [id, c] of counts.entries()) {
      if (c > topCount) {
        topCount = c
        topEndpointId = id
      }
    }
    const topEndpoint = topEndpointId ? endpoints.find((e) => e.id === topEndpointId) ?? null : null

    return { totalEndpoints, totalRequests, last24h, topEndpoint, topCount }
  }, [endpoints, requests])

  const recent = useMemo(() => requests.slice(0, 8), [requests])

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold">Dashboard</div>
        <div className="text-sm text-zinc-600">Overview of your local mock environment.</div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Endpoints</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{metrics.totalEndpoints}</div>
            <div className="text-xs text-zinc-500">Stored locally</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{metrics.totalRequests}</div>
            <div className="text-xs text-zinc-500">Simulated history</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Last 24h</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{metrics.last24h}</div>
            <div className="text-xs text-zinc-500">Rolling window</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Top Endpoint</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-semibold text-zinc-900">
              {metrics.topEndpoint ? `${metrics.topEndpoint.method} ${metrics.topEndpoint.path}` : '—'}
            </div>
            <div className="text-xs text-zinc-500">
              {metrics.topEndpoint ? `${metrics.topCount} requests` : 'No requests yet'}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-200 p-4 text-sm text-zinc-600">
                No requests yet. Simulate one to populate the inspector.
              </div>
            ) : (
              <div className="space-y-2">
                {recent.map((r) => {
                  const endpoint = endpoints.find((e) => e.id === r.endpointId)
                  return (
                    <button
                      key={r.id}
                      className="flex w-full items-center gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-sm transition-colors hover:bg-zinc-50"
                      onClick={() => navigate('/app/inspector')}
                    >
                      <Badge variant="info" className="shrink-0">
                        {endpoint?.method ?? '—'}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-zinc-900">{endpoint?.path ?? 'Unknown endpoint'}</div>
                        <div className="truncate text-xs text-zinc-500">{formatRelativeTime(r.timestamp)}</div>
                      </div>
                      <Badge variant={r.response.status >= 400 ? 'danger' : 'success'} className="shrink-0">
                        {r.response.status}
                      </Badge>
                      <div className="shrink-0 text-xs text-zinc-500">{r.latencyMs}ms</div>
                    </button>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button className="w-full" onClick={() => navigate('/app/endpoints')}>
                Create endpoint
              </Button>

              <div className="rounded-lg border border-zinc-200 p-3">
                <div className="text-xs font-medium text-zinc-700">Simulate request</div>
                <div className="mt-2 flex gap-2">
                  <select
                    className="h-10 flex-1 rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                    value={simulateEndpointId}
                    onChange={(e) => setSimulateEndpointId(e.target.value)}
                  >
                    {endpoints.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.method} {e.path}
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="secondary"
                    disabled={!simulateEndpointId}
                    onClick={() => {
                      if (!simulateEndpointId) return
                      simulateRequest(simulateEndpointId)
                      navigate('/app/inspector')
                    }}
                  >
                    Run
                  </Button>
                </div>
                <div className="mt-2 text-xs text-zinc-500">Adds a request event to local history.</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
