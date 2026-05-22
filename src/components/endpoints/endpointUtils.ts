import type { Endpoint } from '@/types/mockApi'

export function statusVariant(status: number) {
  if (status >= 500) return 'danger'
  if (status >= 400) return 'warning'
  if (status >= 300) return 'info'
  return 'success'
}

export function defaultEndpointDraft(): Omit<Endpoint, 'id'> {
  return {
    name: 'New Endpoint',
    method: 'GET',
    path: '/new-endpoint',
    enabled: true,
    status: 200,
    latencyMs: 200,
    headers: [{ key: 'Content-Type', value: 'application/json' }],
    bodyTemplate: '{\n  "ok": true\n}',
  }
}

export function isValidPath(path: string) {
  const p = path.trim()
  if (!p.startsWith('/')) return false
  return /^\/[a-zA-Z0-9_\-/]*$/.test(p)
}
