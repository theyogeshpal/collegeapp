import { apiClient } from './client';

/**
 * Check if a user is currently online based on last_seen timestamp
 * Returns true only if active within the last 5 minutes.
 */
export const isUserOnline = (lastSeen) => {
  if (!lastSeen) return false;
  try {
    const seenTime = new Date(lastSeen).getTime();
    if (isNaN(seenTime)) return false;
    const now = Date.now();
    const diffMs = now - seenTime;
    return diffMs >= -60000 && diffMs <= 5 * 60 * 1000;
  } catch {
    return false;
  }
};

/**
 * Format last seen timestamp into human readable status string
 */
export const formatLastSeen = (lastSeen) => {
  if (!lastSeen) return 'Offline';
  try {
    const date = new Date(lastSeen);
    const seenTime = date.getTime();
    if (isNaN(seenTime)) return 'Offline';
    const now = Date.now();
    const diffMs = now - seenTime;
    if (diffMs >= -60000 && diffMs <= 5 * 60 * 1000) return 'Online';

    const diffMin = Math.floor(diffMs / (1000 * 60));
    if (diffMin < 60) return diffMin <= 1 ? 'Active just now' : `Active ${diffMin}m ago`;

    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `Active ${diffHours}h ago`;
    if (diffHours < 48) return 'Active yesterday';

    return `Last seen ${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;
  } catch {
    return 'Offline';
  }
};

export const chatApi = {
  getConversations: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(query ? `/chat/conversations?${query}` : '/chat/conversations');
  },
  getMessages: (userId) => apiClient.get(`/chat/messages/${userId}`),
  sendMessage: (payload) => {
    if (typeof FormData !== 'undefined' && payload instanceof FormData) {
      return apiClient.upload('/chat/send', payload);
    }
    return apiClient.post('/chat/send', payload);
  },
  markAsSeen: (userId) => apiClient.post(`/chat/messages/${userId}/seen`),
  deleteMessage: (id) => apiClient.delete(`/chat/messages/${id}`),
};
