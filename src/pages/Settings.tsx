import { useMemo, useState } from 'react'
import { Download, Upload, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/store/authStore'
import { useMockApiStore } from '@/store/mockApiStore'
import { downloadJson } from '@/lib/download'
import type { ExportBundleV1, ThemePreference, TimeFormat } from '@/types/mockApi'

export default function Settings() {
  const user = useAuthStore((s) => s.user)
  const settings = useMockApiStore((s) => s.settings)
  const updateSettings = useMockApiStore((s) => s.updateSettings)
  const exportBundle = useMockApiStore((s) => s.exportBundle)
  const importBundle = useMockApiStore((s) => s.importBundle)
  const resetAll = useMockApiStore((s) => s.resetAll)

  const [includeRequests, setIncludeRequests] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const [importOk, setImportOk] = useState<string | null>(null)

  const exportFilename = useMemo(() => {
    return `mock_api_tool_export_${new Date().toISOString().slice(0, 19)}.json`
  }, [])

  async function handleImport(file: File) {
    setImportError(null)
    setImportOk(null)
    try {
      const text = await file.text()
      const data = JSON.parse(text) as ExportBundleV1
      const result = importBundle(data)
      if (!result.ok) {
        setImportError('error' in result ? result.error : 'Import failed.')
        return
      }
      setImportOk('Import complete.')
    } catch (e) {
      setImportError(e instanceof Error ? e.message : 'Import failed.')
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold">Settings</div>
        <div className="text-sm text-zinc-600">Preferences and data tools.</div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-zinc-200 bg-white p-3">
              <div className="text-xs text-zinc-500">Signed in as</div>
              <div className="mt-1 text-sm font-semibold text-zinc-900">{user?.name ?? '—'}</div>
              <div className="mt-1 text-sm text-zinc-600">{user?.email ?? '—'}</div>
              <div className="mt-2 text-xs text-zinc-500">Authentication is a stub for this prototype.</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                <div>
                  <div className="mb-1 text-xs font-medium text-zinc-700">Theme</div>
                  <select
                    className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                    value={settings.theme}
                    onChange={(e) => updateSettings({ theme: e.target.value as ThemePreference })}
                  >
                    <option value="system">System</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>
                <div>
                  <div className="mb-1 text-xs font-medium text-zinc-700">Time format</div>
                  <select
                    className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                    value={settings.timeFormat}
                    onChange={(e) => updateSettings({ timeFormat: e.target.value as TimeFormat })}
                  >
                    <option value="24h">24h</option>
                    <option value="12h">12h</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-1 text-xs font-medium text-zinc-700">Mock base URL</div>
                <Input
                  value={settings.mockBaseUrl}
                  onChange={(e) => updateSettings({ mockBaseUrl: e.target.value })}
                  placeholder="https://mock.local"
                />
                <div className="mt-1 text-xs text-zinc-500">Used for URL previews and copy actions.</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data tools</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            <div className="rounded-lg border border-zinc-200 bg-white p-3">
              <div className="text-sm font-semibold text-zinc-900">Export</div>
              <div className="mt-1 text-xs text-zinc-600">Download endpoints, team and settings as JSON.</div>
              <label className="mt-3 flex items-center gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  checked={includeRequests}
                  onChange={(e) => setIncludeRequests(e.target.checked)}
                />
                Include request history
              </label>
              <Button
                className="mt-3 w-full"
                variant="secondary"
                onClick={() => downloadJson(exportFilename, exportBundle(includeRequests))}
              >
                <Download className="h-4 w-4" />
                <span>Export JSON</span>
              </Button>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white p-3">
              <div className="text-sm font-semibold text-zinc-900">Import</div>
              <div className="mt-1 text-xs text-zinc-600">Replace local data with an export bundle.</div>
              {importError ? <div className="mt-2 text-xs text-red-600">{importError}</div> : null}
              {importOk ? <div className="mt-2 text-xs text-emerald-700">{importOk}</div> : null}
              <label className="mt-3 block">
                <input
                  type="file"
                  accept="application/json"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    void handleImport(file)
                    e.currentTarget.value = ''
                  }}
                />
              </label>
              <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                <Upload className="h-4 w-4" />
                Use an export from this app.
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white p-3">
              <div className="text-sm font-semibold text-zinc-900">Reset</div>
              <div className="mt-1 text-xs text-zinc-600">Restore initial sample data.</div>
              <Button
                className="mt-3 w-full"
                variant="destructive"
                onClick={() => {
                  const ok = window.confirm('Reset all local data to defaults?')
                  if (!ok) return
                  resetAll()
                  setImportError(null)
                  setImportOk('Reset complete.')
                }}
              >
                <Trash2 className="h-4 w-4" />
                <span>Reset all data</span>
              </Button>
            </div>
          </div>

          <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600">
            Data is persisted in your browser via <span className="font-mono">localStorage</span>.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
