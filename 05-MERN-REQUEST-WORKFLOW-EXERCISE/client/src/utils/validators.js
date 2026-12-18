// the same rules the server uses, so a bad form never sends a request.
// every function returns an error message, or '' when the value is fine

const EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

export const LOAN_TYPES = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE']

export const checkName = (value) => (value.trim() ? '' : 'Name is required')

export const checkEmail = (value) => {
  if (!value.trim()) return 'Email is required'
  if (!EMAIL.test(value.trim())) return 'Please enter a valid email address'
  return ''
}

export const checkPassword = (value) => {
  if (!value) return 'Password is required'
  if (value.length < 8) return 'Password must be at least 8 characters'
  if (!/[a-z]/.test(value)) return 'Password needs a lowercase letter'
  if (!/[A-Z]/.test(value)) return 'Password needs an uppercase letter'
  if (!/[^a-zA-Z0-9]/.test(value)) return 'Password needs a special character'
  return ''
}

export const checkAge = (value) => {
  if (String(value).trim() === '') return 'Age is required'
  const age = Number(value)
  if (!Number.isInteger(age)) return 'Age must be a whole number'
  if (age < 18) return 'Age must be 18 or above'
  return ''
}

export const checkLoanType = (value) =>
  LOAN_TYPES.includes(value) ? '' : 'Please choose a loan type'

export const checkAmount = (value) => {
  if (String(value).trim() === '') return 'Amount is required'
  const amount = Number(value)
  if (Number.isNaN(amount)) return 'Amount must be a number'
  if (amount < 10000 || amount > 10000000) return 'Amount must be between 10,000 and 10,000,000'
  return ''
}

export const checkTenure = (value) => {
  if (String(value).trim() === '') return 'Tenure is required'
  const months = Number(value)
  if (!Number.isInteger(months)) return 'Tenure must be a whole number of months'
  if (months < 6 || months > 360) return 'Tenure must be between 6 and 360 months'
  return ''
}

export const checkPurpose = (value) => {
  const text = value.trim()
  if (!text) return 'Purpose is required'
  if (text.length < 10 || text.length > 200) return 'Purpose must be between 10 and 200 characters'
  return ''
}

export const checkRemarks = (value, rejecting) => {
  const text = value.trim()
  if (rejecting && !text) return 'Remarks are required when rejecting a request'
  if (text.length > 300) return 'Remarks cannot be more than 300 characters'
  return ''
}

// checks the four loan fields together, used by the new and edit forms
export const checkLoanForm = (form) => {
  const errors = {
    loanType: checkLoanType(form.loanType),
    amount: checkAmount(form.amount),
    tenureMonths: checkTenure(form.tenureMonths),
    purpose: checkPurpose(form.purpose),
  }
  const hasErrors = Object.values(errors).some(Boolean)
  return { errors, hasErrors }
}

// turns the form strings into what the API expects
export const toLoanBody = (form) => ({
  loanType: form.loanType,
  amount: Number(form.amount),
  tenureMonths: Number(form.tenureMonths),
  purpose: form.purpose.trim(),
})
