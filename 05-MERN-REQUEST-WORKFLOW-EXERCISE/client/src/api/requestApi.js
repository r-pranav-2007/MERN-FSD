import axiosClient from './axiosClient'

// one function per endpoint. Each one returns the JSON body from the server

export const createRequest = async (details) => {
  const res = await axiosClient.post('/requests', details)
  return res.data
}

export const getMyRequests = async () => {
  const res = await axiosClient.get('/requests/my')
  return res.data
}

export const getAllRequests = async () => {
  const res = await axiosClient.get('/requests')
  return res.data
}

export const getRequest = async (id) => {
  const res = await axiosClient.get(`/requests/${id}`)
  return res.data
}

export const editRequest = async (id, details) => {
  const res = await axiosClient.patch(`/requests/${id}`, details)
  return res.data
}

export const submitRequest = async (id) => {
  const res = await axiosClient.patch(`/requests/${id}/submit`)
  return res.data
}

export const discardRequest = async (id) => {
  const res = await axiosClient.delete(`/requests/${id}`)
  return res.data
}

export const cancelRequest = async (id) => {
  const res = await axiosClient.patch(`/requests/${id}/cancel`)
  return res.data
}

export const decideRequest = async (id, status, remarks) => {
  const body = { status }
  if (remarks) body.remarks = remarks
  const res = await axiosClient.patch(`/requests/${id}/status`, body)
  return res.data
}
