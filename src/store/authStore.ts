import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { zustandStorage } from '@/store/zustandStorage'

export type AuthedUser = {
  id: string
  email: string
  name: string
}

type AuthState = {
  isAuthed: boolean
  user: AuthedUser | null
  login: (email: string) => void
  logout: () => void
}

function makeUser(email: string): AuthedUser {
  const normalized = email.trim().toLowerCase()
  const name = normalized.split('@')[0] || 'User'
  return {
    id: normalized,
    email: normalized,
    name: name.slice(0, 1).toUpperCase() + name.slice(1),
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthed: false,
      user: null,
      login: (email) => set({ isAuthed: true, user: makeUser(email) }),
      logout: () => set({ isAuthed: false, user: null }),
    }),
    { name: 'mock-api-tool:auth', storage: zustandStorage },
  ),
)
