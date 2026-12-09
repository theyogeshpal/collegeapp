import { apiClient } from './client';

export const eventsApi = {
  getEvents: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(query ? `/events?${query}` : '/events');
  },
  getEventDetail: (id) => apiClient.get(`/events/${id}`),
  getCategories: () => apiClient.get('/events/categories'),
  createEvent: (data) => apiClient.post('/events', data),
  bookTicket: (eventId, data) => apiClient.post(`/events/${eventId}/book-ticket`, data),
  getMyTickets: () => apiClient.get('/events/user/my-tickets'),
  getMyEvents: () => apiClient.get('/events/user/my-events'),
  deleteEvent: (id) => apiClient.delete(`/events/${id}`),
};
