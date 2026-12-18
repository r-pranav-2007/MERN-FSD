import { createContext, useContext, useEffect, useState } from 'react'
import * as authApi from '../api/authApi'
import { errorMessage, onSessionExpired } from '../api/axiosClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // 'loading' until /me answers, then 'authenticated' or 'guest'
  const [status, setStatus] = useState('loading')
  // shown once on the login page, e.g. after the session expires
  const [notice, setNotice] = useState('')

  const becomeGuest = (message = '') => {
    setUser(null)
    setStatus('guest')
    setNotice(message)
  }

  // any later 401 lands here; the route guards then send the user to /login
  useEffect(() => {
    onSessionExpired(() => becomeGuest('Session expired. Please log in again.'))
  }, [])

  // the cookie is httpOnly, so the only way to know who is logged in is to ask
  useEffect(() => {
    let cancelled = false

    authApi
      .getMe(true)
      .then((res) => {
        if (cancelled) return
        setUser(res.data)
        setStatus('authenticated')
      })
      .catch((error) => {
        if (cancelled) return
        becomeGuest(error.response?.status === 401 ? '' : errorMessage(error))
      })

    return () => {
      cancelled = true
    }
  }, [])

  // pressing Back after logout can show a page the browser kept in memory.
  // reloading makes the app check the session again
  useEffect(() => {
    const onPageShow = (event) => {
      if (event.persisted) window.location.reload()
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  const login = async (email, password) => {
    const res = await authApi.login(email, password)
    setNotice('')
    setUser(res.data)
    setStatus('authenticated')
  }

  const register = (details) => authApi.register(details)

  // the state is cleared even if the call fails, so nobody gets stuck logged in
  const logout = async () => {
    try {
      await authApi.logout()
      becomeGuest()
    } catch (error) {
      becomeGuest(error.response?.status === 401 ? '' : errorMessage(error))
    }
  }

  const reloadUser = async () => {
    const res = await authApi.getMe()
    setUser(res.data)
    return res
  }

  const clearNotice = () => setNotice('')

  const value = { user, status, notice, login, register, logout, reloadUser, clearNotice }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export const useAuth = () => useContext(AuthContext)
