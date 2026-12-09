import { apiClient } from './client';

export const notificationApi = {
  getNotifications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(query ? `/notifications?${query}` : '/notifications');
  },
  getUnreadCount: () => apiClient.get('/notifications/unread-count'),
  markAsRead: (id) => apiClient.post(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.post('/notifications/mark-all-read'),
  deleteNotification: (id) => apiClient.delete(`/notifications/${id}`),
  clearAllNotifications: () => apiClient.delete('/notifications'),
};
