// same rules as the backend. Each function returns an error message, or '' if it's fine

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

export const validateName = (name) => (name.trim() ? '' : 'Name is required')

export const validateEmail = (email) => {
  if (!email.trim()) return 'Email is required'
  if (!EMAIL_PATTERN.test(email.trim())) return 'Please enter a valid email address'
  return ''
}

export const validatePassword = (password) => {
  if (!password) return 'Password is required'
  if (password.length < 8) return 'Password must be at least 8 characters'
  if (!/[A-Z]/.test(password)) return 'Password needs an uppercase letter'
  if (!/[a-z]/.test(password)) return 'Password needs a lowercase letter'
  if (!/[^a-zA-Z0-9]/.test(password)) return 'Password needs a special character'
  return ''
}

// login only checks that something was typed
export const validateRequired = (value, label) => (value ? '' : `${label} is required`)

export const validateAge = (age) => {
  if (age === '') return 'Age is required'
  if (!Number.isInteger(Number(age))) return 'Age must be a whole number'
  if (Number(age) < 18) return 'Age must be 18 or above'
  return ''
}
