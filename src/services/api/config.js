import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_CONFIG = {
  BASE_URL: 'https://alumni.nccfdemo.com/api/v1',
  TIMEOUT: 15000,
  STORAGE_KEYS: {
    AUTH_TOKEN: '@vcsg_auth_token',
    USER_DATA: '@vcsg_user_data',
    CUSTOM_API_URL: '@vcsg_custom_api_url',
  },
};

/**
 * Get dynamic Base URL (allows pointing to local development server if saved)
 */
export async function getBaseUrl() {
  try {
    const customUrl = await AsyncStorage.getItem(API_CONFIG.STORAGE_KEYS.CUSTOM_API_URL);
    if (customUrl && customUrl.trim()) {
      return customUrl.trim().replace(/\/+$/, '');
    }
  } catch {
    // Ignore and return default
  }
  return API_CONFIG.BASE_URL;
}

/**
 * Update custom base URL (useful for staging / local testing)
 */
export async function setCustomBaseUrl(url) {
  try {
    if (!url || !url.trim()) {
      await AsyncStorage.removeItem(API_CONFIG.STORAGE_KEYS.CUSTOM_API_URL);
    } else {
      await AsyncStorage.setItem(API_CONFIG.STORAGE_KEYS.CUSTOM_API_URL, url.trim());
    }
  } catch {
    // Ignore
  }
}
