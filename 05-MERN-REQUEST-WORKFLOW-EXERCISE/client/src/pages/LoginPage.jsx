import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { errorMessage } from '../api/axiosClient'
import Message from '../components/Message'
import { useAuth } from '../context/AuthContext'
import { checkEmail } from '../utils/validators'

function LoginPage() {
  const { login, notice, clearNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const busy = useRef(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)
  // the register page passes its success note through navigation state
  const [success, setSuccess] = useState(location.state?.message || '')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    setServerError('')
    setSuccess('')
    clearNotice()

    const errors = {
      email: checkEmail(email),
      password: password ? '' : 'Password is required',
    }
    setFieldErrors(errors)
    if (errors.email || errors.password) return

    busy.current = true
    setSending(true)
    try {
      await login(email.trim(), password)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setServerError(errorMessage(error))
      busy.current = false
      setSending(false)
    }
  }

  return (
    <main className="narrow">
      <h1>Login</h1>
      <Message type="success" text={success} />
      <Message text={notice || serverError} />

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}

        <button type="submit" className="primary" disabled={sending}>
          {sending ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p>
        No account yet? <Link to="/register">Register</Link>
      </p>
    </main>
  )
}

export default LoginPage
