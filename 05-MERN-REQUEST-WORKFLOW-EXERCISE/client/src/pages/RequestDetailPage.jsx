import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { errorList, errorMessage } from '../api/axiosClient'
import {
  cancelRequest,
  decideRequest,
  discardRequest,
  editRequest,
  getRequest,
  submitRequest,
} from '../api/requestApi'
import ConfirmInline from '../components/ConfirmInline'
import LoanForm from '../components/LoanForm'
import Loading from '../components/Loading'
import Message from '../components/Message'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { formatAmount, formatDate, loanLabel } from '../utils/format'
import { checkLoanForm, checkRemarks, toLoanBody } from '../utils/validators'

const QUESTIONS = {
  submit: 'After submitting you cannot edit. Submit this request?',
  discard: 'Discard this draft? It will be removed from your list.',
  cancel: 'Cancel this request?',
  approve: 'Approve this request?',
  reject: 'Reject this request?',
}

const toForm = (request) => ({
  loanType: request.loanType,
  amount: String(request.amount),
  tenureMonths: String(request.tenureMonths),
  purpose: request.purpose,
})

function RequestDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // stops a double click from sending the same action twice
  const busy = useRef(false)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [request, setRequest] = useState(null)

  const [message, setMessage] = useState(
    location.state?.message ? { type: 'success', text: location.state.message } : null,
  )
  const [mode, setMode] = useState('view') // view or edit
  const [confirming, setConfirming] = useState(null) // which action is asking "are you sure?"
  const [action, setAction] = useState({ name: null, status: 'idle' }) // idle, running, done, failed

  const [editForm, setEditForm] = useState(null)
  const [editErrors, setEditErrors] = useState({})
  const [remarks, setRemarks] = useState('')
  const [remarksError, setRemarksError] = useState('')

  // the page always shows what the server holds, so this runs on load and after every action
  const fetchRequest = useCallback(async () => {
    try {
      const res = await getRequest(id)
      setRequest(res.data)
      setLoadError(null)
    } catch (error) {
      // a 401 is handled by the interceptor (back to login)
      if (error.response?.status === 401) return
      setRequest(null)
      setLoadError({ status: error.response?.status, text: errorMessage(error) })
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    // fetchRequest only sets state after the server answers
    // oxlint-disable-next-line react/set-state-in-effect
    fetchRequest()
  }, [fetchRequest])

  const running = action.status === 'running'

  const runAction = async (name, call, onDone) => {
    if (busy.current) return
    busy.current = true
    setAction({ name, status: 'running' })
    setMessage(null)

    try {
      const res = await call()
      setAction({ name, status: 'done' })
      if (onDone) {
        onDone(res)
        return
      }
      setMessage({ type: 'success', text: res.message })
      setConfirming(null)
      setMode('view')
      setRemarks('')
      await fetchRequest()
    } catch (error) {
      setAction({ name, status: 'failed' })
      const code = error.response?.status
      if (code === 401) return

      setMessage({ type: 'error', text: errorMessage(error), errors: errorList(error) })
      setConfirming(null)

      // 409 means this screen is out of date, so load the real state again
      if (code === 409 || code === 404) {
        setMode('view')
        await fetchRequest()
      }
    } finally {
      busy.current = false
    }
  }

  const startEdit = () => {
    setEditForm(toForm(request))
    setEditErrors({})
    setMessage(null)
    setConfirming(null)
    setMode('edit')
  }

  const saveEdit = (e) => {
    e.preventDefault()
    const check = checkLoanForm(editForm)
    setEditErrors(check.errors)
    if (check.hasErrors) return
    runAction('edit', () => editRequest(id, toLoanBody(editForm)))
  }

  const askDecision = (decision) => {
    const problem = checkRemarks(remarks, decision === 'reject')
    setRemarksError(problem)
    if (problem) return
    setConfirming(decision)
  }

  const confirmYes = () => {
    if (confirming === 'submit') runAction('submit', () => submitRequest(id))
    if (confirming === 'cancel') runAction('cancel', () => cancelRequest(id))
    if (confirming === 'approve') runAction('approve', () => decideRequest(id, 'APPROVED', remarks.trim()))
    if (confirming === 'reject') runAction('reject', () => decideRequest(id, 'REJECTED', remarks.trim()))
    if (confirming === 'discard') {
      runAction('discard', () => discardRequest(id), () =>
        navigate('/requests', { replace: true, state: { message: 'Draft discarded.' } }),
      )
    }
  }

  if (loading) return <Loading />

  if (loadError) {
    const text = loadError.status === 404 ? 'Request not found' : loadError.text
    return (
      <main className="narrow">
        <Message text={text} />
        <p>
          <Link to="/requests">Back to requests</Link>
        </p>
      </main>
    )
  }

  const isOwner = request.user?._id === user._id
  const ownDraft = isOwner && request.status === 'DRAFT'
  const ownPending = isOwner && request.status === 'PENDING'
  const adminPending = user.role === 'ADMIN' && request.status === 'PENDING'

  return (
    <main>
      <p className="crumbs">
        <Link to="/requests">Requests</Link>
      </p>
      <div className="page-head">
        <h1>{loanLabel(request.loanType)} loan request</h1>
        <StatusBadge status={request.status} />
      </div>

      <Message type={message?.type} text={message?.text} errors={message?.errors} />

      {mode === 'edit' ? (
        <section className="card">
          <h2>Edit draft</h2>
          <LoanForm
            form={editForm}
            setForm={setEditForm}
            errors={editErrors}
            onSubmit={saveEdit}
            submitLabel="Save changes"
            busy={running}
            onCancel={() => setMode('view')}
          />
        </section>
      ) : (
        <dl className="details card">
          {user.role === 'ADMIN' && (
            <>
              <dt>Requested by</dt>
              <dd>
                {request.user?.name} ({request.user?.email})
              </dd>
            </>
          )}
          <dt>Loan type</dt>
          <dd>{loanLabel(request.loanType)}</dd>
          <dt>Amount</dt>
          <dd>Rs {formatAmount(request.amount)}</dd>
          <dt>Tenure</dt>
          <dd>{request.tenureMonths} months</dd>
          <dt>Purpose</dt>
          <dd>{request.purpose}</dd>
          <dt>Status</dt>
          <dd>
            <StatusBadge status={request.status} />
          </dd>
          <dt>Created</dt>
          <dd>{formatDate(request.createdAt)}</dd>
          <dt>Submitted</dt>
          <dd>{formatDate(request.submittedAt)}</dd>
          <dt>Reviewed by</dt>
          <dd>{request.reviewedBy ? request.reviewedBy.name : '-'}</dd>
          <dt>Reviewed at</dt>
          <dd>{formatDate(request.reviewedAt)}</dd>
          <dt>Remarks</dt>
          <dd>{request.remarks || '-'}</dd>
        </dl>
      )}

      {mode === 'view' && ownDraft && (
        <div className="actions">
          <button type="button" onClick={startEdit} disabled={running}>
            Edit
          </button>
          <button type="button" className="primary" onClick={() => setConfirming('submit')} disabled={running}>
            Submit
          </button>
          <button type="button" className="danger" onClick={() => setConfirming('discard')} disabled={running}>
            Discard
          </button>
        </div>
      )}

      {mode === 'view' && ownPending && (
        <div className="actions">
          <button type="button" className="danger" onClick={() => setConfirming('cancel')} disabled={running}>
            Cancel request
          </button>
        </div>
      )}

      {mode === 'view' && adminPending && (
        <section className="card">
          <label htmlFor="remarks">Remarks (needed to reject, up to 300 characters)</label>
          <textarea
            id="remarks"
            rows="3"
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value)
              setRemarksError('')
            }}
          />
          {remarksError && <p className="field-error">{remarksError}</p>}
          <div className="actions">
            <button type="button" className="primary" onClick={() => askDecision('approve')} disabled={running}>
              Approve
            </button>
            <button type="button" className="danger" onClick={() => askDecision('reject')} disabled={running}>
              Reject
            </button>
          </div>
        </section>
      )}

      {confirming && (
        <ConfirmInline
          question={QUESTIONS[confirming]}
          onYes={confirmYes}
          onNo={() => setConfirming(null)}
          busy={running}
        />
      )}
    </main>
  )
}

export default RequestDetailPage
