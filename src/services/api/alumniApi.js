import { apiClient } from './client';

export const alumniApi = {
  /**
   * Get Alumni Directory (Public / Member View)
   * GET /api/v1/alumni
   */
  getAlumniDirectory(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.batch_id) query.append('batch_id', params.batch_id);
    if (params.course_id) query.append('course_id', params.course_id);
    if (params.discipline_id) query.append('discipline_id', params.discipline_id);
    if (params.passing_year_id) query.append('passing_year_id', params.passing_year_id);
    if (params.college_id) query.append('college_id', params.college_id);
    if (params.page) query.append('page', params.page);

    const queryString = query.toString();
    const endpoint = queryString ? `/alumni?${queryString}` : '/alumni';
    return apiClient.get(endpoint);
  },

  /**
   * Get Single Alumni Profile Detail
   * GET /api/v1/alumni/{id}
   */
  getAlumniDetail(id) {
    return apiClient.get(`/alumni/${id}`);
  },

  /**
   * Get My Batchmates
   * GET /api/v1/alumni/batchmates
   */
  getMyBatchmates(params = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/alumni/batchmates?${query}` : '/alumni/batchmates';
    return apiClient.get(endpoint);
  },

  /**
   * Get Nearby Alumni Members
   * GET /api/v1/alumni/nearby
   */
  getNearbyAlumni(city = null) {
    const endpoint = city ? `/alumni/nearby?city=${encodeURIComponent(city)}` : '/alumni/nearby';
    return apiClient.get(endpoint);
  },

  /**
   * Get All Alumni for Admin Panel
   * GET /api/v1/admin/alumni
   */
  getAdminAlumniList(params = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/admin/alumni?${query}` : '/admin/alumni';
    return apiClient.get(endpoint);
  },

  /**
   * Get Pending Alumni Awaiting Approval (Admin)
   * GET /api/v1/admin/alumni/pending
   */
  getPendingAlumni() {
    return apiClient.get('/admin/alumni/pending');
  },

  /**
   * Approve Alumni Registration (Admin)
   * POST /api/v1/admin/alumni/{id}/approve
   */
  approveAlumni(id) {
    return apiClient.post(`/admin/alumni/${id}/approve`);
  },

  /**
   * Reject Alumni Registration (Admin)
   * POST /api/v1/admin/alumni/{id}/reject
   */
  rejectAlumni(id, reason = '') {
    return apiClient.post(`/admin/alumni/${id}/reject`, { reason });
  },
};
