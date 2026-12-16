import { createContext, useContext, useEffect, useState } from 'react'
import { getErrorMessage, setSessionExpiredHandler } from '../api/axiosClient'
import { getMe, loginUser, logoutUser, registerUser } from '../api/authApi'

const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading') // loading, authenticated or guest
  const [notice, setNotice] = useState('') // shown on the login page

  const clearSession = (message = '') => {
    setUser(null)
    setStatus('guest')
    setNotice(message)
  }

  // ProtectedRoute sends the user to /login once the status is guest
  useEffect(() => {
    setSessionExpiredHandler(() => clearSession('Session expired. Please log in again.'))
  }, [])

  // we can't read the cookie, so ask the server who is logged in
  useEffect(() => {
    let ignore = false

    const restoreSession = async () => {
      try {
        const currentUser = await getMe(true)
        if (ignore) return
        setUser(currentUser)
        setStatus('authenticated')
      } catch (error) {
        if (ignore) return
        // 401 just means nobody is logged in
        clearSession(error.response?.status === 401 ? '' : getErrorMessage(error))
      }
    }

    restoreSession()
    return () => {
      ignore = true
    }
  }, [])

  // after logout, Back can bring up an old copy of the dashboard that the browser kept.
  // reload it so the session is checked again
  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted) window.location.reload()
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
  }, [])

  const register = (details) => {
    setNotice('')
    return registerUser(details)
  }

  const login = async (email, password) => {
    setNotice('')
    const loggedInUser = await loginUser(email, password)
    setUser(loggedInUser)
    setStatus('authenticated')
  }

  // clear everything even if the call fails, so the user is never stuck
  const logout = async () => {
    try {
      await logoutUser()
      clearSession()
    } catch (error) {
      clearSession(error.response?.status === 401 ? '' : getErrorMessage(error))
    }
  }

  const reloadUser = async () => {
    setUser(await getMe())
  }

  const value = { user, status, notice, register, login, logout, reloadUser }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
