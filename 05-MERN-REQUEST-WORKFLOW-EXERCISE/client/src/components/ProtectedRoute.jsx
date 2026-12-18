import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'
import Loading from './Loading'

// logged-in users only. Nothing redirects until the session check has finished
function ProtectedRoute() {
  const { status } = useAuth()

  if (status === 'loading') return <Loading text="Checking session..." />
  if (status === 'guest') return <Navigate to="/login" replace />

  return <Outlet />
}

export default ProtectedRoute
