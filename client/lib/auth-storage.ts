/**
 * Token storage helpers.
 *
 * We use localStorage for simplicity (MVP). The token is sent as a
 * `Bearer` header, so it is never auto-attached to cross-site requests
 * the way a cookie would be. The trade-off: localStorage is readable by
 * JavaScript, so it is vulnerable to XSS. For higher security later,
 * switch to an httpOnly cookie set by the backend.
 */
const TOKEN_KEY = 'scv_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
}
