import { useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import EndpointsList from '@/components/endpoints/EndpointsList'
import EndpointEditor from '@/components/endpoints/EndpointEditor'
import { defaultEndpointDraft, isValidPath } from '@/components/endpoints/endpointUtils'
import { useMockApiStore } from '@/store/mockApiStore'
import type { Endpoint, HttpMethod } from '@/types/mockApi'

export default function Endpoints() {
  const endpoints = useMockApiStore((s) => s.endpoints)
  const settings = useMockApiStore((s) => s.settings)
  const addEndpoint = useMockApiStore((s) => s.addEndpoint)
  const updateEndpoint = useMockApiStore((s) => s.updateEndpoint)
  const deleteEndpoint = useMockApiStore((s) => s.deleteEndpoint)
  const duplicateEndpoint = useMockApiStore((s) => s.duplicateEndpoint)
  const simulateRequest = useMockApiStore((s) => s.simulateRequest)

  const [query, setQuery] = useState('')
  const [methodFilter, setMethodFilter] = useState<HttpMethod | 'ALL'>('ALL')
  const [enabledFilter, setEnabledFilter] = useState<'ALL' | 'ENABLED' | 'DISABLED'>('ALL')

  const [selectedId, setSelectedId] = useState<string | null>(() => endpoints[0]?.id ?? null)
  const selected = useMemo(() => endpoints.find((e) => e.id === selectedId) ?? null, [endpoints, selectedId])

  const [mode, setMode] = useState<'edit' | 'create'>('edit')
  const [draft, setDraft] = useState<Omit<Endpoint, 'id'>>(() => defaultEndpointDraft())

  useEffect(() => {
    if (mode === 'edit' && selected) {
      setDraft({
        name: selected.name,
        method: selected.method,
        path: selected.path,
        enabled: selected.enabled,
        status: selected.status,
        latencyMs: selected.latencyMs,
        headers: selected.headers,
        bodyTemplate: selected.bodyTemplate,
      })
    }
  }, [mode, selected])

  useEffect(() => {
    if (selectedId && endpoints.some((e) => e.id === selectedId)) return
    setSelectedId(endpoints[0]?.id ?? null)
  }, [endpoints, selectedId])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return endpoints.filter((e) => {
      if (methodFilter !== 'ALL' && e.method !== methodFilter) return false
      if (enabledFilter === 'ENABLED' && !e.enabled) return false
      if (enabledFilter === 'DISABLED' && e.enabled) return false
      if (!q) return true
      return e.name.toLowerCase().includes(q) || e.path.toLowerCase().includes(q)
    })
  }, [endpoints, enabledFilter, methodFilter, query])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-lg font-semibold">Endpoints</div>
          <div className="text-sm text-zinc-600">Create and manage mock endpoints.</div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => {
              setMode('create')
              setDraft(defaultEndpointDraft())
              setSelectedId(null)
            }}
          >
            <Plus className="h-4 w-4" />
            <span>New endpoint</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <EndpointsList
          endpoints={filtered}
          selectedId={selectedId}
          onSelect={(id) => {
            setSelectedId(id)
            setMode('edit')
          }}
          query={query}
          setQuery={setQuery}
          methodFilter={methodFilter}
          setMethodFilter={setMethodFilter}
          enabledFilter={enabledFilter}
          setEnabledFilter={setEnabledFilter}
        />

        <EndpointEditor
          mode={mode}
          selectedId={selectedId}
          draft={draft}
          setDraft={setDraft}
          mockBaseUrl={settings.mockBaseUrl}
          onCreate={() => {
            if (mode === 'create') {
              if (!draft.name.trim()) return
              if (!isValidPath(draft.path)) return
              const id = addEndpoint(draft)
              setMode('edit')
              setSelectedId(id)
              return
            }
            setMode('create')
            setDraft(defaultEndpointDraft())
            setSelectedId(null)
          }}
          onUpdate={() => {
            if (!selectedId) return
            updateEndpoint(selectedId, draft)
          }}
          onDuplicate={() => {
            if (!selectedId) return
            const id = duplicateEndpoint(selectedId)
            if (id) {
              setMode('edit')
              setSelectedId(id)
            }
          }}
          onDelete={() => {
            if (!selectedId) return
            const ok = window.confirm('Delete this endpoint?')
            if (!ok) return
            deleteEndpoint(selectedId)
            setSelectedId(null)
            setMode('edit')
          }}
          onSimulate={() => {
            if (!selectedId) return
            simulateRequest(selectedId)
          }}
        />
      </div>
    </div>
  )
}
