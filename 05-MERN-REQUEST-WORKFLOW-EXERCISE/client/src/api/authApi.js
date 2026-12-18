import axiosClient from './axiosClient'

const noRedirect = { skipAuthCheck: true }

export const register = async (details) => {
  const res = await axiosClient.post('/auth/register', details, noRedirect)
  return res.data
}

export const login = async (email, password) => {
  const res = await axiosClient.post('/auth/login', { email, password }, noRedirect)
  return res.data
}

export const logout = async () => {
  const res = await axiosClient.post('/auth/logout', null, noRedirect)
  return res.data
}

// firstLoad is true only for the session check when the app opens
export const getMe = async (firstLoad = false) => {
  const res = await axiosClient.get('/auth/me', { skipAuthCheck: firstLoad })
  return res.data
}
