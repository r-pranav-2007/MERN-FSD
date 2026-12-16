import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/axiosClient'
import { useAuth } from '../context/AuthContext'
import { validateAge, validateEmail, validateName, validatePassword } from '../utils/validators'

function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', age: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [errorList, setErrorList] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    setErrorList([])

    const errors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      age: validateAge(form.age),
    }
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    setSubmitting(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      })
      navigate('/login', {
        replace: true,
        state: { message: 'Registration successful. Please log in.' },
      })
    } catch (error) {
      setServerError(getErrorMessage(error))
      setErrorList(error.response?.data?.errors || [])
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Register</h1>

      {serverError && (
        <div className="error" role="alert">
          {serverError}
          {errorList.length > 0 && (
            <ul>
              {errorList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={form.name} onChange={handleChange} autoComplete="name" />
        {fieldErrors.name && <p className="error">{fieldErrors.name}</p>}

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
        {fieldErrors.email && <p className="error">{fieldErrors.email}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" />
        {fieldErrors.password && <p className="error">{fieldErrors.password}</p>}

        <label htmlFor="age">Age</label>
        <input id="age" name="age" type="number" value={form.age} onChange={handleChange} />
        {fieldErrors.age && <p className="error">{fieldErrors.age}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Register'}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </main>
  )
}

export default RegisterPage
