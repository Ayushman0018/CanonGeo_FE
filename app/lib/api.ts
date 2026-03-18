const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000/api';

// List of public pages where auto-redirect to login should be avoided
const PUBLIC_PAGES = ['/login', '/signup', '/otp'];

/**
 * Wrapper for fetch that handles HTTP-only cookies and token refresh logic.
 * @param method - HTTP method (GET, POST, PUT, DELETE, etc.)
 * @param url - The URL to fetch
 * @param payload - Optional request payload (for POST/PUT requests)
 * @returns The fetch response
 */
export async function apiFetch(
  method: string,
  url: string,
  payload: any = null
): Promise<Response> {
  const options: RequestInit = {
    method,
    credentials: 'include', // Always include HTTP-only cookies
  };

  // Add Content-Type header and body for requests with payload
  if (payload instanceof FormData) {
    // For FormData, don't set Content-Type (browser will set it with boundary)
    options.body = payload;
  } else {
    options.headers = {
      'Content-Type': 'application/json',
    };
    if (payload) {
      options.body = JSON.stringify(payload);
    }
  }

  let response = await fetch(url, options);

  // If we get a 401 (Unauthorized), try to refresh the token
  // But only if we're not already on a public auth page
  if (response.status === 401 && !isOnPublicPage()) {
    try {
      const refreshResponse = await fetch(`${API_BASE}/refresh`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!refreshResponse.ok) {
        // Token refresh failed, redirect to login
        window.location.href = '/login';
        return response;
      }

      // Token refresh successful, retry the original request
      response = await fetch(url, options);
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Redirect to login on error
      window.location.href = '/login';
    }
  }

  return response;
}

/**
 * Check if the current page is a public authentication page
 */
function isOnPublicPage(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return PUBLIC_PAGES.some(page => window.location.pathname.startsWith(page));
}
