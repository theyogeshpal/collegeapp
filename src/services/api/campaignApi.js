import { apiClient } from './client';

export const campaignApi = {
  getCampaigns: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(query ? `/campaigns?${query}` : '/campaigns');
  },
  getCategories: () => apiClient.get('/campaigns/categories'),
  getCampaignDetail: (id) => apiClient.get(`/campaigns/${id}`),
  donate: (id, payload) => apiClient.post(`/campaigns/${id}/donate`, payload),
  getMyDonations: () => apiClient.get('/campaigns/user/my-donations'),
  addComment: (id, payload) => apiClient.post(`/campaigns/${id}/comments`, payload),
};
