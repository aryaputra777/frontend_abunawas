import '@testing-library/jest-dom/vitest'

const testStorage = (() => {
  const store = new Map<string, string>()
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
    removeItem: (key: string) => {
      store.delete(key)
    },
    clear: () => {
      store.clear()
    },
  }
})()

if (typeof window !== 'undefined') {
  const anyLs = (window as unknown as { localStorage?: unknown }).localStorage
  const ok =
    !!anyLs &&
    typeof (anyLs as { getItem?: unknown }).getItem === 'function' &&
    typeof (anyLs as { setItem?: unknown }).setItem === 'function' &&
    typeof (anyLs as { removeItem?: unknown }).removeItem === 'function'

  if (!ok) {
    Object.defineProperty(window, 'localStorage', { value: testStorage, configurable: true })
  }
}

if (typeof globalThis !== 'undefined') {
  const anyLs = (globalThis as unknown as { localStorage?: unknown }).localStorage
  const ok =
    !!anyLs &&
    typeof (anyLs as { getItem?: unknown }).getItem === 'function' &&
    typeof (anyLs as { setItem?: unknown }).setItem === 'function' &&
    typeof (anyLs as { removeItem?: unknown }).removeItem === 'function'

  if (!ok) {
    Object.defineProperty(globalThis, 'localStorage', { value: testStorage, configurable: true })
  }
}
