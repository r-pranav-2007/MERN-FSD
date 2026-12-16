import axios from 'axios'

const axiosClient = axios.create({ baseURL: '/api' })

// AuthContext gives us the function to run when the session is gone
let onSessionExpired = () => {}

export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler
}

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // some calls can get a 401 normally (login, first /me...), they set skipAuthCheck
    if (error.response?.status === 401 && !error.config?.skipAuthCheck) {
      onSessionExpired()
    }
    return Promise.reject(error)
  },
)

export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Cannot reach the server. Please try again.'

export default axiosClient
