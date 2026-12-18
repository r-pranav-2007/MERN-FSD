import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { errorList, errorMessage } from '../api/axiosClient'
import { createRequest } from '../api/requestApi'
import LoanForm from '../components/LoanForm'
import Message from '../components/Message'
import { checkLoanForm, toLoanBody } from '../utils/validators'

const EMPTY = { loanType: '', amount: '', tenureMonths: '', purpose: '' }

function RequestNewPage() {
  const navigate = useNavigate()
  const busy = useRef(false)

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  // idle, running, done or failed
  const [action, setAction] = useState('idle')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    setServerError(null)

    const check = checkLoanForm(form)
    setErrors(check.errors)
    if (check.hasErrors) return

    busy.current = true
    setAction('running')
    try {
      const res = await createRequest(toLoanBody(form))
      setAction('done')
      navigate(`/requests/${res.data._id}`, {
        state: { message: 'Draft saved. Submit it when you are ready.' },
      })
    } catch (error) {
      setAction('failed')
      setServerError({ text: errorMessage(error), errors: errorList(error) })
      busy.current = false
    }
  }

  return (
    <main className="narrow">
      <p className="crumbs">
        <Link to="/requests">Requests</Link>
      </p>
      <h1>New loan request</h1>
      <p className="hint">It is saved as a draft first. You can still change it before you submit.</p>

      <Message text={serverError?.text} errors={serverError?.errors} />

      <LoanForm
        form={form}
        setForm={setForm}
        errors={errors}
        onSubmit={handleSubmit}
        submitLabel="Save as draft"
        busy={action === 'running'}
      />
    </main>
  )
}

export default RequestNewPage
