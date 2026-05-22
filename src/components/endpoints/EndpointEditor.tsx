import { useMemo, useState } from 'react'
import { Copy, CopyPlus, Play, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { isValidPath } from '@/components/endpoints/endpointUtils'
import type { Endpoint, HeaderKV, HttpMethod } from '@/types/mockApi'

export default function EndpointEditor({
  mode,
  selectedId,
  draft,
  setDraft,
  mockBaseUrl,
  onCreate,
  onUpdate,
  onDuplicate,
  onDelete,
  onSimulate,
}: {
  mode: 'edit' | 'create'
  selectedId: string | null
  draft: Omit<Endpoint, 'id'>
  setDraft: (next: Omit<Endpoint, 'id'> | ((prev: Omit<Endpoint, 'id'>) => Omit<Endpoint, 'id'>)) => void
  mockBaseUrl: string
  onCreate: () => void
  onUpdate: () => void
  onDuplicate: () => void
  onDelete: () => void
  onSimulate: () => void
}) {
  const [error, setError] = useState<string | null>(null)

  const canSave = useMemo(() => {
    return draft.name.trim().length > 0 && isValidPath(draft.path)
  }, [draft.name, draft.path])

  function updateHeaderAt(index: number, next: HeaderKV) {
    setDraft((d) => ({
      ...d,
      headers: d.headers.map((h, i) => (i === index ? next : h)),
    }))
  }

  function removeHeaderAt(index: number) {
    setDraft((d) => ({
      ...d,
      headers: d.headers.filter((_, i) => i !== index),
    }))
  }

  return (
    <Card className="lg:col-span-7">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{mode === 'create' ? 'Create Endpoint' : 'Edit Endpoint'}</CardTitle>
            <div className="mt-1 text-xs text-zinc-500">
              {mode === 'create' ? 'Define a new endpoint and save it locally.' : 'Changes save to local storage.'}
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setError(null)
              onCreate()
            }}
          >
            <Plus className="h-4 w-4" />
            <span>New</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {error ? <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <div className="text-xs font-medium text-zinc-700">Name</div>
              <Input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-zinc-700">Enabled</div>
              <label className="flex h-10 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3">
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))}
                />
                <span className="text-sm text-zinc-700">{draft.enabled ? 'Enabled' : 'Disabled'}</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="space-y-1">
              <div className="text-xs font-medium text-zinc-700">Method</div>
              <select
                className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                value={draft.method}
                onChange={(e) => setDraft((d) => ({ ...d, method: e.target.value as HttpMethod }))}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
            <div className="space-y-1 md:col-span-2">
              <div className="text-xs font-medium text-zinc-700">Path</div>
              <Input value={draft.path} onChange={(e) => setDraft((d) => ({ ...d, path: e.target.value }))} placeholder="/users" />
              {!isValidPath(draft.path) ? (
                <div className="text-xs text-red-600">Path must start with `/` and contain URL-safe characters.</div>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <div className="text-xs font-medium text-zinc-700">Status code</div>
              <Input
                type="number"
                value={draft.status}
                min={100}
                max={599}
                onChange={(e) => setDraft((d) => ({ ...d, status: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-zinc-700">Latency (ms)</div>
              <Input
                type="number"
                value={draft.latencyMs}
                min={0}
                onChange={(e) => setDraft((d) => ({ ...d, latencyMs: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-semibold text-zinc-900">Response Headers</div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setDraft((d) => ({ ...d, headers: [...d.headers, { key: '', value: '' }] }))}
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </Button>
            </div>
            <div className="space-y-2">
              {draft.headers.length === 0 ? (
                <div className="text-sm text-zinc-600">No headers.</div>
              ) : (
                draft.headers.map((h, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 md:grid-cols-12">
                    <Input
                      className="md:col-span-5"
                      placeholder="Header"
                      value={h.key}
                      onChange={(e) => updateHeaderAt(idx, { ...h, key: e.target.value })}
                    />
                    <Input
                      className="md:col-span-6"
                      placeholder="Value"
                      value={h.value}
                      onChange={(e) => updateHeaderAt(idx, { ...h, value: e.target.value })}
                    />
                    <Button
                      className="md:col-span-1"
                      variant="ghost"
                      onClick={() => removeHeaderAt(idx)}
                      aria-label="Remove header"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-zinc-900">Response Body Template</div>
              <div className="text-xs text-zinc-500">JSON recommended</div>
            </div>
            <Textarea value={draft.bodyTemplate} onChange={(e) => setDraft((d) => ({ ...d, bodyTemplate: e.target.value }))} />
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={!canSave}
                onClick={() => {
                  setError(null)
                  if (!draft.name.trim()) return setError('Name is required.')
                  if (!isValidPath(draft.path)) return setError('Enter a valid path (starts with `/`).')
                  if (mode === 'create') {
                    onCreate()
                    return
                  }
                  onUpdate()
                }}
              >
                Save
              </Button>

              <Button variant="secondary" disabled={mode === 'create' || !selectedId} onClick={onDuplicate}>
                <CopyPlus className="h-4 w-4" />
                <span>Duplicate</span>
              </Button>

              <Button
                variant="ghost"
                onClick={async () => {
                  const url = `${mockBaseUrl}${draft.path.trim()}`
                  try {
                    await navigator.clipboard.writeText(url)
                  } catch {
                    const ta = document.createElement('textarea')
                    ta.value = url
                    document.body.appendChild(ta)
                    ta.select()
                    document.execCommand('copy')
                    document.body.removeChild(ta)
                  }
                }}
              >
                <Copy className="h-4 w-4" />
                <span>Copy URL</span>
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" disabled={mode === 'create' || !selectedId} onClick={onSimulate}>
                <Play className="h-4 w-4" />
                <span>Simulate</span>
              </Button>
              <Button variant="destructive" disabled={mode === 'create' || !selectedId} onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700">
            Mock URL preview: <span className="font-mono">{mockBaseUrl}{draft.path.trim()}</span>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-3 text-xs text-zinc-600">
            <div className="font-medium text-zinc-900">Tip</div>
            <div className="mt-1">Use “Simulate” to generate request history without a backend.</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
