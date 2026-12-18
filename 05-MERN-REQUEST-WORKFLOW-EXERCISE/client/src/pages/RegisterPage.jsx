import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { errorList, errorMessage } from '../api/axiosClient'
import Message from '../components/Message'
import { useAuth } from '../context/AuthContext'
import { checkAge, checkEmail, checkName, checkPassword } from '../utils/validators'

const EMPTY = { name: '', email: '', password: '', age: '' }

function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const busy = useRef(false)

  const [form, setForm] = useState(EMPTY)
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [sending, setSending] = useState(false)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    setServerError(null)

    const errors = {
      name: checkName(form.name),
      email: checkEmail(form.email),
      password: checkPassword(form.password),
      age: checkAge(form.age),
    }
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    busy.current = true
    setSending(true)
    try {
      // no role field: the server makes every new account a USER
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      })
      navigate('/login', { replace: true, state: { message: 'Registration successful. Please log in.' } })
    } catch (error) {
      setServerError({ text: errorMessage(error), errors: errorList(error) })
      busy.current = false
      setSending(false)
    }
  }

  return (
    <main className="narrow">
      <h1>Register</h1>
      <Message text={serverError?.text} errors={serverError?.errors} />

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={form.name} onChange={update} autoComplete="name" />
        {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={update} autoComplete="email" />
        {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={update} autoComplete="new-password" />
        {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}

        <label htmlFor="age">Age</label>
        <input id="age" name="age" type="number" value={form.age} onChange={update} />
        {fieldErrors.age && <p className="field-error">{fieldErrors.age}</p>}

        <button type="submit" className="primary" disabled={sending}>
          {sending ? 'Please wait...' : 'Register'}
        </button>
      </form>

      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </main>
  )
}

export default RegisterPage
