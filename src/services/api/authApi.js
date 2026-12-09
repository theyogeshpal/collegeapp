import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from './client';
import { API_CONFIG } from './config';

export const authApi = {
  /**
   * User Login
   * POST /api/v1/auth/login
   */
  async login(email, password) {
    const trimmedEmail = (email || '').trim().toLowerCase();
    const res = await apiClient.post('/auth/login', { email: trimmedEmail, password });

    if (res && res.success && res.data?.token) {
      await AsyncStorage.setItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN, res.data.token);
      if (res.data.user) {
        await AsyncStorage.setItem(API_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(res.data.user));
      }
    }
    return res;
  },

  /**
   * User Registration
   * POST /api/v1/auth/register
   */
  async register(registrationData) {
    const res = await apiClient.post('/auth/register', registrationData);
    if (res.success && res.data?.token) {
      await AsyncStorage.setItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN, res.data.token);
      if (res.data.user) {
        await AsyncStorage.setItem(API_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(res.data.user));
      }
    }
    return res;
  },

  /**
   * Fetch Dropdown Options for Registration (Batches, Courses, Colleges, etc.)
   * GET /api/v1/auth/registration-dropdowns
   */
  async getRegistrationDropdowns() {
    return apiClient.get('/auth/registration-dropdowns');
  },

  /**
   * Get Current Authenticated User Profile
   * GET /api/v1/auth/me
   */
  async me() {
    const res = await apiClient.get('/auth/me');
    if (res.success && res.data) {
      await AsyncStorage.setItem(API_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(res.data));
    }
    return res;
  },

  /**
   * Update Profile
   * POST /api/v1/auth/profile
   */
  async updateProfile(profileData) {
    const res = await apiClient.post('/auth/profile', profileData);
    if (res.success && res.data?.user) {
      await AsyncStorage.setItem(API_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(res.data.user));
    }
    return res;
  },

  /**
   * Change Password
   * POST /api/v1/auth/change-password
   */
  async changePassword(oldPassword, newPassword, newPasswordConfirmation) {
    return apiClient.post('/auth/change-password', {
      old_password: oldPassword,
      password: newPassword,
      password_confirmation: newPasswordConfirmation,
    });
  },

  /**
   * Logout User (Clears local storage)
   * POST /api/v1/auth/logout
   */
  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
    await AsyncStorage.removeItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    await AsyncStorage.removeItem(API_CONFIG.STORAGE_KEYS.USER_DATA);
    return { success: true };
  },

  /**
   * Get Cached User Data from Storage
   */
  async getStoredUser() {
    try {
      const data = await AsyncStorage.getItem(API_CONFIG.STORAGE_KEYS.USER_DATA);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  /**
   * Check if User is Logged In
   */
  async isLoggedIn() {
    try {
      const token = await AsyncStorage.getItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      return Boolean(token);
    } catch {
      return false;
    }
  },
};
