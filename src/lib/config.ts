export const BACKEND_URL = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";
export const API_PREFIX = "/api/v1";
export const ACCESS_COOKIE = "nm_access";
export const REFRESH_COOKIE = "nm_refresh";
export const REFRESH_MAX_AGE = 60 * 60 * 24 * 30; // matches the backend's 30-day refresh token
