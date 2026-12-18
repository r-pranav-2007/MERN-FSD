import { Link } from 'react-router'

function NotAllowedPage() {
  return (
    <main className="narrow">
      <h1>Not allowed</h1>
      <p>Your role cannot open this page.</p>
      <p>
        <Link to="/requests">Back to requests</Link>
      </p>
    </main>
  )
}

export default NotAllowedPage
