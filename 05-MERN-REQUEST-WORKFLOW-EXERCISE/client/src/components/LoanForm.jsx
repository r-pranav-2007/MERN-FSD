import { LOAN_TYPES } from '../utils/validators'
import { loanLabel } from '../utils/format'

// the four loan fields, shared by the new request page and the edit form
function LoanForm({ form, setForm, errors, onSubmit, submitLabel, busy, onCancel }) {
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <form onSubmit={onSubmit} noValidate className="loan-form">
      <label htmlFor="loanType">Loan type</label>
      <select id="loanType" name="loanType" value={form.loanType} onChange={update}>
        <option value="">Choose a loan type</option>
        {LOAN_TYPES.map((type) => (
          <option key={type} value={type}>
            {loanLabel(type)}
          </option>
        ))}
      </select>
      {errors.loanType && <p className="field-error">{errors.loanType}</p>}

      <label htmlFor="amount">Amount (Rs)</label>
      <input id="amount" name="amount" type="number" value={form.amount} onChange={update} />
      {errors.amount && <p className="field-error">{errors.amount}</p>}

      <label htmlFor="tenureMonths">Tenure (months)</label>
      <input id="tenureMonths" name="tenureMonths" type="number" value={form.tenureMonths} onChange={update} />
      {errors.tenureMonths && <p className="field-error">{errors.tenureMonths}</p>}

      <label htmlFor="purpose">Purpose</label>
      <textarea id="purpose" name="purpose" rows="3" value={form.purpose} onChange={update} />
      {errors.purpose && <p className="field-error">{errors.purpose}</p>}

      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Please wait...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={busy}>
            Cancel editing
          </button>
        )}
      </div>
    </form>
  )
}

export default LoanForm
