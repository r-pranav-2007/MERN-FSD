import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <main className="narrow">
      <h1>Page not found</h1>
      <p>There is no page at this address.</p>
      <p>
        <Link to="/">Go to home</Link>
      </p>
    </main>
  )
}

export default NotFoundPage
