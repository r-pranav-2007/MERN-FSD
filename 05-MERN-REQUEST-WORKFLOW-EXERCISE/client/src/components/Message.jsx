// a success or error box. For a 400 the server's errors list is shown under it
function Message({ type = 'error', text, errors = [] }) {
  if (!text) return null

  return (
    <div className={`message ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <p>{text}</p>
      {errors.length > 0 && (
        <ul>
          {errors.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Message
