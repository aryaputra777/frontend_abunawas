import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { statusVariant } from '@/components/endpoints/endpointUtils'
import type { Endpoint, HttpMethod } from '@/types/mockApi'

export default function EndpointsList({
  endpoints,
  selectedId,
  onSelect,
  query,
  setQuery,
  methodFilter,
  setMethodFilter,
  enabledFilter,
  setEnabledFilter,
}: {
  endpoints: Endpoint[]
  selectedId: string | null
  onSelect: (id: string) => void
  query: string
  setQuery: (v: string) => void
  methodFilter: HttpMethod | 'ALL'
  setMethodFilter: (v: HttpMethod | 'ALL') => void
  enabledFilter: 'ALL' | 'ENABLED' | 'DISABLED'
  setEnabledFilter: (v: 'ALL' | 'ENABLED' | 'DISABLED') => void
}) {
  return (
    <Card className="lg:col-span-5">
      <CardHeader>
        <CardTitle>All Endpoints</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or path" />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <select
              className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value as HttpMethod | 'ALL')}
            >
              <option value="ALL">All methods</option>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>
            <select
              className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              value={enabledFilter}
              onChange={(e) => setEnabledFilter(e.target.value as 'ALL' | 'ENABLED' | 'DISABLED')}
            >
              <option value="ALL">All statuses</option>
              <option value="ENABLED">Enabled</option>
              <option value="DISABLED">Disabled</option>
            </select>
          </div>

          <div className="mt-2 space-y-2">
            {endpoints.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-200 p-4 text-sm text-zinc-600">
                No endpoints match your filters.
              </div>
            ) : (
              endpoints.map((e) => (
                <button
                  key={e.id}
                  onClick={() => onSelect(e.id)}
                  className={
                    'flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors ' +
                    (selectedId === e.id
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-white hover:bg-zinc-50')
                  }
                >
                  <Badge
                    variant={selectedId === e.id ? 'neutral' : 'info'}
                    className={selectedId === e.id ? 'border-white/20 bg-white/10 text-white' : ''}
                  >
                    {e.method}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{e.name}</div>
                    <div className={selectedId === e.id ? 'truncate text-xs text-white/70' : 'truncate text-xs text-zinc-500'}>
                      {e.path}
                    </div>
                  </div>
                  <Badge
                    variant={statusVariant(e.status)}
                    className={selectedId === e.id ? 'border-white/20 bg-white/10 text-white' : ''}
                  >
                    {e.status}
                  </Badge>
                  <div className={selectedId === e.id ? 'text-xs text-white/70' : 'text-xs text-zinc-500'}>
                    {e.enabled ? 'Enabled' : 'Disabled'}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

