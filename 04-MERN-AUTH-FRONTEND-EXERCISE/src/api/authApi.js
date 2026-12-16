import axiosClient from './axiosClient'

// a 401 from these calls doesn't mean the session expired
const skip = { skipAuthCheck: true }

export const registerUser = async (details) => {
  const response = await axiosClient.post('/auth/register', details, skip)
  return response.data
}

export const loginUser = async (email, password) => {
  const response = await axiosClient.post('/auth/login', { email, password }, skip)
  return response.data.data
}

// firstCheck is true only when the app loads
export const getMe = async (firstCheck = false) => {
  const response = await axiosClient.get('/auth/me', { skipAuthCheck: firstCheck })
  return response.data.data
}

export const logoutUser = async () => {
  const response = await axiosClient.post('/auth/logout', null, skip)
  return response.data
}
