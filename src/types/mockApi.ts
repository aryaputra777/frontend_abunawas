export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type HeaderKV = {
  key: string
  value: string
}

export type Endpoint = {
  id: string
  name: string
  method: HttpMethod
  path: string
  enabled: boolean
  status: number
  latencyMs: number
  headers: HeaderKV[]
  bodyTemplate: string
}

export type RequestEvent = {
  id: string
  endpointId: string
  timestamp: number
  request: {
    headers: HeaderKV[]
    query: Record<string, string>
    body: unknown
  }
  response: {
    status: number
    headers: HeaderKV[]
    body: unknown
  }
  latencyMs: number
}

export type TeamRole = 'Owner' | 'Admin' | 'Member'

export type TeamMember = {
  id: string
  name: string
  email: string
  role: TeamRole
}

export type ThemePreference = 'system' | 'light' | 'dark'
export type TimeFormat = '12h' | '24h'

export type AppSettings = {
  theme: ThemePreference
  timeFormat: TimeFormat
  mockBaseUrl: string
}

export type ExportBundleV1 = {
  version: 1
  exportedAt: string
  endpoints: Endpoint[]
  requests?: RequestEvent[]
  team: TeamMember[]
  settings: AppSettings
}

