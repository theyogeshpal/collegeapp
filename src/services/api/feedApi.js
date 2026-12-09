import { apiClient } from './client';

export const feedApi = {
  // Feed Posts
  getPosts: (page = 1) => apiClient.get(`/feed/posts?page=${page}`),
  createPost: (data) => apiClient.post('/feed/posts', data),
  deletePost: (id) => apiClient.delete(`/feed/posts/${id}`),

  // Likes & Comments
  toggleLike: (postId) => apiClient.post(`/feed/posts/${postId}/like`),
  getComments: (postId) => apiClient.get(`/feed/posts/${postId}/comments`),
  addComment: (postId, comment) =>
    apiClient.post(`/feed/posts/${postId}/comments`, { comment }),

  // Stories
  getStories: () => apiClient.get('/feed/stories'),
  getStoryDetail: (id) => apiClient.get(`/feed/stories/${id}`),
  getMyStories: () => apiClient.get('/feed/user/my-stories'),
  createStory: (data) => apiClient.post('/feed/stories', data),
  deleteStory: (id) => apiClient.delete(`/feed/stories/${id}`),
};
