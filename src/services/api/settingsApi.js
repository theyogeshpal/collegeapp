import { apiClient } from './client';

export const settingsApi = {
  // Public
  getPublicSettings: () => apiClient.get('/settings/public'),

  // General Settings
  getGeneralSettings: () => apiClient.get('/admin/settings/general'),
  updateGeneralSettings: (data) => apiClient.post('/admin/settings/general', data),

  // Configurations
  getConfigurations: () => apiClient.get('/admin/settings/configurations'),
  updateConfigurations: (data) => apiClient.post('/admin/settings/configurations', data),

  // Academic Masters
  getDisciplines: (courseId = null) =>
    apiClient.get(courseId ? `/admin/settings/disciplines?course_id=${courseId}` : '/admin/settings/disciplines'),
  storeDiscipline: (data) => apiClient.post('/admin/settings/disciplines', data),
  updateDiscipline: (id, data) => apiClient.post(`/admin/settings/disciplines/${id}`, data),
  deleteDiscipline: (id) => apiClient.delete(`/admin/settings/disciplines/${id}`),

  getCourses: () => apiClient.get('/admin/settings/courses'),
  storeCourse: (data) => apiClient.post('/admin/settings/courses', data),
  updateCourse: (id, data) => apiClient.post(`/admin/settings/courses/${id}`, data),
  deleteCourse: (id) => apiClient.delete(`/admin/settings/courses/${id}`),

  getBatches: () => apiClient.get('/admin/settings/batches'),
  storeBatch: (data) => apiClient.post('/admin/settings/batches', data),
  updateBatch: (id, data) => apiClient.post(`/admin/settings/batches/${id}`, data),
  deleteBatch: (id) => apiClient.delete(`/admin/settings/batches/${id}`),

  getPassingYears: () => apiClient.get('/admin/settings/passing-years'),
  storePassingYear: (data) => apiClient.post('/admin/settings/passing-years', data),
  updatePassingYear: (id, data) => apiClient.post(`/admin/settings/passing-years/${id}`, data),
  deletePassingYear: (id) => apiClient.delete(`/admin/settings/passing-years/${id}`),

  getColleges: () => apiClient.get('/admin/settings/colleges'),
  storeCollege: (data) => apiClient.post('/admin/settings/colleges', data),
  updateCollege: (id, data) => apiClient.post(`/admin/settings/colleges/${id}`, data),
  deleteCollege: (id) => apiClient.delete(`/admin/settings/colleges/${id}`),

  getRegistrationFormSettings: () =>
    apiClient.get('/admin/settings/registration-form'),
  updateRegistrationFormSettings: (data) =>
    apiClient.post('/admin/settings/registration-form', data),

  getEmailTemplates: () => apiClient.get('/admin/settings/email-templates'),
  updateEmailTemplate: (id, data) =>
    apiClient.post(`/admin/settings/email-templates/${id}`, data),

  getCurrencies: () => apiClient.get('/admin/settings/currencies'),
  storeCurrency: (data) => apiClient.post('/admin/settings/currencies', data),

  getGateways: () => apiClient.get('/admin/settings/gateways'),
  updateGateway: (id, data) => apiClient.post(`/admin/settings/gateways/${id}`, data),

  getLanguages: () => apiClient.get('/admin/settings/languages'),
  clearCache: () => apiClient.post('/admin/settings/cache-clear'),
};
