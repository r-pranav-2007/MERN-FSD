import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { errorMessage } from '../api/axiosClient'
import { getAllRequests, getMyRequests } from '../api/requestApi'
import Loading from '../components/Loading'
import Message from '../components/Message'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { formatAmount, formatDay, loanLabel } from '../utils/format'

const USER_FILTERS = ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']
// an admin never sees drafts, so there is no DRAFT option for them
const ADMIN_FILTERS = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']

function RequestsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = user.role === 'ADMIN'

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requests, setRequests] = useState([])
  const [filter, setFilter] = useState('ALL')
  // e.g. "Draft discarded." coming from the detail page
  const note = location.state?.message || ''

  useEffect(() => {
    let cancelled = false
    const load = isAdmin ? getAllRequests : getMyRequests

    load()
      .then((res) => {
        if (!cancelled) setRequests(res.data)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [isAdmin])

  const shown = filter === 'ALL' ? requests : requests.filter((r) => r.status === filter)
  const filterOptions = isAdmin ? ADMIN_FILTERS : USER_FILTERS

  return (
    <main>
      <p className="crumbs">
        <Link to="/dashboard">Dashboard</Link>
      </p>
      <div className="page-head">
        <h1>{isAdmin ? 'All requests' : 'My requests'}</h1>
        {!isAdmin && (
          <Link className="button primary" to="/requests/new">
            New request
          </Link>
        )}
      </div>

      <Message type="success" text={note} />

      <label htmlFor="filter" className="inline-label">
        Status
      </label>
      <select id="filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="ALL">All</option>
        {filterOptions.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      {loading && <Loading />}
      {!loading && error && <Message text={error} />}

      {!loading && !error && requests.length === 0 && <p className="empty">No requests yet.</p>}
      {!loading && !error && requests.length > 0 && shown.length === 0 && (
        <p className="empty">No requests with this status.</p>
      )}

      {!loading && !error && shown.length > 0 && (
        <table className="requests">
          <thead>
            <tr>
              {isAdmin && <th>Requester</th>}
              <th>Loan type</th>
              <th>Amount (Rs)</th>
              <th>Tenure</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r._id} onClick={() => navigate(`/requests/${r._id}`)}>
                {isAdmin && (
                  <td>
                    {r.user?.name}
                    <br />
                    <small>{r.user?.email}</small>
                  </td>
                )}
                <td>
                  <Link to={`/requests/${r._id}`} onClick={(e) => e.stopPropagation()}>
                    {loanLabel(r.loanType)}
                  </Link>
                </td>
                <td>{formatAmount(r.amount)}</td>
                <td>{r.tenureMonths} months</td>
                <td>
                  <StatusBadge status={r.status} />
                </td>
                <td>{formatDay(r.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}

export default RequestsPage
