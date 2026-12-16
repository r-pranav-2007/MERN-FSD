import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute() {
  const { status } = useAuth()

  // don't redirect until /me has answered
  if (status === 'loading') return <p>Checking session...</p>
  if (status === 'guest') return <Navigate to="/login" replace />

  return <Outlet />
}

export default ProtectedRoute
