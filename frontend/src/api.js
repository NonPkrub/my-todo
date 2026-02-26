import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// Tasks
export const getTasks        = (filter) => api.get('/tasks/', { params: filter ? { task_type: filter } : {} })
export const getToday        = ()        => api.get('/tasks/today/')
export const createTask      = (data)    => api.post('/tasks/', data)
export const updateTask      = (id, data)=> api.patch(`/tasks/${id}/`, data)
export const deleteTask      = (id)      => api.delete(`/tasks/${id}/`)
export const completeTask    = (id, undo=false) => api.patch(`/tasks/${id}/complete/`, { undo })
export const toggleFocus     = (id)      => api.patch(`/tasks/${id}/focus/`)

// Insights
export const getWeeklyInsight = () => api.get('/insights/weekly/')

export default api
