import { Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'
import NotAllowedPage from '../pages/NotAllowedPage'

// used inside ProtectedRoute. The server checks the role again on every call;
// this only stops people from seeing a screen they cannot use
function RoleRoute({ role }) {
  const { user } = useAuth()

  if (user?.role !== role) return <NotAllowedPage />

  return <Outlet />
}

export default RoleRoute
