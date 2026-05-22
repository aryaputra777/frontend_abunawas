import { createJSONStorage } from 'zustand/middleware'

const memoryStorage = (() => {
  const store = new Map<string, string>()
  return {
    getItem: (name: string) => store.get(name) ?? null,
    setItem: (name: string, value: string) => {
      store.set(name, value)
    },
    removeItem: (name: string) => {
      store.delete(name)
    },
  }
})()

export const zustandStorage = createJSONStorage(() => {
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage
  return memoryStorage
})

