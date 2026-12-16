import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <main>
      <h1>Page not found</h1>
      <p>
        This page does not exist. <Link to="/">Go to home</Link>
      </p>
    </main>
  )
}

export default NotFoundPage
