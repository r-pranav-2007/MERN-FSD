import { Navigate, Route, Routes } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import PublicOnlyRoute from './components/PublicOnlyRoute'
import RoleRoute from './components/RoleRoute'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
import RequestDetailPage from './pages/RequestDetailPage'
import RequestNewPage from './pages/RequestNewPage'
import RequestsPage from './pages/RequestsPage'

function App() {
  return (
    <Routes>
      {/* a guest is sent on to /login by ProtectedRoute */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/requests" element={<RequestsPage />} />
        <Route element={<RoleRoute role="USER" />}>
          <Route path="/requests/new" element={<RequestNewPage />} />
        </Route>
        <Route path="/requests/:id" element={<RequestDetailPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
