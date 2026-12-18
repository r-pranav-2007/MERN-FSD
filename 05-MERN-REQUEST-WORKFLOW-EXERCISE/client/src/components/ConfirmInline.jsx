// an "Are you sure?" box shown on the page itself, used instead of window.confirm
function ConfirmInline({ question, onYes, onNo, busy }) {
  return (
    <div className="confirm">
      <span>{question}</span>
      <button type="button" className="danger" onClick={onYes} disabled={busy}>
        {busy ? 'Please wait...' : 'Yes'}
      </button>
      <button type="button" onClick={onNo} disabled={busy}>
        No
      </button>
    </div>
  )
}

export default ConfirmInline
