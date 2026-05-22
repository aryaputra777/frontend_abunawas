import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { useMockApiStore } from '@/store/mockApiStore'
import type { TeamRole } from '@/types/mockApi'

function isValidEmail(value: string) {
  return /^\S+@\S+\.\S+$/.test(value.trim())
}

export default function Team() {
  const team = useMockApiStore((s) => s.team)
  const addMember = useMockApiStore((s) => s.addMember)
  const updateMemberRole = useMockApiStore((s) => s.updateMemberRole)
  const removeMember = useMockApiStore((s) => s.removeMember)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<TeamRole>('Member')
  const [error, setError] = useState<string | null>(null)

  const owners = useMemo(() => team.filter((m) => m.role === 'Owner').length, [team])

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold">Team</div>
        <div className="text-sm text-zinc-600">Manage members and roles (local).</div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invite member</CardTitle>
        </CardHeader>
        <CardContent>
          {error ? <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
          <div className="grid grid-cols-1 gap-2 md:grid-cols-12">
            <div className="md:col-span-4">
              <div className="mb-1 text-xs font-medium text-zinc-700">Name</div>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex" />
            </div>
            <div className="md:col-span-5">
              <div className="mb-1 text-xs font-medium text-zinc-700">Email</div>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@company.com" inputMode="email" />
            </div>
            <div className="md:col-span-2">
              <div className="mb-1 text-xs font-medium text-zinc-700">Role</div>
              <select
                className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                value={role}
                onChange={(e) => setRole(e.target.value as TeamRole)}
              >
                <option value="Owner">Owner</option>
                <option value="Admin">Admin</option>
                <option value="Member">Member</option>
              </select>
            </div>
            <div className="md:col-span-1">
              <div className="mb-1 text-xs font-medium text-zinc-700">&nbsp;</div>
              <Button
                className="w-full"
                onClick={() => {
                  setError(null)
                  if (!name.trim()) return setError('Name is required.')
                  if (!isValidEmail(email)) return setError('Enter a valid email.')
                  addMember({ name: name.trim(), email: email.trim().toLowerCase(), role })
                  setName('')
                  setEmail('')
                  setRole('Member')
                }}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="mt-2 text-xs text-zinc-500">This is a stub invite: it only updates local state.</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto rounded-lg border border-zinc-200">
            <table className="min-w-full text-sm">
              <thead className="bg-zinc-50 text-xs text-zinc-600">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Name</th>
                  <th className="px-3 py-2 text-left font-medium">Email</th>
                  <th className="px-3 py-2 text-left font-medium">Role</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {team.map((m) => {
                  const isLastOwner = m.role === 'Owner' && owners === 1
                  return (
                    <tr key={m.id} className="border-t border-zinc-100">
                      <td className="px-3 py-2">
                        <div className="font-medium text-zinc-900">{m.name}</div>
                      </td>
                      <td className="px-3 py-2 text-zinc-600">{m.email}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Badge variant={m.role === 'Owner' ? 'info' : m.role === 'Admin' ? 'neutral' : 'success'}>
                            {m.role}
                          </Badge>
                          <select
                            className="h-9 rounded-lg border border-zinc-300 bg-white px-2 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                            value={m.role}
                            disabled={isLastOwner}
                            onChange={(e) => updateMemberRole(m.id, e.target.value as TeamRole)}
                          >
                            <option value="Owner">Owner</option>
                            <option value="Admin">Admin</option>
                            <option value="Member">Member</option>
                          </select>
                        </div>
                        {isLastOwner ? <div className="mt-1 text-xs text-zinc-500">At least one owner required.</div> : null}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <Button
                          variant="ghost"
                          disabled={isLastOwner}
                          onClick={() => {
                            if (isLastOwner) return
                            const ok = window.confirm(`Remove ${m.name}?`)
                            if (!ok) return
                            removeMember(m.id)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Remove</span>
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
