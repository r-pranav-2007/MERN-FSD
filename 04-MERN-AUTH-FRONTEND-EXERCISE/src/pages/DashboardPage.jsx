import { useState } from 'react'
import { useNavigate } from 'react-router'
import { getErrorMessage } from '../api/axiosClient'
import { useAuth } from '../context/AuthContext'

function DashboardPage() {
  const { user, logout, reloadUser } = useAuth()
  const navigate = useNavigate()

  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleReload = async () => {
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await reloadUser()
      setMessage('Profile reloaded.')
    } catch (err) {
      // on a 401 the interceptor has already logged the user out
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    setBusy(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <main>
      <h1>{user.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'}</h1>

      {message && <p className="success">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <dl>
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Age</dt>
        <dd>{user.age}</dd>
        <dt>Role</dt>
        <dd>{user.role}</dd>
      </dl>

      <button type="button" onClick={handleReload} disabled={busy}>
        Reload profile
      </button>
      <button type="button" onClick={handleLogout} disabled={busy}>
        Logout
      </button>
    </main>
  )
}

export default DashboardPage
