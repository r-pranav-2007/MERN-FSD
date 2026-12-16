import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/axiosClient'
import { useAuth } from '../context/AuthContext'
import { validateEmail, validateRequired } from '../utils/validators'

function LoginPage() {
  const { login, notice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  // set by the register page
  const [successMessage, setSuccessMessage] = useState(location.state?.message || '')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    setSuccessMessage('')

    const errors = {
      email: validateEmail(email),
      password: validateRequired(password, 'Password'),
    }
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error))
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Login</h1>

      {successMessage && <p className="success">{successMessage}</p>}
      {notice && <p className="error" role="alert">{notice}</p>}
      {serverError && <p className="error" role="alert">{serverError}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        {fieldErrors.email && <p className="error">{fieldErrors.email}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        {fieldErrors.password && <p className="error">{fieldErrors.password}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p>
        New here? <Link to="/register">Register</Link>
      </p>
    </main>
  )
}

export default LoginPage
