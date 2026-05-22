import { useMemo, useState } from 'react'
import { Trash2, Download, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { useMockApiStore } from '@/store/mockApiStore'
import { formatRelativeTime } from '@/lib/time'
import { downloadJson } from '@/lib/download'

function statusVariant(status: number) {
  if (status >= 500) return 'danger'
  if (status >= 400) return 'warning'
  if (status >= 300) return 'info'
  return 'success'
}

function asPrettyJson(value: unknown) {
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

export default function Inspector() {
  const endpoints = useMockApiStore((s) => s.endpoints)
  const requests = useMockApiStore((s) => s.requests)
  const clearRequests = useMockApiStore((s) => s.clearRequests)
  const deleteRequest = useMockApiStore((s) => s.deleteRequest)

  const [endpointId, setEndpointId] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [search, setSearch] = useState('')
  const [selectedReqId, setSelectedReqId] = useState<string | null>(() => requests[0]?.id ?? null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return requests.filter((r) => {
      if (endpointId !== 'ALL' && r.endpointId !== endpointId) return false
      if (statusFilter !== 'ALL' && String(r.response.status) !== statusFilter) return false
      const endpoint = endpoints.find((e) => e.id === r.endpointId)
      if (!q) return true
      return `${endpoint?.method ?? ''} ${endpoint?.path ?? ''}`.toLowerCase().includes(q)
    })
  }, [endpointId, endpoints, requests, search, statusFilter])

  const selected = useMemo(() => filtered.find((r) => r.id === selectedReqId) ?? null, [filtered, selectedReqId])

  const statusOptions = useMemo(() => {
    const set = new Set<number>()
    for (const r of requests) set.add(r.response.status)
    return Array.from(set.values()).sort((a, b) => a - b)
  }, [requests])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-lg font-semibold">Inspector</div>
          <div className="text-sm text-zinc-600">Review request and response history.</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => downloadJson(`requests_${new Date().toISOString().slice(0, 19)}.json`, requests)}
            disabled={requests.length === 0}
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              const ok = window.confirm('Clear all requests?')
              if (!ok) return
              clearRequests()
              setSelectedReqId(null)
            }}
            disabled={requests.length === 0}
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                  value={endpointId}
                  onChange={(e) => {
                    setEndpointId(e.target.value)
                    setSelectedReqId(null)
                  }}
                >
                  <option value="ALL">All endpoints</option>
                  {endpoints.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.method} {e.path}
                    </option>
                  ))}
                </select>
                <select
                  className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value)
                    setSelectedReqId(null)
                  }}
                >
                  <option value="ALL">All statuses</option>
                  {statusOptions.map((s) => (
                    <option key={s} value={String(s)}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by method/path" />

              <div className="mt-2 space-y-2">
                {filtered.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-zinc-200 p-4 text-sm text-zinc-600">
                    No requests yet. Use “Simulate” from Endpoints or Dashboard.
                  </div>
                ) : (
                  filtered.map((r) => {
                    const ep = endpoints.find((e) => e.id === r.endpointId)
                    const isSelected = r.id === selectedReqId
                    return (
                      <button
                        key={r.id}
                        onClick={() => setSelectedReqId(r.id)}
                        className={
                          'flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors ' +
                          (isSelected ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white hover:bg-zinc-50')
                        }
                      >
                        <Badge
                          variant={isSelected ? 'neutral' : 'info'}
                          className={isSelected ? 'border-white/20 bg-white/10 text-white' : ''}
                        >
                          {ep?.method ?? '—'}
                        </Badge>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium">{ep?.path ?? 'Unknown endpoint'}</div>
                          <div className={isSelected ? 'truncate text-xs text-white/70' : 'truncate text-xs text-zinc-500'}>
                            {formatRelativeTime(r.timestamp)}
                          </div>
                        </div>
                        <Badge
                          variant={statusVariant(r.response.status)}
                          className={isSelected ? 'border-white/20 bg-white/10 text-white' : ''}
                        >
                          {r.response.status}
                        </Badge>
                        <div className={isSelected ? 'text-xs text-white/70' : 'text-xs text-zinc-500'}>
                          {r.latencyMs}ms
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>Details</CardTitle>
                <div className="mt-1 text-xs text-zinc-500">Select a request to inspect headers and bodies.</div>
              </div>
              {selected ? (
                <Button
                  variant="ghost"
                  onClick={() => {
                    deleteRequest(selected.id)
                    setSelectedReqId(null)
                  }}
                  aria-label="Delete request"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Remove</span>
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardContent>
            {!selected ? (
              <div className="rounded-lg border border-dashed border-zinc-200 p-4 text-sm text-zinc-600">
                No request selected.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div className="rounded-lg border border-zinc-200 bg-white p-3">
                    <div className="text-xs text-zinc-500">Status</div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.response.status}</div>
                  </div>
                  <div className="rounded-lg border border-zinc-200 bg-white p-3">
                    <div className="text-xs text-zinc-500">Latency</div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.latencyMs}ms</div>
                  </div>
                  <div className="rounded-lg border border-zinc-200 bg-white p-3">
                    <div className="text-xs text-zinc-500">Time</div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{formatRelativeTime(selected.timestamp)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <div className="space-y-2">
                    <div className="text-sm font-semibold text-zinc-900">Request</div>
                    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                      <div className="text-xs font-medium text-zinc-700">Headers</div>
                      <pre className="mt-2 overflow-auto rounded-md bg-white p-2 text-xs text-zinc-800">
                        {asPrettyJson(selected.request.headers)}
                      </pre>
                      <div className="mt-3 text-xs font-medium text-zinc-700">Query</div>
                      <pre className="mt-2 overflow-auto rounded-md bg-white p-2 text-xs text-zinc-800">
                        {asPrettyJson(selected.request.query)}
                      </pre>
                      <div className="mt-3 text-xs font-medium text-zinc-700">Body</div>
                      <pre className="mt-2 overflow-auto rounded-md bg-white p-2 text-xs text-zinc-800">
                        {asPrettyJson(selected.request.body)}
                      </pre>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-semibold text-zinc-900">Response</div>
                    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                      <div className="text-xs font-medium text-zinc-700">Headers</div>
                      <pre className="mt-2 overflow-auto rounded-md bg-white p-2 text-xs text-zinc-800">
                        {asPrettyJson(selected.response.headers)}
                      </pre>
                      <div className="mt-3 text-xs font-medium text-zinc-700">Body</div>
                      <pre className="mt-2 overflow-auto rounded-md bg-white p-2 text-xs text-zinc-800">
                        {asPrettyJson(selected.response.body)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
