import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { errorMessage } from '../api/axiosClient'
import Message from '../components/Message'
import { useAuth } from '../context/AuthContext'

function DashboardPage() {
  const { user, logout, reloadUser } = useAuth()
  const navigate = useNavigate()

  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const handleReload = async () => {
    setBusy(true)
    setMessage(null)
    try {
      await reloadUser()
      setMessage({ type: 'success', text: 'Profile reloaded.' })
    } catch (error) {
      // a 401 has already logged the user out through the interceptor
      setMessage({ type: 'error', text: errorMessage(error) })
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
    <main className="narrow">
      <h1>{user.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'}</h1>
      <Message type={message?.type} text={message?.text} />

      <dl className="details">
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Age</dt>
        <dd>{user.age}</dd>
        <dt>Role</dt>
        <dd>{user.role}</dd>
      </dl>

      <div className="actions">
        <Link className="button primary" to="/requests">
          Requests
        </Link>
        <button type="button" onClick={handleReload} disabled={busy}>
          Reload profile
        </button>
        <button type="button" onClick={handleLogout} disabled={busy}>
          Logout
        </button>
      </div>
    </main>
  )
}

export default DashboardPage
