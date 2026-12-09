import { apiClient } from './client';

export const adminDashboardApi = {
  getDashboardStats: () => apiClient.get('/admin/dashboard'),
  getPendingCounts: () => apiClient.get('/admin/approvals/counts'),

  // Approvals Lists
  getGuestHouseRequests: (status = 2) =>
    apiClient.get(`/admin/approvals/guest-house?status=${status}`),
  updateGuestHouseStatus: (id, status) =>
    apiClient.post(`/admin/approvals/guest-house/${id}`, { status }),
  createGuestHouseRequest: (payload) =>
    apiClient.post('/admin/approvals/guest-house', payload),

  getGuestLectureRequests: (status = 2) =>
    apiClient.get(`/admin/approvals/guest-lectures?status=${status}`),
  updateGuestLectureStatus: (id, status) =>
    apiClient.post(`/admin/approvals/guest-lectures/${id}`, { status }),
  createGuestLectureRequest: (payload) =>
    apiClient.post('/admin/approvals/guest-lectures', payload),

  getMentorRequests: (status = 0) =>
    apiClient.get(`/admin/approvals/mentors?status=${status}`),
  updateMentorStatus: (id, status) =>
    apiClient.post(`/admin/approvals/mentors/${id}`, { status }),
  createMentorRequest: (payload) =>
    apiClient.post('/admin/approvals/mentors', payload),

  getTranscriptRequests: (status = 0) =>
    apiClient.get(`/admin/approvals/transcripts?status=${status}`),
  updateTranscriptStatus: (id, status) =>
    apiClient.post(`/admin/approvals/transcripts/${id}`, { status }),
  createTranscriptRequest: (payload) =>
    apiClient.post('/admin/approvals/transcripts', payload),

  getCampusVisitRequests: (status = 2) =>
    apiClient.get(`/admin/approvals/campus-visits?status=${status}`),
  updateCampusVisitStatus: (id, status) =>
    apiClient.post(`/admin/approvals/campus-visits/${id}`, { status }),
  createCampusVisitRequest: (payload) =>
    apiClient.post('/admin/approvals/campus-visits', payload),

  getAchievementRequests: (status = 2) =>
    apiClient.get(`/admin/approvals/achievements?status=${status}`),
  updateAchievementStatus: (id, status) =>
    apiClient.post(`/admin/approvals/achievements/${id}`, { status }),
  createAchievementRequest: (payload) =>
    apiClient.post('/admin/approvals/achievements', payload),

  // Events Approvals & Categories
  getEventRequests: (status = 0) =>
    apiClient.get(`/admin/approvals/events?status=${status}`),
  updateEventStatus: (id, status) =>
    apiClient.post(`/admin/approvals/events/${id}`, { status }),
  getEventCategories: () =>
    apiClient.get('/admin/approvals/events/categories'),
  storeEventCategory: (payload) =>
    apiClient.post('/admin/approvals/events/categories', payload),
  deleteEventCategory: (id) =>
    apiClient.delete(`/admin/approvals/events/categories/${id}`),

  // Stories Approvals
  getStoryRequests: (status = 0) =>
    apiClient.get(`/admin/approvals/stories?status=${status}`),
  updateStoryStatus: (id, status) =>
    apiClient.post(`/admin/approvals/stories/${id}`, { status }),

  // Opportunities Approvals
  getOpportunityRequests: (status = 0) =>
    apiClient.get(`/admin/approvals/opportunities?status=${status}`),
  updateOpportunityStatus: (id, status) =>
    apiClient.post(`/admin/approvals/opportunities/${id}`, { status }),

  // Campus Recruitment Leads
  getRecruitCampusList: () =>
    apiClient.get('/admin/approvals/recruit-campus'),

  // Transactions Management
  getAllTransactions: (search = '') =>
    apiClient.get(`/admin/transactions/all${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getEventTransactions: (search = '') =>
    apiClient.get(`/admin/transactions/events${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getMembershipTransactions: (search = '') =>
    apiClient.get(`/admin/transactions/membership${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getPendingTransactions: (search = '') =>
    apiClient.get(`/admin/transactions/pending${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  updateTransactionStatus: (id, status) =>
    apiClient.post(`/admin/transactions/${id}/status`, { status }),

  // Membership Management
  getMembershipPlans: (search = '') =>
    apiClient.get(`/admin/memberships/plans${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeMembershipPlan: (payload) =>
    apiClient.post('/admin/memberships/plans', payload),
  updateMembershipPlan: (id, payload) =>
    apiClient.post(`/admin/memberships/plans/${id}`, payload),
  deleteMembershipPlan: (id) =>
    apiClient.delete(`/admin/memberships/plans/${id}`),

  getMembershipGuidelines: (search = '') =>
    apiClient.get(`/admin/memberships/guidelines${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeMembershipGuideline: (payload) =>
    apiClient.post('/admin/memberships/guidelines', payload),
  updateMembershipGuideline: (id, payload) =>
    apiClient.post(`/admin/memberships/guidelines/${id}`, payload),
  deleteMembershipGuideline: (id) =>
    apiClient.delete(`/admin/memberships/guidelines/${id}`),

  getMembershipMembers: (search = '') =>
    apiClient.get(`/admin/memberships/members${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getUserMembershipPlan: () =>
    apiClient.get('/membership/my-plan'),
  applyUserMembership: (payload) =>
    apiClient.post('/membership/apply', payload),

  // News Management
  getAdminNews: (search = '', categoryId = '') => {
    let url = `/admin/news?`;
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (categoryId) url += `category_id=${categoryId}&`;
    return apiClient.get(url);
  },
  storeAdminNews: (payload) => apiClient.post('/admin/news', payload),
  updateAdminNews: (id, payload) => apiClient.post(`/admin/news/${id}`, payload),
  deleteAdminNews: (id) => apiClient.delete(`/admin/news/${id}`),

  getAdminNewsCategories: () => apiClient.get('/admin/news/categories'),
  storeAdminNewsCategory: (payload) => apiClient.post('/admin/news/categories', payload),
  updateAdminNewsCategory: (id, payload) => apiClient.post(`/admin/news/categories/${id}`, payload),
  deleteAdminNewsCategory: (id) => apiClient.delete(`/admin/news/categories/${id}`),

  getAdminNewsTags: () => apiClient.get('/admin/news/tags'),
  storeAdminNewsTag: (payload) => apiClient.post('/admin/news/tags', payload),
  updateAdminNewsTag: (id, payload) => apiClient.post(`/admin/news/tags/${id}`, payload),
  deleteAdminNewsTag: (id) => apiClient.delete(`/admin/news/tags/${id}`),

  // Notice Management
  getAdminNotices: (search = '', categoryId = '') => {
    let url = `/admin/notices?`;
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (categoryId) url += `category_id=${categoryId}&`;
    return apiClient.get(url);
  },
  storeAdminNotice: (payload) => apiClient.post('/admin/notices', payload),
  updateAdminNotice: (id, payload) => apiClient.post(`/admin/notices/${id}`, payload),
  deleteAdminNotice: (id) => apiClient.delete(`/admin/notices/${id}`),

  getAdminNoticeCategories: () => apiClient.get('/admin/notices/categories'),
  storeAdminNoticeCategory: (payload) => apiClient.post('/admin/notices/categories', payload),
  updateAdminNoticeCategory: (id, payload) => apiClient.post(`/admin/notices/categories/${id}`, payload),
  deleteAdminNoticeCategory: (id) => apiClient.delete(`/admin/notices/categories/${id}`),

  // Community Management (Awards, Notable, Shining, WhatsApp, Roles)
  getAdminAwards: (search = '') =>
    apiClient.get(`/admin/community/awards${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeAdminAward: (payload) => apiClient.post('/admin/community/awards', payload),
  updateAdminAward: (id, payload) => apiClient.post(`/admin/community/awards/${id}`, payload),
  deleteAdminAward: (id) => apiClient.delete(`/admin/community/awards/${id}`),

  getAdminNotableAlumni: (search = '') =>
    apiClient.get(`/admin/community/notable-alumni${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeAdminNotableAlumni: (payload) => apiClient.post('/admin/community/notable-alumni', payload),
  updateAdminNotableAlumni: (id, payload) => apiClient.post(`/admin/community/notable-alumni/${id}`, payload),
  deleteAdminNotableAlumni: (id) => apiClient.delete(`/admin/community/notable-alumni/${id}`),

  getAdminShiningAlumni: (search = '') =>
    apiClient.get(`/admin/community/shining-alumni${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeAdminShiningAlumni: (payload) => apiClient.post('/admin/community/shining-alumni', payload),
  updateAdminShiningAlumni: (id, payload) => apiClient.post(`/admin/community/shining-alumni/${id}`, payload),
  deleteAdminShiningAlumni: (id) => apiClient.delete(`/admin/community/shining-alumni/${id}`),

  getAdminWhatsappGroups: (search = '') =>
    apiClient.get(`/admin/community/whatsapp-groups${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeAdminWhatsappGroup: (payload) => apiClient.post('/admin/community/whatsapp-groups', payload),
  updateAdminWhatsappGroup: (id, payload) => apiClient.post(`/admin/community/whatsapp-groups/${id}`, payload),
  deleteAdminWhatsappGroup: (id) => apiClient.delete(`/admin/community/whatsapp-groups/${id}`),

  getAdminRoles: () => apiClient.get('/admin/community/roles'),
  storeAdminRole: (payload) => apiClient.post('/admin/community/roles', payload),
  updateAdminRole: (id, payload) => apiClient.post(`/admin/community/roles/${id}`, payload),
  deleteAdminRole: (id) => apiClient.delete(`/admin/community/roles/${id}`),
  getAdminPermissions: () => apiClient.get('/admin/community/permissions'),

  // Donations Management
  getAdminDonations: (search = '') =>
    apiClient.get(`/admin/donations${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getAdminDonationsCategories: (search = '') =>
    apiClient.get(`/admin/donations/categories${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeAdminDonationsCategory: (payload) => apiClient.post('/admin/donations/categories', payload),
  updateAdminDonationsCategory: (id, payload) => apiClient.post(`/admin/donations/categories/${id}`, payload),
  deleteAdminDonationsCategory: (id) => apiClient.delete(`/admin/donations/categories/${id}`),

  // CSR Management
  getCSRDetails: () => apiClient.get('/admin/csr/details'),
  updateCSRDetails: (payload) => {
    const isFormData = payload instanceof FormData;
    return apiClient.post('/admin/csr/details', payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
  },
  getCSRVerticals: (search = '') =>
    apiClient.get(`/admin/csr/fundraising-verticals${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeCSRVertical: (payload) => {
    const isFormData = payload instanceof FormData;
    return apiClient.post('/admin/csr/fundraising-verticals', payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
  },
  updateCSRVertical: (id, payload) => {
    const isFormData = payload instanceof FormData;
    return apiClient.post(`/admin/csr/fundraising-verticals/${id}`, payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
  },
  deleteCSRVertical: (id) => apiClient.delete(`/admin/csr/fundraising-verticals/${id}`),

  // Subscribers & Newsletter
  getAdminSubscribers: (search = '') =>
    apiClient.get(`/admin/subscribers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeAdminSubscriber: (payload) => apiClient.post('/admin/subscribers', payload),
  updateAdminSubscriber: (id, payload) => apiClient.post(`/admin/subscribers/${id}`, payload),
  deleteAdminSubscriber: (id) => apiClient.delete(`/admin/subscribers/${id}`),
  getAdminSubscriptionTemplates: () => apiClient.get('/admin/subscribers/templates'),
  sendAdminSubscriptionEmail: (payload) => apiClient.post('/admin/subscribers/send-email', payload),

  // Website CMS Settings
  getWebsiteSettings: () => apiClient.get('/admin/settings/general'),
  updateWebsiteSettings: (payload) => apiClient.post('/admin/settings/general', payload),

  // Moderators Management
  getAdminModerators: (search = '') =>
    apiClient.get(`/admin/moderators${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  storeAdminModerator: (payload) => apiClient.post('/admin/moderators', payload),
  updateAdminModerator: (id, payload) => apiClient.post(`/admin/moderators/${id}`, payload),
  deleteAdminModerator: (id) => apiClient.delete(`/admin/moderators/${id}`),

  // Management Committee
  getAdminManagementMembers: (type = 'All') => {
    let url = `/admin/management-members?`;
    if (type && type !== 'All') url += `type=${encodeURIComponent(type)}&`;
    return apiClient.get(url);
  },
  storeAdminManagementMember: (payload) => apiClient.post('/admin/management-members', payload),
  updateAdminManagementMember: (id, payload) => apiClient.post(`/admin/management-members/${id}`, payload),
  deleteAdminManagementMember: (id) => apiClient.delete(`/admin/management-members/${id}`),

  // Admin Profile & Security
  getAdminProfile: () => apiClient.get('/admin/profile'),
  updateAdminProfile: (payload) => apiClient.post('/admin/profile/update', payload),
  changeAdminPassword: (payload) => apiClient.post('/admin/profile/change-password', payload),
};
