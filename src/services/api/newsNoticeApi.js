import { apiClient } from './client';

export const newsNoticeApi = {
  // Public News
  getNews: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(query ? `/news?${query}` : '/news');
  },
  getNewsDetail: (id) => apiClient.get(`/news/${id}`),
  getNewsCategories: () => apiClient.get('/news/categories'),
  getNewsTags: () => apiClient.get('/news/tags'),

  // Public Notices
  getNotices: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(query ? `/notices?${query}` : '/notices');
  },
  getNoticeDetail: (id) => apiClient.get(`/notices/${id}`),
  getNoticeCategories: () => apiClient.get('/notices/categories'),
};
