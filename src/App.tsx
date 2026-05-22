import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from '@/components/layout/AppShell'
import RequireAuth from '@/components/auth/RequireAuth'
import Dashboard from '@/pages/Dashboard'
import Endpoints from '@/pages/Endpoints'
import Inspector from '@/pages/Inspector'
import Login from '@/pages/Login'
import Settings from '@/pages/Settings'
import Team from '@/pages/Team'
import { useAuthStore } from '@/store/authStore'

function IndexRedirect() {
  const isAuthed = useAuthStore((s) => s.isAuthed)
  return <Navigate to={isAuthed ? '/app/dashboard' : '/login'} replace />
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<IndexRedirect />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="endpoints" element={<Endpoints />} />
          <Route path="inspector" element={<Inspector />} />
          <Route path="team" element={<Team />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}
