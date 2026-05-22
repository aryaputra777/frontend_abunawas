import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { navItems } from '@/components/layout/navItems'

export default function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col p-4">
      <div className="flex items-center gap-2 px-2 py-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-sm font-semibold text-white">
          M
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-zinc-900">Mock API Tool</div>
          <div className="truncate text-xs text-zinc-500">Frontend prototype</div>
        </div>
      </div>

      <nav className="mt-4 flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.href}
              to={item.href}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                  isActive
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900',
                )
              }
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600">
        All data is stored locally in your browser.
      </div>
    </div>
  )
}
