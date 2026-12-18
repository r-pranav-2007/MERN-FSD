import axios from 'axios'

// the only axios instance in the app. Relative path, so the cookie stays first-party
const axiosClient = axios.create({ baseURL: '/api' })

let handleSessionExpired = () => {}

export const onSessionExpired = (callback) => {
  handleSessionExpired = callback
}

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // login, register, logout and the first /me can return 401 normally,
    // so those calls set skipAuthCheck and are left alone here
    if (error.response?.status === 401 && !error.config?.skipAuthCheck) {
      handleSessionExpired()
    }
    return Promise.reject(error)
  },
)

// the message to show for a failed call
export const errorMessage = (error) =>
  error.response?.data?.message || 'Cannot reach the server. Please try again.'

export const errorList = (error) => error.response?.data?.errors || []

export default axiosClient
