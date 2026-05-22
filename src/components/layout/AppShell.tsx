import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { Menu, LogOut } from 'lucide-react'
import SidebarNav from '@/components/layout/SidebarNav'
import { navItems } from '@/components/layout/navItems'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

function usePageTitle() {
  const location = useLocation()
  return useMemo(() => {
    const match = navItems.find((n) => location.pathname.startsWith(n.href))
    return match?.label ?? 'Mock API Tool'
  }, [location.pathname])
}

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const title = usePageTitle()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900">
      <div className="mx-auto flex w-full max-w-screen-2xl">
        <aside className="hidden h-dvh w-72 shrink-0 border-r border-zinc-200 bg-white md:block">
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-zinc-200 bg-white px-4">
            <Button
              variant="ghost"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-zinc-900">{title}</div>
              <div className="truncate text-xs text-zinc-500">{user ? user.email : 'Signed out'}</div>
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 md:px-6">
            <Outlet />
          </main>
        </div>
      </div>

      <div
        className={cn(
          'fixed inset-0 z-20 bg-black/30 transition-opacity md:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={() => setMobileOpen(false)}
      />
      <div
        className={cn(
          'fixed left-0 top-0 z-30 h-dvh w-80 border-r border-zinc-200 bg-white transition-transform md:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        role="dialog"
        aria-label="Navigation"
      >
        <SidebarNav onNavigate={() => setMobileOpen(false)} />
      </div>
    </div>
  )
}
