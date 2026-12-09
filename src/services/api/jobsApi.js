import { apiClient } from './client';

export const jobsApi = {
  getJobs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(query ? `/jobs?${query}` : '/jobs');
  },
  getJobDetail: (id) => apiClient.get(`/jobs/${id}`),
  createJob: (data) => apiClient.post('/jobs', data),
  getMyJobs: () => apiClient.get('/jobs/user/my-jobs'),
  deleteJob: (id) => apiClient.delete(`/jobs/${id}`),
  submitCampusRecruitment: (data) => apiClient.post('/jobs/campus-recruitment', data),
};
