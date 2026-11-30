import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const config = () => ({ headers: { Authorization: localStorage.getItem('jwt') } })

export const list = async (page = 1, order = 'id', search = null, amount = 10) => {
  const response = await axios.get(`${BASE_URL}/api/incidents`, { ...config(), params: { page, order, search, amount } })
  return response.data
}

export const options = async () => {
  const response = await axios.get(`${BASE_URL}/api/incidents/options`, config())
  return response.data
}

export const find = async id => {
  const response = await axios.get(`${BASE_URL}/api/incidents/${id}`, config())
  return response.data
}

export const findPublic = async token => {
  const response = await axios.get(`${BASE_URL}/api/incidents/public/${encodeURIComponent(token)}`)
  return response.data
}

export const create = async incident => {
  try {
    const response = await axios.post(`${BASE_URL}/api/incidents`, { incident }, config())
    return { ...response.data, error: null }
  } catch (error) {
    return { incident: null, error: error.response?.data?.errors || 'Não foi possível cadastrar a ocorrência.' }
  }
}

export const update = async (id, incident) => {
  try {
    const response = await axios.put(`${BASE_URL}/api/incidents/${id}`, { incident }, config())
    return { ...response.data, error: null }
  } catch (error) {
    return { incident: null, error: error.response?.data?.errors || 'Não foi possível atualizar a ocorrência.' }
  }
}

export const remove = async id => {
  try {
    await axios.delete(`${BASE_URL}/api/incidents/${id}`, config())
    return { error: null }
  } catch (error) {
    return { error: error.response?.data?.errors || 'Não foi possível excluir a ocorrência.' }
  }
}

export const sendWhatsapp = async id => {
  const response = await axios.post(`${BASE_URL}/api/incidents/${id}/send_whatsapp`, {}, config())
  return response.data
}

export const uploadAttachment = async (id, file) => {
  const formData = new FormData()
  formData.append('attachment[file]', file)
  const response = await axios.post(`${BASE_URL}/api/incidents/${id}/attachments`, formData, config())
  return response.data
}

export const removeAttachment = async (incidentId, attachmentId) => {
  await axios.delete(`${BASE_URL}/api/incidents/${incidentId}/attachments/${attachmentId}`, config())
}

export const downloadAttachment = async (incidentId, attachmentId) => {
  const response = await axios.get(`${BASE_URL}/api/incidents/${incidentId}/attachments/${attachmentId}`, {
    ...config(), responseType: 'blob'
  })
  return response.data
}
