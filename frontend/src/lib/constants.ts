export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'auth_user',
  SETTINGS: 'app_settings',
  THEME: 'app_theme',
} as const;
