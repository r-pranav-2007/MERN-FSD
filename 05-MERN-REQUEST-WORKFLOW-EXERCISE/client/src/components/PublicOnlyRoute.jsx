import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'
import Loading from './Loading'

// login and register are for guests; a logged-in user goes to the dashboard
function PublicOnlyRoute() {
  const { status } = useAuth()

  if (status === 'loading') return <Loading text="Checking session..." />
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />

  return <Outlet />
}

export default PublicOnlyRoute
