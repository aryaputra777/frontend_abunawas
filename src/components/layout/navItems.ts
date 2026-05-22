import { LayoutDashboard, Wand2, Radar, Users, Settings } from 'lucide-react'

export const navItems = [
  { href: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/app/endpoints', label: 'Endpoints', icon: Wand2 },
  { href: '/app/inspector', label: 'Inspector', icon: Radar },
  { href: '/app/team', label: 'Team', icon: Users },
  { href: '/app/settings', label: 'Settings', icon: Settings },
] as const

