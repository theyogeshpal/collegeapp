import { apiClient } from './client';

export const electionApi = {
  getElections: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(query ? `/elections?${query}` : '/elections');
  },
  getElectionDetail: (id) => apiClient.get(`/elections/${id}`),
  getCandidateDetail: (id) => apiClient.get(`/elections/candidate/${id}`),
  castVote: (payload) => apiClient.post('/elections/vote', payload),
  addCandidateComment: (id, payload) => apiClient.post(`/elections/candidate/${id}/comments`, payload),
  getElectionResults: (id) => apiClient.get(`/elections/${id}/results`),
  getBoardMembers: () => apiClient.get('/elections/board-members'),
  getNominationForms: () => apiClient.get('/elections/nominations'),
  submitNomination: (formData) => {
    const isFormData = typeof FormData !== 'undefined' && formData instanceof FormData;
    return apiClient.post('/elections/nominations/apply', formData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
  },
  getMyVotes: () => apiClient.get('/elections/user/my-votes'),
};
